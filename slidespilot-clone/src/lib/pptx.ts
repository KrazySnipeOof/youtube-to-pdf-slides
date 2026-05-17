import PptxGenJS from "pptxgenjs";
import type { SlideElement } from "@/types/slide";

// pptxgenjs slide instance surface used here
type PptxSlide = {
  addText: (text: string, opts: Record<string, unknown>) => void;
  addImage: (opts: Record<string, unknown>) => void;
  addShape: (shape: unknown, opts: Record<string, unknown>) => void;
  addChart: (type: unknown, data: unknown, opts: Record<string, unknown>) => void;
  background?: { color: string };
};

function addElementsToSlide(slide: PptxSlide, elements: SlideElement[]) {
  for (const el of elements) {
    const x = (el.x / 960) * 10;
    const y = (el.y / 540) * 5.625;
    const w = (el.width / 960) * 10;
    const h = (el.height / 540) * 5.625;
    if (el.type === "text") {
      slide.addText(el.content, {
        x,
        y,
        w,
        h,
        fontSize: el.fontSize / 2,
        fontFace: el.fontFamily,
        color: el.color.replace("#", ""),
        align: el.align,
      });
    } else if (el.type === "image" && el.src) {
      slide.addImage({ path: el.src, x, y, w, h });
    } else if (el.type === "shape") {
      if (el.shape === "ellipse") {
        slide.addShape(PptxGenJS.ShapeType.ellipse, { x, y, w, h, fill: { color: el.fill.replace("#", "") } });
      } else {
        slide.addShape(PptxGenJS.ShapeType.rect, {
          x,
          y,
          w,
          h,
          fill: { color: el.fill.replace("#", "") },
          line: el.stroke
            ? { color: el.stroke.replace("#", ""), width: el.strokeWidth ?? 1 }
            : undefined,
        });
      }
    } else if (el.type === "chart" && el.labels.length && el.values.length) {
      slide.addChart(
        PptxGenJS.ChartType.bar,
        [{ name: el.title, labels: el.labels, values: el.values }],
        { x, y, w, h, showTitle: true, title: el.title },
      );
    } else if (el.type === "diagram") {
      slide.addText(el.nodes.map((n) => n.label).join(" → "), { x, y, w, h, fontSize: 14 });
    }
  }
}

export async function buildPptxBuffer(slides: { background: string; elements: SlideElement[] }[]) {
  const pptx = new PptxGenJS();
  pptx.layout = "LAYOUT_WIDE";
  for (const s of slides) {
    const slide = pptx.addSlide() as unknown as PptxSlide;
    slide.background = { color: s.background.replace("#", "") };
    addElementsToSlide(slide, s.elements);
  }
  const out = (await pptx.write({ outputType: "nodebuffer" })) as Buffer;
  return out;
}
