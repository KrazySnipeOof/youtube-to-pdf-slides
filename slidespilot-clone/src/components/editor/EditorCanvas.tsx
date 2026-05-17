"use client";

import type { SlideElement } from "@/types/slide";
import { TextElement } from "@/components/editor/elements/TextElement";
import { ImageElement } from "@/components/editor/elements/ImageElement";
import { ShapeElement } from "@/components/editor/elements/ShapeElement";
import { ChartElement } from "@/components/editor/elements/ChartElement";
import { DiagramElement } from "@/components/editor/elements/DiagramElement";

export function EditorCanvas({
  background,
  elements,
  selectedId,
  onSelect,
  onMove,
}: {
  background: string;
  elements: SlideElement[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onMove: (id: string, x: number, y: number) => void;
}) {
  return (
    <div
      className="relative mx-auto overflow-hidden rounded-lg border border-neutral-200 shadow-inner"
      style={{ width: 960, height: 540, background }}
      onMouseDown={() => onSelect(null)}
    >
      {elements.map((el) => {
        const common = {
          selected: el.id === selectedId,
          onSelect: () => onSelect(el.id),
          onMove,
        };
        switch (el.type) {
          case "text":
            return <TextElement key={el.id} element={el} {...common} />;
          case "image":
            return <ImageElement key={el.id} element={el} {...common} />;
          case "shape":
            return <ShapeElement key={el.id} element={el} {...common} />;
          case "chart":
            return <ChartElement key={el.id} element={el} {...common} />;
          case "diagram":
            return <DiagramElement key={el.id} element={el} {...common} />;
          default:
            return null;
        }
      })}
    </div>
  );
}
