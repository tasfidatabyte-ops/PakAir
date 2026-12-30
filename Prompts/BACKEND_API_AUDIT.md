# PakAir Backend API Audit

## 1. Scope, method and limits

**Files reviewed:** `main.py`, `schemas.py`, `analytics.py`, `forecast.py`, `assistant.py`, `http.py`, `model_predictor.py`, `FRONTEND_DESIGN_SPEC.md`.

**Method:** Static reading, plus a temporary harness that ran the real routers, `main.py`, `schemas.py` and `http.py` on FastAPI 0.170.6. The three missing service modules were replaced by stubs with synthetic values, only to exercise HTTP behaviour. No uploaded file was changed, and no stub data belongs in the frontend.

**Not uploaded, so not verified:**

| Missing | What cannot be confirmed |
|---|---|
| `app/services/data_service.py` | City names, city-name matching (case, spelling), the 404 message, `POLLUTANT_COLUMNS`, `WEATHER_COLUMNS`, dataset date range, gaps, size |
| `app/services/feature_service.py` | The keys and values of a forecast; how `data_as_of`, `forecast_date`, `is_live_forecast`, `warning`, `weather_source` are computed; when `FeatureError` is raised |
| `app/services/weather_service.py` | The forecast city list (`CITY_COORDINATES`), weather fallback behaviour |
| Dataset, model files, `requirements.txt`, `.env` | Real values, installed versions, deployed CORS origins |

**Status key used below:** "Implemented" means the route and its logic exist in the uploaded code. "Usable" also depends on the missing modules, data and model. You report that initial backend testing passed; I could not repeat that with your data.

## 2. Important: schemas are not enforced on data routes

The analytics and forecast routers are annotated `-> dict[str, Any]` and do not set `response_model`. `main.py` imports only `ErrorResponse`, `HealthResponse` and `RootResponse` from `schemas.py`.

- The other models in `schemas.py` describe the intended shapes but never validate or filter them.
- `/openapi.json` and `/docs` show these responses as untyped objects, so TypeScript types cannot be generated from them. Write them by hand.
- Extra keys returned by a service pass straight through to the client.
- Analytics output, run through the real router code with stub data, validated against the matching models.

## 3. Endpoint inventory

| # | Method | Exact route | Input | Response model | Status |
|---|---|---|---|---|---|
| 1 | GET | `/` | none | `RootResponse` (enforced) | Implemented |
| 2 | GET | `/health` | none | `HealthResponse` (enforced) | Implemented; liveness only |
| 3 | GET | `/api/analytics/overview` | none | `OverviewResponse` | Implemented |
| 4 | GET | `/api/analytics/statistics/{city}` | path `city` (required) | `CityStatisticsResponse` | Implemented |
| 5 | GET | `/api/analytics/compare` | none | `ComparisonResponse` | Implemented |
| 6 | GET | `/api/analytics/history/{city}` | path `city`; query `start_date`, `end_date` (optional) | `HistoryResponse` | Implemented |
| 7 | GET | `/api/forecast/` | none | `AllForecastsResponse` | Implemented |
| 8 | GET | `/api/forecast/{city}` | path `city` | `ForecastResponse` | Implemented; fields come from unreviewed service |
| 9 | GET | `/api/forecast/{city}/features` | path `city` | `ForecastFeaturesResponse` | Implemented; one failure case (section 5.9) |
| 10 | POST | `/api/assistant/chat` | body `{ "message": string }` | none | **Placeholder, always 501 for valid input** |

FastAPI also serves `/docs`, `/redoc`, `/openapi.json` and `/docs/oauth2-redirect`.

No GET route takes a request body. No route requires authentication.

## 4. Errors

### Shapes

```json
{ "detail": "readable message" }
{ "detail": [ { "type": "...", "loc": ["query","start_date"], "msg": "...", "input": "..." } ] }
```

The first is used by application errors. The second is FastAPI's validation error (status 422), where `detail` is an **array**, not the string that `ErrorResponse` declares.

`GET /api/forecast/` is the exception: its 503 has neither shape (section 5.7).

### Mapping in `http.py`

| Cause | Status | `detail` |
|---|---|---|
| `CityNotFoundError` | 404 | text of the exception |
| `FeatureError` | 422 | text of the exception |
| `WeatherError` | 503 | `Weather data is unavailable.` |
| `DataError` | 503 | `Historical data is unavailable.` |
| Anything else | 500 | `The request could not be completed.` |

Unexpected errors outside these handlers are caught by middleware in `main.py` and return the same 500 message.

## 5. Endpoint details

### 5.1 `GET /`
| Field | Type | Nullable |
|---|---|---|
| `message` | string (`"Hawa Watch API is running."`) | no |
| `version` | string (`"1.0.0"`) | no |
| `docs` | string (`"/docs"`) | no |

