import re

from youtube_transcript_api import YouTubeTranscriptApi
from youtube_transcript_api._errors import (
    NoTranscriptFound,
    TranscriptsDisabled,
    VideoUnavailable,
)


class TranscriptError(Exception):
    """Raised when transcript extraction fails."""


def extract_video_id(url: str) -> str | None:
    if not url:
        return None

    patterns = [
        r"(?:v=|youtu\.be/)([^&\n?#]+)",
        r"youtube\.com/shorts/([^&\n?#]+)",
        r"youtube\.com/embed/([^&\n?#]+)",
    ]
    for pattern in patterns:
        match = re.search(pattern, url)
        if match:
            return match.group(1)
    return None


def get_transcript(video_id: str) -> str:
    if not video_id:
        raise TranscriptError("Invalid YouTube URL. Could not extract video id.")

    ytt = YouTubeTranscriptApi()
    try:
        transcript = ytt.fetch(video_id)
    except (NoTranscriptFound, TranscriptsDisabled):
        raise TranscriptError("No transcript/captions are available for this video.")
    except VideoUnavailable:
        raise TranscriptError("This YouTube video is unavailable.")
    except Exception as exc:
        raise TranscriptError("Failed to fetch transcript from YouTube.") from exc

    text = " ".join(entry.text for entry in transcript)
    if not text.strip():
        raise TranscriptError("No transcript/captions are available for this video.")
    return text
