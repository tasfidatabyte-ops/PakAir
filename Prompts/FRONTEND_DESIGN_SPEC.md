# PakAir Frontend Design Blueprint
## Backend-Schema-First UI Specification

**Application:** PakAir  
**Tagline:** See the Air. Understand the Future.  
**Descriptor:** Pakistan's Air Quality Intelligence Platform  
**Document purpose:** Define the frontend strictly from the backend response models and endpoints already established for this project.

---

## 1. Scope and implementation rule

This blueprint includes only information and operations confirmed by the current PakAir backend contracts.

The frontend must not invent:
- live monitoring readings or live station feeds;
- monitoring-station locations or station metadata;
- AQI values or AQI categories;
- pollutant-specific endpoints that do not exist;
- forecast horizons or future dates not returned by the API;
- seasonal analytics, histograms, box plots, exports, alerts, notifications, authentication, or user profiles;
- RAG answers, citations, conversation history, or assistant capabilities before their backend contract is implemented.

If an endpoint returns no data, the interface must show an honest empty state. It must not fill the gap with demo values.

## 2. Brand and visual system

### Brand
- Name: **PakAir**
- Tagline: **See the Air. Understand the Future.**
- Descriptor: Pakistan's Air Quality Intelligence Platform.

### Palette
| Token | Hex | Use |
|---|---|---|
| Midnight Navy | `#0B192B` | Main brand, dark backgrounds, strong text |
| Deep Ocean | `#123D52` | Sidebar and dark surfaces |
| Aqua Teal | `#20BFA9` | Primary accent and selected controls |
| Sky Blue | `#3987D9` | Secondary accent |
| Cloud White | `#F4F7FA` | Light page background |
| Slate | `#64748B` | Secondary text |

Environmental status colours must not be used to imply AQI categories because the current backend contract provides PM2.5 concentration, not an AQI calculation or classification.

### Typography
- Headings: Manrope, 600–700.
- Body, labels and numbers: Inter.
- Use tabular numerals for measurements.

### Appearance
- Light theme is the default.
- Dark theme is supported as a visual preference.
- Use restrained borders, consistent spacing, readable charts and accessible contrast.
- Avoid decorative UI that implies unsupported functionality.

---

## 3. Application navigation

The seven planned destinations are retained only where they can be populated by confirmed backend functionality.

1. Overview
2. Air Quality
3. Analytics
4. Forecasts
5. Explore Map — **not implemented in this backend scope**; do not show as a functional destination until a location/map data contract exists.
6. AI Assistant — **not implemented yet**; the current POST endpoint returns HTTP 501 and the exact request/response schema is not confirmed.
7. Data & Methodology — may contain only verified project/model/dataset information; do not imply that this page is populated by a dedicated API.

**Implementation consequence:** The initial working navigation should expose Overview, Analytics and Forecasts. Do not make the Map or AI Assistant look functional. Data & Methodology can be a static documentation page only after its content has been verified by the project owner.

Settings may contain only the implemented theme preference. Do not add account, profile, notification or preference controls without backend/product requirements.

---

## 4. Backend contract inventory

### 4.1 Confirmed analytics endpoints

| Method and path | Purpose |
|---|---|
| `GET /api/analytics/overview` | Summary for supported cities |
| `GET /api/analytics/statistics/{city}` | PM2.5 statistics for one city |
| `GET /api/analytics/compare` | City comparison |
| `GET /api/analytics/history/{city}` | Historical daily records for one city; optional `start_date` and `end_date` filters |

### 4.2 Confirmed forecast endpoints

| Method and path | Purpose |
|---|---|
| `GET /api/forecast/` | Forecast results across supported cities |
| `GET /api/forecast/{city}` | Forecast result for one city |
| `GET /api/forecast/{city}/features` | Model input features for one city |

### 4.3 Assistant endpoint status

| Method and path | Current status |
|---|---|
| `POST /api/assistant/chat` | Placeholder; currently returns HTTP 501 |

Do not build a working chat interface until the assistant request and response contract is finalized and the endpoint is implemented.

### 4.4 General endpoints

| Method and path | Purpose |
|---|---|
| `GET /` | API root information |
| `GET /health` | API health status |

---

## 5. Page specifications

## Page 1 — Overview

**Data source:** `GET /api/analytics/overview`

The `OverviewResponse` contains:
- `unit`
- `cities`

Each `CityOverview` contains:
- `city`
- `latest_pm25`
- `latest_date`
- `daily_records`
- `average_pm25`
- `max_pm25`
- `min_pm25`

### Layout

1. Page heading: **Air Quality Overview**
2. Short explanatory subtitle.
3. City summary cards, one for each city returned by the API.
4. Each city card displays:
   - city name;
   - latest PM2.5 value;
   - unit from the response;
   - latest date;
   - average PM2.5;
   - maximum PM2.5;
   - minimum PM2.5;
   - daily record count.
5. A simple comparison visualization may use the returned `average_pm25` values for the returned cities.

### Rules
- Render the actual cities returned by the API; do not hardcode a city list as data.
- Do not label the latest value as live or real-time.
- Do not derive an AQI category.
- Do not add weather, station, health advice, alert or map widgets.

