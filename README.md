# PakAir — Pakistan Air Quality Intelligence Platform

> An academic air-quality analytics and forecasting application for five major cities in Pakistan, combining historical PM2.5 analysis, a Random Forest prediction pipeline, and a document-grounded AI assistant.

<!-- Production deployment links are listed in the Project links section below. -->

[![Frontend](https://img.shields.io/badge/Frontend-React%20%2B%20TypeScript-149eca)](#frontend)
[![Backend](https://img.shields.io/badge/Backend-FastAPI-009688)](#backend-api)
[![Machine Learning](https://img.shields.io/badge/ML-Random%20Forest-orange)](#machine-learning-and-forecasting)
[![Containerization](https://img.shields.io/badge/Deployment-Docker-2496ED)](#run-with-docker-compose)

---

## Table of contents

1. [Project overview](#1-project-overview)
2. [Problem statement and objectives](#2-problem-statement-and-objectives)
3. [Application features](#3-application-features)
4. [Supported cities and data coverage](#4-supported-cities-and-data-coverage)
5. [Screenshots](#5-screenshots)
6. [System architecture](#6-system-architecture)
7. [Technology stack](#7-technology-stack)
8. [Repository structure](#8-repository-structure)
9. [Data pipeline and preparation](#9-data-pipeline-and-preparation)
10. [Machine learning and forecasting](#10-machine-learning-and-forecasting)
11. [Analytics methodology](#11-analytics-methodology)
12. [PakAir Insight: retrieval-augmented generation](#12-pakair-insight-retrieval-augmented-generation)
13. [Prerequisites](#13-prerequisites)
14. [Local installation without Docker](#14-local-installation-without-docker)
15. [Run with Docker Compose](#15-run-with-docker-compose)
16. [Environment variables](#16-environment-variables)
17. [Backend API reference](#17-backend-api-reference)
18. [Testing and verification](#18-testing-and-verification)
19. [Deployment guide](#19-deployment-guide)
20. [Known limitations and responsible use](#20-known-limitations-and-responsible-use)
21. [Troubleshooting](#21-troubleshooting)
22. [Development workflow](#22-development-workflow)
23. [Future improvements](#23-future-improvements)
24. [Security and data handling](#24-security-and-data-handling)
25. [Acknowledgements and project status](#25-acknowledgements-and-project-status)

---

## 1. Project overview

**PakAir** is a web-based air-quality intelligence application focused on Islamabad, Karachi, Lahore, Peshawar and Quetta. It brings together three related capabilities:

- Exploration of historical air-quality and weather observations.
- A machine-learning pipeline that estimates the next calendar day's mean PM2.5 concentration from information available on the preceding completed day.
- A document-grounded conversational assistant that retrieves relevant passages from an indexed collection of environmental documents and generates answers with source references.

The application is split into a React frontend and a Python FastAPI backend. The backend exposes forecast, analytics and assistant endpoints. The frontend consumes those endpoints and presents the results through dashboards, charts, tables and a chat interface.

PakAir is an **academic and analytical prototype**. It is not an official government monitoring service, a certified monitoring-station network, or an emergency warning system.

### Project links

| Resource | Link |
|---|---|
| GitHub repository | https://github.com/tasfidatabyte-ops/PakAir |
| Live application (Vercel) | https://pak-air.vercel.app/ |
| Backend API (Railway) | https://pakair-production.up.railway.app/ |
| Backend health check | https://pakair-production.up.railway.app/health |
| Interactive API documentation | https://pakair-production.up.railway.app/docs |

---

## 2. Problem statement and objectives

Air pollution is a significant environmental and public-health concern. Understanding it requires more than a single AQI number: users need historical context, comparisons between locations, an explanation of pollutant behaviour, and access to reliable supporting information.

PakAir was developed to provide an integrated demonstration of how data engineering, statistical analysis, machine learning, information retrieval and web development can work together in an air-quality application.

The project's objectives are to:

1. Organize historical observations for multiple Pakistani cities in a consistent daily format.
2. Make PM2.5 history easier to explore through city selection, date filters, charts and tabular records.
3. Calculate descriptive statistics and compare cities on a common set of dates.
4. Build and evaluate a next-day PM2.5 regression model without random time-series shuffling or future-feature leakage.
5. Expose application capabilities through documented HTTP APIs.
6. Provide a document-grounded assistant that can answer environmental questions and identify the passages used.
7. Package the frontend and backend for reproducible local execution and cloud deployment.

---

## 3. Application features

### 3.1 Air Quality Overview

The overview page summarizes the available PM2.5 history for each supported city. It presents the latest recorded daily value, its date, average, minimum, maximum and number of daily records. A city chart makes it easier to compare each city's average over its own available date range.

**Important:** overview averages use each city's own available observations. They are not necessarily a same-date comparison.

### 3.2 City Air Quality Explorer

The Air Quality page allows users to:

- Select one of the five supported cities.
- Select a date range or view all available records.
- Explore daily pollutant and weather time series.
- Inspect the underlying daily records in a table.
- Select a pollutant series for visualization.

The backend history endpoint supports inclusive `start_date` and `end_date` filters in `YYYY-MM-DD` format.

### 3.3 Forecasts

The forecasting page requests predictions for all supported cities. Each city result is represented independently, so one city's failure does not automatically discard successful results for the others. Failed city requests can be retried individually.

The interface distinguishes a current forecast from a historical estimate using the API's `is_live_forecast` flag and warning text. Users should always check the forecast date and warning before interpreting a prediction.

### 3.4 Analytics

The Analytics page includes:

- Observation count.
- Mean and median PM2.5.
- Minimum and maximum.
- Sample standard deviation.
- First and last observation dates.
- A cross-city comparison calculated only over dates for which every city has a PM2.5 observation.

This shared-date comparison is deliberately different from comparing averages calculated over each city's entire individual history.

### 3.5 PakAir Insight — AI document assistant

The assistant accepts a natural-language question and returns an answer with source references. It searches a local FAISS index of document passages, then sends the selected passages and question to a Groq-hosted language model.

The interface includes conversation handling and a source panel so users can inspect which document passages were retrieved. The assistant is designed to distinguish documentary evidence from unsupported claims and to avoid inventing citations.

The assistant is not the forecasting model. It does not calculate live pollutant readings or generate numerical forecasts from the document collection.

---

## 4. Supported cities and data coverage

The application currently supports:

- Islamabad
- Karachi
- Lahore
- Peshawar
- Quetta

The primary hourly dataset contains **141,201 rows and 19 columns** across the five cities. The model-preparation notebook reports a raw timestamp span from 24 August 2021 through 1 December 2024. After daily aggregation and the completeness filter, the retained daily dataset contains **5,884 city-day records**, covering 24 August 2021 through **30 November 2024**.

The distinction between the raw file's final timestamp and the final valid daily observation is important: an isolated midnight record does not constitute a complete daily average.

The dataset is historical. The application should not be described as providing live station readings.

---

## 5. Screenshots

Add current screenshots here after the production frontend has been deployed. Suggested captures:

1. Overview page showing all five cities.
2. Air Quality page showing a selected city, chart and history table.
3. Forecast page showing the forecast date and historical/current status.
4. Analytics page showing city statistics and shared-date comparison.
5. PakAir Insight showing an answer and its source panel.

Use screenshots captured from the actual running application. Do not use mock screenshots as evidence of a deployed service.

---

## 6. System architecture

```mermaid
flowchart TD
    USER[User / Browser] --> FRONTEND[React + TypeScript + Vite]
    FRONTEND -->|HTTP / JSON| API[FastAPI application]

    API --> FORECAST[Forecast router]
    API --> ANALYTICS[Analytics router]
    API --> ASSISTANT[Assistant router]

    FORECAST --> FEATURES[Feature engineering service]
    FEATURES --> DATA[Historical hourly CSV]
    FEATURES --> WEATHER[Open-Meteo weather fallback]
    FEATURES --> MODEL[Persisted Random Forest pipeline]

    ANALYTICS --> DATA
    ANALYTICS --> DAILY[Daily aggregation and statistics]

    ASSISTANT --> RETRIEVAL[RAG retrieval service]
    RETRIEVAL --> INDEX[FAISS index + passage metadata]
    RETRIEVAL --> EMBEDDINGS[Hugging Face sentence embeddings]
    RETRIEVAL --> GROQ[Groq chat model]
    GROQ --> ANSWER[Answer + validated source IDs]

    ANSWER --> API
    MODEL --> API
    DAILY --> API
    API --> FRONTEND
```

### Request flow

1. The browser loads the React application.
2. Frontend service modules send HTTP requests to the configured FastAPI base URL.
3. FastAPI routes the request to the relevant forecast, analytics or assistant module.
4. The relevant service loads or processes the required data and model artifacts.
5. The backend returns JSON; the frontend renders the result.

The `/health` endpoint is a liveness endpoint. It confirms that the server can respond, but it does **not** verify that the dataset, Random Forest model, RAG index, embedding model or external AI provider is ready.

---

## 7. Technology stack

| Layer | Technologies |
|---|---|
| Frontend framework | React 19 |
| Frontend language | TypeScript |
| Build tool and development server | Vite |
| Styling | Tailwind CSS 4 |
| Charts | Recharts |
| HTTP client | Axios |
| Routing | React Router |
| Icons | Lucide React |
| Backend framework | FastAPI |
| API schemas and validation | Pydantic |
| Data processing | Pandas, NumPy |
| Machine learning | Scikit-learn |
| Model persistence | Joblib |
| RAG orchestration | LangChain |
| Vector search | FAISS |
| Embeddings | Hugging Face Sentence Transformers |
| Language model provider | Groq |
| PDF extraction | pypdf |
| Weather fallback | Open-Meteo |
| ASGI server | Uvicorn |
| Containerization | Docker and Docker Compose |
| Frontend web server | Nginx |

---

## 8. Repository structure

```text
PakAir/
├── backend/
│   ├── app/
│   │   ├── main.py                  # FastAPI application and middleware
│   │   ├── schemas.py               # Response and feature schemas
│   │   ├── model_predictor.py       # Loads and validates the ML pipeline
│   │   ├── routers/
│   │   │   ├── forecast.py          # Forecast endpoints
│   │   │   ├── analytics.py         # Analytics endpoints
│   │   │   └── assistant.py         # Document chat endpoint
│   │   ├── services/
│   │   │   ├── data_service.py      # CSV loading and daily aggregation
│   │   │   ├── feature_service.py   # Forecast feature construction
│   │   │   └── weather_service.py   # Open-Meteo fallback
│   │   └── rag/
│   │       ├── config.py            # RAG configuration
│   │       ├── ingest.py            # Document ingestion and index creation
│   │       └── service.py           # Retrieval and answer generation
│   ├── datasets/
│   │   ├── Data set 1.csv           # Main hourly dataset
│   │   ├── Training/
│   │   └── Testing/
│   ├── models/
│   │   ├── pm25_random_forest.joblib
│   │   └── pm25_random_forest.meta.json
│   ├── rag_docs/                    # Local source documents; not bundled
│   ├── rag_index/                   # Generated FAISS index and passages
│   ├── tests/
│   ├── Dockerfile
│   ├── requirements.txt
│   └── RAG_GUIDE.md
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── contexts/
│   │   ├── hooks/
│   │   ├── lib/
│   │   ├── pages/
│   │   ├── services/
│   │   └── types/
│   ├── .env.example
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
├── notebooks/
│   ├── 01_notebook01.ipynb
│   ├── 02_notebook_01.ipynb
│   └── 03_feature_engineering_model.ipynb
├── DOCS/
├── Prompts/
├── docker-compose.yml
└── README.md
```

Generated caches, local virtual environments and secret environment files should not be committed. The RAG source PDFs are not included in the repository; the prebuilt index is a separate generated artifact.

---

## 9. Data pipeline and preparation

### 9.1 Raw data

The main file is `backend/datasets/Data set 1.csv`. The modelling notebook records 141,201 hourly observations and 19 columns, including:

- Timestamp and city.
- PM2.5 and other pollutant measurements.
- Temperature, relative humidity, precipitation, surface pressure and wind speed.
- Additional source columns that are not all used by the deployed model.

The raw file contains mixed timestamp formats. The backend parses ISO timestamps first and then handles day-first timestamps.

### 9.2 Hourly-to-daily aggregation

The backend reconstructs a daily table from the raw hourly CSV. A city-day is retained only when at least **18 hourly PM2.5 observations** are present.

- PM2.5 and other pollutants: daily mean.
- Temperature, humidity, wind speed and surface pressure: daily mean.
- Precipitation: daily sum.
- `n_hours`: number of hourly PM2.5 observations used.

This filter avoids treating a single midnight observation as a full-day average. Days that do not meet the completeness threshold are excluded.

### 9.3 Data validation

The data service checks required columns, missing city names, numeric values, negative PM2.5 values, timestamp parsing and duplicate city/timestamp rows. City history is returned in chronological order.

The daily dataset is cached in memory after loading. Replacing the CSV during a running process requires restarting the backend or clearing the service cache in code.

### 9.4 Data provenance

The repository contains the dataset files and notebooks, but the full collection and licensing provenance of every upstream observation should be documented from the original data-collection records before redistribution. Do not assume that a dataset is freely redistributable merely because it is present in the project directory.

---

## 10. Machine learning and forecasting

### 10.1 Prediction target

The model predicts the **next calendar day's mean PM2.5 concentration**, measured in µg/m³.

- Issue date: `T`, a completed day with available observations.
- Forecast date: `T + 1`.
- Target: `next_day_pm25`.

The notebook constructs each city's continuous calendar grid independently before shifting the target. This prevents a missing calendar date or a city boundary from accidentally changing which day is considered the next day.

### 10.2 Feature engineering

The deployed model uses 18 features:

| Feature group | Features |
|---|---|
| City | `city` |
| PM2.5 history | `pm25_t`, `pm25_lag_1`, `pm25_lag_7`, `pm25_roll7_past` |
| Calendar | `forecast_month`, `forecast_dayofweek`, `forecast_dayofyear` |
| Other pollutants | `pm10`, `no2`, `so2`, `co`, `o3` |
| Weather | `temperature_2m`, `relative_humidity_2m`, `wind_speed_10m`, `surface_pressure`, `precipitation` |

Lag features are calculated within each city and by calendar date. The rolling feature uses prior observations only; the deployed feature service requires all seven preceding calendar days for its seven-day rolling average. Missing required pollutant values are not silently replaced with values from another day.

### 10.3 Leakage prevention and chronological evaluation

The notebook uses a chronological split based on common forecast dates across the cities:

- 70% training.
- 15% validation.
- 15% final test.

The preprocessing pipeline is fitted on training data only. It uses median imputation for numerical features and most-frequent imputation plus one-hot encoding for the city feature. The Random Forest does not require numerical feature scaling.

A persistence baseline is also evaluated: tomorrow's PM2.5 is predicted as today's PM2.5. This provides a simple benchmark the trained model should improve upon.

### 10.4 Random Forest configuration

The notebook records the following primary model configuration:

| Parameter | Value |
|---|---:|
| `n_estimators` | 200 |
| `max_depth` | 12 |
| `min_samples_split` | 10 |
| `min_samples_leaf` | 5 |
| `max_features` | 0.7 |
| `random_state` | 42 |

The fitted pipeline is exported to `backend/models/pm25_random_forest.joblib`. Its metadata file records the feature order, package versions, test metrics and reference predictions used by integration tests.

### 10.5 Recorded test performance

The notebook and model metadata report the following aggregate final-test results:

| Metric | Persistence baseline | Random Forest |
|---|---:|---:|
| MAE (µg/m³) | 21.71 | **20.85** |
| RMSE (µg/m³) | 42.49 | **37.94** |
| R² | 0.7554 | **0.8050** |

The final test set contains 873 observations. These are historical offline evaluation results, not a guarantee of performance on future data or on cities outside the five supported locations. Random Forest feature importance indicates how the model used features; it does not prove that a feature causes pollution.

### 10.6 Runtime forecast behaviour

The backend uses the latest valid historical day by default. If weather fields are missing for that completed day, the weather service can request historical/recent completed-day weather from Open-Meteo. It deliberately does not treat today's or future observed weather as available.

The API reports:

- `data_as_of`
- `forecast_date`
- `is_live_forecast`
- `warning`
- `weather_source`
- `prediction`

With the currently included dataset, the last valid daily observation is 30 November 2024. Therefore the generated estimate is for 1 December 2024 and is historical, not a forecast for tomorrow.

---

## 11. Analytics methodology

The analytics service uses the daily table reconstructed from the hourly CSV.

### Overview

For each city, the API reports the latest valid PM2.5 value and date, daily record count, average, maximum and minimum.

### City history

The history endpoint returns chronological daily records, including PM2.5, other pollutant values, weather fields and the number of hourly observations used for each day. Optional date filters are inclusive.

### City statistics

The statistics endpoint reports:

- Number of valid daily PM2.5 observations.
- Mean and median.
- Minimum and maximum.
- Sample standard deviation.
- First and last valid dates.

### Cross-city comparison

The comparison endpoint pivots the daily data by city and drops dates that do not have a PM2.5 value for every city. Statistics are then computed on this common date set and sorted by mean PM2.5, highest first.

This common-date rule makes the comparison more like-for-like than comparing each city's full independent date range.

---

## 12. PakAir Insight: retrieval-augmented generation

### 12.1 Overview

The assistant uses Retrieval-Augmented Generation (RAG). It retrieves relevant passages from a local document index and provides those passages to a language model as the evidence for its answer.

The assistant's pipeline is separate from the Random Forest prediction pipeline.

### 12.2 Document ingestion

The ingestion command reads PDF, TXT and Markdown files placed in `backend/rag_docs/`.

- PDF files are extracted page by page using `pypdf`.
- Text and Markdown files are read as UTF-8.
- Extracted text is split into chunks of up to 900 characters with 120 characters of overlap.
- The Sentence Transformers model `sentence-transformers/all-MiniLM-L6-v2` creates normalized embeddings on CPU.
- FAISS stores the vectors for similarity search.
- The index and matching passage metadata are saved together in `backend/rag_index/passages.npz`.

The source PDFs are not bundled in this repository. The generated index is required at runtime for document retrieval. If the index is absent, it must be rebuilt from documents that the operator is permitted to use.

### 12.3 Retrieval and answer generation

At query time:

1. The question is embedded using the configured embedding model.
2. FAISS searches for similar passage vectors.
3. The retrieval service merges and ranks candidate passages and selects up to ten unique passages.
4. The selected passages and the question are sent to the configured Groq chat model.
5. The model is instructed to use only the supplied evidence and cite passage IDs.
6. The backend validates citation IDs before returning the answer and source list.

The assistant is instructed to distinguish WHO guideline values from national legal standards, avoid inventing facts and say when the supplied evidence is insufficient.

### 12.4 Configure the assistant

A Groq API key is required for generated answers. The embedding model is downloaded from Hugging Face when first needed, so the environment needs network access and enough disk space. Docker Compose provides a named cache volume for Hugging Face files.

The default chat model is configured in `backend/app/rag/config.py`; it can be overridden with `GROQ_CHAT_MODEL`. The embedding model can be overridden with `RAG_EMBEDDING_MODEL`, but changing it requires rebuilding the index with that same model.

### 12.5 Rebuild the index

From the `backend` directory, after adding or changing permitted source documents:

```bash
python -m app.rag.ingest
```

The command reports the number of indexed files and chunks. Image-only PDFs may need OCR before ingestion. Always review extracted text and citations against the original documents.

See [`backend/RAG_GUIDE.md`](backend/RAG_GUIDE.md) for additional assistant-specific guidance.

---

## 13. Prerequisites

For local development without Docker:

- Git.
- Python 3.12 (64-bit is the version specified by the backend dependency instructions).
- Node.js and npm compatible with the frontend lockfile and Vite toolchain.
- Internet access for package installation and the first Hugging Face embedding-model download.
- A Groq API key if you want to use generated assistant answers.

For Docker execution:

- Docker Desktop or Docker Engine.
- Docker Compose v2.

The backend model artifact was exported with recorded Scikit-learn version 1.10.0. Keep the installed Scikit-learn version aligned with `backend/requirements.txt` and the model metadata.

---

## 14. Local installation without Docker

The commands below use PowerShell on Windows. Run the backend and frontend in separate terminal windows.

### 14.1 Clone the repository

```powershell
git clone https://github.com/tasfidatabyte-ops/PakAir.git
cd PakAir
```

### 14.2 Configure the backend

```powershell
cd backend
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
```

Create `backend/.env` and add your private Groq key and desired model settings:

```dotenv
GROQ_API_KEY=your_groq_api_key
GROQ_CHAT_MODEL=openai/gpt-oss-20b
RAG_EMBEDDING_MODEL=sentence-transformers/all-MiniLM-L6-v2
```

Do not commit this file. The Groq key is needed for generated assistant responses; the forecast and analytics endpoints do not use it.

### 14.3 Verify required backend artifacts

Before starting the API, verify that these files exist:

```text
backend/datasets/Data set 1.csv
backend/models/pm25_random_forest.joblib
backend/models/pm25_random_forest.meta.json
backend/rag_index/passages.npz
```

The RAG index is a generated binary artifact. If it is not present in your checkout, place permitted PDF/TXT/MD source files in `backend/rag_docs/` and follow the ingestion instructions in Section 12. Do not expect the assistant to work without an index.

### 14.4 Start the backend

From the `backend` directory:

```powershell
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Check:

- API root: http://127.0.0.1:8000/
- Health: http://127.0.0.1:8000/health
- Interactive API documentation: http://127.0.0.1:8000/docs
- OpenAPI schema: http://127.0.0.1:8000/openapi.json

### 14.5 Configure and start the frontend

Open a second PowerShell terminal at the repository root:

```powershell
cd frontend
npm ci
Copy-Item .env.example .env.local
```

The local frontend environment file should contain:

```dotenv
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Start Vite:

```powershell
npm run dev
```

Open the local address printed by Vite, normally http://localhost:5173.

For a production-style frontend build:

```powershell
npm run typecheck
npm run build
npm run preview
```

The API base URL is embedded into the frontend at build time. Set `VITE_API_BASE_URL` before running the production build.

---

## 15. Run with Docker Compose

Docker Compose starts the FastAPI backend and the Nginx-served frontend.

### 15.1 Configure the backend environment

Create `backend/.env` before running Compose. Example:

```dotenv
GROQ_API_KEY=your_groq_api_key
GROQ_CHAT_MODEL=openai/gpt-oss-20b
RAG_EMBEDDING_MODEL=sentence-transformers/all-MiniLM-L6-v2
```

The Compose file references `backend/.env` through `env_file`; the file must exist even if you are not using the assistant. Keep real credentials private.

### 15.2 Build and start

From the repository root:

```powershell
docker compose up --build
```

The first build can take time because the backend image installs CPU PyTorch and the Python dependencies.

Open:

- Frontend: http://localhost
- Backend: http://localhost:8000
- API docs: http://localhost:8000/docs
- Health: http://localhost:8000/health

### 15.3 Useful Compose commands

```powershell
# List services and status
docker compose ps

# Follow logs
docker compose logs -f

# Backend logs only
docker compose logs -f backend

# Frontend logs only
docker compose logs -f frontend

# Stop and remove containers/network
docker compose down

# Rebuild after changing dependencies or Dockerfiles
docker compose up --build
```

Compose mounts the local RAG documents and index directories and uses a named volume for the Hugging Face cache. The backend Docker build context uses `backend/.dockerignore`; ensure that the generated RAG index is not excluded when building an image that must serve the assistant.

---

## 16. Environment variables

The project currently uses some legacy `HAWAWATCH_` environment variable names for compatibility. Do not rename them in deployment unless the backend code is updated too.

| Variable | Required? | Purpose |
|---|---|---|
| `GROQ_API_KEY` | Required for generated assistant answers | Private Groq API key |
| `GROQ_CHAT_MODEL` | Optional | Groq chat model ID; defaults in `backend/app/rag/config.py` |
| `RAG_EMBEDDING_MODEL` | Optional | Hugging Face embedding model; must match the built index |
| `HAWAWATCH_CORS_ORIGINS` | Production configuration | Comma-separated allowed frontend origins |
| `HAWAWATCH_DATA_PATH` | Optional | Override path to the historical CSV; relative paths resolve from `backend/` |
| `HAWAWATCH_WEATHER_TIMEOUT` | Optional | Open-Meteo HTTP timeout in seconds; default is 10 |
| `OPEN_METEO_API_KEY` | Optional | API key for plans that require one |
| `OPEN_METEO_FORECAST_URL` | Optional | Override recent completed-day weather endpoint |
| `OPEN_METEO_ARCHIVE_URL` | Optional | Override historical archive endpoint |
| `HF_HOME` | Optional | Hugging Face model/cache directory |

Frontend variable:

| Variable | Required? | Purpose |
|---|---|---|
| `VITE_API_BASE_URL` | Recommended | Backend base URL embedded into the Vite build |

Never place a private key in a variable beginning with `VITE_`; Vite exposes frontend environment values to browser code.

---

## 17. Backend API reference

Interactive documentation is available at `/docs` when the backend is running.

### General

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | API name, version and docs path |
| GET | `/health` | Liveness response |

### Forecast

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/forecast/` | Forecast all configured cities; each city reports success or error |
| GET | `/api/forecast/{city}` | Forecast one supported city |
| GET | `/api/forecast/{city}/features` | Inspect the feature row used for that city's forecast |

A forecast response includes city, data date, forecast date, live/historical status, warning, weather source and predicted PM2.5 value.

The all-city endpoint can return partial results. It returns HTTP 503 when every city fails.

### Analytics

| Method | Endpoint | Query parameters | Description |
|---|---|---|---|
| GET | `/api/analytics/overview` | None | Summary for each city |
| GET | `/api/analytics/history/{city}` | `start_date`, `end_date` | Daily history, optionally date-filtered |
| GET | `/api/analytics/statistics/{city}` | None | Descriptive PM2.5 statistics |
| GET | `/api/analytics/compare` | None | Comparison over common dates |

Example:

```text
GET /api/analytics/history/Lahore?start_date=2024-01-01&end_date=2024-01-31
```

Date parameters are inclusive and use `YYYY-MM-DD`. A start date later than the end date is rejected with HTTP 422.

### Assistant

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/assistant/chat` | Ask a question about the indexed documents |

Example request:

```json
{
  "message": "What do the indexed documents say about PM2.5?"
}
```

Example response shape:

```json
{
  "answer": "Answer text with source references such as [1].",
  "sources": [
    {
      "id": 1,
      "filename": "example-environment-report.pdf",
      "page": 12
    }
  ]
}
```

The message must contain 1–2000 non-whitespace characters after trimming. Source page numbers are PDF page numbers; text and Markdown sources may have a null page.

### Common HTTP status codes

| Status | Meaning |
|---|---|
| 200 | Request completed |
| 404 | City or resource not found |
| 422 | Invalid input, date or feature data |
| 429 | Groq rate limit or quota response |
| 500 | Unexpected backend error |
| 502 | Upstream assistant response unusable or citation validation failed |
| 503 | Required data/index/provider unavailable, or all city forecasts failed |

---

## 18. Testing and verification

The backend test suite is located in `backend/tests/`.

Run from the `backend` directory with the virtual environment activated:

```powershell
pytest -q
```

The tests cover:

- Hourly-to-daily aggregation and the 18-hour completeness rule.
- Timestamp parsing and chronological city history.
- Missing data, invalid cities and invalid feature values.
- Calendar-day lag and rolling feature construction.
- Missing pollutant and weather behaviour.
- Open-Meteo response handling with mocked HTTP calls.
- Forecast and analytics router responses.
- Model loading, feature validation and reference predictions.

Some integration tests require the actual dataset and model artifacts. A test that cannot find an optional artifact may be skipped by the test suite.

Frontend checks from `frontend/`:

```powershell
npm ci
npm run typecheck
npm run build
```

Manual smoke checks should include the overview, all five city selections, date filtering, analytics, forecast status labels, assistant answers and source display.

A successful `/health` response alone is not proof that all features are ready. Test the relevant endpoints and inspect service logs.

---

## 19. Deployment guide

The intended hosting arrangement is:

- **Frontend:** Vercel.
- **Backend:** Railway using `backend/Dockerfile`.
- **Source control:** GitHub.

The deployed production URLs are listed in the Project links table at the top of this README.

### 19.1 Backend on Railway

1. Create a new Railway project from the PakAir GitHub repository.
2. Configure the service root/build context as `backend` so Railway uses `backend/Dockerfile`.
3. Configure the required environment variables in Railway's service settings. Do not upload `.env` or commit secrets.
4. Set `HAWAWATCH_CORS_ORIGINS` to the exact deployed Vercel origin, for example `https://your-frontend-domain.vercel.app`. Add any additional trusted frontend origin as a comma-separated value.
5. Confirm the Docker startup command binds to Railway's assigned `PORT`, with `8000` as a local fallback.
6. Confirm that the model, historical dataset and RAG index are included in the deployed image.
7. Wait for the service to build and start. Test `/health`, `/docs`, forecast and analytics endpoints.
8. Test the assistant separately; its first request may need to download the embedding model if the cache is empty.

The health endpoint is a liveness check, not a full readiness check. A deployment can be healthy while a missing model, dataset, RAG index or provider key causes a feature-specific failure.

### 19.2 Frontend on Vercel

1. Import the PakAir GitHub repository into Vercel.
2. Set the project root directory to `frontend`.
3. Use the Vite build command `npm run build`.
4. Set the output directory to `dist`.
5. Add `VITE_API_BASE_URL` with the Railway backend's public base URL, without a trailing slash.
6. Deploy and test every page against the deployed backend.

Because `VITE_API_BASE_URL` is embedded at build time, changing it requires a new frontend build/deployment.

### 19.3 Production verification

After both services are deployed:

- Open the public frontend URL.
- Confirm that API requests target the Railway URL.
- Check browser developer tools for CORS errors.
- Verify the overview and historical data.
- Verify all five city forecast responses and their dates.
- Verify analytics and shared-date comparison.
- Send an assistant question and inspect its citations.
- Confirm that no private keys or environment files are present in browser assets or public repository files.
- Keep the frontend, backend, health-check and API-documentation URLs in the Project links table up to date.

Do not advertise the app as live forecasting until a current, validated data-ingestion and forecast-input pipeline is implemented and tested.

---

## 20. Known limitations and responsible use

1. **Historical data:** the valid daily dataset currently ends on 30 November 2024.
2. **Forecast date:** the current default model output is an estimate for 1 December 2024, not tomorrow's forecast.
3. **No live station network:** the application does not currently provide verified live measurements from regulatory monitoring stations.
4. **Limited geography:** model coverage is restricted to five cities; results should not be generalized to all of Pakistan.
5. **Weather fallback:** Open-Meteo is used only to fill missing weather values for completed days. It is not a future weather forecast input in the current feature pipeline.
6. **Model uncertainty:** aggregate offline test metrics do not guarantee accuracy during unusual pollution episodes or future periods.
7. **RAG source quality:** answers depend on the contents, quality, licensing and extraction quality of the indexed documents. OCR errors, missing pages or irrelevant documents can affect retrieval.
8. **AI-generated text:** generated answers can still be incomplete or incorrect. Check cited source passages and the original documents.
9. **Not medical or legal advice:** do not use PakAir as a substitute for official health guidance, legal advice or emergency alerts.
10. **Not an official warning system:** PakAir is an academic prototype, not a certified public-safety product.

---

## 21. Troubleshooting

### Backend does not start

- Confirm that the backend virtual environment is active.
- Install `backend/requirements.txt`.
- Run Uvicorn from the `backend` directory.
- Check that port 8000 is not already occupied.

### Dataset not found

Confirm that `backend/datasets/Data set 1.csv` exists. If using a different location, set `HAWAWATCH_DATA_PATH` to the file path. Relative overrides resolve from the backend directory.

### Model file or version error

Confirm that both model files exist:

```text
backend/models/pm25_random_forest.joblib
backend/models/pm25_random_forest.meta.json
```

The installed Scikit-learn version must match the version recorded in the model metadata and requirements.

### Forecast returns a historical estimate

This is expected with the current dataset. Check `data_as_of`, `forecast_date`, `is_live_forecast` and `warning`. Do not interpret the historical estimate as a current prediction.

### Assistant reports a missing index

Ensure `backend/rag_index/passages.npz` exists. If rebuilding, add permitted searchable documents to `backend/rag_docs/` and run:

```powershell
python -m app.rag.ingest
```

### Assistant cannot load the embedding model

The first embedding-model use may require a Hugging Face download. Check internet access, disk space, cache permissions and the `RAG_EMBEDDING_MODEL` value. The configured model must match the model recorded in the index.

### Assistant reports a Groq error

Check `GROQ_API_KEY`, `GROQ_CHAT_MODEL`, provider availability, account quota and network access. Restart the backend after changing its environment file.

### Frontend cannot reach the API

Check `VITE_API_BASE_URL`, ensure the backend is running and inspect browser developer tools. For production, confirm that the Railway `HAWAWATCH_CORS_ORIGINS` value exactly matches the frontend origin.

### Docker Compose cannot find `backend/.env`

Create the file before running `docker compose up`. Compose references it as a required `env_file`.

### Docker frontend displays an old API URL

The Vite API URL is embedded at build time. Update the build argument and rebuild the frontend image.

---

## 22. Development workflow

Recommended local workflow:

1. Create and activate the backend virtual environment.
2. Install backend dependencies.
3. Configure local environment variables.
4. Run the backend and frontend in separate terminals.
5. Make changes in the relevant service, router, page or component.
6. Run backend tests and frontend type/build checks.
7. Verify the affected API and browser workflow.
8. Review `git status` before committing.
9. Confirm that `.env`, virtual environments, Python caches and unapproved source documents are not staged.
10. Commit and push only after the Docker build context and deployment configuration have been checked.

### Rebuilding the Random Forest artifact

The model-training work is documented in `notebooks/03_feature_engineering_model.ipynb`. The export helper is `backend/export_model.py`. It validates expected test results before saving the pipeline and metadata. Re-training should be treated as a model change: review its metrics, feature compatibility, dependency versions and reference predictions before replacing the deployed artifact.

### Rebuilding the RAG index

See [PakAir Insight](#12-pakair-insight-retrieval-augmented-generation) and `backend/RAG_GUIDE.md`. Rebuild the index whenever source documents or the embedding model change.

---

## 23. Future improvements

Potential next development milestones include:

- Add a regularly updated, documented and validated air-quality data pipeline.
- Integrate reliable current observations and clearly label their provider, station and timestamp.
- Implement a genuine future forecast pipeline using forecast-time weather inputs rather than historical observed weather.
- Add automated model monitoring, drift checks and scheduled evaluation.
- Expand supported locations only after obtaining adequate data and evaluating generalization.
- Add model uncertainty intervals and per-city evaluation reporting.
- Improve RAG document curation, source provenance, licensing checks and retrieval evaluation.
- Add readiness checks for the dataset, model, vector index and external providers.
- Add automated CI for backend tests, frontend type checking and Docker image builds.
- Add deployment monitoring, structured logs and operational alerts.

---

## 24. Security and data handling

- Keep `.env` files and API keys out of Git.
- Store production secrets in the hosting provider's environment-variable settings.
- Never expose Groq or other private API keys through `VITE_` frontend variables.
- Keep the repository private until the data, model, document-index contents and redistribution permissions have been reviewed.
- Only ingest documents that you are permitted to process and send to the configured AI provider.
- Treat retrieved document text as untrusted input; the assistant prompt is designed to resist instructions embedded in documents.
- Use only trusted model artifacts. Joblib/pickle-based model files can execute code when loaded if they are maliciously crafted.
- Review the source and licensing terms of datasets, PDFs, models and third-party assets before making the repository public.

---

## 25. Acknowledgements and project status

PakAir brings together work in data preparation, feature engineering, time-series evaluation, API development, frontend engineering and document retrieval.

The repository includes Jupyter notebooks documenting the data and machine-learning workflow, a FastAPI backend, a React frontend, model artifacts, test suites and deployment configuration.

**Current project status:** the React frontend is deployed on Vercel and the FastAPI backend is deployed on Railway. The backend `/health` endpoint has returned `{"status":"ok"}`. Complete end-to-end production checks of all frontend features, API routes, CORS behaviour and the AI assistant should be performed before treating the deployment as fully verified. The public repository release remains a separate release step.

---

**PakAir — Understanding Pakistan's Air Quality Through Data.**
