"use client";

import { useEffect, useMemo, useRef, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Toolbar } from "@/components/editor/Toolbar";
import { SlidePanel } from "@/components/editor/SlidePanel";
import { EditorCanvas } from "@/components/editor/EditorCanvas";
import { PropertiesPanel } from "@/components/editor/PropertiesPanel";
import { useEditorStore, findElement } from "@/store/editorStore";
import { useEditor } from "@/hooks/useEditor";
import type { SlideDTO } from "@/types/slide";
import { Button } from "@/components/ui/Button";

export default function EditorPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id as string;
  const router = useRouter();
  const store = useEditorStore();
  const { updateElement } = useEditor();
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const selectedSlide = useMemo(
    () => store.slides.find((s) => s.id === store.selectedSlideId) ?? null,
    [store.slides, store.selectedSlideId],
  );

  useEffect(() => {
    if (!id) return;
    void fetch(`/api/presentations/${id}`, { credentials: "include" })
      .then((r) => r.json())
      .then((data) => {
        if (!data?.slides) {
          router.push("/presentations");
          return;
        }
        const slides = data.slides as SlideDTO[];
        useEditorStore.getState().setPresentation(id, slides);
      });
  }, [id, router]);

  const scheduleSave = useCallback((slideId: string, body: { background?: string; elements?: unknown }) => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      void fetch(`/api/slides/${slideId}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
    }, 600);
  }, []);

  const selectedEl =
    selectedSlide && store.selectedElementId
      ? findElement(store.slides, selectedSlide.id, store.selectedElementId) ?? null
      : null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-neutral-100">
      <Toolbar
        presentationId={id}
        zoom={store.zoom}
        onZoom={store.setZoom}
        onUndo={store.undo}
        onRedo={store.redo}
      />
      <div className="flex min-h-0 flex-1">
        <SlidePanel
          slides={store.slides.map((s) => ({ id: s.id, orderIndex: s.orderIndex }))}
          selectedId={store.selectedSlideId}
          onSelect={(sid) => store.selectSlide(sid)}
          onAdd={async () => {
            const res = await fetch(`/api/presentations/${id}/slides`, {
              method: "POST",
              credentials: "include",
              headers: { "Content-Type": "application/json" },
              body: "{}",
            });
            const slide = await res.json();
            store.pushHistory();
            store.replaceSlides([...store.slides, slide]);
          }}
          onDelete={async (sid) => {
            await fetch(`/api/slides/${sid}`, { method: "DELETE", credentials: "include" });
            const next = store.slides.filter((s) => s.id !== sid);
            store.replaceSlides(next);
            store.selectSlide(next[0]?.id ?? null);
          }}
        />
        <div className="flex min-w-0 flex-1 items-start justify-center overflow-auto p-6">
          <div style={{ transform: `scale(${store.zoom})`, transformOrigin: "top center" }}>
            {selectedSlide ? (
              <EditorCanvas
                background={selectedSlide.background}
                elements={selectedSlide.elements}
                selectedId={store.selectedElementId}
                onSelect={store.selectElement}
                onMove={(eid, x, y) => {
                  if (!selectedSlide) return;
                  updateElement(selectedSlide.id, eid, { x, y } as never);
                  const slide = useEditorStore.getState().slides.find((s) => s.id === selectedSlide.id);
                  if (slide) scheduleSave(slide.id, { elements: slide.elements });
                }}
              />
            ) : null}
          </div>
        </div>
        <PropertiesPanel
          element={selectedEl}
          onChange={(patch) => {
            if (!selectedSlide || !store.selectedElementId) return;
            updateElement(selectedSlide.id, store.selectedElementId, patch);
            const slide = useEditorStore.getState().slides.find((s) => s.id === selectedSlide.id);
            if (slide) scheduleSave(slide.id, { elements: slide.elements });
          }}
        />
      </div>
      <div className="flex items-center justify-between border-t border-neutral-200 bg-white px-4 py-2 text-sm">
        <Button variant="ghost" asChild>
          <Link href="/presentations">Close editor</Link>
        </Button>
      </div>
    </div>
  );
}
