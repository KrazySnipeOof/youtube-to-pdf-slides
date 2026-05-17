import json
import re
import subprocess
import tempfile
from pathlib import Path

import requests
from youtube_transcript_api import YouTubeTranscriptApi
from youtube_transcript_api._errors import NoTranscriptFound, TranscriptsDisabled, VideoUnavailable

from theme import CONFIG


class IngestError(Exception):
    """Raised when transcript ingestion fails."""


def extract_video_id(url: str) -> str | None:
    if not url:
        return None
    match = re.search(r"(?:v=|youtu\.be/|youtube\.com/shorts/)([^&\n?#]+)", url)
    return match.group(1) if match else None


def _run_ytdlp_json(url: str) -> dict:
    try:
        proc = subprocess.run(
            ["yt-dlp", "-J", "--skip-download", url],
            check=True,
            capture_output=True,
            text=True,
        )
        return json.loads(proc.stdout)
    except Exception:
        return {}


def _pick_caption_track(meta: dict) -> str | None:
    candidates = []
    for field in ("subtitles", "automatic_captions"):
        tracks = meta.get(field, {})
        if not isinstance(tracks, dict):
            continue
        for lang, entries in tracks.items():
            if not isinstance(lang, str) or not lang.startswith("en"):
                continue
            for entry in entries or []:
                url = entry.get("url")
                if url:
                    ext = (entry.get("ext") or "").lower()
                    score = 0
                    if field == "subtitles":
                        score += 5
                    if ext == "vtt":
                        score += 3
                    candidates.append((score, url))
    if not candidates:
        return None
    candidates.sort(key=lambda item: item[0], reverse=True)
    return candidates[0][1]


def _vtt_to_text(vtt: str) -> str:
    text = re.sub(r"WEBVTT.*?\n", "", vtt, flags=re.DOTALL)
    text = re.sub(r"\d{2}:\d{2}:\d{2}\.\d{3}\s+-->\s+\d{2}:\d{2}:\d{2}\.\d{3}.*", "", text)
    text = re.sub(r"<[^>]+>", "", text)
    lines = [ln.strip() for ln in text.splitlines() if ln.strip() and not ln.strip().isdigit()]
    return " ".join(lines)


def _download_caption_text(track_url: str) -> str:
    try:
        response = requests.get(track_url, timeout=30)
        response.raise_for_status()
        return _vtt_to_text(response.text)
    except Exception as exc:
        raise IngestError("Failed to download subtitles from yt-dlp track URL.") from exc


def _download_audio(url: str, target_dir: Path) -> Path:
    output_pattern = str(target_dir / "%(id)s.%(ext)s")
    try:
        subprocess.run(
            ["yt-dlp", "-f", "bestaudio", "-o", output_pattern, url],
            check=True,
            capture_output=True,
            text=True,
        )
    except Exception as exc:
        raise IngestError("Failed to download video audio for Whisper fallback.") from exc

    files = sorted(target_dir.glob("*"), key=lambda p: p.stat().st_mtime, reverse=True)
    if not files:
        raise IngestError("No audio file downloaded for Whisper fallback.")
    return files[0]


def _transcribe_with_whisper(audio_path: Path) -> str:
    try:
        import whisper  # type: ignore
    except Exception as exc:
        raise IngestError("Whisper fallback is unavailable. Install openai-whisper.") from exc

    try:
        model = whisper.load_model(CONFIG["whisper_model"])
        result = model.transcribe(str(audio_path))
        return str(result.get("text", "")).strip()
    except Exception as exc:
        raise IngestError("Whisper transcription failed.") from exc


def ingest_youtube_transcript(url: str) -> dict:
    meta = _run_ytdlp_json(url)
    title = str(meta.get("title") or "YouTube Presentation")
    video_id = str(meta.get("id") or extract_video_id(url) or "")
    caption_track = _pick_caption_track(meta)

    transcript_text = ""
    if caption_track:
        transcript_text = _download_caption_text(caption_track).strip()

    if not transcript_text and meta:
        with tempfile.TemporaryDirectory() as td:
            audio_path = _download_audio(url, Path(td))
            transcript_text = _transcribe_with_whisper(audio_path)

    # Safety fallback to youtube-transcript-api when yt-dlp is unavailable.
    if not transcript_text:
        try:
            ytt = YouTubeTranscriptApi()
            transcript = ytt.fetch(video_id)
            transcript_text = " ".join(entry.text for entry in transcript).strip()
        except (NoTranscriptFound, TranscriptsDisabled, VideoUnavailable) as exc:
            raise IngestError("No subtitles or transcript available for this video.") from exc
        except Exception as exc:
            raise IngestError("Failed to load transcript with yt-dlp and fallback API.") from exc

    if not transcript_text:
        raise IngestError("No transcript could be extracted from this video.")

    return {
        "video_id": video_id,
        "title": title,
        "transcript": transcript_text,
    }
