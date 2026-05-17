"use client";

import Link from "next/link";
import { Button } from "@/components/ui/Button";

export default function AppHomePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-neutral-900">Home</h1>
        <p className="mt-2 text-sm text-neutral-600">Jump back into decks, templates, or AI imagery.</p>
      </div>
      <div className="flex flex-wrap gap-3">
        <Button asChild>
          <Link href="/presentations">Open presentations</Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href="/templates">Browse templates</Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href="/ai-images">AI images</Link>
        </Button>
      </div>
    </div>
  );
}
