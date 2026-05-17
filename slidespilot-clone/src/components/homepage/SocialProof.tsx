export function SocialProof() {
  return (
    <section className="border-t border-neutral-200 bg-white py-16">
      <div className="mx-auto max-w-5xl px-4">
        <div className="grid gap-10 md:grid-cols-3">
          <div>
            <p className="text-3xl font-semibold text-neutral-900">120k+</p>
            <p className="mt-1 text-sm text-neutral-600">Decks structured in guided demos</p>
          </div>
          <div>
            <p className="text-3xl font-semibold text-neutral-900">4.8 / 5</p>
            <p className="mt-1 text-sm text-neutral-600">Average satisfaction from pilot teams</p>
          </div>
          <div>
            <p className="text-3xl font-semibold text-neutral-900">24+</p>
            <p className="mt-1 text-sm text-neutral-600">Starter layouts across business and education</p>
          </div>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          <blockquote className="rounded-xl border border-neutral-200 bg-paper p-6 text-sm text-neutral-700">
            “We went from a dense policy PDF to a board-ready deck in one sitting.”
            <footer className="mt-4 text-xs font-semibold text-neutral-900">Operations lead, logistics org</footer>
          </blockquote>
          <blockquote className="rounded-xl border border-neutral-200 bg-paper p-6 text-sm text-neutral-700">
            “Students finally see the narrative arc instead of a wall of text.”
            <footer className="mt-4 text-xs font-semibold text-neutral-900">Instructional designer</footer>
          </blockquote>
        </div>
      </div>
    </section>
  );
}
