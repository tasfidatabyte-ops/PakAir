# PakAir --- Complete Frontend Build Master Prompt for Antigravity

## 0. Mission: build the complete frontend in one execution

You are the senior frontend engineer responsible for delivering the
complete, working **PakAir** frontend.

Your task is to create the **entire `frontend/` project folder at
once**. Do not stop after scaffolding, do not deliver only a plan, do
not ask me to approve each phase, and do not leave the main pages or
integrations for a later session. Inspect the available project and
reference materials, implement the complete agreed frontend, run the
available checks, fix issues, and leave a finished folder that can be
zipped and transferred to another computer.

The user will copy the finished `frontend/` folder into their existing
project directory and connect it to the already-built FastAPI backend.
The folder must therefore be self-contained, complete, and portable.

**Primary deliverable:** a complete `frontend/` directory containing all
source files, configuration, dependencies declaration, assets that are
available, and setup instructions.

**Do not claim the project is fully tested if you could not run it.**
Clearly report what was actually run and any remaining issue. Do not
hide errors or replace real integrations with mock data.

------------------------------------------------------------------------

## 1. Reference documents --- mandatory reading before coding

Two reference documents are expected to be available in the workspace or
uploaded with this prompt:

1.  **Backend audit document** --- likely named something similar to
    `PakAir Backend API Audit.md`, `backend_audit.md`, or
    `Backend Audit.md`.
2.  **Final frontend design specification** --- likely named something
    similar to `FRONTEND_DESIGN_SPEC.md`, `Frontend Design Final.md`, or
    `frontend_final_spec.md`.

The exact filenames may differ. Search the available workspace, attached
files, and project files for the two documents. Identify them by their
**contents**, not filename alone.

### Required procedure

-   Read both documents fully before implementing.
-   Treat the backend audit as the authority for actual backend endpoint
    behaviour, response shapes, errors, limitations, and known
    uncertainties.
-   Treat the final frontend design specification as the authority for
    the agreed product scope, UI, routes, components, visual design,
    responsive behaviour, and frontend interactions.
-   Where the documents appear to conflict, do not silently invent a
    resolution. Prefer actual backend behaviour for API integration and
    the final frontend specification for product/UI decisions. Record
    any unresolved conflict in the final report.
-   Do not create fake API fields or assume an endpoint behaves
    differently from the audit.
-   Do not ask the user to re-upload a document if it is already present
    in the workspace. If one cannot be found, continue only as far as
    the available evidence safely permits and report exactly which
    reference is missing. Never fabricate its contents.

### Logo asset

The user will also provide an image of the **PakAir logo**. Search
uploaded assets and workspace files for it. Use the actual supplied logo
in the frontend wherever appropriate, especially in the sidebar/header
or brand area.

-   Preserve the logo's original proportions.
-   Do not redraw, replace, recolour, distort, or add text to it unless
    the user explicitly requests this.
-   Use a sensible asset filename such as `pakair-logo.png` while
    preserving the image itself.
-   If the logo is not available, create a clean logo placeholder area
    using the PakAir wordmark in text, and explain that the actual logo
    can be dropped into the designated asset location later. Do not
    invent a logo image.

------------------------------------------------------------------------

## 2. Existing project and backend protection

The existing project is known to have a backend folder:

``` text
Hawa Wactch/
├── backend/
└── ...
```

The project directory spelling may be unusual. Do not rename it.

### Strict protection rules

-   Create or complete only the `frontend/` directory.
-   Do not modify, rename, move, delete, or overwrite any backend files.
-   Do not change FastAPI routes, schemas, services, model files,
    datasets, CORS settings, or backend environment variables.
-   Do not create a second backend.
-   Do not place frontend source files inside `backend/`.
-   Do not assume the backend is running during the build.
-   Do not change API response expectations to make the frontend easier.
-   Do not overwrite an existing frontend project without first
    inspecting it. If a `frontend/` directory already exists, inspect it
    and preserve useful existing work while completing the required
    implementation.

The backend is a FastAPI application. It is normally started from the
`backend/` directory with:

``` powershell
python -m uvicorn app.main:app --reload
```

The frontend development server must use port **5173** so that it
matches the known default backend CORS configuration.

------------------------------------------------------------------------

## 3. Product identity and purpose

### Product name

**PakAir**

### Tagline

**See the Air. Understand the Future.**

### Descriptor

**Pakistan's Air Quality Intelligence Platform**

### Product purpose

PakAir is a Pakistan-focused air-quality intelligence dashboard. It
helps users:

-   View historical PM2.5 summaries across supported Pakistani cities.
-   Explore historical daily air-quality and available weather
    observations.
