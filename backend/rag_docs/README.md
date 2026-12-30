# Add your original documents here

Put reliable official PDFs, UTF-8 TXT files or Markdown files directly in this folder.
Use searchable PDFs. Run OCR on scans first. No Python changes are needed.
The importer skips README.md, subfolders and unsupported files.

Example names only, not included in this project:

- national_clean_air_policy.pdf
- punjab_clean_air_policy.pdf
- who_air_quality_guidelines.pdf
- paqi_methodology.pdf

After adding, replacing or removing files, run this from backend:

    python -m app.rag.ingest

Check the file counts and any skipped files before using chat.
