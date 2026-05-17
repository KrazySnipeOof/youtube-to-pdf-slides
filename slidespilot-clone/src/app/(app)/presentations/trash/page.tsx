"use client";

import { TrashView } from "@/components/presentations/TrashView";
import { usePresentations } from "@/hooks/usePresentations";
import { useUiStore } from "@/store/uiStore";
import Link from "next/link";

export default function TrashPage() {
  const { data, isLoading, patch, remove } = usePresentations(true);
  const pushToast = useUiStore((s) => s.pushToast);
  const cards =
    data?.map((p: { id: string; title: string; thumbnailUrl: string | null; createdAt: string }) => ({
      id: p.id,
      title: p.title,
      thumbnailUrl: p.thumbnailUrl,
      createdAt: p.createdAt,
    })) ?? [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-neutral-900">Trash</h1>
        <Link href="/presentations" className="text-sm font-medium text-neutral-600 hover:text-neutral-900">
          Back to presentations
        </Link>
      </div>
      {isLoading ? <p className="text-sm text-neutral-500">Loading…</p> : null}
      <TrashView
        items={cards}
        onRestore={async (id) => {
          await patch.mutateAsync({ id, isTrashed: false });
          pushToast({ title: "Restored" });
        }}
        onDeleteForever={async (id) => {
          await remove.mutateAsync(id);
          pushToast({ title: "Deleted permanently" });
        }}
      />
    </div>
  );
}