### 5.2 `GET /health`
`{ "status": "ok" }`. It does not check the model, dataset or weather API. Do not present it as overall system health.

### 5.3 `GET /api/analytics/overview`
Top level: `unit: string` (`"µg/m³"`), `cities: CityOverview[]`.

| `CityOverview` field | Type | Nullable | Meaning |
|---|---|---|---|
| `city` | string | no | |
| `latest_pm25` | number | yes | Last non-missing daily PM2.5 |
| `latest_date` | date string | yes | Date of the last valid PM2.5, not necessarily the last row |
| `daily_records` | integer | no | All rows, including rows with no PM2.5 |
| `average_pm25` | number | yes | Mean over that city's own record |
| `max_pm25` | number | yes | |
| `min_pm25` | number | yes | |

Cities come from a pandas group-by (alphabetical order). Errors: 503, 500. No `first_date` is returned.

### 5.4 `GET /api/analytics/statistics/{city}`
| Field | Type | Nullable |
|---|---|---|
| `city` | string | no |
| `unit` | string | no |
| `observations` | integer (days with PM2.5) | no |
| `mean`, `median`, `min`, `max` | number | yes |
| `std` | number (sample, ddof=1) | yes, including when there is only one observation |
| `first_date`, `last_date` | date string | yes |

No date filters. Errors: 404, 503, 500.

### 5.5 `GET /api/analytics/compare`
Top level: `unit: string`, `common_days: integer`, `cities: CityComparison[]`.

`CityComparison`: `city` plus `observations`, `mean`, `median`, `min`, `max`, `std`, `first_date`, `last_date` (types as 5.4).

- Only dates on which **every** city has PM2.5 are used.
- As a result, every city's `observations` equals `common_days`, and all share the same `first_date` and `last_date`.
- Sorted by `mean`, highest first.
- If `common_days` is 0, the statistics are null.
- Its numbers can differ from `/overview` and `/statistics`, which use each city's own dates.

No parameters. Errors: 503, 500.

### 5.6 `GET /api/analytics/history/{city}`
| Query | Type | Required | Rule |
|---|---|---|---|
| `start_date` | `YYYY-MM-DD` | no | inclusive |
| `end_date` | `YYYY-MM-DD` | no | inclusive |

Top level: `city: string`, `count: integer`, `records: DailyRecord[]` (documented as oldest first).

| `DailyRecord` field | Type | Nullable | Unit documented in code |
|---|---|---|---|
| `date` | date string | no | |
| `n_hours` | integer | no | hourly PM2.5 readings used |
| `pm25` | number | yes | µg/m³ (mean) |
| `pm10`, `no2`, `so2`, `co`, `o3` | number | yes | **none** |
| `temperature_2m` | number | yes | °C (mean) |
| `relative_humidity_2m` | number | yes | % (mean) |
| `wind_speed_10m` | number | yes | km/h (mean) |
| `surface_pressure` | number | yes | hPa (mean) |
| `precipitation` | number | yes | mm (total) |

