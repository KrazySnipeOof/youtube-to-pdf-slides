import type { SlideElement } from "@/types/slide";

const SLIDE_W = 960;
const SLIDE_H = 540;

type OutlineSlide = { title: string; bullets: string[] };

type ComposedSlide = {
  background: string;
  elements: SlideElement[];
};

const palette = {
  paper: "#F5F4EF",
  paperAlt: "#F1F0EA",
  whiteCard: "#FBFBF9",
  ink: "#111827",
  slate: "#2F3E55",
  slateLight: "#4B5D7A",
  muted: "#4B5563",
  gold: "#C89B36",
  border: "#D7D4CA",
};

function textElement(input: Omit<Extract<SlideElement, { type: "text" }>, "id" | "type">): SlideElement {
  return {
    id: crypto.randomUUID(),
    type: "text",
    ...input,
  };
}

function rectElement(
  input: Omit<Extract<SlideElement, { type: "shape" }>, "id" | "type" | "shape"> & { shape?: "rect" | "ellipse" },
): SlideElement {
  return {
    id: crypto.randomUUID(),
    type: "shape",
    shape: input.shape ?? "rect",
    fill: input.fill,
    stroke: input.stroke,
    strokeWidth: input.strokeWidth,
    x: input.x,
    y: input.y,
    width: input.width,
    height: input.height,
    zIndex: input.zIndex,
    opacity: input.opacity,
  };
}

function normalizeBullets(raw: string[], max = 8) {
  return raw
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .slice(0, max);
}

function clampText(line: string, maxChars = 120) {
  if (line.length <= maxChars) return line;
  return `${line.slice(0, maxChars - 1).trimEnd()}…`;
}

function coverSlide(slide: OutlineSlide): ComposedSlide {
  const bullets = normalizeBullets(slide.bullets, 4);
  const subtitle = bullets[0] ?? "AI-structured summary from your source content";
  const keyPoints = bullets.slice(1).map((b) => clampText(b, 72));

  const elements: SlideElement[] = [
    rectElement({
      x: 0,
      y: 0,
      width: 210,
      height: SLIDE_H,
      fill: palette.slate,
      zIndex: 0,
    }),
    rectElement({
      shape: "ellipse",
      x: 42,
      y: 46,
      width: 128,
      height: 128,
      fill: "#1F2937",
      stroke: palette.border,
      strokeWidth: 2,
      zIndex: 1,
    }),
    rectElement({
      shape: "ellipse",
      x: 72,
      y: 190,
      width: 124,
      height: 124,
      fill: palette.slateLight,
      stroke: palette.border,
      strokeWidth: 2,
      zIndex: 1,
    }),
    rectElement({
      shape: "ellipse",
      x: -22,
      y: 290,
      width: 120,
      height: 120,
      fill: palette.gold,
      stroke: palette.border,
      strokeWidth: 2,
      zIndex: 1,
    }),
    textElement({
      x: 250,
      y: 56,
      width: 650,
      height: 120,
      content: clampText(slide.title, 72),
      fontSize: 54,
      fontFamily: "Arial",
      color: palette.ink,
      align: "left",
      zIndex: 2,
    }),
    textElement({
      x: 252,
      y: 188,
      width: 620,
      height: 60,
      content: clampText(subtitle, 88),
      fontSize: 24,
      fontFamily: "Arial",
      color: "#1F2937",
      align: "left",
      zIndex: 2,
    }),
    textElement({
      x: 252,
      y: 252,
      width: 630,
      height: 190,
      content: keyPoints.length ? keyPoints.map((b) => `• ${b}`).join("\n\n") : "",
      fontSize: 18,
      fontFamily: "Arial",
      color: palette.muted,
      align: "left",
      zIndex: 2,
    }),
  ];

  return { background: palette.paper, elements };
}

function twoColumnSlide(slide: OutlineSlide, alt = false): ComposedSlide {
  const bullets = normalizeBullets(slide.bullets, 8);
  const left = bullets.filter((_, i) => i % 2 === 0).map((b) => `• ${clampText(b, 70)}`).join("\n\n");
  const right = bullets.filter((_, i) => i % 2 === 1).map((b) => `• ${clampText(b, 70)}`).join("\n\n");

  const elements: SlideElement[] = [
    textElement({
      x: 54,
      y: 38,
      width: 842,
      height: 74,
      content: clampText(slide.title, 78),
      fontSize: 46,
      fontFamily: "Arial",
      color: palette.ink,
      align: "left",
      zIndex: 2,
    }),
    rectElement({
      x: 50,
      y: 132,
      width: 404,
      height: 334,
      fill: palette.whiteCard,
      stroke: palette.border,
      strokeWidth: 1,
      zIndex: 0,
    }),
    rectElement({
      x: 506,
      y: 132,
      width: 404,
      height: 334,
      fill: palette.whiteCard,
      stroke: palette.border,
      strokeWidth: 1,
      zIndex: 0,
    }),
    textElement({
      x: 76,
      y: 158,
      width: 350,
      height: 290,
      content: left,
      fontSize: 20,
      fontFamily: "Arial",
      color: palette.muted,
      align: "left",
      zIndex: 2,
    }),
    textElement({
      x: 532,
      y: 158,
      width: 350,
      height: 290,
      content: right,
      fontSize: 20,
      fontFamily: "Arial",
      color: palette.muted,
      align: "left",
      zIndex: 2,
    }),
  ];

  if (alt) {
    elements.push(
      rectElement({
        x: 0,
        y: 0,
        width: 11,
        height: SLIDE_H,
        fill: palette.gold,
        zIndex: 3,
      }),
    );
  }

  return { background: alt ? palette.paperAlt : palette.paper, elements };
}

