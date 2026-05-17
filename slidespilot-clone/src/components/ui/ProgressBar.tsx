import { cn } from "@/lib/utils";

export function ProgressBar({ value, className }: { value: number; className?: string }) {
  const v = Math.min(100, Math.max(0, value));
  return (
    <div className={cn("h-2 w-full overflow-hidden rounded-full bg-neutral-200", className)}>
      <div className="h-full rounded-full bg-neutral-900 transition-all" style={{ width: `${v}%` }} />
    </div>
  );
}
