"use client";

import type { TextElement as TEl } from "@/types/slide";

export function TextElement({
  element,
  selected,
  onSelect,
  onMove,
}: {
  element: TEl;
  selected: boolean;
  onSelect: () => void;
  onMove: (id: string, x: number, y: number) => void;
}) {
  return (
    <div
      className="absolute cursor-grab select-none"
      style={{
        left: element.x,
        top: element.y,
        width: element.width,
        height: element.height,
        opacity: element.opacity ?? 1,
        outline: selected ? "2px solid #6366f1" : undefined,
        zIndex: element.zIndex ?? 1,
      }}
      onMouseDown={(e) => {
        e.stopPropagation();
        if (e.button !== 0) return;
        onSelect();
        const startX = e.clientX;
        const startY = e.clientY;
        const bx = element.x;
        const by = element.y;
        const onMoveWin = (ev: MouseEvent) => {
          onMove(element.id, bx + (ev.clientX - startX), by + (ev.clientY - startY));
        };
        const onUp = () => {
          window.removeEventListener("mousemove", onMoveWin);
          window.removeEventListener("mouseup", onUp);
        };
        window.addEventListener("mousemove", onMoveWin);
        window.addEventListener("mouseup", onUp);
      }}
    >
      <div
        style={{
          fontSize: element.fontSize,
          fontFamily: element.fontFamily,
          color: element.color,
          textAlign: element.align,
          width: "100%",
          height: "100%",
          whiteSpace: "pre-wrap",
        }}
      >
        {element.content}
      </div>
    </div>
  );
}
