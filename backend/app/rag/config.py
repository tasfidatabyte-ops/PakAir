import os
from functools import lru_cache
from pathlib import Path

from dotenv import load_dotenv

ROOT = Path(__file__).resolve().parents[2]
load_dotenv(ROOT / ".env")
DOCS = ROOT / "rag_docs"
INDEX = ROOT / "rag_index" / "passages.npz"
CHAT = os.getenv("GROQ_CHAT_MODEL") or "openai/gpt-oss-20b"
MODEL = os.getenv("RAG_EMBEDDING_MODEL") or "sentence-transformers/all-MiniLM-L6-v2"
SIZE, OVERLAP, TOP_K = 900, 120, 4


@lru_cache(maxsize=1)
def embeddings():
    from langchain_huggingface import HuggingFaceEmbeddings

    return HuggingFaceEmbeddings(
        model_name=MODEL, model_kwargs={"device": "cpu"},
        encode_kwargs={"normalize_embeddings": True},
    )
