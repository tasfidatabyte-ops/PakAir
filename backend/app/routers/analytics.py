"""Read-only PM2.5 analytics over the daily table."""

from datetime import date
from typing import Any

import pandas as pd
from fastapi import APIRouter, HTTPException

from app.services import data_service
from app.utils.http import to_http_error

router = APIRouter(prefix="/api/analytics", tags=["Analytics"])


def _number(value: Any) -> float | None:
    """NaN, missing and infinite values become JSON null."""
    if pd.isna(value) or abs(value) == float("inf"):
        return None
    return float(value)


def _stats(values: pd.Series) -> dict[str, Any]:
    """Statistics for a date-indexed PM2.5 series."""
    values = values.replace([float("inf"), float("-inf")], float("nan"))
    values = values.dropna().sort_index()
    empty = values.empty
    return {
        "observations": int(values.count()),
        "mean": _number(values.mean()),
        "median": _number(values.median()),
        "min": _number(values.min()),
        "max": _number(values.max()),
        "std": _number(values.std()),  # sample std (ddof=1)
        "first_date": None if empty else values.index[0].date().isoformat(),
        "last_date": None if empty else values.index[-1].date().isoformat(),
    }


def _history(city: str) -> pd.DataFrame:
    try:
        return data_service.get_city_history(city)
    except Exception as exc:
        raise to_http_error(exc) from exc


def _all_data() -> pd.DataFrame:
    try:
        return data_service.load_daily_data()
    except Exception as exc:
        raise to_http_error(exc) from exc


@router.get("/overview", summary="Summary for every city")
def overview() -> dict[str, Any]:
    cities = []
    for city, rows in _all_data().groupby("city"):
        series = rows.set_index("date")["pm25"]
        stats = _stats(series)
        valid = series.dropna().sort_index()
        cities.append({
            "city": city,
            "latest_pm25": None if valid.empty else _number(valid.iloc[-1]),
            "latest_date": stats["last_date"],
            "daily_records": len(rows),
            "average_pm25": stats["mean"],
            "max_pm25": stats["max"],
            "min_pm25": stats["min"],
        })
    return {"unit": "µg/m³", "cities": cities}


@router.get("/history/{city}", summary="Daily history of one city")
def history(
    city: str,
    start_date: date | None = None,
    end_date: date | None = None,
) -> dict[str, Any]:
    """Dates are inclusive, format YYYY-MM-DD."""
    if start_date and end_date and start_date > end_date:
        raise HTTPException(422, "start_date must not be after end_date.")
    frame = _history(city)
    name = frame["city"].iloc[0]
    days = frame["date"].dt.date
    if start_date:
        frame = frame[days >= start_date]
    if end_date:
        frame = frame[frame["date"].dt.date <= end_date]

    columns = ("pm25", *data_service.POLLUTANT_COLUMNS,
               *data_service.WEATHER_COLUMNS)
    records = [
        {"date": row["date"].date().isoformat(),
         "n_hours": int(row["n_hours"]),
         **{column: _number(row[column]) for column in columns}}
        for row in frame.to_dict(orient="records")
    ]
    return {"city": name, "count": len(records), "records": records}


@router.get("/statistics/{city}", summary="PM2.5 statistics of one city")
def statistics(city: str) -> dict[str, Any]:
    frame = _history(city)
    return {"city": frame["city"].iloc[0], "unit": "µg/m³",
            **_stats(frame.set_index("date")["pm25"])}


@router.get("/compare", summary="Compare cities on shared dates")
def compare() -> dict[str, Any]:
    """Only dates that every city has are used, so the basis is equal."""
    table = _all_data().pivot(index="date", columns="city", values="pm25")
    table = table.replace(
        [float("inf"), float("-inf")], float("nan")
    ).dropna()
    cities = [{"city": city, **_stats(table[city])} for city in table]
    cities.sort(key=lambda item: item["mean"] or 0, reverse=True)
    return {"unit": "µg/m³", "common_days": len(table), "cities": cities}
