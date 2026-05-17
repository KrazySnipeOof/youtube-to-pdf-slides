import { cn } from "@/lib/utils";

export function Badge({
  className,
  children,
  variant = "default",
}: {
  className?: string;
  children: React.ReactNode;
  variant?: "default" | "outline" | "new";
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
        variant === "default" && "bg-neutral-900 text-white",
        variant === "outline" && "border border-neutral-300 text-neutral-700",
        variant === "new" && "bg-indigo-600 text-white",
        className,
      )}
    >
      {children}
    </span>
  );
}
