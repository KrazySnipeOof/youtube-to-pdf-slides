import os
import uuid
from collections import Counter

from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_AUTO_SHAPE_TYPE
from pptx.enum.text import PP_ALIGN
from pptx.util import Inches, Pt

from theme import CONFIG, THEME


class RenderError(Exception):
    """Raised when PPTX rendering fails."""


def _rgb(hex_value: str) -> RGBColor:
    h = hex_value.replace("#", "")
    return RGBColor(int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16))


def _set_slide_background(slide):
    fill = slide.background.fill
    fill.solid()
    fill.fore_color.rgb = _rgb(THEME["bg_color"])


def _text(slide, left, top, width, height, text, *, size, bold=False, color=None, align=PP_ALIGN.LEFT, italic=False, font=None):
    tb = slide.shapes.add_textbox(left, top, width, height)
    tf = tb.text_frame
    tf.clear()
    p = tf.paragraphs[0]
    p.text = str(text)
    p.alignment = align
    run = p.runs[0] if p.runs else p.add_run()
    run.font.size = Pt(size)
    run.font.bold = bold
    run.font.italic = italic
    run.font.name = font or THEME["body_font"]
    run.font.color.rgb = _rgb(color or THEME["body_color"])
    return tb


def _add_bullets(text_frame, items, size=13):
    text_frame.clear()
    for idx, item in enumerate(items[:5]):
        p = text_frame.paragraphs[0] if idx == 0 else text_frame.add_paragraph()
        p.text = f"• {str(item)}"
        p.level = 0
        p.space_after = Pt(7)
        run = p.runs[0] if p.runs else p.add_run()
        run.font.size = Pt(size)
        run.font.name = THEME["body_font"]
        run.font.color.rgb = _rgb(THEME["body_color"])


def _draw_pill(slide, left, top, width, height, label):
    pill = slide.shapes.add_shape(MSO_AUTO_SHAPE_TYPE.ROUNDED_RECTANGLE, left, top, width, height)
    pill.fill.solid()
    pill.fill.fore_color.rgb = _rgb("EFE7D6")
    pill.line.color.rgb = _rgb(THEME["accent_gold"])
    _text(slide, left + Inches(0.08), top + Inches(0.02), width - Inches(0.16), height - Inches(0.04), label, size=11, bold=True, color=THEME["accent_navy"], align=PP_ALIGN.CENTER)


def _render_title(slide, model):
    left_margin = Inches(THEME["margin_left_in"])
    top_margin = Inches(THEME["margin_top_in"])

    # Left hex cluster
    hex_top = slide.shapes.add_shape(MSO_AUTO_SHAPE_TYPE.HEXAGON, Inches(0.5), Inches(1.0), Inches(2.4), Inches(2.0))
    hex_top.fill.solid()
    hex_top.fill.fore_color.rgb = _rgb("D9D4C9")
    hex_top.line.fill.background()

    hex_left = slide.shapes.add_shape(MSO_AUTO_SHAPE_TYPE.HEXAGON, Inches(0.3), Inches(2.8), Inches(2.4), Inches(2.0))
    hex_left.fill.solid()
    hex_left.fill.fore_color.rgb = _rgb(THEME["accent_gold"])
    hex_left.line.fill.background()

    hex_right = slide.shapes.add_shape(MSO_AUTO_SHAPE_TYPE.HEXAGON, Inches(2.0), Inches(2.8), Inches(2.4), Inches(2.0))
    hex_right.fill.solid()
    hex_right.fill.fore_color.rgb = _rgb(THEME["accent_navy"])
    hex_right.line.fill.background()

    _text(slide, Inches(4.2), top_margin, Inches(8.4), Inches(1.5), model["title"], size=42, bold=True, color=THEME["title_color"], font=THEME["title_font"])
    _text(slide, Inches(4.2), Inches(2.0), Inches(8.0), Inches(0.8), model.get("subtitle") or "", size=18, bold=True, color=THEME["subtitle_color"], font=THEME["subtitle_font"])

    description = model["content"].get("description", "")
    _text(slide, Inches(4.2), Inches(2.7), Inches(8.0), Inches(1.3), description, size=13, color=THEME["body_color"], font=THEME["body_font"])

    pills = model["content"].get("concept_pills", [])[:3]
    for idx, pill in enumerate(pills):
        _draw_pill(slide, Inches(4.2 + (idx * 2.35)), Inches(4.2), Inches(2.2), Inches(0.48), pill)


