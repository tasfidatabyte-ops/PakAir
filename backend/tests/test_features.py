"""Tests for the data, weather and feature services (no internet needed)."""

from datetime import date, timedelta

import numpy as np
import pandas as pd
import pytest
import requests

from app.services import data_service as ds
from app.services import feature_service as fs
from app.services import weather_service as ws

START = date(2023, 12, 20)
LAST = START + timedelta(days=19)  # 2024-01-08


def day(offset):
    return START + timedelta(days=offset)


def raw_rows(city="Lahore", offsets=range(20), hours=24, day_first=False):
    """Hourly rows where each day's PM2.5 equals 10 + its offset."""
    fmt = "%d/%m/%Y %H:%M:%S" if day_first else "%Y-%m-%d %H:%M:%S"
    rows = []
    for offset in offsets:
        for hour in range(hours):
            stamp = pd.Timestamp(day(offset)) + pd.Timedelta(hours=hour)
            row = {"datetime": stamp.strftime(fmt), "city": city,
                   ds.PM25_SOURCE: 10.0 + offset}
            row.update({raw: 5.0 for raw in ds.POLLUTANT_SOURCES.values()})
            row.update(temperature_2m=20.0, relative_humidity_2m=50.0,
                       wind_speed_10m=6.0, surface_pressure=980.0,
                       precipitation=0.5)
            rows.append(row)
    return pd.DataFrame(rows)


@pytest.fixture
def use_data(tmp_path, monkeypatch):
    """Point data_service at a temporary CSV."""
    def _use(frame):
        path = tmp_path / "hourly.csv"
        frame.to_csv(path, index=False)
        monkeypatch.setenv(ds.DATA_PATH_ENV, str(path))
        ds.clear_cache()
    yield _use
    ds.clear_cache()


def without(*offsets):
    return raw_rows(offsets=[i for i in range(20) if i not in offsets])


# --- data_service ---------------------------------------------------------

def test_load_and_aggregate(use_data):
    use_data(pd.concat([raw_rows(), raw_rows("Peshawar", day_first=True)]))
    data = ds.load_daily_data()
    assert len(data) == 40
    assert data["precipitation"].iloc[0] == pytest.approx(12.0)
    assert data["date"].max() == pd.Timestamp(LAST)


@pytest.mark.parametrize("hours, kept", [(17, False), (18, True)])
def test_daily_completeness_rule(use_data, hours, kept):
    use_data(pd.concat([raw_rows(offsets=range(19)),
                        raw_rows(offsets=[19], hours=hours)]))
    latest = ds.get_latest_observation("Lahore")["date"]
    assert (latest == pd.Timestamp(LAST)) is kept


def test_history_is_chronological_and_protected(use_data):
    use_data(raw_rows().sample(frac=1, random_state=0))
    history = ds.get_city_history(" lahore ")
    assert history["date"].is_monotonic_increasing
    history.loc[0, "pm25"] = -1
    assert ds.get_city_history("Lahore").loc[0, "pm25"] == 10


@pytest.mark.parametrize("city", ["Multan", "", None])
def test_invalid_city(use_data, city):
    use_data(raw_rows())
    with pytest.raises(ds.CityNotFoundError):
        ds.get_city_history(city)


def test_missing_dataset(tmp_path, monkeypatch):
    monkeypatch.setenv(ds.DATA_PATH_ENV, str(tmp_path / "nope.csv"))
    ds.clear_cache()
    with pytest.raises(ds.DatasetNotFoundError):
        ds.load_daily_data()


# --- features -------------------------------------------------------------

def test_shape_order_lags_and_rolling(use_data):
    use_data(raw_rows())
    features = fs.prepare_forecast_features("Lahore")
    assert list(features.columns) == fs.FEATURE_COLUMNS
    assert len(features) == 1
    row = features.iloc[0]
    assert (row.pm25_t, row.pm25_lag_1, row.pm25_lag_7) == (29, 28, 22)
    assert row.pm25_roll7_past == pytest.approx(25)  # offsets 12..18


def test_calendar_features_cross_new_year(use_data):
    use_data(raw_rows())
    row = fs.prepare_forecast_features("Lahore", date(2023, 12, 31)).iloc[0]
    assert (row.forecast_month, row.forecast_dayofweek,
            row.forecast_dayofyear) == (1, 0, 1)


def test_rolling_allows_two_gaps_not_three(use_data):
    use_data(without(13, 14))
    row = fs.prepare_forecast_features("Lahore").iloc[0]
    assert row.pm25_roll7_past == pytest.approx(10 + (15+16+17+18+12) / 5)
    use_data(without(13, 14, 15))
    with pytest.raises(fs.InsufficientHistoryError):
        fs.prepare_forecast_features("Lahore")


@pytest.mark.parametrize("offset", [18, 12])  # T-1 and T-7
def test_missing_lag_day(use_data, offset):
    use_data(without(offset))
    with pytest.raises(fs.InsufficientHistoryError, match=str(day(offset))):
        fs.prepare_forecast_features("Lahore")


def test_matches_notebook_logic_with_gaps(use_data):
    """Compare against Notebook 03's reindex/shift/rolling code."""
    use_data(without(3, 9, 10, 16))
    history = ds.get_city_history("Lahore").set_index("date")["pm25"]
    grid = history.reindex(pd.date_range(history.index.min(),
                                         history.index.max(), freq="D"))
    expected = pd.DataFrame({
        "pm25_t": grid,
        "pm25_lag_1": grid.shift(1),
        "pm25_lag_7": grid.shift(7),
        "pm25_roll7_past": grid.shift(1).rolling(7, min_periods=5).mean(),
    })
    for issue_date in history.index:
        want = expected.loc[issue_date]
        if want.isna().any():
            with pytest.raises(fs.InsufficientHistoryError):
                fs.prepare_forecast_features("Lahore", issue_date)
        else:
            got = fs.prepare_forecast_features("Lahore", issue_date)
            np.testing.assert_allclose(got[want.index].iloc[0], want)


