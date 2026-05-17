"use client";

import { MoreHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";

function AccentPanel({ className, children }: { className?: string; children?: React.ReactNode }) {
  return <div className={cn("absolute right-0 top-0 h-full w-[42%] bg-gradient-to-br", className)}>{children}</div>;
}

function PreviewDecor({ variant }: { variant: string }) {
  switch (variant) {
    case "nova":
      return (
        <>
          <span className="absolute right-3 top-2 text-blue-500">✦</span>
          <span className="absolute bottom-2 right-6 text-xs text-blue-400">✦</span>
        </>
      );
    case "flow":
      return (
        <svg className="absolute bottom-0 right-0 h-16 w-24 opacity-40" viewBox="0 0 100 60" fill="none">
          <path d="M0 50 Q30 10 60 40 T100 20" stroke="#9CA3AF" strokeWidth="2" />
        </svg>
      );
    case "corporate":
      return <AccentPanel className="from-teal-900 to-teal-700" />;
    case "robot":
      return <AccentPanel className="from-slate-900 to-blue-950" />;
    case "blue-purple":
      return <AccentPanel className="from-blue-500 via-indigo-500 to-purple-600" />;
    case "hive":
      return (
        <AccentPanel className="from-slate-700 to-blue-900">
          <div className="absolute right-4 top-6 h-10 w-10 rotate-12 border-2 border-white/30" />
        </AccentPanel>
      );
    case "contrast":
      return <AccentPanel className="from-neutral-800 to-neutral-500" />;
    case "lavender":
      return <AccentPanel className="from-purple-700 via-violet-600 to-indigo-700" />;
    case "blackboard":
      return (
        <>
          <span className="absolute left-2 top-2 text-lg text-white/50">☁</span>
          <span className="absolute bottom-2 right-3 text-white/40">★</span>
        </>
      );
    case "classroom":
      return <AccentPanel className="from-amber-100 to-amber-200" />;
    case "green-grey":
      return <AccentPanel className="from-slate-600 to-teal-700" />;
    case "coral":
      return (
        <AccentPanel className="from-orange-200 via-teal-100 to-emerald-100">
          <div className="absolute bottom-3 right-4 h-7 w-7 rounded-full bg-teal-400/70" />
        </AccentPanel>
      );
    case "paper":
      return (
        <AccentPanel className="from-amber-100 to-stone-300">
          <div className="absolute left-0 top-0 h-full w-1/2 bg-white/90 border-r border-stone-300" />
        </AccentPanel>
      );
    case "splash":
      return <div className="absolute right-2 top-2 h-14 w-14 rounded-full bg-blue-300/50 blur-sm" />;
    case "forest":
      return (
        <div className="absolute right-0 top-1/2 h-28 w-28 -translate-y-1/2 rounded-full bg-lime-400/70" />
      );
    case "pastel":
      return (
        <AccentPanel className="from-pink-200 via-yellow-100 to-sky-200 opacity-90">
          <div className="absolute right-4 top-4 h-10 w-10 rounded-full border-2 border-dotted border-purple-400/50" />
        </AccentPanel>
      );
    case "spiral":
      return (
        <svg className="absolute right-1 top-4 h-20 w-20 opacity-50" viewBox="0 0 80 80">
          <path d="M40 40 m-0 -30 a30 30 0 1 1 0 60" fill="none" stroke="#EA580C" strokeWidth="2" />
        </svg>
      );
    case "cream":
      return (
        <>
          <span className="absolute left-2 top-2 h-1 w-8 rounded bg-stone-300/60" />
          <span className="absolute bottom-3 right-3 h-1 w-6 rounded bg-stone-300/40" />
        </>
      );
    case "stationery":
      return (
        <>
          <div className="absolute inset-1 rounded border-2 border-amber-900/20" />
          <span className="absolute bottom-2 right-3 text-lg">📎</span>
        </>
      );
    case "cosmic":
      return (
        <>
          <span className="absolute left-2 top-2 text-yellow-300/80">★</span>
          <span className="absolute right-4 top-3 text-sm text-white/40">☁</span>
        </>
      );
    default:
      return <AccentPanel className="from-neutral-200 to-neutral-300" />;
  }
}

const DARK_VARIANTS = new Set(["corporate", "robot", "lavender", "blackboard", "forest", "cosmic"]);

export function ThemeCard({
  name,
  variant,
  primaryColor,
  secondaryColor,
  fontFamily,
  bgColor,
  selected,
  onSelect,
}: {
  name: string;
  variant: string;
  primaryColor: string;
  secondaryColor: string;
  fontFamily: string;
  bgColor: string;
  selected?: boolean;
  onSelect?: () => void;
}) {
  const isDark = DARK_VARIANTS.has(variant);
  const headingColor = primaryColor;
  const bodyColor = isDark ? secondaryColor : "#6B7280";

  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        "group w-full overflow-hidden rounded-xl border bg-white text-left shadow-sm transition",
        selected ? "border-blue-500 ring-2 ring-blue-500/40" : "border-neutral-200 hover:border-neutral-300 hover:shadow-md",
      )}
    >
      <div className="relative aspect-[16/10] overflow-hidden" style={{ background: bgColor }}>
        <PreviewDecor variant={variant} />
        <div className="relative z-10 p-4">
          <p className="text-lg font-semibold leading-tight" style={{ fontFamily, color: headingColor }}>
            Heading
          </p>
          <p className="mt-2 text-sm" style={{ fontFamily, color: bodyColor }}>
            Body
          </p>
        </div>
      </div>
      <div className="flex items-center justify-between px-3 py-2.5">
        <p className="text-sm font-medium text-neutral-900">{name}</p>
        <span className="rounded p-1 text-neutral-400 opacity-0 transition group-hover:opacity-100" aria-hidden>
          <MoreHorizontal className="h-4 w-4" />
        </span>
      </div>
    </button>
  );
}
