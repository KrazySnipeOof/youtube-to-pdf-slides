"use client";

import Link from "next/link";
import { Clock } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { CreateButtons } from "@/components/presentations/CreateButtons";
import { PresentationGrid } from "@/components/presentations/PresentationGrid";
import { NewPresentationModal } from "@/components/presentations/NewPresentationModal";
import { usePresentations } from "@/hooks/usePresentations";
import { useUiStore } from "@/store/uiStore";
import { runGenerateJob } from "@/lib/home-jobs";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";

export default function PresentationsPage() {
  const { data, isLoading, create, patch, remove } = usePresentations(false);
  const router = useRouter();
  const pushToast = useUiStore((s) => s.pushToast);
  const [modalOpen, setModalOpen] = useState(false);
  const [renameId, setRenameId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");

  const cards =
    data?.map((p: { id: string; title: string; thumbnailUrl: string | null; createdAt: string }) => ({
      id: p.id,
      title: p.title,
      thumbnailUrl: p.thumbnailUrl,
      createdAt: p.createdAt,
    })) ?? [];

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-neutral-900">Presentations</h1>
          <p className="mt-1 text-sm text-neutral-600">Create, organize, and open your slide decks.</p>
        </div>
      </div>
      <CreateButtons
        onNewAi={() => setModalOpen(true)}
        onAiInfographic={() => router.push("/ai-images")}
        onBlank={async () => {
          const pres = await create.mutateAsync({ blank: true });
          router.push(`/editor/${pres.id}`);
        }}
      />
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-semibold text-neutral-800">
          <Clock className="h-4 w-4" />
          Recent
        </div>
        <Link href="/presentations/trash" className="text-sm font-medium text-neutral-600 hover:text-neutral-900">
          Trash
        </Link>
      </div>
      {isLoading ? <p className="text-sm text-neutral-500">Loading…</p> : null}
      <PresentationGrid
        items={cards}
        mode="active"
        onRename={(id) => {
          const pres = data?.find((p: { id: string }) => p.id === id);
          setRenameId(id);
          setRenameValue(pres?.title ?? "");
        }}
        onDuplicate={async (id) => {
          const pres = data?.find((p: { id: string }) => p.id === id);
          if (!pres) return;
          const copy = await create.mutateAsync({ title: `${pres.title} copy`, blank: true });
          pushToast({ title: "Duplicate created — open to edit content." });
          router.push(`/editor/${copy.id}`);
        }}
        onTrash={async (id) => {
          await patch.mutateAsync({ id, isTrashed: true });
          pushToast({ title: "Moved to trash" });
        }}
      />
      <NewPresentationModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        onCreateBlank={async (title) => {
          const pres = await create.mutateAsync({ blank: true, title });
          router.push(`/editor/${pres.id}`);
        }}
        onCreateAi={async (prompt) => {
          setModalOpen(false);
          await runGenerateJob(router, pushToast, prompt);
        }}
      />
      <Modal open={!!renameId} onOpenChange={(o) => !o && setRenameId(null)} title="Rename presentation">
        <div className="space-y-3">
          <Input value={renameValue} onChange={(e) => setRenameValue(e.target.value)} />
          <Button
            onClick={async () => {
              if (!renameId) return;
              await patch.mutateAsync({ id: renameId, title: renameValue });
              setRenameId(null);
            }}
          >
            Save
          </Button>
        </div>
      </Modal>
    </div>
  );
}
