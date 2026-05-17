import { create } from "zustand";
import type { SlideDTO } from "@/types/slide";
import type { SlideElement } from "@/types/slide";

type EditorState = {
  presentationId: string | null;
  slides: SlideDTO[];
  selectedSlideId: string | null;
  selectedElementId: string | null;
  zoom: number;
  history: { slides: SlideDTO[] }[];
  historyIndex: number;
  setPresentation: (id: string, slides: SlideDTO[]) => void;
  selectSlide: (id: string | null) => void;
  selectElement: (id: string | null) => void;
  setZoom: (z: number) => void;
  updateSlideLocal: (slideId: string, patch: Partial<Pick<SlideDTO, "background" | "elements" | "notes">>) => void;
  replaceSlides: (slides: SlideDTO[]) => void;
  undo: () => void;
  redo: () => void;
  pushHistory: () => void;
};

function cloneSlides(slides: SlideDTO[]): SlideDTO[] {
  return JSON.parse(JSON.stringify(slides)) as SlideDTO[];
}

export const useEditorStore = create<EditorState>((set, get) => ({
  presentationId: null,
  slides: [],
  selectedSlideId: null,
  selectedElementId: null,
  zoom: 1,
  history: [],
  historyIndex: -1,
  setPresentation: (id, slides) =>
    set({
      presentationId: id,
      slides: cloneSlides(slides),
      selectedSlideId: slides[0]?.id ?? null,
      selectedElementId: null,
      history: [{ slides: cloneSlides(slides) }],
      historyIndex: 0,
    }),
  selectSlide: (id) => set({ selectedSlideId: id, selectedElementId: null }),
  selectElement: (id) => set({ selectedElementId: id }),
  setZoom: (z) => set({ zoom: Math.min(2, Math.max(0.5, z)) }),
  pushHistory: () => {
    const { slides, history, historyIndex } = get();
    const next = history.slice(0, historyIndex + 1);
    next.push({ slides: cloneSlides(slides) });
    set({ history: next, historyIndex: next.length - 1 });
  },
  updateSlideLocal: (slideId, patch) => {
    const slides = get().slides.map((s) => (s.id === slideId ? { ...s, ...patch } : s));
    set({ slides });
  },
  replaceSlides: (slides) => set({ slides: cloneSlides(slides) }),
  undo: () => {
    const { history, historyIndex } = get();
    if (historyIndex <= 0) return;
    const idx = historyIndex - 1;
    set({ slides: cloneSlides(history[idx].slides), historyIndex: idx });
  },
  redo: () => {
    const { history, historyIndex } = get();
    if (historyIndex >= history.length - 1) return;
    const idx = historyIndex + 1;
    set({ slides: cloneSlides(history[idx].slides), historyIndex: idx });
  },
}));

export function findElement(slides: SlideDTO[], slideId: string, elementId: string): SlideElement | undefined {
  const slide = slides.find((s) => s.id === slideId);
  return slide?.elements.find((e) => e.id === elementId);
}