-   Understand statistical patterns in the available data.
-   Compare cities over the same shared dates.
-   View next-day model forecasts returned by the backend.
-   Inspect the input feature values used by the forecasting model.

The frontend is a data-driven dashboard, not a live sensor network. It
must accurately distinguish historical data from a forecast and must not
imply capabilities that the backend does not provide.

### Supported cities

The backend supports these five cities:

-   Islamabad
-   Karachi
-   Lahore
-   Peshawar
-   Quetta

Use the exact city strings returned by the API. Do not invent alternate
spellings or add unsupported cities.

------------------------------------------------------------------------

## 4. Technology stack

Use a modern, maintainable React + TypeScript frontend.

Required stack:

-   React
-   TypeScript
-   Vite
-   Tailwind CSS (use a compatible current setup; prefer the Vite plugin
    setup for Tailwind v4 if the installed versions support it)
-   React Router
-   Axios
-   Recharts
-   Lucide React icons

Use stable, mutually compatible package versions. Include all required
dependencies and development dependencies in `package.json`.

Do not use a paid UI library or require a paid service. Do not require a
database, authentication provider, external API key, or cloud service.

Use clear, reusable components and sensible separation of concerns.
Avoid unnecessary complexity and overengineering.

------------------------------------------------------------------------

## 5. Required folder structure

Build a complete, organized structure similar to the following. You may
add small supporting files when they are genuinely needed, but do not
omit the required responsibilities.

``` text
frontend/
├── public/
│   └── (public static assets if needed)
├── src/
│   ├── assets/
│   │   └── pakair-logo.(original supplied extension)
│   ├── components/
│   │   ├── ui/
│   │   ├── layout/
│   │   ├── common/
│   │   ├── charts/
│   │   ├── tables/
│   │   └── forecast/
│   ├── pages/
│   │   ├── OverviewPage.tsx
│   │   ├── AirQualityPage.tsx
│   │   ├── AnalyticsPage.tsx
│   │   └── ForecastsPage.tsx
│   ├── services/
│   │   └── api.ts
│   ├── types/
│   │   └── api.ts
│   ├── contexts/
│   │   └── ThemeContext.tsx
│   ├── hooks/
│   │   └── useApi.ts
│   ├── lib/
│   │   ├── utils.ts
│   │   └── formatters.ts
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── .env
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── package-lock.json
├── tsconfig.json
├── tsconfig.app.json (if generated by selected Vite template)
├── tsconfig.node.json (if generated by selected Vite template)
├── vite.config.ts
└── README.md
```

The final folder must contain every file required to install, run, and
build the frontend. Do not leave empty placeholder modules that are
imported by the application. Do not leave TODO comments for essential
functionality.

------------------------------------------------------------------------

## 6. Brand design system

Create a professional, scientific, modern, minimal, and trustworthy
interface. It should feel like a polished environmental data platform,
not a generic admin template.

### Brand palette

Use these core colours consistently:

  -----------------------------------------------------------------------
  Token                   Hex                     Intended use
  ----------------------- ----------------------- -----------------------
  Midnight Navy           `#0B192B`               Primary brand, dark
                                                  backgrounds, strong
                                                  text

  Deep Ocean              `#123D52`               Sidebar, elevated
                                                  surfaces

  Aqua Teal               `#20BFA9`               Primary accent and
                                                  selected states

  Sky Blue                `#3987D9`               Secondary accent and
                                                  data visualisation

  Cloud White             `#F4F7FA`               Light page background

  Slate                   `#64748B`               Secondary text and
                                                  muted labels

  Dark Teal               `#0F766E`               Accessible text/line
                                                  accent on light
                                                  surfaces
  -----------------------------------------------------------------------

Use CSS variables/design tokens so the theme is consistent and easy to
maintain.

### Typography

-   Use **Manrope** for headings where practical.
-   Use **Inter** for body text and interface labels where practical.
-   Provide sensible system-font fallbacks.
-   Maintain a clear hierarchy between page titles, section headings,
    metric values, labels, helper text, and table content.

### Visual principles

-   Spacious, aligned layouts with consistent spacing.
-   Subtle borders and restrained shadows.
-   Rounded cards, but avoid excessive pill shapes.
-   Clear chart labels, legends, tooltips, units, and date ranges.
-   Strong contrast and readable small text.
-   Use icons consistently and do not use emojis as interface icons.
-   Avoid excessive gradients, glowing effects, glassmorphism, noisy
    backgrounds, and unnecessary animation.
-   Use animation only for subtle transitions and loading feedback.
-   The dashboard must look professional on a laptop and remain usable
    on smaller screens.

### Theme

-   Light theme is the default.
-   Provide a working dark theme toggle in the header.
-   Support system preference only if it can be implemented cleanly
    without complicating the default behaviour.
