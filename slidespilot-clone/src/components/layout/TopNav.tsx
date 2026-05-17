"use client";

import Link from "next/link";
import Image from "next/image";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { useCredits } from "@/hooks/useCredits";

function ApiUsagePanel() {
  const { data, isLoading } = useCredits();
  const creditsUsed = data?.creditsUsed ?? 0;
  const creditsTotal = data?.creditsTotal ?? 0;
  const usagePercent =
    creditsTotal > 0 ? Math.min(100, Math.round((creditsUsed / creditsTotal) * 100)) : 0;

  return (
    <div className="flex min-w-[11rem] flex-col items-stretch gap-1.5">
      <Button asChild className="h-11 rounded-xl px-6">
        <Link href="/presentations">my api usage</Link>
      </Button>
      <ProgressBar value={isLoading ? 0 : usagePercent} className="h-1.5" />
      <p className="text-center text-xs text-neutral-500">
        {isLoading ? "Loading usage…" : `${creditsUsed} credits used`}
      </p>
    </div>
  );
}

export function TopNav({ right }: { right?: React.ReactNode }) {
  return (
    <header className="sticky top-0 z-30 border-b border-neutral-200 bg-paper/95 backdrop-blur">
      <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight text-neutral-900">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-neutral-900 text-white">
            <Menu className="h-5 w-5" />
          </span>
          <Image src="/logo.svg" alt="" width={28} height={28} />
          Slides Studio
        </Link>
        <div className="flex items-center gap-3">{right ?? <ApiUsagePanel />}</div>
      </div>
    </header>
  );
}