- There is no `unit` field and no pagination.
- The pollutant and weather keys are built from two constants in the missing `data_service.py`. They are expected to match the schema (the model's feature list uses the same names), but confirm with one real call.
- A range with no rows returns 200 with `count: 0`.
- Errors: 422 (string detail if start is after end; array detail if a date is malformed), 404, 503, 500.

### 5.7 `GET /api/forecast/` (keep the trailing slash)
Without the slash the server answers 307.

| Field | Type |
|---|---|
| `succeeded` | integer |
| `failed` | integer |
| `results` | `CityForecastResult[]` |

| Result field | Success entry | Error entry |
|---|---|---|
| `city` | present | present |
| `status` | `"success"` | `"error"` |
| `forecast` | `ForecastResponse` | **key absent** |
| `error` | **key absent** | `{ code: integer, detail: string }` |

- Partial failure returns **200**.
- Total failure returns **503 with this same body**. Axios rejects it by default, which would discard the per-city reasons.
- Cities are the keys of `weather_service.CITY_COORDINATES`.

### 5.8 `GET /api/forecast/{city}`
| Field | Type | Nullable |
|---|---|---|
| `city` | string | no |
| `data_as_of` | date string | no |
| `forecast_date` | date string | no |
| `is_live_forecast` | boolean | no |
| `warning` | string | yes |
| `weather_source` | `"dataset"` or `"dataset+open-meteo"` | no |
| `prediction` | number ≥ 0, mean PM2.5 (µg/m³) | no |

The router only renames `model_output` to `prediction`. All other keys come from `generate_city_forecast()`, which was not uploaded. The table is the schema's declaration. No unit field, confidence interval or model metric exists. Errors: 404, 422, 503, 500.

### 5.9 `GET /api/forecast/{city}/features`
Top level: `city`, `data_as_of` (latest observed date), `features`.

`features` (18 keys): `city`, `pm25_t`, `pm25_lag_1`, `pm25_lag_7`, `pm25_roll7_past`, `forecast_month`, `forecast_dayofweek` (Monday = 0), `forecast_dayofyear`, `pm10`, `no2`, `so2`, `co`, `o3`, `temperature_2m`, `relative_humidity_2m`, `wind_speed_10m`, `surface_pressure`, `precipitation`.

**Failure case:** `model_predictor.py` allows `pm25_lag_1`, `pm25_lag_7` and `pm25_roll7_past` to be missing, and `schemas.py` types them as non-null. The route's `jsonable()` rejects NaN, so if one is missing this endpoint returns **500**. Reproduced in the harness with a stubbed NaN. Whether real data triggers it depends on `feature_service.py`. The forecast endpoint itself may still succeed.

Errors: 404, 422, 503, 500.

### 5.10 `POST /api/assistant/chat`
`ChatRequest` is defined in `assistant.py`: `message`, a required string, whitespace stripped, 1 to 2000 characters.

- Valid input: 501 `The RAG assistant is not configured yet.`
- Invalid input: 422 (array detail).
- No response model, retrieval, LLM call, citations or history exist.

## 6. Application configuration

| Setting | Value | Effect on frontend |
|---|---|---|
| Allowed origins (default) | `localhost` and `127.0.0.1` on ports 5173 and 3000 | Port 5174 (Vite's fallback) and 4173 (`vite preview`) are blocked |
| Override | `HAWAWATCH_CORS_ORIGINS`, comma-separated | Needed for deployment |
| Allowed methods | GET, POST | |
| Allowed headers | `Content-Type` | Adding `Authorization` or custom headers fails preflight |
| Run command (from `main.py`) | `python -m uvicorn app.main:app --reload` in `backend/` | |

The API calls itself "Hawa Watch"; the product is PakAir. Do not render the root `message` in the UI.

## 7. Blueprint audit: every proposed item

**S** = Supported, **P** = Partially supported, **N** = Not supported, **F** = Frontend only.

### Navigation and shell
| Item | Class | Note |
|---|---|---|
| Overview, Air Quality, Analytics, Forecasts | S | |
| Explore Map | N | No route returns coordinates, stations or markers. `CITY_COORDINATES` exists inside a service but is not exposed |
| AI Assistant | N | Route returns 501 |
| Data & Methodology | F | Static text only; content not yet verified |
| Theme preference / Settings | F | A header toggle is enough; no Settings page |
| Sidebar, header, page header, brand | F | |
| Light and dark themes | F | |

### Overview
| Item | Class | Note |
|---|---|---|
| Heading and subtitle | F | |
| City cards: name, latest, date, average, max, min, record count, unit | S | |
| Average PM2.5 comparison chart | P | Cities may cover different periods; label it, or use `/compare` |
| Live or real-time label | N | Data is historical |

### Air Quality
| Item | Class | Note |
|---|---|---|
| City selector | P | No city-list route; derive from `/overview` |
| Start and end date filters | S | Server-side |
| Records table, `n_hours` | S | |
| Time-series chart, pollutant selector | S | Client renders returned fields |
| Weather values | S | Listed in the schema; show as table columns |
| Units for `pm10`, `no2`, `so2`, `co`, `o3` | N | Not documented anywhere in the uploaded code |
| Station selection | N | No station data |

### Analytics
| Item | Class | Note |
|---|---|---|
| Eight city statistics | S | |
| Comparison table, common days, mean bar chart | S | |
| Historical records section | S | Duplicates Air Quality; remove |
| Date filters for statistics or comparison | N | Routes accept none |
| Histograms, box plots, seasonal, monthly, correlation | N | No endpoint; excluded |

### Forecasts
| Item | Class | Note |
|---|---|---|
| All-city results, succeeded and failed counts, per-city errors | S | Handle omitted keys and the 503 body |
| Single-city fields and warning | S | Values depend on the unreviewed service |
| Model features section | P | Can return 500 when a lag value is missing |
| Horizon selector, confidence interval, MAE/RMSE, forecast chart | N | No such fields or parameters |

### Components and behaviour
| Item | Class |
|---|---|
| `AppLayout`, `Sidebar`, `Header`, `PageHeader`, `ThemeProvider`, `LoadingState`, `ErrorState`, `EmptyState` | F |
| `CitySelector`, `DateRangeFilter`, `MetricCard`, `StatisticsTable`, `HistoryTable`, `TimeSeriesChart`, `CityComparisonChart`, `DataDateLabel` | S (presentation of supported data) |
| `VITE_API_BASE_URL`, service modules, types | F |
| Export, alerts, notifications, login, profiles, chat history, citations | N |