function cardGridSlide(slide: OutlineSlide): ComposedSlide {
  const bullets = normalizeBullets(slide.bullets, 6);
  const cards = bullets.length ? bullets : ["Key idea", "Execution detail", "Outcome"];

  const elements: SlideElement[] = [
    textElement({
      x: 54,
      y: 36,
      width: 842,
      height: 74,
      content: clampText(slide.title, 78),
      fontSize: 44,
      fontFamily: "Arial",
      color: palette.ink,
      align: "left",
      zIndex: 2,
    }),
  ];

  const cardW = 270;
  const cardH = 158;
  const xPositions = [54, 345, 636];
  const yPositions = [134, 314];

  cards.forEach((bullet, idx) => {
    const row = Math.floor(idx / 3);
    const col = idx % 3;
    if (row > 1) return;
    const x = xPositions[col];
    const y = yPositions[row];
    elements.push(
      rectElement({
        x,
        y,
        width: cardW,
        height: cardH,
        fill: palette.whiteCard,
        stroke: palette.border,
        strokeWidth: 1,
        zIndex: 0,
      }),
    );
    elements.push(
      rectElement({
        shape: "ellipse",
        x: x + 16,
        y: y + 18,
        width: 16,
        height: 16,
        fill: idx % 2 === 0 ? palette.slate : palette.gold,
        zIndex: 2,
      }),
    );
    elements.push(
      textElement({
        x: x + 42,
        y: y + 16,
        width: cardW - 58,
        height: cardH - 24,
        content: clampText(bullet, 110),
        fontSize: 19,
        fontFamily: "Arial",
        color: palette.muted,
        align: "left",
        zIndex: 2,
      }),
    );
  });

  return { background: palette.paperAlt, elements };
}

function focusSlide(slide: OutlineSlide): ComposedSlide {
  const bullets = normalizeBullets(slide.bullets, 5).map((b) => `• ${clampText(b, 105)}`).join("\n\n");
  const elements: SlideElement[] = [
    rectElement({
      x: 0,
      y: 0,
      width: SLIDE_W,
      height: 112,
      fill: "#EDEBE3",
      zIndex: 0,
    }),
    textElement({
      x: 54,
      y: 28,
      width: 780,
      height: 62,
      content: clampText(slide.title, 84),
      fontSize: 42,
      fontFamily: "Arial",
      color: palette.ink,
      align: "left",
      zIndex: 2,
    }),
    rectElement({
      x: 54,
      y: 146,
      width: 852,
      height: 330,
      fill: palette.whiteCard,
      stroke: palette.border,
      strokeWidth: 1,
      zIndex: 0,
    }),
    rectElement({
      x: 70,
      y: 162,
      width: 6,
      height: 298,
      fill: palette.slate,
      zIndex: 1,
    }),
    textElement({
      x: 94,
      y: 170,
      width: 790,
      height: 290,
      content: bullets,
      fontSize: 22,
      fontFamily: "Arial",
      color: palette.muted,
      align: "left",
      zIndex: 2,
    }),
    rectElement({
      x: 762,
      y: 24,
      width: 144,
      height: 34,
      fill: "#F8F8F5",
      stroke: "#DDD8CA",
      strokeWidth: 1,
      zIndex: 2,
    }),
    textElement({
      x: 776,
      y: 30,
      width: 120,
      height: 22,
      content: "AI formatted",
      fontSize: 12,
      fontFamily: "Arial",
      color: "#6B7280",
      align: "center",
      zIndex: 3,
    }),
  ];

  return { background: palette.paper, elements };
}

export function composeDesignedSlides(slides: OutlineSlide[]): ComposedSlide[] {
  const normalized = slides.filter((s) => s.title?.trim()).map((s) => ({
    title: s.title.trim(),
    bullets: normalizeBullets(s.bullets),
  }));

  if (!normalized.length) {
    normalized.push({
      title: "Generated presentation",
      bullets: ["No outline content was returned. Please retry with more source content."],
    });
  }

  return normalized.map((slide, idx) => {
    if (idx === 0) return coverSlide(slide);
    if (idx % 4 === 1) return twoColumnSlide(slide, false);
    if (idx % 4 === 2) return cardGridSlide(slide);
    if (idx % 4 === 3) return focusSlide(slide);
    return twoColumnSlide(slide, true);
  });
}
