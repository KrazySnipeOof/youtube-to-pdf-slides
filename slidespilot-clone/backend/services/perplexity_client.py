import json
import os
import re

import requests


class PerplexityError(Exception):
    """Raised when Perplexity generation fails."""


def _strip_markdown_fences(raw: str) -> str:
    cleaned = raw.strip()
    cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned, flags=re.IGNORECASE)
    cleaned = re.sub(r"\s*```$", "", cleaned)
    return cleaned.strip()


def generate_slides_from_transcript(transcript: str, num_slides: int = 10) -> dict:
    api_key = os.getenv("PERPLEXITY_API_KEY")
    if not api_key:
        raise PerplexityError("PERPLEXITY_API_KEY is not set.")

    prompt = f"""
You are a presentation expert. Convert the following video transcript into a slide deck.
Return ONLY a valid JSON object — no markdown, no explanation, no extra text.

JSON format:
{{
  "title": "Presentation Title",
  "slides": [
    {{
      "slide_number": 1,
      "title": "Slide Title",
      "bullet_points": ["point 1", "point 2", "point 3"],
      "speaker_notes": "Optional notes for this slide"
    }}
  ]
}}

Rules:
- Make exactly {num_slides} slides
- Each slide has 3–5 concise bullet points
- Bullet points must be factual and derived directly from the transcript
- Do not fabricate content not in the transcript
- The title must summarize the full video
- Keep writing concise, polished, and presentation-ready
- Ensure each slide title reads like a clear section heading
- Include one high-signal takeaway in bullet_points for every slide

Transcript:
{transcript[:8000]}
"""

    try:
        response = requests.post(
            "https://api.perplexity.ai/chat/completions",
            headers={
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json",
            },
            json={
                "model": "sonar-pro",
                "messages": [
                    {
                        "role": "system",
                        "content": "You are a JSON-only response bot. Never include markdown.",
                    },
                    {"role": "user", "content": prompt},
                ],
                "temperature": 0.3,
                "max_tokens": 4096,
            },
            timeout=90,
        )
        response.raise_for_status()
    except requests.RequestException as exc:
        raise PerplexityError("Failed to call Perplexity API.") from exc

    payload = response.json()
    try:
        raw = payload["choices"][0]["message"]["content"]
    except (KeyError, IndexError, TypeError) as exc:
        raise PerplexityError("Unexpected Perplexity API response format.") from exc

    if not isinstance(raw, str):
        raise PerplexityError("Perplexity API response content was not text.")

    try:
        slide_data = json.loads(_strip_markdown_fences(raw))
    except json.JSONDecodeError as exc:
        raise PerplexityError("Perplexity returned invalid JSON content.") from exc

    if not isinstance(slide_data, dict) or not isinstance(slide_data.get("slides"), list):
        raise PerplexityError("Perplexity JSON is missing required slide fields.")
    return slide_data
