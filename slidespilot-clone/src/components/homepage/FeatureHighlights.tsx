import { FileText, Link2, Sparkles, Wand2 } from "lucide-react";

const items = [
  { icon: FileText, label: "Document import" },
  { icon: Link2, label: "Link-aware summaries" },
  { icon: Wand2, label: "Slide-ready structure" },
  { icon: Sparkles, label: "Image generation" },
];

export function FeatureHighlights() {
  return (
    <section className="mx-auto max-w-5xl px-4 py-16">
      <h2 className="text-center font-serif text-2xl text-neutral-900 md:text-3xl">Built for fast narrative decks</h2>
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((it) => (
          <div key={it.label} className="rounded-xl border border-neutral-200 bg-white p-5 shadow-sm">
            <it.icon className="h-6 w-6 text-neutral-800" />
            <p className="mt-3 text-sm font-medium text-neutral-900">{it.label}</p>
            <p className="mt-2 text-sm text-neutral-600">Composable building blocks for a modern slide workflow.</p>
          </div>
        ))}
      </div>
    </section>
  );
}
