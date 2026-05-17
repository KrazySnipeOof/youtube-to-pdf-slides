"use client";

import Image from "next/image";
import type { ImageElement as IEl } from "@/types/slide";

export function ImageElement({
  element,
  selected,
  onSelect,
  onMove,
}: {
  element: IEl;
  selected: boolean;
  onSelect: () => void;
  onMove: (id: string, x: number, y: number) => void;
}) {
  return (
    <div
      className="absolute overflow-hidden rounded-md"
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
      {element.src ? (
        <Image src={element.src} alt={element.alt ?? ""} fill className="object-cover" unoptimized />
      ) : (
        <div className="flex h-full items-center justify-center bg-neutral-100 text-xs text-neutral-500">Image</div>
      )}
    </div>
  );
}
