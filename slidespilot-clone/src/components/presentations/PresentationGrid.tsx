"use client";

import { PresentationCard, type CardModel } from "@/components/presentations/PresentationCard";

export function PresentationGrid({
  items,
  mode,
  onRename,
  onDuplicate,
  onTrash,
  onRestore,
  onDeleteForever,
}: {
  items: CardModel[];
  mode: "active" | "trash";
  onRename?: (id: string) => void;
  onDuplicate?: (id: string) => void;
  onTrash?: (id: string) => void;
  onRestore?: (id: string) => void;
  onDeleteForever?: (id: string) => void;
}) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
      {items.map((p) => (
        <PresentationCard
          key={p.id}
          item={p}
          mode={mode}
          onRename={() => onRename?.(p.id)}
          onDuplicate={() => onDuplicate?.(p.id)}
          onTrash={() => onTrash?.(p.id)}
          onRestore={() => onRestore?.(p.id)}
          onDeleteForever={() => onDeleteForever?.(p.id)}
        />
      ))}
    </div>
  );
}
