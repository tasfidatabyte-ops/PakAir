"""Observed daily weather for a COMPLETED day, from Open-Meteo.

The model was trained on day-T weather to predict PM2.5 on T+1, so this
module deliberately refuses today's and future dates.
"""

from __future__ import annotations

import os
from datetime import date, datetime, timedelta, timezone

import pandas as pd
import requests

from app.services.data_service import MIN_HOURS_PER_DAY, WEATHER_COLUMNS

# City-centre points (assumption: the dataset's exact points are unknown).
CITY_COORDINATES = {
    "Islamabad": (33.6844, 73.0479),
    "Karachi": (24.8607, 67.0011),
    "Lahore": (31.5204, 74.3587),
    "Peshawar": (34.0151, 71.5249),
    "Quetta": (30.1798, 66.9750),
}
WEATHER_UNITS = {
    "temperature_2m": "degC (daily mean)",
    "relative_humidity_2m": "% (daily mean)",
    "wind_speed_10m": "km/h (daily mean)",
    "surface_pressure": "hPa (daily mean)",
    "precipitation": "mm (daily total)",
}
FORECAST_URL = "https://api.open-meteo.com/v1/forecast"
ARCHIVE_URL = "https://archive-api.open-meteo.com/v1/archive"
PAKISTAN_TZ = timezone(timedelta(hours=5))  # no daylight saving
RECENT_DAYS = 7  # the reanalysis archive lags by a few days


class WeatherError(Exception):
    """Base class for weather problems."""


class WeatherUnavailableError(WeatherError):
    """The provider failed or did not return usable data."""


class FutureWeatherError(WeatherError, ValueError):
    """The requested day has not finished yet."""


class UnsupportedCityError(WeatherError, LookupError):
    """No coordinates are configured for the city."""


def pakistan_today() -> date:
    """Today's date in Pakistan, independent of the server's clock zone."""
    return datetime.now(PAKISTAN_TZ).date()


def _request(city: str, day: date) -> dict:
    latitude, longitude = CITY_COORDINATES[city]
    recent = (pakistan_today() - day).days <= RECENT_DAYS
    if recent:
        url = os.getenv("OPEN_METEO_FORECAST_URL", FORECAST_URL)
    else:
        url = os.getenv("OPEN_METEO_ARCHIVE_URL", ARCHIVE_URL)
    params = {
        "latitude": latitude,
        "longitude": longitude,
        "start_date": day.isoformat(),
        "end_date": day.isoformat(),
        "hourly": ",".join(WEATHER_COLUMNS),
        "timezone": "Asia/Karachi",
        "wind_speed_unit": "kmh",
    }
    api_key = os.getenv("OPEN_METEO_API_KEY")  # commercial plans only
    if api_key:
        params["apikey"] = api_key
    timeout = float(os.getenv("HAWAWATCH_WEATHER_TIMEOUT", "10"))

    try:
        response = requests.get(url, params=params, timeout=timeout)
        response.raise_for_status()
        return response.json()
    except (requests.RequestException, ValueError) as exc:
        # "from None": the original message can contain the API key.
        raise WeatherUnavailableError(
            f"Weather request failed ({type(exc).__name__})."
        ) from None


def get_daily_weather(city: str, day: date) -> dict[str, float]:
    """Return the five model weather values for one completed day.

    Units are listed in WEATHER_UNITS.
    """
    if city not in CITY_COORDINATES:
        raise UnsupportedCityError(f"No coordinates for city {city!r}.")
    if day >= pakistan_today():
        raise FutureWeatherError(
            f"{day} is not complete; observed weather does not exist yet."
        )

    payload = _request(city, day)
    try:
        hourly = payload["hourly"]
        frame = pd.DataFrame(
            {name: hourly[name] for name in ("time", *WEATHER_COLUMNS)}
        )
        times = pd.to_datetime(frame["time"])
        values = frame[list(WEATHER_COLUMNS)].apply(pd.to_numeric)
    except (KeyError, TypeError, ValueError) as exc:
        raise WeatherUnavailableError(
            "Unexpected weather response format."
        ) from exc

    values = values[times.dt.date == day]
    short = [c for c in WEATHER_COLUMNS
             if values[c].count() < MIN_HOURS_PER_DAY]
    if short:
        raise WeatherUnavailableError(f"Too few hourly values for: {short}")

    result = {name: float(values[name].mean()) for name in WEATHER_COLUMNS}
    result["precipitation"] = float(values["precipitation"].sum())
    return result
