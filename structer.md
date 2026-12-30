``` HawaWatch-Pakistan/
│
├── backend/
│   │
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py
│   │   ├── model_predictor.py
│   │   ├── schemas.py
│   │   │
│   │   ├── services/
│   │   │   ├── __init__.py
│   │   │   ├── feature_service.py
│   │   │   ├── data_service.py
│   │   │   └── weather_service.py
│   │   │
│   │   ├── routers/
│   │   │   ├── __init__.py
│   │   │   ├── forecast.py
│   │   │   ├── analytics.py
│   │   │   └── assistant.py
│   │   │
│   │   └── utils/
│   │       └── __init__.py
│   │
│   ├── models/
│   │   ├── pm25_random_forest.joblib
│   │   └── pm25_random_forest.meta.json
│   │
│   ├── datasets/
│   │   └── daily_air_quality.csv
│   │
│   ├── rag_docs/
│   │   └── official_environmental_documents/
│   │
│   ├── rag/
│   │   ├── __init__.py
│   │   ├── ingestion.py
│   │   ├── retrieval.py
│   │   ├── generation.py
│   │   └── graph.py
│   │
│   ├── tests/
│   │   ├── __init__.py
│   │   ├── test_predictor.py
│   │   ├── test_features.py
│   │   ├── test_forecast.py
│   │   ├── test_analytics.py
│   │   └── test_assistant.py
│   │
│   ├── export_model.py
│   ├── requirements.txt
│   ├── .env
│   └── .gitignore
│
├── notebooks/
│   ├── 01_data_inspection.ipynb
│   ├── 02_data_cleaning_preprocessing.ipynb
│   └── 03_feature_engineering_model.ipynb
│
├── DOCS/
│   ├── project_requirements.md
│   └── model_documentation.md
│
├── frontend/
│   └── React application
│
├── Dockerfile
├── docker-compose.yml
└── README.md
```