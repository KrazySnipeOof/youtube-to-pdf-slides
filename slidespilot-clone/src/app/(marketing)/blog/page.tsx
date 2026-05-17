const posts = [
  { slug: "structuring-narratives", title: "Structuring narratives for slide decks", excerpt: "A practical outline-first workflow." },
  { slug: "visual-hierarchy", title: "Visual hierarchy without a design team", excerpt: "Spacing, type scale, and contrast basics." },
];

export default function BlogIndex() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="font-serif text-3xl text-neutral-900">Resources</h1>
      <p className="mt-2 text-sm text-neutral-600">Guides and notes for building clearer decks.</p>
      <ul className="mt-8 space-y-6">
        {posts.map((p) => (
          <li key={p.slug} className="rounded-lg border border-neutral-200 bg-white p-4">
            <a href={`/blog/${p.slug}`} className="text-lg font-semibold text-neutral-900 hover:underline">
              {p.title}
            </a>
            <p className="mt-2 text-sm text-neutral-600">{p.excerpt}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
