export type TemplateCategory = "business" | "education" | "all";

export type TemplateDTO = {
  id: string;
  title: string;
  category: TemplateCategory | string;
  thumbnailUrl: string;
  tags: string[];
  createdAt: string;
};
