"""Build the 18-feature row (as in Notebook 03) and call the model."""

from __future__ import annotations

from datetime import date
from typing import Any

import pandas as pd

from app.services import data_service, weather_service

FEATURE_COLUMNS = [
    "city",
    "pm25_t",
    "pm25_lag_1",
    "pm25_lag_7",
    "pm25_roll7_past",
    "forecast_month",
    "forecast_dayofweek",
    "forecast_dayofyear",
    "pm10",
    "no2",
    "so2",
    "co",
    "o3",
    "temperature_2m",
    "relative_humidity_2m",
    "wind_speed_10m",
    "surface_pressure",
    "precipitation",
]
ROLLING_WINDOW_DAYS = 7
ROLLING_MIN_PERIODS = 5


class FeatureError(Exception):
    """A trustworthy feature row cannot be built."""


class InsufficientHistoryError(FeatureError, ValueError):
    """Required PM2.5 days are missing."""


class PollutantDataUnavailableError(FeatureError, ValueError):
    """Day-T pollutant values are missing."""


def _pm25_features(
    series: pd.Series, issue_date: pd.Timestamp
) -> dict[str, float]:
    """PM2.5 features from a date-indexed series, by CALENDAR day."""
    one_day = pd.Timedelta(days=1)
    lags = {
        "pm25_t": issue_date,
        "pm25_lag_1": issue_date - one_day,
        "pm25_lag_7": issue_date - 7 * one_day,
    }
    missing = [str(d.date()) for d in lags.values() if d not in series.index]
    if missing:
        raise InsufficientHistoryError(f"No PM2.5 observation for: {missing}")

    # T-7 .. T-1: day T is excluded, missing days stay missing.
    days = pd.date_range(
        end=issue_date - one_day, periods=ROLLING_WINDOW_DAYS, freq="D"
    )
    window = series.reindex(days)
    if window.count() < ROLLING_MIN_PERIODS:
        raise InsufficientHistoryError(
            f"Only {window.count()} of the {ROLLING_WINDOW_DAYS} days before "
            f"{issue_date.date()} exist; {ROLLING_MIN_PERIODS} are needed."
        )
    features = {name: float(series[day]) for name, day in lags.items()}
    features["pm25_roll7_past"] = float(window.mean())
    return features


def _prepare(
    city: str, as_of: date | None
) -> tuple[pd.DataFrame, dict[str, Any]]:
    history = data_service.get_city_history(city).set_index("date")
    name = history["city"].iloc[0]
    latest = history.index[-1]
    issue_date = latest if as_of is None else pd.Timestamp(as_of).normalize()
    if issue_date not in history.index:
        raise InsufficientHistoryError(
            f"No complete observation for {name} on {issue_date.date()} "
            f"(latest is {latest.date()})."
        )

    pm25 = _pm25_features(history["pm25"], issue_date)
    observed = history.loc[issue_date]

    absent = [c for c in data_service.POLLUTANT_COLUMNS
              if pd.isna(observed[c])]
    if absent:
        raise PollutantDataUnavailableError(
            f"Missing pollutants on {issue_date.date()}: {absent}. "
            "They are not estimated or copied from another day."
        )

    weather = {c: observed[c] for c in data_service.WEATHER_COLUMNS}
    gaps = [c for c, value in weather.items() if pd.isna(value)]
    source = "dataset"
    if gaps:
        fetched = weather_service.get_daily_weather(name, issue_date.date())
        weather.update({c: fetched[c] for c in gaps})
        source = "dataset+open-meteo"

    forecast_date = issue_date + pd.Timedelta(days=1)
    row = {
        "city": name,
        **pm25,
        "forecast_month": forecast_date.month,
        "forecast_dayofweek": forecast_date.day_of_week,  # Monday = 0
        "forecast_dayofyear": forecast_date.day_of_year,
        **{c: float(observed[c]) for c in data_service.POLLUTANT_COLUMNS},
        **{c: float(value) for c, value in weather.items()},
    }
    info = {
        "city": name,
        "data_as_of": issue_date.date(),
        "forecast_date": forecast_date.date(),
        "weather_source": source,
    }
    return pd.DataFrame([row], columns=FEATURE_COLUMNS), info


def prepare_forecast_features(
    city: str, as_of: date | None = None
) -> pd.DataFrame:
    """Return the one-row model input.

    as_of is day T (default: latest day). Later data is never used.
    """
    features, _ = _prepare(city, as_of)
    return features


def _predict(features: pd.DataFrame) -> Any:
    # Imported here so feature code can be tested without the model file.
    from app.model_predictor import predict_next_day_pm25

    return predict_next_day_pm25(features)


def generate_city_forecast(
    city: str, as_of: date | None = None
) -> dict[str, Any]:
    """Predict the day after T and say whether the result is current."""
    features, info = _prepare(city, as_of)
    is_live = info["forecast_date"] >= weather_service.pakistan_today()
    warning = None
    if not is_live:
        warning = (
            f"Historical estimate from data up to {info['data_as_of']}; "
            "not a forecast for tomorrow."
        )
    return {
        "city": info["city"],
        "data_as_of": info["data_as_of"].isoformat(),
        "forecast_date": info["forecast_date"].isoformat(),
        "is_live_forecast": is_live,
        "warning": warning,
        "weather_source": info["weather_source"],
        "model_output": _predict(features),  # passed through unchanged
    }
