"use client";

import { Input } from "@/components/ui/Input";
import type { SlideElement } from "@/types/slide";

export function PropertiesPanel({
  element,
  onChange,
}: {
  element: SlideElement | null;
  onChange: (patch: Partial<SlideElement>) => void;
}) {
  if (!element) {
    return (
      <aside className="w-72 border-l border-neutral-200 bg-white p-4 text-sm text-neutral-500">
        Select an element to edit its properties.
      </aside>
    );
  }
  return (
    <aside className="w-72 space-y-4 border-l border-neutral-200 bg-white p-4">
      <h3 className="text-sm font-semibold text-neutral-900">Properties</h3>
      {"opacity" in element && (
        <label className="block text-xs text-neutral-600">
          Opacity
          <input
            type="range"
            min={0.2}
            max={1}
            step={0.05}
            value={element.opacity ?? 1}
            onChange={(e) => onChange({ opacity: Number(e.target.value) } as Partial<SlideElement>)}
            className="mt-1 w-full"
          />
        </label>
      )}
      {element.type === "text" && (
        <>
          <label className="block text-xs text-neutral-600">
            Font size
            <Input
              type="number"
              value={element.fontSize}
              onChange={(e) => onChange({ fontSize: Number(e.target.value) } as Partial<SlideElement>)}
            />
          </label>
          <label className="block text-xs text-neutral-600">
            Color
            <Input type="color" value={element.color} onChange={(e) => onChange({ color: e.target.value } as Partial<SlideElement>)} />
          </label>
          <label className="block text-xs text-neutral-600">
            Align
            <select
              className="mt-1 w-full rounded-md border border-neutral-300 px-2 py-2 text-sm"
              value={element.align}
              onChange={(e) => onChange({ align: e.target.value as "left" | "center" | "right" })}
            >
              <option value="left">Left</option>
              <option value="center">Center</option>
              <option value="right">Right</option>
            </select>
          </label>
        </>
      )}
    </aside>
  );
}
