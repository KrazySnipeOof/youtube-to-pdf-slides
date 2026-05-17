"use client";

import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

export function SlidePanel({
  slides,
  selectedId,
  onSelect,
  onAdd,
  onDelete,
}: {
  slides: { id: string; orderIndex: number }[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onAdd: () => void;
  onDelete: (id: string) => void;
}) {
  return (
    <div className="flex w-40 flex-col gap-2 border-r border-neutral-200 bg-neutral-50 p-2">
      <div className="flex items-center justify-between px-1">
        <span className="text-xs font-semibold text-neutral-600">Slides</span>
        <Button size="icon" variant="ghost" className="h-8 w-8" onClick={onAdd} aria-label="Add slide">
          <Plus className="h-4 w-4" />
        </Button>
      </div>
      <div className="flex flex-1 flex-col gap-2 overflow-y-auto">
        {slides.map((s, idx) => (
          <button
            key={s.id}
            type="button"
            onClick={() => onSelect(s.id)}
            className={cn(
              "group relative flex aspect-video w-full items-center justify-center rounded border bg-white text-xs text-neutral-500",
              selectedId === s.id ? "border-neutral-900 ring-2 ring-neutral-900/10" : "border-neutral-200",
            )}
          >
            {idx + 1}
            <span
              role="button"
              tabIndex={0}
              className="absolute right-1 top-1 hidden rounded bg-white/90 p-1 text-neutral-600 group-hover:block"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(s.id);
              }}
            >
              <Trash2 className="h-3 w-3" />
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
