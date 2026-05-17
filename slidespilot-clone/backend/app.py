import os
from pathlib import Path

from dotenv import load_dotenv
from flask import Flask, jsonify, request, send_from_directory

from ingest import IngestError, ingest_youtube_transcript
from render import RenderError, render_pptx
from summarize import SummarizeError, summarize_transcript

load_dotenv()

BASE_DIR = Path(__file__).resolve().parent
OUTPUT_DIR = BASE_DIR / "outputs"
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

app = Flask(__name__)


def _extract_youtube_url(payload: dict) -> str | None:
    for key in ("url", "youtube_url", "link"):
        value = payload.get(key)
        if isinstance(value, str) and value.strip():
            return value.strip()
    return None


def _extract_slide_count(payload: dict, default: int = 10) -> int:
    for key in ("num_slides", "slide_count", "slides"):
        raw = payload.get(key)
        if raw is None:
            continue
        try:
            count = int(raw)
        except (TypeError, ValueError):
            return default
        return max(1, min(count, 30))
    return default


def _flatten_for_app(slides: list[dict]) -> list[dict]:
    output = []
    for idx, slide in enumerate(slides, start=1):
        title = str(slide.get("title") or f"Slide {idx}")
        bullet_points = [str(item) for item in slide.get("bullet_points", []) if str(item).strip()][:5]
        output.append(
            {
                "slide_number": idx,
                "title": title,
                "bullet_points": bullet_points,
                "speaker_notes": "",
            }
        )
    return output


@app.post("/convert")
def convert():
    payload = request.get_json(silent=True) or request.form.to_dict() or {}
    youtube_url = _extract_youtube_url(payload)
    if not youtube_url:
        return jsonify({"error": "Missing YouTube URL"}), 400

    slide_count = _extract_slide_count(payload, default=10)

    try:
        ingest_data = ingest_youtube_transcript(youtube_url)
        slide_doc = summarize_transcript(ingest_data["transcript"], slide_count=slide_count)
        render_meta = render_pptx(slide_doc, output_dir=str(OUTPUT_DIR))
        output_path = render_meta["output_path"]
        print(
            f"[render] slides={render_meta['slide_count']} "
            f"layouts={render_meta['layout_breakdown']}"
        )
    except (IngestError, SummarizeError, RenderError) as exc:
        return jsonify({"error": str(exc)}), 400
    except Exception:
        return jsonify({"error": "Failed to convert video to presentation."}), 500

    filename = Path(output_path).name
    app_slides = _flatten_for_app(slide_doc.get("slides", []))
    return jsonify(
        {
            "message": "Conversion successful",
            "title": slide_doc.get("title", "Presentation"),
            "slides": app_slides,
            "filename": filename,
            "download_url": f"/download/{filename}",
            "layout_breakdown": render_meta["layout_breakdown"],
            "slide_count": render_meta["slide_count"],
        }
    )


@app.get("/download/<path:filename>")
def download(filename: str):
    file_path = OUTPUT_DIR / filename
    if not file_path.exists():
        return jsonify({"error": "File not found"}), 404
    return send_from_directory(str(OUTPUT_DIR), filename, as_attachment=True)


@app.get("/health")
def health():
    return jsonify({"status": "ok"})


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.getenv("PORT", "5000")), debug=False)
