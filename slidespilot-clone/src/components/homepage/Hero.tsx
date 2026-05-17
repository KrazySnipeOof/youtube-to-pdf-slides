import { InputTabSwitcher } from "@/components/homepage/InputTabSwitcher";

export function Hero() {
  return (
    <section className="mx-auto max-w-4xl px-4 pb-16 pt-12 text-center md:pt-16">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-neutral-500">Slides Studio</p>
      <h1 className="mt-4 font-serif text-4xl font-medium leading-tight text-neutral-900 md:text-5xl">
        Turn documents and ideas into polished slide decks
      </h1>
      <p className="mx-auto mt-5 max-w-2xl text-lg text-neutral-600">
        Convert files, links, or pasted text into structured presentations with AI-assisted layout and copy.
      </p>
      <div className="mt-10 text-left">
        <InputTabSwitcher />
      </div>
    </section>
  );
}