def _render_outline(slide, model):
    _text(slide, Inches(1.2), Inches(0.75), Inches(10.8), Inches(0.9), model["title"], size=36, bold=True, color=THEME["title_color"], font=THEME["title_font"])

    _text(slide, Inches(1.2), Inches(1.6), Inches(4.9), Inches(0.45), "Overview", size=15, bold=True, color=THEME["accent_navy"], font=THEME["subtitle_font"])
    left = slide.shapes.add_textbox(Inches(1.2), Inches(2.1), Inches(4.9), Inches(4.8))
    _add_bullets(left.text_frame, model["content"].get("outline_bullets", []), size=13)

    table_data = model["content"].get("table", {})
    columns = table_data.get("columns", ["Topic", "Original", "Updated"])[:3]
    rows = table_data.get("rows", [])[:8]

    table_shape = slide.shapes.add_table(len(rows) + 1, len(columns), Inches(6.6), Inches(1.7), Inches(5.6), Inches(4.9))
    table = table_shape.table
    for c, col_name in enumerate(columns):
        cell = table.cell(0, c)
        cell.text = str(col_name)
        cell.fill.solid()
        cell.fill.fore_color.rgb = _rgb(THEME["accent_navy"])
        for paragraph in cell.text_frame.paragraphs:
            for run in paragraph.runs:
                run.font.bold = True
                run.font.color.rgb = _rgb("FFFFFF")
                run.font.size = Pt(12)
    for r_idx, row in enumerate(rows, start=1):
        for c in range(len(columns)):
            value = str(row[c]) if isinstance(row, list) and c < len(row) else ""
            cell = table.cell(r_idx, c)
            cell.text = value
            cell.fill.solid()
            cell.fill.fore_color.rgb = _rgb("FFFFFF" if r_idx % 2 else "EDEDE8")
            for paragraph in cell.text_frame.paragraphs:
                for run in paragraph.runs:
                    run.font.size = Pt(12)
                    run.font.color.rgb = _rgb(THEME["body_color"])


def _render_two_column(slide, model):
    _text(slide, Inches(1.2), Inches(0.75), Inches(10.8), Inches(0.9), model["title"], size=36, bold=True, color=THEME["title_color"], font=THEME["title_font"])
    subtitle = model.get("subtitle") or ""
    _text(slide, Inches(1.2), Inches(1.45), Inches(10.5), Inches(0.5), subtitle, size=14, italic=True, color=THEME["subtitle_color"], font=THEME["subtitle_font"])

    line = slide.shapes.add_shape(MSO_AUTO_SHAPE_TYPE.LINE_INVERSE, Inches(6.64), Inches(1.9), Inches(0.001), Inches(4.9))
    line.line.color.rgb = _rgb(THEME["accent_gold"])
    line.line.width = Pt(1)

    _text(slide, Inches(1.2), Inches(2.1), Inches(5.0), Inches(0.5), model["content"].get("left_header", "Left Topic"), size=15, bold=True, color=THEME["accent_navy"], font=THEME["subtitle_font"])
    left = slide.shapes.add_textbox(Inches(1.2), Inches(2.55), Inches(5.1), Inches(4.0))
    _add_bullets(left.text_frame, model["content"].get("left_bullets", []), size=13)

    _text(slide, Inches(7.1), Inches(2.1), Inches(4.8), Inches(0.5), model["content"].get("right_header", "Right Topic"), size=15, bold=True, color=THEME["accent_navy"], font=THEME["subtitle_font"])
    right_body = model["content"].get("right_body", "")
    _text(slide, Inches(7.1), Inches(2.65), Inches(4.8), Inches(3.3), right_body, size=13, color=THEME["body_color"], font=THEME["body_font"])


def _render_tier_list(slide, model):
    _text(slide, Inches(1.2), Inches(0.75), Inches(10.8), Inches(0.9), model["title"], size=36, bold=True, color=THEME["title_color"], font=THEME["title_font"])
    columns = model["content"].get("columns", ["Item", "Original", "Upgraded"])
    rows = model["content"].get("rows", [])[:10]
    cols = max(3, len(columns))
    table_shape = slide.shapes.add_table(len(rows) + 1, cols, Inches(1.0), Inches(1.8), Inches(11.33), Inches(4.9))
    table = table_shape.table

    for c in range(cols):
        header = str(columns[c]) if c < len(columns) else f"Col {c + 1}"
        cell = table.cell(0, c)
        cell.text = header
        cell.fill.solid()
        cell.fill.fore_color.rgb = _rgb(THEME["accent_navy"])
        for paragraph in cell.text_frame.paragraphs:
            for run in paragraph.runs:
                run.font.bold = True
                run.font.color.rgb = _rgb("FFFFFF")
                run.font.size = Pt(12)

    for r_idx, row in enumerate(rows, start=1):
        for c in range(cols):
            value = str(row[c]) if isinstance(row, list) and c < len(row) else ""
            cell = table.cell(r_idx, c)
            cell.text = value
            cell.fill.solid()
            cell.fill.fore_color.rgb = _rgb("FFFFFF" if r_idx % 2 else "F0EDE5")
            for paragraph in cell.text_frame.paragraphs:
                for run in paragraph.runs:
                    run.font.size = Pt(12)
                    run.font.color.rgb = _rgb(THEME["body_color"])
                    if value.upper().startswith("S"):
                        run.font.bold = True
                        run.font.color.rgb = _rgb("111111")
                    if value.upper().startswith("D"):
                        run.font.color.rgb = _rgb("777777")


