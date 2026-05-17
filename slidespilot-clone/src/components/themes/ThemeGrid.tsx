"use client";

import { ThemeCard } from "@/components/themes/ThemeCard";
import { variantForThemeName } from "@/lib/ensure-system-themes";
import type { ThemeDTO } from "@/types/theme";

export function ThemeGrid({
  items,
  selectedId,
  onSelect,
}: {
  items: ThemeDTO[];
  selectedId?: string | null;
  onSelect?: (theme: ThemeDTO) => void;
}) {
  if (!items.length) {
    return <p className="text-sm text-neutral-500">No themes in this category yet.</p>;
  }

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {items.map((t) => (
        <ThemeCard
          key={t.id}
          name={t.name}
          variant={variantForThemeName(t.name)}
          primaryColor={t.primaryColor}
          secondaryColor={t.secondaryColor}
          fontFamily={t.fontFamily}
          bgColor={t.bgColor}
          selected={selectedId === t.id}
          onSelect={() => onSelect?.(t)}
        />
      ))}
    </div>
  );
}