-   Persist the user's chosen theme in `localStorage`.
-   Wrap localStorage access in `try/catch` so storage restrictions do
    not break the app.
-   Apply the dark theme through a class on the document root.
-   Ensure all cards, tables, menus, charts, borders, text, and controls
    remain readable in both themes.

### AQI and health-colour restriction

The backend does not provide an AQI value or a verified AQI category.
Therefore:

-   Do not calculate or display AQI.
-   Do not label PM2.5 as AQI.
-   Do not apply green/yellow/orange/red AQI category colours.
-   Do not invent health categories, warnings, or medical advice.
-   Use neutral brand colours for data visualisation.

------------------------------------------------------------------------

## 7. Navigation and routes

Build exactly four primary navigation items:

  Navigation label   Route            Icon
  ------------------ ---------------- -------------------
  Overview           `/`              `LayoutDashboard`
  Air Quality        `/air-quality`   `Wind`
  Analytics          `/analytics`     `ChartColumn`
  Forecasts          `/forecasts`     `TrendingUp`

Requirements:

-   Use React Router.
-   The sidebar should show the PakAir logo/brand and the four
    navigation items.
-   Clearly indicate the active route.
-   Provide a responsive sidebar: expanded on desktop, collapsible/icon
    rail where appropriate, and a mobile drawer or compact navigation on
    narrow screens.
-   Unknown routes must redirect to `/`.
-   The theme toggle belongs in the header/settings area.
-   Do not add Explore Map, AI Assistant, Data & Methodology, Alerts,
    Account, or Profile pages. They are outside the agreed scope and
    unsupported by the current backend.
-   Do not display links that lead to unimplemented pages.

------------------------------------------------------------------------

## 8. Backend API integration --- exact endpoints

Use the real FastAPI backend. Do not use mock responses, static sample
records, fabricated statistics, or hardcoded forecast values.

Default frontend environment variable:

``` env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Also create `.env.example` with the same variable and a short
explanation. Ensure `.env` is ignored by Git if appropriate, but provide
the local default configuration needed for development.

Create one central Axios instance in `src/services/api.ts`:

-   Base URL from `import.meta.env.VITE_API_BASE_URL`.
-   Sensible request timeout of approximately 30 seconds.
-   Centralised error handling helpers.
-   Encode city names in URL path segments.
-   Support cancellation/abort of outdated requests where practical.
-   Do not scatter raw Axios calls across page components.

### Endpoints to use

  Purpose                   Method and endpoint
  ------------------------- ----------------------------------------
  Overview                  `GET /api/analytics/overview`
  City history              `GET /api/analytics/history/{city}`
  City statistics           `GET /api/analytics/statistics/{city}`
  City comparison           `GET /api/analytics/compare`
  All city forecasts        `GET /api/forecast/`
  One city forecast         `GET /api/forecast/{city}`
  Forecast model features   `GET /api/forecast/{city}/features`

History query parameters:

-   `start_date` (optional)
-   `end_date` (optional)

Use ISO date strings in `YYYY-MM-DD` format. Treat the backend's date
filters as inclusive.

### Important endpoint details

-   Preserve the trailing slash in `GET /api/forecast/`.
-   The all-city forecast endpoint can return HTTP 200 for partial
    success.
-   It can return HTTP 503 for total failure while still carrying a
    structured `results` body.
-   Configure the Axios request for this endpoint to accept both 200 and
    503, then inspect and preserve the structured results. Do not
    discard the useful body just because the status is 503.
-   A per-city forecast retry should call only that city's endpoint and
    update only that city's card/result.
-   The assistant endpoint is a 501 placeholder and must not be called.
-   `/` and `/health` are developer endpoints and should not be shown as
    dashboard pages.

### API errors

The backend may return:

-   404 for unsupported city.
-   422 for validation or feature errors.
-   503 for weather/data service failures.
-   500 for unexpected internal failures.

The `detail` field may be a string or an array of validation objects.
Implement a safe `errorMessage` helper that handles:

1.  Axios network/connectivity errors.
2.  Timeout errors.
3.  String `detail`.
4.  Array `detail` containing validation entries.
5.  Unknown error shapes.

Show clear, user-friendly messages without exposing stack traces or raw
internal implementation details. Do not turn a failed request into fake
successful data.

------------------------------------------------------------------------

## 9. TypeScript API types

Create accurate TypeScript interfaces based on the backend audit. Use
these types as the source of truth for API data. Do not rename fields to
more convenient invented names.

``` ts
export type ISODate = string;

export interface CityOverview {
  city: string;
  latest_pm25: number | null;
  latest_date: ISODate | null;
  daily_records: number;
  average_pm25: number | null;
  max_pm25: number | null;
  min_pm25: number | null;
}

