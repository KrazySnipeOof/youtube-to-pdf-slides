"use client";

import { useCallback } from "react";
import { useEditorStore } from "@/store/editorStore";
import type { SlideElement } from "@/types/slide";

export function useEditor() {
  const store = useEditorStore();
  const updateElement = useCallback(
    (slideId: string, elementId: string, patch: Partial<SlideElement>) => {
      const slide = store.slides.find((s) => s.id === slideId);
      if (!slide) return;
      const elements = slide.elements.map((e) => (e.id === elementId ? ({ ...e, ...patch } as SlideElement) : e));
      store.pushHistory();
      store.updateSlideLocal(slideId, { elements });
    },
    [store],
  );
  return { ...store, updateElement };
}
