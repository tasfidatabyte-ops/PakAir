"""Rebuild from original files with python -m app.rag.ingest."""
import json
import re
import tempfile
from pathlib import Path

from . import config as cfg


def pages(path):
    if path.suffix.lower() != ".pdf":
        yield None, path.read_text(encoding="utf-8-sig")
        return

    from pypdf import PdfReader

    for number, page in enumerate(PdfReader(path).pages, 1):
        try:
            yield number, page.extract_text() or ""
        except Exception:
            print(f"Skipped unreadable page {number} in {path.name}")


def collect(files):
    from langchain_text_splitters import RecursiveCharacterTextSplitter

    splitter = RecursiveCharacterTextSplitter(chunk_size=cfg.SIZE, chunk_overlap=cfg.OVERLAP)
    chunks = []
    for path in files:
        start = len(chunks)
        try:
            for page, text in pages(path):
                text = re.sub(r"\n{3,}", "\n\n", text.replace("\x00", "").strip())
                for piece in splitter.split_text(text):
                    chunks.append(dict(source=path.name, page=page,
                                       file_type=path.suffix.lower(), text=piece))
        except Exception as exc:
            del chunks[start:]
            print(f"Skipped {path.name} ({type(exc).__name__})")
            continue
        count = len(chunks) - start
        print(f"{path.name}: {count} chunks" if count else f"No text in {path.name}. Check OCR.")
    return chunks


def save(chunks):
    import faiss
    import numpy as np

    vectors = np.asarray(cfg.embeddings().embed_documents(
        [item["text"] for item in chunks]), dtype="float32")
    if len(vectors) != len(chunks) or not np.isfinite(vectors).all():
        raise ValueError("Invalid vectors")
    index = faiss.IndexFlatIP(vectors.shape[1])
    index.add(vectors)
    # Publish vectors and matching text together. Never deserialize Python pickles.
    cfg.INDEX.parent.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(dir=cfg.INDEX.parent) as tmp:
        dest = Path(tmp) / cfg.INDEX.name
        np.savez(dest, index=faiss.serialize_index(index), model=cfg.MODEL,
                 chunks=json.dumps(chunks))
        dest.replace(cfg.INDEX)


def main():
    cfg.DOCS.mkdir(exist_ok=True)
    files = sorted(p for p in cfg.DOCS.iterdir() if p.is_file()
                   and p.name.lower() != "readme.md"
                   and p.suffix.lower() in {".pdf", ".txt", ".md"})
    if not files:
        print("Add PDF, TXT or MD documents to backend/rag_docs/ first.")
        return 1
    try:
        chunks = collect(files)
        if not chunks:
            print("No usable text. Supply searchable documents or run OCR first.")
            return 1
        save(chunks)
    except ImportError as exc:
        print(f"Dependency problem ({exc.name}). Install requirements.txt.")
        return 1
    except Exception as exc:
        print(f"Index build failed ({type(exc).__name__}). Check local embedding model "
              "access, Hugging Face connectivity, memory and write permissions.")
        return 1
    count = len({c["source"] for c in chunks})
    print(f"Indexed {count}/{len(files)} files, {len(chunks)} chunks in rag_index/{cfg.INDEX.name}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