export interface OverviewResponse {
  unit: string;
  cities: CityOverview[];
}

export interface PM25Statistics {
  observations: number;
  mean: number | null;
  median: number | null;
  min: number | null;
  max: number | null;
  std: number | null;
  first_date: ISODate | null;
  last_date: ISODate | null;
}

export interface CityStatisticsResponse extends PM25Statistics {
  city: string;
  unit: string;
}

export interface CityComparison extends PM25Statistics {
  city: string;
}

export interface ComparisonResponse {
  unit: string;
  common_days: number;
  cities: CityComparison[];
}

export interface DailyRecord {
  date: ISODate;
  n_hours: number;
  pm25: number | null;
  pm10: number | null;
  no2: number | null;
  so2: number | null;
  co: number | null;
  o3: number | null;
  temperature_2m: number | null;
  relative_humidity_2m: number | null;
  wind_speed_10m: number | null;
  surface_pressure: number | null;
  precipitation: number | null;
}

export interface HistoryResponse {
  city: string;
  count: number;
  records: DailyRecord[];
}

export interface ForecastResponse {
  city: string;
  data_as_of: ISODate;
  forecast_date: ISODate;
  is_live_forecast: boolean;
  warning: string | null;
  weather_source: "dataset" | "dataset+open-meteo";
  prediction: number;
}

export interface ForecastError {
  code: number;
  detail: string;
}

export type CityForecastResult =
  | {
      city: string;
      status: "success";
      forecast: ForecastResponse;
      error?: never;
    }
  | {
      city: string;
      status: "error";
      error: ForecastError;
      forecast?: never;
    };

export interface AllForecastsResponse {
  succeeded: number;
  failed: number;
  results: CityForecastResult[];
}

export interface ModelFeatures {
  city: string;
  pm25_t: number;
  pm25_lag_1: number;
  pm25_lag_7: number;
  pm25_roll7_past: number;
  forecast_month: number;
  forecast_dayofweek: number;
  forecast_dayofyear: number;
  pm10: number;
  no2: number;
  so2: number;
  co: number;
  o3: number;
  temperature_2m: number;
  relative_humidity_2m: number;
  wind_speed_10m: number;
  surface_pressure: number;
  precipitation: number;
}

export interface ForecastFeaturesResponse {
  city: string;
  data_as_of: ISODate;
  features: ModelFeatures;
}