---

## Page 2 — Air Quality

**Data source:** `GET /api/analytics/history/{city}`

`HistoryResponse` contains:
- `city`
- `count`
- `records`

Each `DailyRecord` contains:
- `date`
- `n_hours`
- `pm25`
- `pm10`
- `no2`
- `so2`
- `co`
- `o3`
- `temperature_2m`
- `relative_humidity_2m`
- `wind_speed_10m`
- `surface_pressure`
- `precipitation`

### Layout

1. City selector using supported city values.
2. Optional start-date and end-date controls corresponding to the endpoint query parameters.
3. Historical daily records table.
4. Historical time-series chart using available record fields.
5. Pollutant selection limited to fields actually returned in `DailyRecord`:
   - `pm25`
   - `pm10`
   - `no2`
   - `so2`
   - `co`
   - `o3`
6. Show `date` and `n_hours` as record context.
7. Show the unit only where it is known from the backend contract or documented dataset metadata. Do not guess a unit for CO or any other field.

### Rules
- The endpoint provides historical daily records, not a live monitoring feed.
- Do not add station selection or station details.
- Do not add pollutant-specific APIs; use the history response.
- Do not assume every pollutant field is populated for every record. Handle null/missing values.

---

## Page 3 — Analytics

### A. City statistics

**Data source:** `GET /api/analytics/statistics/{city}`

`CityStatisticsResponse` contains:
- `city`
- `unit`
- `observations`
- `mean`
- `median`
- `min`
- `max`
- `std`
- `first_date`
- `last_date`

Display these exact statistics:
- Observations
- Mean
- Median
- Minimum
- Maximum
- Standard deviation
- First date
- Last date

### B. City comparison

**Data source:** `GET /api/analytics/compare`

`ComparisonResponse` contains:
- `unit`
- `common_days`
- `cities`

Each `CityComparison` contains:
- `city`
- `observations`
- `mean`
- `median`
- `min`
- `max`
- `std`
- `first_date`
- `last_date`

Display:
- common days;
- city name;
- observations;
- mean;
- median;
- minimum;
- maximum;
- standard deviation;
- first date;
- last date.

A comparison bar chart may use the returned mean values. A comparison table should expose the returned statistics.

### C. Historical records

Use `GET /api/analytics/history/{city}` with optional `start_date` and `end_date` filters for a selected city.

### Rules
- Do not add histograms, box plots, seasonal analytics, monthly aggregations, correlation matrices or custom statistical calculations as promised features unless the backend explicitly supports or the frontend is deliberately scoped to calculate them from returned records.
- The initial implementation should display the statistics and comparison fields returned by the API.
- Date filters belong to the history endpoint; do not imply that the statistics or compare endpoints accept date filters unless verified in their router definitions.

---

## Page 4 — Forecasts

### A. All-city forecasts

**Data source:** `GET /api/forecast/`

`AllForecastsResponse` contains:
- `succeeded`
- `failed`
- `results`

Each `CityForecastResult` contains:
- `city`
- `status`
- `forecast`
- `error`

`status` is `success` or `error`.

When `forecast` is present, `ForecastResponse` contains:
- `city`
- `data_as_of`
- `forecast_date`
- `is_live_forecast`
- `warning` (nullable)
- `weather_source`
- `prediction`

`weather_source` is `dataset` or `dataset+open-meteo`.

When `error` is present, `ForecastError` contains:
- `code`
- `detail`

### B. Single-city forecast

**Data source:** `GET /api/forecast/{city}`

Display the fields returned in `ForecastResponse`:
- City
- Prediction
- Forecast date
- Data as-of date
- Live-forecast boolean
- Warning, when present
- Weather source

### C. Model features

**Data source:** `GET /api/forecast/{city}/features`

`ForecastFeaturesResponse` contains:
- `city`
- `data_as_of`
- `features`

`features` is `ModelFeatures`, containing:
- `city`
- `pm25_t`
- `pm25_lag_1`
- `pm25_lag_7`
- `pm25_roll7_past`
- `forecast_month`
- `forecast_dayofweek`
- `forecast_dayofyear`
- `pm10`
- `no2`
- `so2`
- `co`
- `o3`
- `temperature_2m`
- `relative_humidity_2m`
- `wind_speed_10m`
- `surface_pressure`
- `precipitation`

The feature response may be shown in a clearly labelled technical details section. Do not imply that these values are independent live sensor readings.

### Forecast integrity rule

The currently documented dataset ends on **2024-11-30**. The known example output has:
- `data_as_of`: `2024-11-30`
- `forecast_date`: `2024-12-01`
- `is_live_forecast`: `false`
- warning: `Historical estimate from data up to 2024-11-30; not a forecast for tomorrow.`

The interface must show the API's `warning`, `is_live_forecast`, `data_as_of` and `forecast_date` prominently. Never label this output as tomorrow's live forecast.

### Rules
- Do not add a forecast horizon selector unless the API supports it.
- Do not add prediction confidence intervals unless returned by the backend.
- Do not add forecast charts beyond what the available response data can substantiate.
- Do not fabricate model metrics such as MAE or RMSE on this page unless a confirmed endpoint supplies them.

