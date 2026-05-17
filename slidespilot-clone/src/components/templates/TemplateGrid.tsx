"use client";

import { TemplateCard } from "@/components/templates/TemplateCard";

export function TemplateGrid({ items, hrefFor }: { items: { id: string; title: string; thumbnailUrl: string }[]; hrefFor: (id: string) => string }) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((t) => (
        <TemplateCard key={t.id} title={t.title} thumbnailUrl={t.thumbnailUrl} href={hrefFor(t.id)} />
      ))}
    </div>
  );
}
