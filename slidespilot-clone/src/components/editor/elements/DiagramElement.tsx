"use client";

import type { DiagramElement as DEl } from "@/types/slide";

export function DiagramElement({
  element,
  selected,
  onSelect,
  onMove,
}: {
  element: DEl;
  selected: boolean;
  onSelect: () => void;
  onMove: (id: string, x: number, y: number) => void;
}) {
  return (
    <div
      className="absolute rounded-md border border-dashed border-neutral-300 bg-neutral-50 p-2 text-xs text-neutral-700"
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
      <p className="font-semibold">{element.label}</p>
      <p className="mt-2 text-[11px] text-neutral-600">
        {element.nodes.map((n) => n.label).join(" → ")}
      </p>
    </div>
  );
}
