import type { SlideElement } from "./slide";

export type PresentationSourceType = "ai" | "upload" | "blank" | "url" | "text";

export type PresentationDTO = {
  id: string;
  title: string;
  thumbnailUrl: string | null;
  slideCount: number;
  sourceType: PresentationSourceType;
  isTrashed: boolean;
  createdAt: string;
  updatedAt: string;
};

export type PresentationDetailDTO = PresentationDTO & {
  slides: {
    id: string;
    orderIndex: number;
    background: string;
    elements: SlideElement[];
    notes: string | null;
  }[];
};
