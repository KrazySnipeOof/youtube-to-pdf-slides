import json
import os
import re
from collections import Counter

import requests

from theme import CONFIG, LAYOUTS


class SummarizeError(Exception):
    """Raised when summarization or schema validation fails."""


def _strip_markdown_fences(raw: str) -> str:
    cleaned = raw.strip()
    cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned, flags=re.IGNORECASE)
    cleaned = re.sub(r"\s*```$", "", cleaned)
    return cleaned.strip()


def _to_title_case(text: str) -> str:
    return " ".join(word.capitalize() for word in str(text).split())


def _trim_words(text: str, max_words: int) -> str:
    words = str(text).split()
    return " ".join(words[:max_words])


def _sanitize_bullet(text: str) -> str:
    bullet = str(text).strip().rstrip(".")
    bullet = re.sub(r"^(the presenter says|in this section|this section covers)\s*", "", bullet, flags=re.IGNORECASE)
    return _trim_words(bullet, 12)


def _prompt_for_slides(transcript: str, max_slides: int) -> str:
    return f"""
You are creating a high-quality educational presentation from a YouTube transcript.
Return ONLY valid JSON, no markdown, no prose.

Return this exact top-level schema:
{{
  "deck_title": "string",
  "slides": [
    {{
      "slide_number": 1,
      "layout": "TITLE | OUTLINE | TWO_COLUMN | TIER_LIST | TAKEAWAYS | CLOSING",
      "title": "string",
      "subtitle": "string or null",
      "content": {{}}
    }}
  ]
}}

Rules:
- Maximum {max_slides} slides
- Use only the 6 allowed layouts
- Slide 1 must be TITLE
- Last slide should be CLOSING
- Use OUTLINE for overview content
- Use TWO_COLUMN for comparisons
- Use TIER_LIST for ranked content
- Use TAKEAWAYS for summary/core principles
- Title max 8 words, title case
- Bullets max 12 words each, max 5 bullets per list
- No transcript filler language
- No image generation requests

Content schema by layout:
1) TITLE content:
   {{
     "description": "string",
     "concept_pills": ["string", "string", "string"],
     "image_query": "string"
   }}
2) OUTLINE content:
   {{
     "outline_bullets": ["string"],
     "table": {{
       "columns": ["string", "string", "string"],
       "rows": [["string", "string", "string"]]
     }}
   }}
3) TWO_COLUMN content:
   {{
     "left_header": "string",
     "left_bullets": ["string"],
     "right_header": "string",
     "right_body": "string",
     "right_image_query": "string"
   }}
4) TIER_LIST content:
   {{
     "columns": ["string", "string", "string"],
     "rows": [["string", "string", "string"]]
   }}
5) TAKEAWAYS content:
   {{
     "intro": "string",
     "blocks": [
       {{"label": "string", "bullets": ["string", "string"]}}
     ]
   }}
6) CLOSING content:
   {{
     "bullets": ["string", "string", "string"],
     "closing_line": "string"
   }}

Transcript:
{transcript[:16000]}
"""


def _call_openai(prompt: str) -> str:
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        raise SummarizeError("OPENAI_API_KEY is not set for gpt-4o summarization.")
    response = requests.post(
        "https://api.openai.com/v1/chat/completions",
        headers={"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"},
        json={
            "model": CONFIG["llm_model"],
            "messages": [
                {"role": "system", "content": "Return JSON only."},
                {"role": "user", "content": prompt},
            ],
            "temperature": 0.3,
        },
        timeout=120,
    )
    response.raise_for_status()
    payload = response.json()
    return payload["choices"][0]["message"]["content"]


def _call_ollama(prompt: str, model: str) -> str:
    response = requests.post(
        "http://localhost:11434/api/chat",
        json={
            "model": model,
            "stream": False,
            "messages": [
                {"role": "system", "content": "Return JSON only."},
                {"role": "user", "content": prompt},
            ],
        },
        timeout=180,
    )
    response.raise_for_status()
    payload = response.json()
    return payload["message"]["content"]


def _call_perplexity_fallback(prompt: str) -> str:
    api_key = os.getenv("PERPLEXITY_API_KEY")
    if not api_key:
        raise SummarizeError("No supported LLM API key available for summarization.")
    response = requests.post(
        "https://api.perplexity.ai/chat/completions",
        headers={"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"},
        json={
            "model": "sonar-pro",
            "messages": [
                {"role": "system", "content": "Return JSON only."},
                {"role": "user", "content": prompt},
            ],
            "temperature": 0.2,
            "max_tokens": 4096,
        },
        timeout=120,
    )
    response.raise_for_status()
    payload = response.json()
    return payload["choices"][0]["message"]["content"]