def _render_takeaways(slide, model):
    _text(slide, Inches(1.2), Inches(0.75), Inches(10.8), Inches(0.9), model["title"], size=36, bold=True, color=THEME["title_color"], font=THEME["title_font"])
    _text(slide, Inches(1.2), Inches(1.45), Inches(10.8), Inches(0.5), model["content"].get("intro", ""), size=14, italic=True, color=THEME["subtitle_color"], font=THEME["subtitle_font"])

    blocks = model["content"].get("blocks", [])[:4]
    positions = [
        (Inches(1.2), Inches(2.05)),
        (Inches(7.0), Inches(2.05)),
        (Inches(1.2), Inches(4.25)),
        (Inches(7.0), Inches(4.25)),
    ]
    for i, block in enumerate(blocks):
        left, top = positions[i]
        border = slide.shapes.add_shape(MSO_AUTO_SHAPE_TYPE.RECTANGLE, left, top, Inches(0.06), Inches(1.8))
        border.fill.solid()
        border.fill.fore_color.rgb = _rgb(THEME["accent_gold"])
        border.line.fill.background()
        _text(slide, left + Inches(0.15), top, Inches(4.9), Inches(0.35), block.get("label", "Key"), size=12, bold=True, color=THEME["accent_navy"], font=THEME["subtitle_font"])
        block_box = slide.shapes.add_textbox(left + Inches(0.15), top + Inches(0.35), Inches(5.0), Inches(1.5))
        _add_bullets(block_box.text_frame, block.get("bullets", []), size=12)


def _render_closing(slide, model):
    _text(slide, Inches(1.2), Inches(0.75), Inches(10.8), Inches(0.9), model["title"], size=36, bold=True, color=THEME["title_color"], font=THEME["title_font"])
    center_box = slide.shapes.add_textbox(Inches(2.0), Inches(2.0), Inches(9.0), Inches(3.6))
    _add_bullets(center_box.text_frame, model["content"].get("bullets", []), size=14)
    _text(
        slide,
        Inches(1.2),
        Inches(6.45),
        Inches(6.5),
        Inches(0.4),
        model["content"].get("closing_line", ""),
        size=13,
        italic=True,
        color=THEME["subtitle_color"],
        font=THEME["subtitle_font"],
    )


LAYOUT_RENDERERS = {
    "TITLE": _render_title,
    "OUTLINE": _render_outline,
    "TWO_COLUMN": _render_two_column,
    "TIER_LIST": _render_tier_list,
    "TAKEAWAYS": _render_takeaways,
    "CLOSING": _render_closing,
}


def render_pptx(slide_doc: dict, output_dir: str = "outputs") -> dict:
    try:
        os.makedirs(output_dir, exist_ok=True)
        prs = Presentation()
        prs.slide_width = Inches(THEME["slide_width_in"])
        prs.slide_height = Inches(THEME["slide_height_in"])

        slides = slide_doc.get("slides", [])
        rendered_layouts = []
        for slide_model in slides:
            layout = slide_model.get("layout", "TWO_COLUMN")
            if CONFIG.get("layout_override"):
                layout = str(CONFIG["layout_override"])
            renderer = LAYOUT_RENDERERS.get(layout, _render_two_column)
            slide = prs.slides.add_slide(prs.slide_layouts[6])
            _set_slide_background(slide)
            renderer(slide, slide_model)
            rendered_layouts.append(layout)

        filename = f"{uuid.uuid4().hex}.pptx"
        output_path = os.path.join(output_dir, filename)
        prs.save(output_path)
        return {
            "output_path": output_path,
            "slide_count": len(rendered_layouts),
            "layout_breakdown": dict(Counter(rendered_layouts)),
        }
    except Exception as exc:
        raise RenderError("Failed to render styled PPTX deck.") from exc
