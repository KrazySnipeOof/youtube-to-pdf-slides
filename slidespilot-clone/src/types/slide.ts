export type ElementType = "text" | "image" | "shape" | "chart" | "diagram";

export type SlideElementBase = {
  id: string;
  type: ElementType;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation?: number;
  opacity?: number;
  zIndex?: number;
};

export type TextElement = SlideElementBase & {
  type: "text";
  content: string;
  fontSize: number;
  fontFamily: string;
  color: string;
  align: "left" | "center" | "right";
};

export type ImageElement = SlideElementBase & {
  type: "image";
  src: string;
  alt?: string;
};

export type ShapeElement = SlideElementBase & {
  type: "shape";
  shape: "rect" | "ellipse" | "line";
  fill: string;
  stroke?: string;
  strokeWidth?: number;
};

export type ChartElement = SlideElementBase & {
  type: "chart";
  chartType: "bar" | "line" | "pie";
  title: string;
  labels: string[];
  values: number[];
};

export type DiagramElement = SlideElementBase & {
  type: "diagram";
  label: string;
  nodes: { id: string; label: string }[];
  edges: { from: string; to: string }[];
};

export type SlideElement =
  | TextElement
  | ImageElement
  | ShapeElement
  | ChartElement
  | DiagramElement;

export type SlideDTO = {
  id: string;
  presentationId: string;
  orderIndex: number;
  background: string;
  elements: SlideElement[];
  notes: string | null;
};
