"""Assistant endpoint placeholder. RAG logic will live in a service."""

from typing import Annotated

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, StringConstraints

router = APIRouter(prefix="/api/assistant", tags=["Assistant"])
MAX_MESSAGE_LENGTH = 2000


class ChatRequest(BaseModel):
    message: Annotated[
        str,
        StringConstraints(strip_whitespace=True, min_length=1,
                          max_length=MAX_MESSAGE_LENGTH),
    ]


@router.post("/chat", status_code=501, summary="Not yet implemented")
def chat(request: ChatRequest) -> None:
    """Validates input. No retrieval, search or LLM call happens."""
    raise HTTPException(501, "The RAG assistant is not configured yet.")
