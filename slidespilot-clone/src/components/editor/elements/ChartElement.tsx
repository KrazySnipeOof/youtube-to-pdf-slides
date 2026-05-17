"use client";

import type { ChartElement as CEl } from "@/types/slide";

export function ChartElement({
  element,
  selected,
  onSelect,
  onMove,
}: {
  element: CEl;
  selected: boolean;
  onSelect: () => void;
  onMove: (id: string, x: number, y: number) => void;
}) {
  const max = Math.max(...element.values, 1);
  return (
    <div
      className="absolute rounded-md border border-neutral-200 bg-white p-2"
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
      <p className="text-xs font-semibold text-neutral-800">{element.title}</p>
      <div className="mt-2 flex h-[calc(100%-1.5rem)] items-end gap-1">
        {element.values.map((v, i) => (
          <div key={element.labels[i] ?? i} className="flex flex-1 flex-col items-center gap-1">
            <div
              className="w-full rounded-sm bg-indigo-500"
              style={{ height: `${(v / max) * 100}%`, minHeight: 4 }}
            />
            <span className="text-[10px] text-neutral-500">{element.labels[i]}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
