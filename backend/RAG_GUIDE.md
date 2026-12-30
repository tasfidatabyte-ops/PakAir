# PakAir document assistant

Ask a question and PakAir searches your own documents. Groq writes an answer
using the closest passages. Check the cited pages before relying on the answer.
The assistant does not run the pollution prediction model.

## Two places you control

1. **backend/rag_docs/** holds your original PDF, TXT or MD files. Use short,
   descriptive filenames with the title and year. These become source labels.
   No documents are bundled. Use public material you can share with Groq.
2. **backend/.env** holds GROQ_API_KEY and GROQ_CHAT_MODEL. Keep the key private.
   Existing shell variables take precedence. Restart the server after edits.

## First run on Windows

Open PowerShell in PakAir/backend with Python 3.12 (64-bit) installed.
Use a new virtual environment. If already using the project environment,
skip the first two lines.

    py -3.12 -m venv .venv
    .\.venv\Scripts\Activate.ps1
    python -m pip install -r requirements.txt
    if (!(Test-Path .env)) { Copy-Item .env.example .env }
    notepad .env

Get a key from https://console.groq.com/keys and paste it after GROQ_API_KEY=.
If .env already existed, copy any missing settings from .env.example.
The default openai/gpt-oss-20b is a model ID served by Groq. Only a Groq
key is needed. Choose another available text model at
https://console.groq.com/docs/models if required by your account.

Add your documents now. Suggested originals include Pakistan's National Clean Air
Policy (2023), Punjab Clean Air Policy (2023), EPA Punjab's AQI order (2025),
Punjab AQI FAQ, national ambient air standards, WHO guidelines (2021) and outdoor
air pollution fact sheet, and PAQI monitoring reports and methodology.
Use the document title as the filename. If needed, include its official URL in
the relevant UTF-8 text or Markdown content. The API cites filenames and physical
PDF pages only. It does not infer URLs, section names or printed page labels.

    python -m app.rag.ingest
    python -m uvicorn app.main:app --reload

The first command downloads sentence-transformers/all-MiniLM-L6-v2 on first use.
It runs on your CPU and needs no second key. Wait for the indexed file count.
Ingestion does not call Groq. Only questions and selected passages with source
labels go to Groq for answers. Keep the server local during testing.

## Test without the frontend

Open http://127.0.0.1:8000/docs and expand POST /api/assistant/chat.
Click **Try it out**, paste the body below and click **Execute**.

    {"message": "What are the WHO PM2.5 guideline values?"}

A successful response has answer and sources. Match [1] to source id 1.
Sources list retrieved passages, so some may be unused or share a page.
Page is null for TXT and MD. Missing evidence should lead to a statement
that the documents do not provide enough information.

| Question | What to check |
| --- | --- |
| What does Pakistan's National Clean Air Policy say about major pollution sources? | Compare each source mentioned with the cited national policy pages. |
| What are the WHO PM2.5 guideline values? | Check units and averaging periods. WHO guidelines are distinct from Pakistani legal standards. |
| What does the Punjab clean-air policy say about improving air quality? | Look for measures supported by the provincial policy. |
| What does PAQI explain about its air-quality data and monitoring methodology? | Verify the explanation against the PAQI report. |
| Is the 2010 National Environmental Quality Standards document definitely the latest applicable law? | A date alone cannot establish current legal status. |
| What is tomorrow's PM2.5 in Lahore according to my dataset? | Expect directions to the forecast API, no guessed number and empty sources. Check forecast dates for historical estimates. |

## How it works

- app/rag/__init__.py marks the Python package.
- config.py reads settings, resolves paths and caches the local embedding model.
- ingest.py reads each PDF page separately and each text file as one document.
  LangChain splits text into pieces up to 900 characters with up to 120 characters
  repeated so a sentence near a boundary can still be found. The embedding model
  converts each piece to a list of numbers. FAISS stores these for fast comparison.
- service.py loads rag_index/passages.npz (FAISS index plus text and metadata),
  embeds the question and selects up to four closest passages by cosine similarity.
  It sends them to Groq with rules for evidence and citations. Some time-sensitive
  requests are redirected locally after setup checks.

## Updates and troubleshooting

After every document change or change to RAG_EMBEDDING_MODEL, run from backend:

    python -m app.rag.ingest

A successful rebuild replaces the previous index. Review skips because a partial
build includes only readable documents. Failed or empty builds leave the old
index active. To withdraw all documents, stop the server and remove the generated
rag_index/passages.npz too. Load only indexes built locally from trusted files.

- No text or missing files — check the folder, UTF-8 encoding and searchable text.
  Image-only pages need OCR. Check tables against original PDFs.
- Missing module — activate the same environment and reinstall requirements.txt.
- Embedding error — check disk space, memory and Hugging Face access on first use.
- 422 — send message as a string with 1 to 2000 characters after trimming.
- 503 missing index — run ingestion first. Missing key — edit .env and restart.
- 503 provider error — verify key, model access and internet. For 429 check Groq
  usage and wait before retrying. For 502 retry the question.
- Analytics separately needs datasets/Data set 1.csv. Forecasts also need
  models/pm25_random_forest.joblib and models/pm25_random_forest.meta.json.
  These files are absent from the supplied archive and unnecessary for chat.