export interface ApiError {
  detail:
    | string
    | Array<{
        msg: string;
        loc: (string | number)[];
        type: string;
      }>;
}
```

If the reference audit documents a verified difference from this type
definition, follow the audited backend response and explain the
necessary type adjustment in the final report. Do not silently assume.

------------------------------------------------------------------------

## 10. Page 1 --- Overview

Route: `/`

### Purpose

Give users a quick, honest overview of historical PM2.5 data for the
five supported cities.

### Page heading

-   Title: **Air Quality Overview**
-   Subtitle: **PM2.5 summaries from PakAir's historical daily data.**

### Required content

1.  Fetch `GET /api/analytics/overview`.
2.  Display a city summary card for every city returned by the API.
3.  Each city card should include:
    -   City name.
    -   Latest PM2.5 value and the unit returned by the API.
    -   `latest_date`, clearly labelled as the date of the latest
        available record.
    -   Average PM2.5.
    -   Maximum PM2.5.
    -   Minimum PM2.5.
    -   Number of daily records.
4.  Add a bar chart of `average_pm25` by city.
5.  Add a useful chart title and axis labels.
6.  Add a short caption clarifying that each city's average is
    calculated over that city's own available records. For a same-date
    comparison, users should visit Analytics.

### Data presentation rules

-   Use the API's returned unit.
-   If a value is `null`, display an em dash (`—`), not zero.
-   Do not invent dates or values.
-   Do not show trend arrows or percentage changes because no verified
    trend endpoint exists.
-   Do not display live badges on historical overview data.
-   Do not display AQI.
-   Make each city card readable and visually consistent.
-   Clicking a city card may navigate to Air Quality with that city
    selected, if implemented cleanly.

------------------------------------------------------------------------

## 11. Page 2 --- Air Quality

Route: `/air-quality`

### Purpose

Allow users to explore the available historical daily records for one
supported city.

### Required controls

1.  City selector populated from the overview API's returned city list.
2.  Date range controls for start and end dates.
3.  An **All records** or clear-filter action.
4.  A pollutant selector.

### Date filter behaviour

-   Default range: the most recent 90 calendar days ending at that
    city's `latest_date`.
-   Do not calculate the default range using today's computer date.
-   If `latest_date` is null, do not apply a date filter by default.
-   Prevent a start date later than the end date.
-   Send the selected dates to the history endpoint as ISO `YYYY-MM-DD`
    query parameters.
-   The backend date filters are inclusive.
-   When the user changes city, update the default range based on the
    newly selected city's latest date.
-   Clearly show the currently selected date range.
-   All-records mode should omit both date parameters.

### Pollutant selector

Support only these available fields:

-   `pm25`
-   `pm10`
-   `no2`
-   `so2`
-   `co`
-   `o3`

Default to `pm25`.

Do not invent units for PM10, NO2, SO2, CO, or O3. PM2.5 uses the known
`µg/m³` unit. Use neutral labels for other pollutants unless the audit
provides verified units.

### Historical chart

-   Render one selected pollutant at a time.
-   Use a time-series line chart.
-   Show date and value in tooltips.
-   Include the selected pollutant name and known unit in the chart
    title/axis.
-   A `null` value must create a gap, not a zero.
-   Missing calendar dates must also create chart gaps. Do not connect
    points across missing dates as though data existed.
-   Sort the series chronologically for the chart.
-   Use the returned records only.

### History table

Show all fields available in `DailyRecord`:

-   Date
-   PM2.5 hours (`n_hours`)
-   PM2.5
-   PM10
-   NO2
-   SO2
-   CO
-   O3
-   Temperature 2m
-   Relative humidity 2m
-   Wind speed 10m
-   Surface pressure
-   Precipitation

Rules:

-   Show newest records first in the table.
-   Show 25 rows per client-side page.
-   Provide pagination controls if there are more than 25 records.
-   Keep the table horizontally scrollable on smaller screens.
-   Make the first/date column sticky if practical.
-   Display null values as `—`.
-   Label `n_hours` as **PM2.5 hours**, not generic hours.
-   Use only verified weather units:
    -   Temperature: °C
    -   Relative humidity: %
    -   Wind speed: km/h
    -   Surface pressure: hPa
    -   Precipitation: mm
-   Do not add units to pollutant columns whose units are not
    documented.
-   Include loading, empty, and error states.

------------------------------------------------------------------------

## 12. Page 3 --- Analytics

Route: `/analytics`

### Purpose

Present descriptive statistics for individual cities and a fair
comparison across cities using common dates.

### Section A --- City statistics

Fetch `GET /api/analytics/statistics/{city}`.

Provide a city selector using supported city names. Show:

-   Observations
-   Mean
-   Median
-   Minimum
-   Maximum
-   Standard deviation
-   First date
-   Last date

Use the API response unit. Format values for readability:

-   Most values: one decimal place.
-   Standard deviation: two decimal places.
-   Dates: clear, consistent date format.
-   Preserve the underlying API values; formatting must not modify
    stored data.

If a statistic is null, display `—`.

### Section B --- City comparison

Fetch `GET /api/analytics/compare`.

Show a clear heading/summary:

`{common_days} days shared by all cities, {first_date} to {last_date}`

Use the actual returned comparison data. The comparison endpoint uses
dates common to all cities; this is different from each city's
own-period average shown on Overview.

Include:

-   Bar chart comparing each city's `mean`.
-   A comparison table with:
    -   City
    -   Mean
    -   Median
    -   Minimum
    -   Maximum
    -   Standard deviation

Preserve the order returned by the backend. Do not reorder cities unless
the design specification explicitly says otherwise.

If `common_days` is zero, show the exact empty-state message:

**No dates are shared by all cities.**

Do not fabricate comparison values or silently substitute overview
averages.

------------------------------------------------------------------------

## 13. Page 4 --- Forecasts

Route: `/forecasts`

### Purpose

Show the next-day PM2.5 predictions returned by the backend and allow
inspection of the model input values.

### Initial request

Fetch:

`GET /api/forecast/`

Handle both HTTP 200 and HTTP 503 as described in the API section.
Preserve the response `results` when a 503 body contains per-city
outcomes.

### Summary

Display:

`{succeeded} of {succeeded + failed} city forecasts available`

Use actual response counts.

### Successful city forecast cards

For each successful result, show:

-   City name.
-   Prediction value.
-   Unit: `µg/m³`.
-   `forecast_date`.
-   `data_as_of`.
-   A status badge based **only** on `is_live_forecast`.
-   The warning text verbatim if `warning` is non-null.
-   Weather source label based on `weather_source`.

Do not infer live status from the date, weather source, computer clock,
or any other field. Only `is_live_forecast` controls the live/historical
status badge.

Keep the forecast status and the date visually close to the prediction
value at all screen sizes. Never let a user mistake a historical
forecast for a live one.

Do not say "tomorrow" or "today" because those labels can become
misleading and the backend provides explicit dates. Use the actual
`forecast_date` and `data_as_of`.

Do not invent confidence intervals, forecast horizons, trend arrows, AQI
labels, health advice, or additional prediction metrics.

### Failed city results

For each failed city result:

-   Show the city name.
-   Show a clear error state based on its returned error.
-   Provide a **Retry** action.
-   Retry must call `GET /api/forecast/{city}` for that one city only.
-   Update only the corresponding city card/result.
-   Do not refetch all cities when retrying one city unless the user
    explicitly chooses a full refresh.

### Model input values panel

Each successful forecast card should provide a **Show model inputs**
action.

When opened:

1.  Call `GET /api/forecast/{city}/features` only at that time.

2.  Do not fetch feature data for every city on initial page load.

3.  Show a panel titled exactly:

    **Model input values (not live sensor readings)**

4.  Display `data_as_of`.

5.  Group features into clear sections:

**PM2.5 history** - `pm25_t` - `pm25_lag_1` - `pm25_lag_7` -
`pm25_roll7_past`

**Calendar** - `forecast_month` - `forecast_dayofweek` -
`forecast_dayofyear`

**Pollutants** - `pm10` - `no2` - `so2` - `co` - `o3`

**Weather** - `temperature_2m` - `relative_humidity_2m` -
`wind_speed_10m` - `surface_pressure` - `precipitation`

5.  Use human-readable labels while preserving the actual field
    meanings.
6.  Do not call these values live sensor readings.
7.  Handle loading and errors inside the panel. A feature request
    failure must not break the whole forecast page.
8.  Allow the panel to close and reopen. Avoid duplicate requests while
    a request is already in progress.

The audit notes that feature data may fail in some cases. Handle this
gracefully; do not fabricate missing feature values.

------------------------------------------------------------------------

## 14. Shared components and code quality

Build reusable components where they improve consistency. Expected
responsibilities include:

-   `AppLayout` --- shared application shell.
-   `Sidebar` --- brand and primary navigation.
-   `Header` --- page context and theme toggle.
-   `PageHeader` --- title and subtitle.
-   `MetricCard` --- consistent metric display.
-   `CitySelector` --- supported city selection.
-   `DateRangeFilter` --- validated date filtering.
-   `TimeSeriesChart` --- historical pollutant line chart.
-   `CityBarChart` --- city average/comparison bar chart.
-   `HistoryTable` --- daily history records.
-   `StatisticsTable` --- city comparison statistics.
-   `ForecastCard` --- per-city forecast result and actions.
-   `FeaturesPanel` --- model inputs.
-   `LoadingState` --- loading feedback.
-   `ErrorState` --- understandable error feedback and retry where
    appropriate.
-   `EmptyState` --- clear no-data messaging.
-   `ThemeProvider` --- theme state and persistence.

You may choose a slightly different file naming structure if the
responsibilities remain clear.

### General engineering requirements

-   Use TypeScript properly. Avoid `any` unless there is a documented
    unavoidable reason.
-   Keep components focused and reusable.
-   Avoid one enormous component containing the entire application.
-   Use semantic HTML and accessible labels.
-   Provide keyboard-accessible controls.
-   Ensure buttons have meaningful labels and visible focus states.
-   Use stable React keys.
-   Avoid unnecessary re-renders and duplicate requests.
-   Clean up subscriptions and cancelled requests.
-   Avoid console errors and warnings.
-   Do not expose internal stack traces in the UI.
-   Do not use fake loading delays.
-   Do not add unused dependencies.
-   Do not leave dead links or inert buttons.
-   Do not use hardcoded sample data as a fallback.
-   Do not swallow errors silently.

------------------------------------------------------------------------

## 15. Loading, error, and empty states

Every API-driven section must have independent loading, error, and empty
states.

### Loading

-   Use a restrained skeleton or spinner.
-   Avoid layout shifts where practical.
-   Do not show fabricated placeholder metrics while loading.
-   Keep unrelated sections usable when one request is loading or fails.

### Error

-   Explain the problem in plain language.
-   Distinguish a backend/API connection problem from an empty result
    where possible.
-   Provide a retry action when meaningful.
-   Do not show raw stack traces.
-   A failure in one city or one section should not unnecessarily blank
    the entire application.

### Empty

-   Explain that no records are available for the selected city/date
    range.
-   Do not display zero values to represent missing data.
-   Do not imply that the city has no pollution merely because no data
    was returned.

------------------------------------------------------------------------

## 16. Formatting and data integrity

-   Format numeric display values to one decimal place unless otherwise
    specified.
-   Format standard deviation to two decimal places.
-   Do not round or overwrite the source data.
-   Display null numeric values as `—`.
-   Use a consistent, readable date format in the UI.
-   Treat API dates as date-only values; avoid accidental timezone
    shifts caused by parsing `YYYY-MM-DD` as a local timestamp.
-   Use the backend's returned unit for overview/statistics/comparison
    PM2.5 values.
-   Use `µg/m³` for forecast prediction and PM2.5 historical values as
    specified.
-   Weather units:
    -   Temperature °C
    -   Relative humidity %
    -   Wind speed km/h
    -   Surface pressure hPa
    -   Precipitation mm
-   Do not invent units for PM10, NO2, SO2, CO, and O3.
-   Do not use today's date to imply data freshness.
-   Do not hardcode the last dataset date. Display dates returned by the
    backend.

------------------------------------------------------------------------

## 17. Responsive design requirements

The application must work on desktop, tablet, and mobile.

### Desktop --- 1024px and above

-   Expanded sidebar with clear navigation.
-   Main content uses a comfortable maximum width around 1280px.
-   Use responsive metric-card grids, typically 3--4 columns where space
    permits.
-   Charts should be comfortably readable.
-   Keep the page balanced and not excessively wide.

### Tablet --- 768px to 1023px

-   Use a compact/icon-rail sidebar or collapsible navigation.
-   Reduce card grid columns to approximately two where suitable.
-   Preserve chart readability and clear spacing.

### Mobile --- below 768px

-   Use a mobile drawer or compact navigation pattern.
-   One-column content layout.
-   Keep touch targets comfortably sized.
-   Stack page headings and controls cleanly.
-   Ensure date filters and selectors fit the viewport.
-   Allow tables to scroll horizontally without breaking the page.
-   Keep forecast status and forecast date next to the corresponding
    prediction.
-   Avoid horizontal overflow of the whole application.

Test at representative widths such as 375px, 768px, 1024px, and 1440px
if browser tooling is available.

------------------------------------------------------------------------

## 18. Charts

Only these three chart types are required:

1.  Overview average PM2.5 by city --- bar chart.
2.  Air Quality selected pollutant history --- line chart.
3.  Analytics common-date city mean comparison --- bar chart.

Use Recharts.

Chart requirements:

-   Responsive containers.
-   Clear chart titles.
-   Axis labels and units where known.
-   Useful tooltips with dates/city and values.
-   Legible ticks and legends where appropriate.
-   Accessible surrounding text summaries.
-   Neutral PakAir brand palette.
-   Handle null values and empty arrays safely.
-   History chart must show gaps for null values and missing calendar
    days.
-   Avoid decorative chart elements that obscure the data.
-   Do not create additional charts for unsupported metrics.

------------------------------------------------------------------------

## 19. Backend and data limitations that must be respected

The backend audit identifies important limitations. The frontend must
reflect them honestly:

-   No authentication or user accounts.
-   No live station feed.
-   No AQI calculation or AQI endpoint.
-   No map data or map endpoint.
-   No alerts or notifications.
-   No assistant/RAG endpoint ready for use; assistant chat returns 501.
-   No verified health recommendations.
-   No verified forecast confidence interval.
-   No export functionality specified.
-   Historical dataset may end in the past. Never describe historical
    records as live.
-   `/health` is a liveness check, not proof that every backend
    service/model is healthy.
-   Forecasts may be live or historical depending on the returned
    `is_live_forecast` field.
-   Forecast all-city requests can partially succeed or totally fail
    while returning structured city results.
-   Feature values may be unavailable for some cities/requests.
-   Some pollutant units are not documented.

Do not add unsupported UI features just to make the product look larger.
A smaller, accurate dashboard is better than a visually impressive but
misleading one.

------------------------------------------------------------------------

## 20. Vite and local development configuration

Configure Vite to use port 5173 and fail rather than silently switching
to another port:

``` ts
server: {
  port: 5173,
  strictPort: true,
}
```

Ensure the React and Tailwind plugins are configured correctly for the
versions selected.

The project must run from the `frontend/` directory with:

``` powershell
npm install
npm run dev
```

The expected local address is:

``` text
http://localhost:5173
```

The backend is normally available at:

``` text
http://127.0.0.1:8000
```

Do not change backend CORS settings. If a CORS issue occurs, report it
clearly rather than editing the backend.

### Required package scripts

At minimum include:

``` json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview"
  }
}
```

You may include lint or type-check scripts if configured correctly.
Ensure the build script works with the generated TypeScript
configuration.

------------------------------------------------------------------------

## 21. README and handover documentation

Create a useful `README.md` inside `frontend/` containing:

1.  Project name and purpose.
2.  Technology stack.
3.  Folder structure overview.
4.  Prerequisites (Node.js LTS and npm).
5.  Installation commands.
6.  How to configure `VITE_API_BASE_URL`.
7.  How to start the backend from the backend directory.
8.  How to start the frontend from the frontend directory.
9.  Expected local URLs.
10. How to build the production bundle.
11. The four implemented routes.
12. A concise explanation of the API integration.
13. Known backend limitations that affect the frontend.
14. Troubleshooting for:
    -   Node/npm not recognised.
    -   Backend not running.
    -   API connection failure.
    -   CORS error.
    -   Port 5173 already occupied.
15. A note that the frontend folder can be zipped and copied into the
    existing project, and dependencies can be restored with
    `npm install`.

Do not put secrets or credentials in the README.

------------------------------------------------------------------------

## 22. Testing and quality assurance --- do this before finishing

After implementation:

### A. Dependency and configuration checks

-   Verify `package.json` is complete.
-   Verify all imported packages are declared.
-   Verify Vite configuration.
-   Verify TypeScript configuration.
-   Verify environment variable handling.
-   Verify the supplied logo asset is referenced correctly.

### B. Static checks

Run, where available:

``` powershell
npm install
npm run build
```

Fix all TypeScript and production-build errors. Do not ignore build
failures.

If lint is configured, run it and fix relevant issues.

### C. Runtime checks

If the backend is available:

-   Start or connect to the actual backend without modifying it.
-   Verify the frontend can load overview data.
-   Verify city selection and history filtering.
-   Verify analytics statistics and comparison.
-   Verify all-city forecasts including partial/total failure handling
    where testable.
-   Verify single-city retry.
-   Verify model-input panel loading and error behaviour.

If the backend is not available, do not invent responses. Complete the
frontend implementation, run static/build checks, and report that live
API integration could not be verified because the backend was
unavailable.

### D. UI checks

If browser preview/testing is available:

-   Open all four routes.
-   Check light and dark themes.
-   Check desktop, tablet, and mobile layouts.
-   Check loading, error, and empty states.
-   Check charts and tables.
-   Check there are no dead controls, broken images, missing icons, or
    console errors.

### E. Final cleanup

-   Remove unused starter-template content.
-   Remove unused files and dependencies.
-   Ensure the app does not show Vite/React starter branding.
-   Ensure the PakAir branding is consistent.
-   Ensure all navigation links work.
-   Ensure the app has no fake/mock data.
-   Ensure no backend files were modified.

------------------------------------------------------------------------

## 23. One-pass execution rule

This is a complete-build task, not a phased consultation.

You must:

1.  Inspect the workspace and locate both reference documents and the
    supplied logo.
2.  Read and reconcile the references.
3.  Inspect any existing `frontend/` directory before changing it.
4.  Build the complete application and all required files.
5.  Integrate all four pages and real API service functions.
6.  Implement the complete visual system, responsive layout, themes,
    charts, tables, and states.
7.  Add the README and environment examples.
8.  Install dependencies if the environment permits.
9.  Run the production build and fix errors.
10. Run available runtime/UI checks.
11. Leave the finished `frontend/` directory ready to ZIP and transfer.

Do not stop after step 4 or return a scaffold. Do not ask the user to
run a sequence of prompts for each page. Do not provide only code
snippets. Do not defer essential work with statements such as "continue
with the next phase."

If a task is genuinely blocked by missing access, unavailable files, or
an external service, complete all independent work and report the exact
blocker. Never pretend a blocked step succeeded.

------------------------------------------------------------------------

## 24. Final response required from you

When the complete frontend folder is built, respond with a concise but
specific delivery report containing:

### 1. Completion status

-   Whether the full frontend folder was created.
-   Whether the four pages are implemented.
-   Whether the logo was found and integrated.

### 2. Folder location

-   Give the exact path to the `frontend/` directory.

### 3. Implemented functionality

-   Summarise the four pages.
-   Confirm API integration and theme/responsive support.
-   Mention any functionality intentionally excluded because the backend
    does not support it.

### 4. Verification

-   State the exact commands you ran.
-   State whether `npm run build` passed.
-   State whether runtime/API tests were possible.
-   List any remaining errors or blockers honestly.

### 5. Transfer instructions

Explain that the complete `frontend/` folder can be zipped and
transferred. On the receiving computer, extract it into the existing
project directory, open a terminal inside `frontend/`, run
`npm install`, and then `npm run dev`.

### 6. Important

Do not say "everything works" unless the relevant checks were actually
performed and passed. Distinguish between: - Implemented. -
Build-verified. - Runtime-verified against the real backend.

------------------------------------------------------------------------

# Final instruction

Build **PakAir's entire frontend now**, as one complete, professional,
maintainable React + TypeScript project inside `frontend/`, strictly
following the backend audit, final frontend design specification, and
the user's supplied logo.

Prioritise correctness, completeness, clarity, and a polished user
experience. Do not invent backend capabilities. Do not modify the
backend. Do not stop at a scaffold. Deliver the complete folder in this
single build task.
