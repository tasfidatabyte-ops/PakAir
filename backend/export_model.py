"""One-time export of the fitted pipeline from Notebook 03.

Preferred (notebook kernel still running): call export(rf_pipeline, test_df).
Fallback (kernel lost):                    python backend/export_model.py
The fallback re-runs the notebook's own code, so it fits the model again.
"""
import contextlib
import io
import json
import os
import platform
import warnings
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
import sklearn

BACKEND_DIR = Path(__file__).resolve().parent
NOTEBOOK_PATH = BACKEND_DIR.parent / "notebooks" / "03_feature_engineering_model.ipynb"
MODEL_PATH = BACKEND_DIR / "models" / "pm25_random_forest.joblib"
METADATA_PATH = BACKEND_DIR / "models" / "pm25_random_forest.meta.json"

# Final test results saved in Notebook 03
EXPECTED = {"rows": 873, "mae": 20.8512, "rmse": 37.9407, "r2": 0.8050}


def export(pipeline, test_df):
    """Check the pipeline against the notebook's results, then save it."""
    columns = list(pipeline.feature_names_in_)
    x_test = test_df[columns]
    actual = test_df["next_day_pm25"].to_numpy()
    predicted = pipeline.predict(x_test)

    errors = actual - predicted
    found = {
        "rows": len(test_df),
        "mae": float(np.mean(np.abs(errors))),
        "rmse": float(np.sqrt(np.mean(errors ** 2))),
        "r2": float(1 - np.sum(errors ** 2) / np.sum((actual - actual.mean()) ** 2)),
    }
    for name, expected in EXPECTED.items():
        if abs(found[name] - expected) > 5e-4:
            raise RuntimeError(
                f"Not saved: {name} is {found[name]:.4f}, notebook reported {expected}. "
                "Check the data file, and use the same Python environment as the notebook.")

    # one real test row per city, with the prediction made by the notebook's object
    picked = test_df.groupby("city").head(1).index
    reference = []
    for index in picked:
        row = x_test.loc[[index]]
        features = json.loads(row.to_json(orient="records", double_precision=15))[0]
        reference.append({
            "forecast_date": str(test_df.loc[index, "forecast_date"].date()),
            "features": features,
            "notebook_prediction": float(pipeline.predict(row)[0]),
        })

    MODEL_PATH.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump(pipeline, MODEL_PATH, compress=3)
    versions = {
        "python": platform.python_version(),
        "scikit-learn": sklearn.__version__,
        "numpy": np.__version__,
        "pandas": pd.__version__,
        "joblib": joblib.__version__,
    }
    METADATA_PATH.write_text(json.dumps(
        {"versions": versions, "feature_columns": columns,
         "test_results": found, "reference": reference}, indent=2), encoding="utf-8")

    print(f"Saved {MODEL_PATH} ({MODEL_PATH.stat().st_size / 1e6:.1f} MB)")
    print("Test results:", {k: round(v, 4) for k, v in found.items()})
    print("Add to backend/requirements.txt:")
    for package, version in versions.items():
        if package != "python":
            print(f"  {package}=={version}")


def replay_notebook():
    """Run the notebook's code cells, in memory, until rf_pipeline is fitted."""
    os.environ["MPLBACKEND"] = "Agg"
    notebook = json.loads(NOTEBOOK_PATH.read_text(encoding="utf-8"))
    namespace = {"display": lambda *args, **kwargs: None}
    start_dir = Path.cwd()
    os.chdir(NOTEBOOK_PATH.parent)          # the notebook uses relative paths
    try:
        for cell in notebook["cells"]:
            if cell["cell_type"] != "code":
                continue
            with contextlib.redirect_stdout(io.StringIO()), warnings.catch_warnings():
                warnings.simplefilter("ignore")     # display-only warnings
                exec("".join(cell["source"]), namespace)
            if "rf_pipeline" in namespace:
                return namespace["rf_pipeline"], namespace["test_df"]
    finally:
        os.chdir(start_dir)
    raise RuntimeError("rf_pipeline was not created by the notebook.")


if __name__ == "__main__":
    export(*replay_notebook())
