"""Historical daily air-quality data (read-only).

Notebook 03 never saved a processed daily file, so this module rebuilds the
daily table from the raw hourly CSV using the notebook's exact rules.
"""

from __future__ import annotations

import os
from functools import lru_cache
from pathlib import Path

import pandas as pd

BACKEND_DIR = Path(__file__).resolve().parents[2]
DEFAULT_DATA_PATH = BACKEND_DIR / "datasets" / "Data set 1.csv"
DATA_PATH_ENV = "HAWAWATCH_DATA_PATH"
MIN_HOURS_PER_DAY = 18

PM25_SOURCE = "components.pm2_5"
# daily name -> raw CSV name
POLLUTANT_SOURCES = {
    "pm10": "components.pm10",
    "no2": "components.no2",
    "so2": "components.so2",
    "co": "components.co",
    "o3": "components.o3",
}
POLLUTANT_COLUMNS = tuple(POLLUTANT_SOURCES)
WEATHER_COLUMNS = (
    "temperature_2m",
    "relative_humidity_2m",
    "wind_speed_10m",
    "surface_pressure",
    "precipitation",
)
NUMERIC_RAW_COLUMNS = (
    PM25_SOURCE, *POLLUTANT_SOURCES.values(), *WEATHER_COLUMNS
)
REQUIRED_RAW_COLUMNS = ("datetime", "city", *NUMERIC_RAW_COLUMNS)


class DataError(Exception):
    """Base class for historical-data problems."""


class DatasetNotFoundError(DataError, FileNotFoundError):
    """The raw CSV is not where it is expected."""


class DataValidationError(DataError, ValueError):
    """The CSV exists but its content cannot be trusted."""


class CityNotFoundError(DataError, LookupError):
    """The requested city has no data."""


def resolve_data_path() -> Path:
    """Return the CSV path; relative overrides start at backend/."""
    override = os.getenv(DATA_PATH_ENV)
    if not override:
        return DEFAULT_DATA_PATH
    path = Path(override).expanduser()
    return path if path.is_absolute() else BACKEND_DIR / path


def _parse_timestamps(values: pd.Series) -> pd.Series:
    """Two-pass parsing from Notebook 03: ISO first, then day-first."""
    parsed = pd.to_datetime(
        values, format="%Y-%m-%d %H:%M:%S", errors="coerce"
    )
    other = parsed.isna()
    if other.any():
        parsed.loc[other] = pd.to_datetime(
            values[other], format="mixed", dayfirst=True, errors="coerce"
        )
    if parsed.isna().any():
        raise DataValidationError(
            f"{int(parsed.isna().sum())} timestamps could not be parsed."
        )
    return parsed


def aggregate_to_daily(raw: pd.DataFrame) -> pd.DataFrame:
    """Turn hourly rows into one row per city and day (>= 18 hours).

    Pollutants and weather are daily means; precipitation is a daily sum.
    """
    missing = [c for c in REQUIRED_RAW_COLUMNS if c not in raw.columns]
    if missing:
        raise DataValidationError(f"CSV is missing columns: {missing}")

    work = raw.loc[:, list(REQUIRED_RAW_COLUMNS)].copy()
    if work["city"].isna().any():
        raise DataValidationError("Some rows have no city.")
    try:
        for column in NUMERIC_RAW_COLUMNS:
            work[column] = pd.to_numeric(work[column])
    except (TypeError, ValueError) as exc:
        raise DataValidationError(f"Non-numeric value: {exc}") from exc
    if (work[PM25_SOURCE] < 0).any():
        raise DataValidationError("PM2.5 contains negative values.")

    timestamps = _parse_timestamps(work["datetime"])
    work["timestamp"] = timestamps
    if work.duplicated(["city", "timestamp"]).any():
        raise DataValidationError("Duplicate city/timestamp rows found.")
    work["date"] = timestamps.dt.normalize()

    daily = work.groupby(["city", "date"], as_index=False).agg(
        pm25=(PM25_SOURCE, "mean"),
        n_hours=(PM25_SOURCE, "count"),
        **{name: (raw_name, "mean")
           for name, raw_name in POLLUTANT_SOURCES.items()},
        **{name: (name, "mean")
           for name in WEATHER_COLUMNS if name != "precipitation"},
        # min_count=1: an all-missing day stays missing, not 0 mm.
        precipitation=("precipitation", lambda s: s.sum(min_count=1)),
    )
    daily = daily[daily["n_hours"] >= MIN_HOURS_PER_DAY]
    if daily.empty:
        raise DataValidationError(
            f"No day has {MIN_HOURS_PER_DAY}+ hourly PM2.5 readings. "
            "The raw HOURLY CSV is required."
        )
    return daily.sort_values(["city", "date"]).reset_index(drop=True)


@lru_cache(maxsize=1)
def _load_cached(path: Path) -> pd.DataFrame:
    if not path.is_file():
        raise DatasetNotFoundError(
            f"Dataset not found: {path}. Put 'Data set 1.csv' in "
            f"backend/datasets/ or set {DATA_PATH_ENV}."
        )
    try:
        raw = pd.read_csv(path)
    except (pd.errors.ParserError, pd.errors.EmptyDataError,
            UnicodeDecodeError) as exc:
        raise DataValidationError(f"Cannot read {path}: {exc}") from exc
    return aggregate_to_daily(raw)


def clear_cache() -> None:
    """Forget the loaded data (after replacing the CSV, or in tests)."""
    _load_cached.cache_clear()


def load_daily_data() -> pd.DataFrame:
    """Return a copy of the cached daily table."""
    return _load_cached(resolve_data_path()).copy()


def get_city_history(city: str) -> pd.DataFrame:
    """Return one city's daily rows, oldest first (case-insensitive)."""
    data = load_daily_data()
    names = {name.casefold(): name for name in data["city"].unique()}
    key = city.strip().casefold() if isinstance(city, str) else None
    if key not in names:
        raise CityNotFoundError(
            f"Unknown city {city!r}. Available: {sorted(names.values())}"
        )
    history = data[data["city"] == names[key]]
    return history.sort_values("date").reset_index(drop=True)


def get_latest_observation(city: str) -> pd.Series:
    """Return the newest complete day for a city."""
    return get_city_history(city).iloc[-1]
