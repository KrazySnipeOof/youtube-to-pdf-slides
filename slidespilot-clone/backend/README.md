# Styled YouTube-to-PPT Pipeline

This backend converts a YouTube URL into a polished educational deck using a strict layout system.

## Files

- `main.py` - CLI entrypoint
- `ingest.py` - transcript ingestion via `yt-dlp` with Whisper fallback
- `summarize.py` - LLM summarization + schema validation
- `render.py` - 6 fixed layout renderers using `python-pptx`
- `theme.py` - centralized `THEME` and `CONFIG`
- `app.py` - Flask API (`/convert`, `/download/<file>`)

## Install

```bash
pip install -r requirements.txt
```

## Environment

Create `.env` in project root or backend root with at least one LLM key:

```env
OPENAI_API_KEY=...
# Optional fallback:
PERPLEXITY_API_KEY=...
PORT=5001
```

## Run CLI

```bash
python main.py --url "https://youtube.com/watch?v=..." --slides 10
```

## Run API

```bash
python app.py
```

POST `/convert` body:

```json
{ "url": "https://youtube.com/watch?v=...", "num_slides": 10 }
```

Response includes generated file path via `download_url`, plus slide metadata for app embedding.

## Notes

- Image generation is disabled (`CONFIG["enable_images"] = False`).
- Layout rendering is fixed in code; LLM controls content only.
- Global style uses cream background and navy/gold accents per theme rules.
