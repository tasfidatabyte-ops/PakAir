import json
import math

import numpy as np
import pandas as pd
import pytest
from sklearn.pipeline import Pipeline

from app import model_predictor as mp

REFERENCE = json.loads(mp.METADATA_PATH.read_text(encoding="utf-8"))["reference"] \
    if mp.METADATA_PATH.is_file() else []


def real_row():
    """A real test-set observation saved by the export script."""
    assert REFERENCE, "No reference rows. Run backend/export_model.py first."
    return pd.DataFrame([REFERENCE[0]["features"]])


def test_artifact_exists():
    assert mp.MODEL_PATH.is_file()


def test_pipeline_loads_once_with_preprocessing():
    model = mp.load_model()
    assert isinstance(model, Pipeline)
    assert list(model.named_steps) == ["preprocessor", "model"]
    assert mp.load_model() is model


def test_valid_input_gives_finite_float():
    result = mp.predict_next_day_pm25(real_row())
    assert isinstance(result, float)
    assert math.isfinite(result) and result >= 0


@pytest.mark.parametrize("saved", REFERENCE, ids=lambda s: s["features"]["city"])
def test_matches_notebook_prediction(saved):
    row = pd.DataFrame([saved["features"]])
    assert mp.predict_next_day_pm25(row) == pytest.approx(
        saved["notebook_prediction"], abs=1e-8)


def test_column_order_does_not_matter():
    row = real_row()
    assert mp.predict_next_day_pm25(row[row.columns[::-1]]) == \
        mp.predict_next_day_pm25(row)


def test_missing_feature_rejected():
    with pytest.raises(ValueError, match="Missing"):
        mp.predict_next_day_pm25(real_row().drop(columns="pm10"))


def test_extra_feature_rejected():
    with pytest.raises(ValueError, match="Unexpected"):
        mp.predict_next_day_pm25(real_row().assign(next_day_pm25=50.0))


def test_misnamed_feature_rejected():
    with pytest.raises(ValueError, match="Wrong columns"):
        mp.predict_next_day_pm25(real_row().rename(columns={"pm10": "PM10"}))


@pytest.mark.parametrize("column, bad_value", [
    ("city", "Multan"),
    ("pm25_t", np.nan),
    ("pm25_t", -1.0),
    ("pm10", np.inf),
    ("co", "high"),
    ("relative_humidity_2m", 140.0),
    ("forecast_month", 13),
    ("forecast_dayofweek", 2.5),
])
def test_bad_values_rejected(column, bad_value):
    row = real_row().astype(object)
    row.loc[0, column] = bad_value
    with pytest.raises(ValueError):
        mp.predict_next_day_pm25(row)


def test_missing_lag_is_imputed():
    row = real_row()
    row.loc[0, "pm25_lag_7"] = np.nan
    assert math.isfinite(mp.predict_next_day_pm25(row))


@pytest.mark.parametrize("rows", [0, 2])
def test_exactly_one_row_required(rows):
    with pytest.raises(ValueError, match="exactly 1 row"):
        mp.predict_next_day_pm25(pd.concat([real_row()] * 2).iloc[:rows])
