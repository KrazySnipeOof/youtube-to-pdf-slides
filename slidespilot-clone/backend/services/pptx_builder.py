import os
import uuid

from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN
from pptx.util import Inches, Pt


class PptxBuildError(Exception):
    """Raised when PPTX creation fails."""


BG_COLOR = RGBColor(0xF4, 0xF1, 0xEA)
CARD_COLOR = RGBColor(0xEE, 0xE9, 0xDE)
TITLE_COLOR = RGBColor(0x16, 0x16, 0x16)
BODY_COLOR = RGBColor(0x2B, 0x2B, 0x2B)
MUTED_COLOR = RGBColor(0x55, 0x55, 0x55)
ACCENT_COLOR = RGBColor(0xD4, 0xA2, 0x2A)


def _set_background(slide):
    fill = slide.background.fill
    fill.solid()
    fill.fore_color.rgb = BG_COLOR


def _add_textbox(slide, left, top, width, height, text="", size=20, bold=False, color=BODY_COLOR, align=PP_ALIGN.LEFT):
    box = slide.shapes.add_textbox(left, top, width, height)
    frame = box.text_frame
    frame.clear()
    paragraph = frame.paragraphs[0]
    paragraph.text = text
    paragraph.alignment = align
    run = paragraph.runs[0] if paragraph.runs else paragraph.add_run()
    run.font.size = Pt(size)
    run.font.bold = bold
    run.font.color.rgb = color
    run.font.name = "Calibri"
    return box


def _add_card(slide, left, top, width, height):
    card = slide.shapes.add_shape(1, left, top, width, height)  # MSO_SHAPE.RECTANGLE
    fill = card.fill
    fill.solid()
    fill.fore_color.rgb = CARD_COLOR
    card.line.fill.background()
    return card


def _trim_title(text: str, max_chars: int = 70) -> str:
    clean = (text or "").strip()
    if len(clean) <= max_chars:
        return clean
    return clean[: max_chars - 1].rstrip() + "..."


def _coerce_points(raw_points):
    points = raw_points if isinstance(raw_points, list) else []
    normalized = [str(p).strip() for p in points if str(p).strip()]
    return normalized[:6]


def _add_title_slide(prs: Presentation, deck_title: str, deck_subtitle: str):
    slide = prs.slides.add_slide(prs.slide_layouts[6])  # blank
    _set_background(slide)

    # Accent bar
    bar = slide.shapes.add_shape(1, Inches(0.6), Inches(0.6), Inches(0.18), Inches(6.3))
    bar.fill.solid()
    bar.fill.fore_color.rgb = ACCENT_COLOR
    bar.line.fill.background()

    _add_textbox(
        slide,
        Inches(1.0),
        Inches(0.9),
        Inches(11.2),
        Inches(1.4),
        text=_trim_title(deck_title, 90) or "Presentation",
        size=42,
        bold=True,
        color=TITLE_COLOR,
    )

    _add_textbox(
        slide,
        Inches(1.0),
        Inches(2.3),
        Inches(10.6),
        Inches(1.0),
        text=deck_subtitle,
        size=20,
        bold=False,
        color=MUTED_COLOR,
    )

    _add_textbox(
        slide,
        Inches(1.0),
        Inches(6.45),
        Inches(6.0),
        Inches(0.5),
        text="Auto-generated from YouTube transcript",
        size=12,
        bold=False,
        color=MUTED_COLOR,
    )


def _add_content_slide(prs: Presentation, slide_title: str, bullet_points: list[str], speaker_notes: str):
    slide = prs.slides.add_slide(prs.slide_layouts[6])  # blank
    _set_background(slide)

    _add_textbox(
        slide,
        Inches(0.8),
        Inches(0.5),
        Inches(11.4),
        Inches(0.9),
        text=_trim_title(slide_title, 85),
        size=34,
        bold=True,
        color=TITLE_COLOR,
    )

    # Split into two visual cards to resemble the reference style.
    left_card = _add_card(slide, Inches(0.8), Inches(1.6), Inches(5.45), Inches(5.2))
    right_card = _add_card(slide, Inches(6.45), Inches(1.6), Inches(5.45), Inches(5.2))
    left_card.shadow.inherit = False
    right_card.shadow.inherit = False

    points = _coerce_points(bullet_points)
    split = max(1, (len(points) + 1) // 2)
    left_points = points[:split]
    right_points = points[split:]

    left_box = slide.shapes.add_textbox(Inches(1.05), Inches(1.95), Inches(4.95), Inches(4.6))
    left_tf = left_box.text_frame
    left_tf.clear()
    for idx, item in enumerate(left_points):
        p = left_tf.paragraphs[0] if idx == 0 else left_tf.add_paragraph()
        p.text = f"• {item}"
        p.level = 0
        p.space_after = Pt(12)
        run = p.runs[0] if p.runs else p.add_run()
        run.font.size = Pt(20)
        run.font.color.rgb = BODY_COLOR
        run.font.name = "Calibri"

    right_box = slide.shapes.add_textbox(Inches(6.7), Inches(1.95), Inches(4.95), Inches(4.6))
    right_tf = right_box.text_frame
    right_tf.clear()
    if right_points:
        for idx, item in enumerate(right_points):
            p = right_tf.paragraphs[0] if idx == 0 else right_tf.add_paragraph()
            p.text = f"• {item}"
            p.level = 0
            p.space_after = Pt(12)
            run = p.runs[0] if p.runs else p.add_run()
            run.font.size = Pt(20)
            run.font.color.rgb = BODY_COLOR
            run.font.name = "Calibri"
    else:
        p = right_tf.paragraphs[0]
        p.text = "Key takeaway"
        run = p.runs[0] if p.runs else p.add_run()
        run.font.size = Pt(22)
        run.font.bold = True
        run.font.color.rgb = TITLE_COLOR
        run.font.name = "Calibri"

        if left_points:
            p2 = right_tf.add_paragraph()
            p2.text = left_points[0]
            p2.space_before = Pt(16)
            run2 = p2.runs[0] if p2.runs else p2.add_run()
            run2.font.size = Pt(18)
            run2.font.color.rgb = MUTED_COLOR
            run2.font.name = "Calibri"

    if speaker_notes:
        slide.notes_slide.notes_text_frame.text = str(speaker_notes)


def create_pptx(slide_data: dict, output_dir: str = "outputs") -> str:
    try:
        os.makedirs(output_dir, exist_ok=True)
        filename = f"{uuid.uuid4().hex}.pptx"
        output_path = os.path.join(output_dir, filename)

        prs = Presentation()
        prs.slide_width = Inches(13.333)  # 16:9
        prs.slide_height = Inches(7.5)

        slides = slide_data.get("slides", []) if isinstance(slide_data, dict) else []
        deck_title = slide_data.get("title", "Presentation") if isinstance(slide_data, dict) else "Presentation"
        subtitle = ""
        if slides and isinstance(slides[0], dict):
            subtitle = _trim_title(" ".join(_coerce_points(slides[0].get("bullet_points"))), 110)

        _add_title_slide(prs, deck_title, subtitle or "Concise summary generated from the source video")

        for item in slides:
            if not isinstance(item, dict):
                continue
            _add_content_slide(
                prs=prs,
                slide_title=str(item.get("title", "")).strip() or "Section",
                bullet_points=item.get("bullet_points", []),
                speaker_notes=str(item.get("speaker_notes", "")).strip(),
            )

        prs.save(output_path)
        return output_path
    except Exception as exc:
        raise PptxBuildError("Failed to create PowerPoint file.") from exc