def _collect_layout_bullets(layout: str, content: dict) -> list[str]:
    if layout == "TITLE":
        return [content.get("description", "")]
    if layout == "OUTLINE":
        return list(content.get("outline_bullets", []))
    if layout == "TWO_COLUMN":
        bullets = list(content.get("left_bullets", []))
        if content.get("right_body"):
            bullets.append(str(content.get("right_body")))
        return bullets
    if layout == "TIER_LIST":
        rows = content.get("rows", [])
        bullets = []
        for row in rows[:5]:
            if isinstance(row, list):
                bullets.append(" - ".join(str(x) for x in row[:3]))
        return bullets
    if layout == "TAKEAWAYS":
        bullets = []
        for block in content.get("blocks", [])[:4]:
            if isinstance(block, dict):
                bullets.extend(block.get("bullets", [])[:2])
        return bullets
    if layout == "CLOSING":
        return list(content.get("bullets", []))
    return []


def _normalize_slide(raw_slide: dict, index: int) -> dict:
    layout = str(raw_slide.get("layout", "TWO_COLUMN")).strip().upper()
    if layout not in LAYOUTS:
        layout = "TWO_COLUMN"

    title = _trim_words(_to_title_case(raw_slide.get("title", f"Slide {index}")), 8)
    subtitle = raw_slide.get("subtitle")
    content = raw_slide.get("content") if isinstance(raw_slide.get("content"), dict) else {}

    # Enforce bullet constraints per layout.
    if "outline_bullets" in content and isinstance(content["outline_bullets"], list):
        content["outline_bullets"] = [_sanitize_bullet(b) for b in content["outline_bullets"][:5] if _sanitize_bullet(b)]
    if "left_bullets" in content and isinstance(content["left_bullets"], list):
        content["left_bullets"] = [_sanitize_bullet(b) for b in content["left_bullets"][:5] if _sanitize_bullet(b)]
    if "bullets" in content and isinstance(content["bullets"], list):
        content["bullets"] = [_sanitize_bullet(b) for b in content["bullets"][:5] if _sanitize_bullet(b)]
    if "blocks" in content and isinstance(content["blocks"], list):
        normalized_blocks = []
        for block in content["blocks"][:4]:
            if not isinstance(block, dict):
                continue
            block_bullets = block.get("bullets", [])
            if not isinstance(block_bullets, list):
                block_bullets = []
            normalized_blocks.append(
                {
                    "label": _trim_words(str(block.get("label", "Key Point")), 4),
                    "bullets": [_sanitize_bullet(b) for b in block_bullets[:3] if _sanitize_bullet(b)],
                }
            )
        content["blocks"] = normalized_blocks

    return {
        "slide_number": index,
        "layout": layout,
        "title": title,
        "subtitle": None if subtitle is None else str(subtitle),
        "content": content,
        "bullet_points": _collect_layout_bullets(layout, content)[:5],
    }


def summarize_transcript(transcript: str, slide_count: int = 10) -> dict:
    max_slides = min(max(2, int(slide_count)), int(CONFIG["max_slides"]))
    prompt = _prompt_for_slides(transcript, max_slides)

    model = str(CONFIG.get("llm_model", "gpt-4o"))
    try:
        if model.startswith("ollama/"):
            raw = _call_ollama(prompt, model.split("/", 1)[1])
        elif model.startswith("gpt-"):
            if os.getenv("OPENAI_API_KEY"):
                raw = _call_openai(prompt)
            else:
                raw = _call_perplexity_fallback(prompt)
        else:
            raw = _call_perplexity_fallback(prompt)
    except requests.RequestException as exc:
        raise SummarizeError("LLM call failed while summarizing transcript.") from exc

    try:
        parsed = json.loads(_strip_markdown_fences(raw))
    except json.JSONDecodeError as exc:
        raise SummarizeError("LLM returned invalid JSON.") from exc

    slides = parsed.get("slides", []) if isinstance(parsed, dict) else []
    if not isinstance(slides, list) or not slides:
        raise SummarizeError("Summarization produced no slides.")

    normalized = [_normalize_slide(slide if isinstance(slide, dict) else {}, idx + 1) for idx, slide in enumerate(slides[:max_slides])]
    if normalized:
        normalized[0]["layout"] = "TITLE"
        normalized[-1]["layout"] = "CLOSING"

    layout_breakdown = dict(Counter(s["layout"] for s in normalized))
    return {
        "title": _trim_words(_to_title_case(parsed.get("deck_title", "YouTube Summary Deck")), 8),
        "slides": normalized,
        "layout_breakdown": layout_breakdown,
    }
