"use client";

import { cn } from "@/lib/utils";

export function Toggle({
  pressed,
  onPressedChange,
  className,
  children,
}: {
  pressed: boolean;
  onPressedChange: (v: boolean) => void;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={pressed}
      onClick={() => onPressedChange(!pressed)}
      className={cn(
        "relative inline-flex h-7 w-12 items-center rounded-full border border-neutral-300 bg-white transition",
        pressed && "bg-neutral-900 border-neutral-900",
        className,
      )}
    >
      <span
        className={cn(
          "ml-1 inline-block h-5 w-5 rounded-full bg-neutral-300 transition",
          pressed && "translate-x-5 bg-white",
        )}
      />
      <span className="sr-only">{children}</span>
    </button>
  );
}
