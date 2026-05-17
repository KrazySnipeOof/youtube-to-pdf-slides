const body: Record<string, string> = {
  "structuring-narratives": "Start from outcomes, then evidence, then asks. Each slide answers one question.",
  "visual-hierarchy": "Limit type sizes, align to a grid, and let one focal element carry each slide.",
};

export default function BlogPost({ params }: { params: { slug: string } }) {
  const text = body[params.slug] ?? "Article not found.";
  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <article className="prose prose-neutral">
        <p>{text}</p>
      </article>
    </main>
  );
}
