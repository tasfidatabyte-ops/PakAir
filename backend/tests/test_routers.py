"""Router tests on a local app (main.py is not needed)."""

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from app.routers import analytics, assistant, forecast
from app.services import feature_service as fs
from app.services import weather_service as ws
from tests.test_features import raw_rows, use_data  # noqa: F401

app = FastAPI()
for module in (forecast, analytics, assistant):
    app.include_router(module.router)
client = TestClient(app)

CITIES = list(ws.CITY_COORDINATES)


@pytest.fixture
def data(use_data, monkeypatch):  # noqa: F811
    """Synthetic data for five cities and a fake model."""
    frames = [raw_rows(city) for city in CITIES]
    use_data(__import__("pandas").concat(frames))
    monkeypatch.setattr(fs, "_predict", lambda features: 42.0)


def test_city_forecast(data):
    body = client.get("/api/forecast/lahore").json()
    assert body["city"] == "Lahore"
    assert body["prediction"] == 42.0
    assert body["is_live_forecast"] is False
    assert body["warning"]


def test_features(data):
    body = client.get("/api/forecast/Lahore/features").json()
    assert list(body["features"]) == fs.FEATURE_COLUMNS
    assert body["data_as_of"] == "2024-01-08"


@pytest.mark.parametrize("url", [
    "/api/forecast/Multan", "/api/forecast/Multan/features",
    "/api/analytics/history/Multan", "/api/analytics/statistics/Multan",
])
def test_unknown_city(data, url):
    assert client.get(url).status_code == 404


@pytest.mark.parametrize("error, code", [
    (fs.InsufficientHistoryError("x"), 422),
    (fs.PollutantDataUnavailableError("x"), 422),
    (ws.WeatherUnavailableError("x"), 503),
    (RuntimeError("C:/secret/model.joblib"), 500),
])
def test_forecast_errors(data, monkeypatch, error, code):
    def fail(city):
        raise error

    monkeypatch.setattr(fs, "generate_city_forecast", fail)
    response = client.get("/api/forecast/Lahore")
    assert response.status_code == code
    assert "secret" not in response.text


def test_nan_prediction_is_an_error(data, monkeypatch):
    monkeypatch.setattr(fs, "_predict", lambda features: float("nan"))
    assert client.get("/api/forecast/Lahore").status_code == 500


def test_multi_city_partial_and_total_failure(data, monkeypatch):
    def predict(features):
        if features["city"].iloc[0] == "Quetta":
            raise RuntimeError("boom")
        return 1.0

    monkeypatch.setattr(fs, "_predict", predict)
    response = client.get("/api/forecast/")
    assert response.status_code == 200
    assert (response.json()["succeeded"], response.json()["failed"]) == (4, 1)

    monkeypatch.setattr(fs, "_predict", lambda features: None)
    assert client.get("/api/forecast/").status_code == 503


def test_overview_statistics_compare(data):
    overview = client.get("/api/analytics/overview").json()["cities"]
    assert len(overview) == 5
    assert overview[0]["latest_pm25"] == 29
    stats = client.get("/api/analytics/statistics/Lahore").json()
    assert (stats["mean"], stats["median"], stats["observations"]) == (
        19.5, 19.5, 20)
    assert client.get("/api/analytics/compare").json()["common_days"] == 20


def test_history_filters(data):
    url = "/api/analytics/history/Lahore"
    body = client.get(url + "?start_date=2023-12-21&end_date=2023-12-22")
    assert [r["date"] for r in body.json()["records"]] == [
        "2023-12-21", "2023-12-22"]
    assert client.get(url + "?start_date=2030-01-01").json()["count"] == 0
    for query in ("?start_date=bad",
                  "?start_date=2024-01-02&end_date=2024-01-01"):
        assert client.get(url + query).status_code == 422


@pytest.mark.parametrize("message, code", [
    ("Is smog harmful?", 501), ("   ", 422), ("x" * 2001, 422),
])
def test_assistant(message, code):
    response = client.post("/api/assistant/chat", json={"message": message})
    assert response.status_code == code
