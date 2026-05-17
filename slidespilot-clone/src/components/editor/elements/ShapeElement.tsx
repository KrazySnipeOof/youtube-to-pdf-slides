"use client";

import type { ShapeElement as SEl } from "@/types/slide";

export function ShapeElement({
  element,
  selected,
  onSelect,
  onMove,
}: {
  element: SEl;
  selected: boolean;
  onSelect: () => void;
  onMove: (id: string, x: number, y: number) => void;
}) {
  const borderRadius = element.shape === "ellipse" ? "9999px" : "8px";
  return (
    <div
      className="absolute"
      style={{
        left: element.x,
        top: element.y,
        width: element.width,
        height: element.height,
        background: element.fill,
        borderRadius,
        opacity: element.opacity ?? 1,
        outline: selected ? "2px solid #6366f1" : undefined,
        border: element.stroke ? `${element.strokeWidth ?? 1}px solid ${element.stroke}` : undefined,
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
    />
  );
}