def test_as_of_after_latest_data_is_rejected(use_data):
    use_data(raw_rows())
    with pytest.raises(fs.InsufficientHistoryError):
        fs.prepare_forecast_features("Lahore", LAST + timedelta(days=1))


def test_missing_pollutant_is_not_substituted(use_data):
    frame = raw_rows()
    frame.loc[frame.index[-24:], "components.co"] = np.nan
    use_data(frame)
    with pytest.raises(fs.PollutantDataUnavailableError, match="co"):
        fs.prepare_forecast_features("Lahore")


def test_missing_weather(use_data, monkeypatch):
    frame = raw_rows()
    frame.loc[frame.index[-24:], "temperature_2m"] = np.nan
    use_data(frame)

    def fail(*args):
        raise ws.WeatherUnavailableError("offline")

    monkeypatch.setattr(ws, "get_daily_weather", fail)
    with pytest.raises(ws.WeatherUnavailableError):
        fs.prepare_forecast_features("Lahore")

    monkeypatch.setattr(ws, "get_daily_weather",
                        lambda *args: dict.fromkeys(ds.WEATHER_COLUMNS, 7.0))
    row = fs.prepare_forecast_features("Lahore").iloc[0]
    assert row.temperature_2m == 7.0      # only the gap is filled
    assert row.wind_speed_10m == 6.0      # dataset value kept


def test_forecast_result_is_labelled_historical(use_data, monkeypatch):
    use_data(raw_rows())
    monkeypatch.setattr(fs, "_predict", lambda features: 42.0)
    result = fs.generate_city_forecast("Lahore")
    assert result["forecast_date"] == "2024-01-09"
    assert result["is_live_forecast"] is False
    assert result["warning"]
    assert result["model_output"] == 42.0


# --- weather_service (mocked HTTP) ----------------------------------------

class FakeResponse:
    def __init__(self, payload):
        self.payload = payload

    def raise_for_status(self):
        pass

    def json(self):
        return self.payload


def weather_payload(hours=24):
    times = pd.date_range("2024-01-08", periods=hours, freq="h")
    hourly = {c: [2.0] * hours for c in ds.WEATHER_COLUMNS}
    hourly["time"] = [t.isoformat() for t in times]
    return {"hourly": hourly}


def test_weather_aggregation(monkeypatch):
    sent = {}

    def fake_get(url, params, timeout):
        sent.update(params)
        return FakeResponse(weather_payload())

    monkeypatch.setattr(ws.requests, "get", fake_get)
    result = ws.get_daily_weather("Lahore", LAST)
    assert result["temperature_2m"] == 2.0
    assert result["precipitation"] == 48.0
    assert sent["timezone"] == "Asia/Karachi"
    assert sent["wind_speed_unit"] == "kmh"


@pytest.mark.parametrize("payload", [{}, weather_payload(hours=10)])
def test_weather_bad_response(monkeypatch, payload):
    monkeypatch.setattr(ws.requests, "get",
                        lambda *a, **k: FakeResponse(payload))
    with pytest.raises(ws.WeatherUnavailableError):
        ws.get_daily_weather("Lahore", LAST)


def test_weather_timeout(monkeypatch):
    def timeout(*args, **kwargs):
        raise requests.Timeout()

    monkeypatch.setattr(ws.requests, "get", timeout)
    with pytest.raises(ws.WeatherUnavailableError):
        ws.get_daily_weather("Lahore", LAST)


def test_future_weather_never_requested(monkeypatch):
    monkeypatch.setattr(ws.requests, "get",
                        lambda *a, **k: pytest.fail("HTTP was called"))
    with pytest.raises(ws.FutureWeatherError):
        ws.get_daily_weather("Lahore", ws.pakistan_today())


# --- real files (skipped if absent) ---------------------------------------

def test_real_data_matches_notebook_outputs(monkeypatch):
    """Numbers below are copied from Notebook 03's saved outputs."""
    if not ds.DEFAULT_DATA_PATH.is_file():
        pytest.skip("Data set 1.csv not present")
    monkeypatch.delenv(ds.DATA_PATH_ENV, raising=False)
    ds.clear_cache()
    data = ds.load_daily_data()
    assert len(data) == 5884
    assert data.groupby("city").size().to_dict() == {
        "Islamabad": 1177, "Karachi": 1176, "Lahore": 1178,
        "Peshawar": 1177, "Quetta": 1176}
    row = fs.prepare_forecast_features("Islamabad", date(2021, 8, 31)).iloc[0]
    got = [row.pm25_t, row.pm25_lag_1, row.pm25_lag_7, row.pm25_roll7_past]
    assert got == pytest.approx([60.99, 53.48, 77.96, 77.64], abs=0.01)


def test_model_predictor_integration(use_data):
    """Real predictor and model, synthetic input: checks the interface."""
    needed = [ds.BACKEND_DIR / "app" / "model_predictor.py",
              ds.BACKEND_DIR / "models" / "pm25_random_forest.joblib"]
    if not all(path.is_file() for path in needed):
        pytest.skip("model_predictor.py or model file not present")
    use_data(raw_rows())
    output = fs.generate_city_forecast("Lahore")["model_output"]
    assert output is not None
    if isinstance(output, (int, float)):
        assert np.isfinite(output) and output >= 0
