export function Footer() {
  return (
    <footer className="border-t border-neutral-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-10 text-sm text-neutral-600 md:flex-row md:items-center md:justify-between">
        <p>© {new Date().getFullYear()} Slides Studio. Independent demo product.</p>
        <div className="flex gap-6">
          <a className="hover:text-neutral-900" href="/privacy">
            Privacy
          </a>
          <a className="hover:text-neutral-900" href="/terms">
            Terms
          </a>
          <a className="hover:text-neutral-900" href="/help">
            Help
          </a>
        </div>
      </div>
    </footer>
  );
}
