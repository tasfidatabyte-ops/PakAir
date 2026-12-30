"""Pydantic schemas that mirror the data returned by the HawaWatch API.

The only request body in the API (ChatRequest) is already defined in
app/routers/assistant.py. Forecast and analytics endpoints take their input
from the URL, so they need no request schemas.
"""

from __future__ import annotations

from datetime import date as Date
from typing import Literal

from pydantic import BaseModel, Field


# ---------- General ----------

class RootResponse(BaseModel):
    message: str = Field(description="Confirms that the API is running.")
    version: str = Field(description="API version.")
    docs: str = Field(description="Path of the interactive documentation.")


class HealthResponse(BaseModel):
    status: Literal["ok"] = Field(description="The server is able to respond.")


class ErrorResponse(BaseModel):
    detail: str = Field(description="Safe, readable error message.")


# ---------- Prediction and forecast ----------

class ModelFeatures(BaseModel):
    """The 18 model inputs. Limits match app/model_predictor.py."""

    city: str = Field(min_length=1, description="City name.")
    pm25_t: float = Field(ge=0, description="PM2.5 on day T (µg/m³).")
    pm25_lag_1: float = Field(ge=0, description="PM2.5 on day T-1.")
    pm25_lag_7: float = Field(ge=0, description="PM2.5 on day T-7.")
    pm25_roll7_past: float = Field(
        ge=0, description="Mean PM2.5 of days T-7 to T-1.")
    forecast_month: int = Field(ge=1, le=12, description="Month of day T+1.")
    forecast_dayofweek: int = Field(
        ge=0, le=6, description="Weekday of day T+1 (Monday = 0).")
    forecast_dayofyear: int = Field(
        ge=1, le=366, description="Day of the year of day T+1.")
    pm10: float = Field(ge=0, description="PM10 on day T.")
    no2: float = Field(ge=0, description="Nitrogen dioxide on day T.")
    so2: float = Field(ge=0, description="Sulphur dioxide on day T.")
    co: float = Field(ge=0, description="Carbon monoxide on day T.")
    o3: float = Field(ge=0, description="Ozone on day T.")
    temperature_2m: float = Field(
        ge=-50, le=60, description="Mean temperature (°C).")
    relative_humidity_2m: float = Field(
        ge=0, le=100, description="Mean relative humidity (%).")
    wind_speed_10m: float = Field(ge=0, description="Mean wind speed (km/h).")
    surface_pressure: float = Field(
        ge=500, le=1100, description="Mean surface pressure (hPa).")
    precipitation: float = Field(ge=0, description="Total precipitation (mm).")


class ForecastResponse(BaseModel):
    """GET /api/forecast/{city}"""

    city: str = Field(description="City name.")
    data_as_of: Date = Field(description="Day T, the last data day used.")
    forecast_date: Date = Field(description="Predicted day (T+1).")
    is_live_forecast: bool = Field(
        description="False when the predicted day is already in the past.")
    warning: str | None = Field(
        description="Explanation when the forecast is not live.")
    weather_source: Literal["dataset", "dataset+open-meteo"] = Field(
        description="Where the weather inputs came from.")
    prediction: float = Field(
        ge=0, description="Predicted mean PM2.5 (µg/m³).")


class ForecastFeaturesResponse(BaseModel):
    """GET /api/forecast/{city}/features"""

    city: str = Field(description="City name.")
    data_as_of: Date = Field(description="Latest observed day for the city.")
    features: ModelFeatures = Field(description="Row passed to the model.")


class ForecastError(BaseModel):
    code: int = Field(ge=400, le=599, description="HTTP-style error code.")
    detail: str = Field(description="Why this city failed.")


class CityForecastResult(BaseModel):
    """One city's entry. Successful entries carry `forecast`, others `error`."""

    city: str = Field(description="City name.")
    status: Literal["success", "error"] = Field(description="Result status.")
    forecast: ForecastResponse | None = Field(
        default=None, description="Present only on success.")
    error: ForecastError | None = Field(
        default=None, description="Present only on error.")


class AllForecastsResponse(BaseModel):
    """GET /api/forecast/"""

    succeeded: int = Field(ge=0, description="Number of successful cities.")
    failed: int = Field(ge=0, description="Number of failed cities.")
    results: list[CityForecastResult] = Field(description="One per city.")


# ---------- Analytics ----------

class PM25Statistics(BaseModel):
    """Values are null when there is no usable data."""

    observations: int = Field(ge=0, description="Days with a PM2.5 value.")
    mean: float | None = Field(description="Mean PM2.5.")
    median: float | None = Field(description="Median PM2.5.")
    min: float | None = Field(description="Lowest daily PM2.5.")
    max: float | None = Field(description="Highest daily PM2.5.")
    std: float | None = Field(description="Sample standard deviation.")
    first_date: Date | None = Field(description="First day with data.")
    last_date: Date | None = Field(description="Last day with data.")


class CityStatisticsResponse(PM25Statistics):
    """GET /api/analytics/statistics/{city}"""

    city: str = Field(description="City name.")
    unit: str = Field(description="Unit of the PM2.5 values.")


class CityComparison(PM25Statistics):
    city: str = Field(description="City name.")


class ComparisonResponse(BaseModel):
    """GET /api/analytics/compare"""

    unit: str = Field(description="Unit of the PM2.5 values.")
    common_days: int = Field(ge=0, description="Dates shared by all cities.")
    cities: list[CityComparison] = Field(description="Highest mean first.")


class CityOverview(BaseModel):
    city: str = Field(description="City name.")
    latest_pm25: float | None = Field(description="Most recent daily PM2.5.")
    latest_date: Date | None = Field(description="Date of that value.")
    daily_records: int = Field(ge=0, description="Number of daily rows.")
    average_pm25: float | None = Field(description="Mean PM2.5.")
    max_pm25: float | None = Field(description="Highest daily PM2.5.")
    min_pm25: float | None = Field(description="Lowest daily PM2.5.")


class OverviewResponse(BaseModel):
    """GET /api/analytics/overview"""

    unit: str = Field(description="Unit of the PM2.5 values.")
    cities: list[CityOverview] = Field(description="Summary of each city.")


class DailyRecord(BaseModel):
    date: Date = Field(description="Calendar day.")
    n_hours: int = Field(ge=0, description="Hourly PM2.5 readings used.")
    pm25: float | None = Field(description="Mean PM2.5 (µg/m³).")
    pm10: float | None = Field(description="Mean PM10.")
    no2: float | None = Field(description="Mean nitrogen dioxide.")
    so2: float | None = Field(description="Mean sulphur dioxide.")
    co: float | None = Field(description="Mean carbon monoxide.")
    o3: float | None = Field(description="Mean ozone.")
    temperature_2m: float | None = Field(description="Mean temperature (°C).")
    relative_humidity_2m: float | None = Field(description="Mean humidity (%).")
    wind_speed_10m: float | None = Field(description="Mean wind speed (km/h).")
    surface_pressure: float | None = Field(description="Mean pressure (hPa).")
    precipitation: float | None = Field(description="Total precipitation (mm).")


class HistoryResponse(BaseModel):
    """GET /api/analytics/history/{city}"""

    city: str = Field(description="City name.")
    count: int = Field(ge=0, description="Number of records returned.")
    records: list[DailyRecord] = Field(description="Oldest first.")
