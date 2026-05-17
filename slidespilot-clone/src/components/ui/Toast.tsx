"use client";

import { useEffect } from "react";
import { useUiStore } from "@/store/uiStore";
import { cn } from "@/lib/utils";

export function ToastViewport() {
  const { toasts, removeToast } = useUiStore();
  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[100] flex max-w-sm flex-col gap-2">
      {toasts.map((t) => (
        <ToastItem key={t.id} toast={t} onDismiss={() => removeToast(t.id)} />
      ))}
    </div>
  );
}

function ToastItem({
  toast,
  onDismiss,
}: {
  toast: { id: string; title: string; variant?: "default" | "error" };
  onDismiss: () => void;
}) {
  useEffect(() => {
    const timer = setTimeout(onDismiss, 4000);
    return () => clearTimeout(timer);
  }, [onDismiss]);
  return (
    <div
      className={cn(
        "pointer-events-auto rounded-md border px-4 py-3 text-sm shadow-lg",
        toast.variant === "error"
          ? "border-red-200 bg-red-50 text-red-900"
          : "border-neutral-200 bg-white text-neutral-900",
      )}
    >
      {toast.title}
    </div>
  );
}
