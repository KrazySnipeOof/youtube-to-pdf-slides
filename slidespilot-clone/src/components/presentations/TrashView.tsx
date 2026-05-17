"use client";

import { PresentationGrid } from "@/components/presentations/PresentationGrid";
import type { CardModel } from "@/components/presentations/PresentationCard";

export function TrashView({
  items,
  onRestore,
  onDeleteForever,
}: {
  items: CardModel[];
  onRestore: (id: string) => void;
  onDeleteForever: (id: string) => void;
}) {
  return <PresentationGrid items={items} mode="trash" onRestore={onRestore} onDeleteForever={onDeleteForever} />;
}