---

## Page 5 — Explore Map

**Not supported by the confirmed backend contracts.**

There is no confirmed endpoint or schema for:
- geographical coordinates;
- monitoring station locations;
- station metadata;
- map markers;
- geospatial pollutant readings.

Therefore, do not implement a functional map or show invented markers. Keep this page out of the initial working navigation until a real data contract is added.

---

## Page 6 — AI Assistant

**Not ready for frontend integration.**

The current `POST /api/assistant/chat` endpoint returns HTTP 501. The exact `ChatRequest` and `ChatResponse` contract is not confirmed in the available schema information.

Do not implement a working chatbot, suggested prompts, citations, conversation history or source panels yet. Add this page only after the RAG endpoint is implemented and its actual request/response schemas are available.

---

## Page 7 — Data & Methodology

No dedicated endpoint is confirmed for this page.

It may be implemented later as a static documentation page using content verified by the project owner. Do not present unverified data-source names, model details, AQI thresholds or methodology claims.

---

## 6. Shared components

Build only reusable components needed by the confirmed pages:

- `AppLayout`
- `Sidebar`
- `Header`
- `PageHeader`
- `CitySelector`
- `DateRangeFilter`
- `MetricCard`
- `StatisticsTable`
- `HistoryTable`
- `TimeSeriesChart`
- `CityComparisonChart`
- `LoadingState`
- `ErrorState`
- `EmptyState`
- `DataDateLabel`
- `ThemeProvider` / theme control

Do not create unused UI for unsupported features.

---

## 7. Data handling and API integration

### API base URL

Use an environment variable:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

### API service responsibilities

- Centralize the base URL and HTTP configuration.
- Keep endpoint functions in service modules.
- Type API responses to match the backend Pydantic models.
- Handle request failures and non-success HTTP responses.
- Represent nullable fields and per-city forecast errors correctly.
- Avoid duplicating API calls in unrelated components.

### Required UI states

Every API-driven page must support:
1. Loading.
2. Successful data.
3. Empty data.
4. API error.

Show dates and units from the response. Never silently substitute hardcoded values.

---

## 8. Suggested frontend folder structure

```text
frontend/
├── public/
│   ├── logo.svg
│   └── favicon.svg
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── layout/
│   │   │   ├── AppLayout.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   └── Header.tsx
│   │   ├── common/
│   │   │   ├── PageHeader.tsx
│   │   │   ├── MetricCard.tsx
│   │   │   ├── LoadingState.tsx
│   │   │   ├── ErrorState.tsx
│   │   │   └── EmptyState.tsx
│   │   ├── charts/
│   │   └── tables/
│   ├── pages/
│   │   ├── Overview.tsx
│   │   ├── AirQuality.tsx
│   │   ├── Analytics.tsx
│   │   └── Forecasts.tsx
│   ├── services/
│   │   ├── api.ts
│   │   ├── analytics.ts
│   │   └── forecast.ts
│   ├── types/
│   │   ├── analytics.ts
│   │   └── forecast.ts
│   ├── contexts/
│   │   └── ThemeContext.tsx
│   ├── hooks/
│   ├── utils/
│   ├── styles/
│   │   └── globals.css
│   ├── App.tsx
│   └── main.tsx
├── .env
├── package.json
└── vite.config.ts
```

This is a suggested structure, not an instruction to overwrite an existing frontend. Inspect the current repository before creating or changing files.

---

## 9. Initial navigation recommendation

For the first working frontend release, use these destinations:

1. Overview
2. Air Quality
3. Analytics
4. Forecasts

Do not show Explore Map or AI Assistant as functional pages yet. Data & Methodology should wait until its content is verified. The seven-item navigation can be revisited when the backend actually supports the additional features.

---

## 10. Acceptance checklist

- [ ] Frontend fields match backend response fields.
- [ ] No invented API endpoints.
- [ ] No mock measurements in the real application.
- [ ] No live-data claim without live data.
- [ ] No AQI classification without a documented AQI calculation.
- [ ] Overview renders returned city summaries.
- [ ] Air Quality renders historical daily records and supported fields.
- [ ] Analytics renders city statistics and comparison results.
- [ ] Forecasts display the actual forecast response and warning fields.
- [ ] Per-city forecast errors are handled.
- [ ] Loading, empty and error states exist.
- [ ] Light and dark themes are readable.
- [ ] Mobile and desktop layouts work.
- [ ] Existing backend files and routes remain unchanged during frontend setup.

---

## 11. Known contract gaps to resolve before adding more pages

1. Confirm the exact `ChatRequest` and `ChatResponse` models after RAG implementation.
2. Add a map/location contract only if a map is genuinely required.
3. Confirm any future model-performance endpoint before displaying evaluation metrics in the frontend.
4. Confirm units and nullability from the actual Pydantic definitions and dataset documentation before labelling every pollutant field.

**Final rule for the coding agent:** Treat the current backend schemas and router implementations as the source of truth. If a requested UI element needs a field or endpoint that does not exist, do not invent it. Omit the element and report the missing backend contract.
