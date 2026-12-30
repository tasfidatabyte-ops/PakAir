"""Load the fitted PM2.5 pipeline and predict from ONE prepared feature row."""
import json
import math
import numbers
from functools import lru_cache
from pathlib import Path

import joblib
import pandas as pd
import sklearn

MODELS_DIR = Path(__file__).resolve().parents[1] / "models"
MODEL_PATH = MODELS_DIR / "pm25_random_forest.joblib"
METADATA_PATH = MODELS_DIR / "pm25_random_forest.meta.json"

FEATURE_COLUMNS = [
    "city", "pm25_t", "pm25_lag_1", "pm25_lag_7", "pm25_roll7_past",
    "forecast_month", "forecast_dayofweek", "forecast_dayofyear",
    "pm10", "no2", "so2", "co", "o3",
    "temperature_2m", "relative_humidity_2m", "wind_speed_10m",
    "surface_pressure", "precipitation",
]

# Missing in some training rows, so the pipeline's median imputer handles them
NULLABLE = {"pm25_lag_1", "pm25_lag_7", "pm25_roll7_past"}
CALENDAR = {"forecast_month", "forecast_dayofweek", "forecast_dayofyear"}

# (lowest, highest) physically sensible value. None = no upper limit.
LIMITS = {
    "pm25_t": (0, None), "pm25_lag_1": (0, None), "pm25_lag_7": (0, None),
    "pm25_roll7_past": (0, None),
    "forecast_month": (1, 12), "forecast_dayofweek": (0, 6),
    "forecast_dayofyear": (1, 366),
    "pm10": (0, None), "no2": (0, None), "so2": (0, None), "co": (0, None),
    "o3": (0, None),
    "temperature_2m": (-50, 60), "relative_humidity_2m": (0, 100),
    "wind_speed_10m": (0, None), "surface_pressure": (500, 1100),
    "precipitation": (0, None),
}


@lru_cache(maxsize=1)
def load_model():
    """Load the pipeline once per process. Only ever load our own trusted file."""
    for path in (MODEL_PATH, METADATA_PATH):
        if not path.is_file():
            raise FileNotFoundError(f"{path} not found. Run backend/export_model.py first.")

    metadata = json.loads(METADATA_PATH.read_text(encoding="utf-8"))
    trained_with = metadata["versions"]["scikit-learn"]
    if sklearn.__version__ != trained_with:
        raise RuntimeError(
            f"Model saved with scikit-learn {trained_with}, but {sklearn.__version__} "
            f"is installed. Run: pip install scikit-learn=={trained_with}")

    pipeline = joblib.load(MODEL_PATH)
    if list(pipeline.feature_names_in_) != FEATURE_COLUMNS:
        raise RuntimeError("The saved model's features do not match FEATURE_COLUMNS.")
    pipeline.named_steps["model"].n_jobs = 1   # faster for single rows
    return pipeline


def known_cities():
    encoder = load_model().named_steps["preprocessor"].named_transformers_["cat"]
    return set(encoder.named_steps["encoder"].categories_[0])


def validate_features(features):
    """Return a clean one-row copy in training column order, or raise."""
    if not isinstance(features, pd.DataFrame):
        raise TypeError("features must be a pandas DataFrame.")
    if len(features) != 1:
        raise ValueError(f"Expected exactly 1 row, got {len(features)}.")
    if features.columns.duplicated().any():
        raise ValueError("Duplicate column names are not allowed.")

    missing = [c for c in FEATURE_COLUMNS if c not in features.columns]
    unexpected = [c for c in features.columns if c not in FEATURE_COLUMNS]
    if missing or unexpected:
        raise ValueError(f"Wrong columns. Missing: {missing}. Unexpected: {unexpected}.")

    row = features.iloc[0:1]
    city = row["city"].iloc[0]
    if city not in known_cities():
        raise ValueError(f"Unknown city {city!r}. Use one of {sorted(known_cities())}.")

    clean = {"city": city}
    for column in FEATURE_COLUMNS[1:]:
        value = row[column].iloc[0]
        if pd.isna(value):
            if column not in NULLABLE:
                raise ValueError(f"{column} must not be missing.")
            clean[column] = float("nan")
            continue
        if isinstance(value, bool) or not isinstance(value, numbers.Real):
            raise ValueError(f"{column} must be a number, got {value!r}.")
        if not math.isfinite(value):
            raise ValueError(f"{column} must be finite.")
        low, high = LIMITS[column]
        if value < low or (high is not None and value > high):
            raise ValueError(f"{column}={value} is outside the allowed range.")
        if column in CALENDAR and value != int(value):
            raise ValueError(f"{column} must be a whole number.")
        clean[column] = float(value)

    return pd.DataFrame([clean], columns=FEATURE_COLUMNS)


def predict_next_day_pm25(features: pd.DataFrame) -> float:
    """Predicted next-day mean PM2.5 (µg/m³) for one prepared feature row."""
    prediction = float(load_model().predict(validate_features(features))[0])
    if not math.isfinite(prediction) or prediction < 0:
        raise RuntimeError(f"Model returned an invalid prediction: {prediction}")
    return prediction
