"""Shared HTTP helpers: safe error mapping and strict JSON values."""

import logging
import math
from datetime import date
from typing import Any

import numpy as np
from fastapi import HTTPException

from app.services import data_service as ds
from app.services import feature_service as fs
from app.services import weather_service as ws

logger = logging.getLogger(__name__)


def to_http_error(exc: Exception) -> HTTPException:
    """Map an exception to a response without leaking paths or secrets."""
    if isinstance(exc, ds.CityNotFoundError):
        return HTTPException(404, str(exc))
    if isinstance(exc, fs.FeatureError):
        return HTTPException(422, str(exc))
    if isinstance(exc, ws.WeatherError):
        return HTTPException(503, "Weather data is unavailable.")
    if isinstance(exc, ds.DataError):
        logger.error("Dataset problem: %s", exc)
        return HTTPException(503, "Historical data is unavailable.")
    logger.error("Unhandled service or model error", exc_info=exc)
    return HTTPException(500, "The request could not be completed.")


def jsonable(value: Any) -> Any:
    """Convert NumPy/date values; reject NaN and Infinity."""
    if isinstance(value, (np.generic, np.ndarray)):
        value = value.tolist()
    if isinstance(value, dict):
        return {key: jsonable(item) for key, item in value.items()}
    if isinstance(value, (list, tuple)):
        return [jsonable(item) for item in value]
    if isinstance(value, float) and not math.isfinite(value):
        raise ValueError("Non-finite number in response.")
    if isinstance(value, date):
        return value.isoformat()
    return value
