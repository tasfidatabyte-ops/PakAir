I am developing a real-world project called **HawaWatch Pakistan**, a Pakistan-focused air-quality monitoring, analytics, and PM2.5 forecasting platform.

I have completed:
- Data exploration and cleaning.
- Feature engineering and model training.
- Random Forest model export and integration.
- Backend data service.
- Backend feature service.
- Backend weather service.
- Model predictor and model validation.

My current automated test results are:
- `tests/test_features.py`: 25 passed.
- `tests/test_predictor.py`: 23 passed.
- Total: **48 passed**.

I now want to implement the three backend router files completely.

## 1. Existing project structure

```text
HawaWatch-Pakistan/
└── backend/
    ├── app/
    │   ├── __init__.py
    │   ├── main.py
    │   ├── model_predictor.py
    │   ├── schemas.py
    │   ├── services/
    │   │   ├── __init__.py
    │   │   ├── data_service.py
    │   │   ├── feature_service.py
    │   │   └── weather_service.py
    │   ├── routers/
    │   │   ├── __init__.py
    │   │   ├── forecast.py
    │   │   ├── analytics.py
    │   │   └── assistant.py
    │   └── utils/
    │       └── __init__.py
    ├── models/
    │   ├── pm25_random_forest.joblib
    │   └── pm25_random_forest.meta.json
    ├── datasets/
    │   └── Data set 1.csv
    ├── rag_docs/
    ├── tests/
    ├── requirements.txt
    └── .env
```

## 2. Important existing modules

Inspect the actual implementations of these files before writing router code:

- `app/services/data_service.py`
- `app/services/feature_service.py`
- `app/services/weather_service.py`
- `app/model_predictor.py`
- `app/schemas.py` if it already contains anything.
- Existing router files, if they already contain code.

Do not invent functions, exception classes, fields, or return structures.

Use the actual interfaces exposed by these modules.

The feature service provides functionality such as:
- `prepare_forecast_features()`
- `generate_city_forecast()`

The data service provides:
- Daily dataset loading.
- City history retrieval.
- Latest observation retrieval.
- Daily aggregation from the original hourly CSV.

The predictor handles the actual Random Forest prediction.

## 3. Router 1: forecast.py

Build a complete FastAPI router for PM2.5 forecasting.

Required endpoints:

**A. City forecast**

```http
GET /api/forecast/{city}
```

Examples:

```http
GET /api/forecast/Lahore
GET /api/forecast/Karachi
GET /api/forecast/Islamabad
```

It should:
- Accept a supported city.
- Call the existing `generate_city_forecast()` service.
- Return the prediction, city, data date, forecast date, forecast status, weather source, and warning when available.
- Use appropriate HTTP error codes.
- Handle unknown cities, insufficient historical data, unavailable pollutants, weather errors, and model errors.
- Never fabricate predictions or substitute missing pollutant measurements with invented values.

**B. Feature inspection endpoint**

```http
GET /api/forecast/{city}/features
```

It should return the prepared model features for inspection and debugging.

Do not expose sensitive internal paths or environment variables.

**C. Multi-city forecast**

```http
GET /api/forecast/
```

It should support obtaining forecasts for all five supported cities.

A failure for one city should not silently become a fabricated prediction. Return a clear per-city success/error result.

Use a clean and maintainable implementation.

## 4. Router 2: analytics.py

Build a complete analytics router using the existing data service.

Required endpoints:

**A. All-city overview**

```http
GET /api/analytics/overview
```

Return useful summary information for all five cities, including:
- Latest available PM2.5 observation.
- Latest observation date.
- Number of available daily records.
- Average PM2.5.
- Maximum PM2.5.
- Minimum PM2.5.

**B. City historical data**

```http
GET /api/analytics/history/{city}
```

Support:
- Optional start date.
- Optional end date.
- Proper date validation.
- Chronological results.
- Clear handling of unsupported cities and invalid date ranges.

**C. City statistics**

```http
GET /api/analytics/statistics/{city}
```

Calculate:
- Mean PM2.5.
- Median PM2.5.
- Minimum PM2.5.
- Maximum PM2.5.
- Standard deviation.
- Number of observations.
- First and last observation dates.

**D. City comparison**

```http
GET /api/analytics/compare
```

Compare the five cities using comparable statistics.

Make sure missing values are handled correctly and JSON responses never contain NaN or Infinity.

Do not introduce SQL, SQLAlchemy, a database, or unnecessary persistence.

## 5. Router 3: assistant.py

Prepare the assistant router structure for the future RAG integration.

Important: **We have NOT implemented our RAG pipeline yet.**

For now:
- Create the router.
- Define a suitable endpoint such as:

```http
POST /api/assistant/chat
```

- Accept a user's environmental question.
- Validate empty messages and unreasonable message lengths.
- Return a clear temporary response indicating that the RAG assistant is not configured yet.
- Keep the implementation ready for future integration with LangChain/LangGraph, FAISS, HuggingFace embeddings, Groq, CrossEncoder and Tavily.
- Do not pretend that retrieval, web search, or LLM generation is working.
- Do not create a fake chatbot response.

Keep RAG implementation separate from the router.

## 6. Technical requirements

Use:
- FastAPI.
- Python type hints.
- Appropriate HTTP status codes.
- Clean exception handling.
- Modular code.
- Pydantic-compatible JSON responses.
- Appropriate endpoint descriptions and tags.
- No duplicate business logic.
- No unnecessary dependencies.

Important constraints:
- Do not modify the existing tested service implementations unless absolutely necessary.
- Do not modify the trained model or model artifacts.
- Do not change the feature list or model input order.
- Do not introduce SQL or SQLAlchemy.
- Do not implement RAG yet.
- Do not create frontend code.
- Do not write `main.py` or redesign `schemas.py` in this task.

## 7. Testing requirements

After implementing the three routers:

- Explain how to test each endpoint using FastAPI's TestClient.
- Provide a dedicated router test file or files.
- Include successful requests and failure cases.
- Mock external weather/API dependencies where appropriate.
- Ensure tests do not depend on live internet access.
- Preserve all existing 48 passing tests.
- Avoid changing working code just to make a new test pass.

## 8. Expected deliverables

Provide complete code for:

```text
app/routers/forecast.py
app/routers/analytics.py
app/routers/assistant.py
```

Also provide any new router-specific test files.

For each file:
1. Explain its purpose.
2. Explain how it communicates with existing services.
3. Provide the complete implementation.
4. Explain how to test it.

Work carefully and inspect the actual project files before coding. If an essential file is missing, ask me to provide it instead of assuming its implementation.

Our next phase after this task will be:
1. Complete `schemas.py`.
2. Complete `main.py` and register all routers.
3. Test the entire FastAPI backend.
4. Learn Docker and containerize the backend.
5. Build the RAG pipeline.
6. Integrate RAG with the assistant endpoint.
7. Build the React frontend.
8. Connect the frontend to the backend.

Our immediate goal is a complete, tested, maintainable backend excluding RAG.