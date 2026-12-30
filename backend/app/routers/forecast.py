"""Forecast endpoints. All feature and model logic lives in services."""

from typing import Any

from fastapi import APIRouter, HTTPException, Response

from app.services import data_service, feature_service, weather_service
from app.utils.http import jsonable, to_http_error

router = APIRouter(prefix="/api/forecast", tags=["Forecast"])


def _forecast(city: str) -> dict[str, Any]:
    try:
        result = dict(feature_service.generate_city_forecast(city))
        prediction = result.pop("model_output")
        if prediction is None:
            raise ValueError("Model returned no prediction.")
        return jsonable({**result, "prediction": prediction})
    except Exception as exc:  # mapped to a safe HTTP error
        raise to_http_error(exc) from exc


@router.get("/", summary="Forecast all supported cities")
def all_forecasts(response: Response) -> dict[str, Any]:
    """Each city succeeds or fails on its own; 503 only if all fail."""
    results = []
    for city in weather_service.CITY_COORDINATES:
        try:
            results.append(
                {"city": city, "status": "success",
                 "forecast": _forecast(city)}
            )
        except HTTPException as exc:
            results.append(
                {"city": city, "status": "error",
                 "error": {"code": exc.status_code, "detail": exc.detail}}
            )
    succeeded = sum(item["status"] == "success" for item in results)
    if not succeeded:
        response.status_code = 503
    return {"succeeded": succeeded, "failed": len(results) - succeeded,
            "results": results}


@router.get("/{city}", summary="Forecast one city")
def city_forecast(city: str) -> dict[str, Any]:
    """Check is_live_forecast: historical data gives a past date."""
    return _forecast(city)


@router.get("/{city}/features", summary="Inspect model inputs")
def city_features(city: str) -> dict[str, Any]:
    try:
        frame = feature_service.prepare_forecast_features(city)
        features = frame.to_dict(orient="records")[0]
        latest = data_service.get_latest_observation(city)["date"]
        return jsonable({
            "city": features["city"],
            "data_as_of": latest.date(),
            "features": features,
        })
    except Exception as exc:
        raise to_http_error(exc) from exc
