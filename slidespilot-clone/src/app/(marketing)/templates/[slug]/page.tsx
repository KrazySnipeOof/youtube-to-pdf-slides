"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import { Button } from "@/components/ui/Button";

export default function TemplateDetailPage() {
  const params = useParams<{ slug: string | string[] }>();
  const slugParam = params?.slug;
  const slug = Array.isArray(slugParam) ? slugParam[0] : slugParam;
  const [tpl, setTpl] = useState<{ id: string; title: string; thumbnailUrl: string; category: string } | null>(null);
  const router = useRouter();

  useEffect(() => {
    if (!slug) return;
    let cancelled = false;
    void fetch(`/api/templates/${slug}`).then(async (r) => {
      const d = await r.json();
      if (cancelled) return;
      if (!r.ok || d.error) setTpl(null);
      else setTpl(d);
    });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const startFromTemplate = async () => {
    if (!tpl) return;
    const res = await fetch("/api/presentations", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ templateId: tpl.id }),
    });
    if (!res.ok) return;
    const pres = await res.json();
    router.push(`/editor/${pres.id}`);
  };

  if (!tpl) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16">
        <p className="text-sm text-neutral-600">Loading template…</p>
      </main>
    );
  }

  return (
    <main className="mx-auto grid max-w-5xl gap-10 px-4 py-12 md:grid-cols-2">
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-neutral-200 bg-neutral-100">
        <Image src={tpl.thumbnailUrl} alt="" fill className="object-cover" unoptimized />
      </div>
      <div>
        <p className="text-xs uppercase tracking-wide text-neutral-500">{tpl.category}</p>
        <h1 className="mt-2 font-serif text-3xl text-neutral-900">{tpl.title}</h1>
        <p className="mt-4 text-sm text-neutral-600">
          Start from this layout and customize slides, typography, and imagery in the editor.
        </p>
        <Button className="mt-8" onClick={() => void startFromTemplate()}>
          Use template
        </Button>
      </div>
    </main>
  );
}
