"""HawaWatch Pakistan API entry point.

Run from the backend/ folder:  python -m uvicorn app.main:app --reload
"""
import logging
import os
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.routers import analytics, assistant, forecast
from app.schemas import ErrorResponse, HealthResponse, RootResponse

# Optional settings file: backend/.env
load_dotenv(Path(__file__).resolve().parents[1] / ".env")

APP_VERSION = "1.0.0"

# Usual local React addresses (Vite and Create React App). After deployment,
# set HAWAWATCH_CORS_ORIGINS to a comma-separated list of frontend URLs.
DEFAULT_CORS_ORIGINS = (
    "http://localhost:5173,http://127.0.0.1:5173,"
    "http://localhost:3000,http://127.0.0.1:3000"
)

logger = logging.getLogger(__name__)

app = FastAPI(
    title="Hawa Watch API",
    description=(
        "Air-quality analytics and next-day PM2.5 forecasting "
        "for cities in Pakistan."
    ),
    version=APP_VERSION,
)


# Added before CORS so that error responses also get the CORS headers.
@app.middleware("http")
async def handle_unexpected_errors(request: Request, call_next):
    """Log unexpected errors and return a safe message."""
    try:
        return await call_next(request)
    except Exception:
        logger.exception("Unhandled error on %s", request.url.path)
        error = ErrorResponse(detail="The request could not be completed.")
        return JSONResponse(status_code=500, content=error.model_dump())


cors_origins = [
    origin.strip().rstrip("/")
    for origin in os.getenv(
        "HAWAWATCH_CORS_ORIGINS", DEFAULT_CORS_ORIGINS
    ).split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)

# Each router already defines its own prefix and tags.
for module in (forecast, analytics, assistant):
    app.include_router(module.router)


@app.get("/", tags=["General"], summary="API status message")
def root() -> RootResponse:
    return RootResponse(
        message="Hawa Watch API is running.",
        version=APP_VERSION,
        docs="/docs",
    )


@app.get("/health", tags=["General"], summary="Health check")
def health() -> HealthResponse:
    """Liveness only: it does not check the model, dataset or weather API."""
    return HealthResponse(status="ok")
