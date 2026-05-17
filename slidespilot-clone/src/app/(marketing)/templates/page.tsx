"use client";

import { useState } from "react";
import { TemplateGrid } from "@/components/templates/TemplateGrid";
import { CategoryFilter } from "@/components/templates/CategoryFilter";
import { SearchBar } from "@/components/ui/SearchBar";
import { useTemplates } from "@/hooks/useTemplates";

export default function TemplatesPage() {
  const [cat, setCat] = useState<"all" | "business" | "education">("all");
  const [q, setQ] = useState("");
  const { data, isLoading } = useTemplates({ category: cat, q });

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <h1 className="font-serif text-3xl text-neutral-900">Templates</h1>
        <SearchBar value={q} onChange={setQ} className="md:ml-auto" />
      </div>
      <div className="mt-6">
        <CategoryFilter value={cat} onChange={setCat} />
      </div>
      {isLoading ? <p className="mt-8 text-sm text-neutral-500">Loading…</p> : null}
      <div className="mt-8">
        <TemplateGrid items={data ?? []} hrefFor={(id) => `/templates/${id}`} />
      </div>
    </main>
  );
}
