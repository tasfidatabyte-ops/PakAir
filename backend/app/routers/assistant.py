"""PakAir document chat."""
from app.rag.service import RagError, answer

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


class Source(BaseModel):
    id: int
    filename: str
    page: int | None


class ChatResponse(BaseModel):
    answer: str
    sources: list[Source]


@router.post("/chat", summary="Ask about indexed air-quality documents")
def chat(request: ChatRequest) -> ChatResponse:
    """Source IDs correspond to retrieved passages. PDF pages start at 1."""
    try:
        return ChatResponse(**answer(request.message))
    except RagError as exc:
        raise HTTPException(exc.status, str(exc)) from None
