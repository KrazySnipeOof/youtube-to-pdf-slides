"use client";

import { Redo2, Undo2, ZoomIn, ZoomOut } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ExportMenu } from "@/components/editor/ExportMenu";

export function Toolbar({
  zoom,
  onZoom,
  onUndo,
  onRedo,
  presentationId,
}: {
  zoom: number;
  onZoom: (z: number) => void;
  onUndo: () => void;
  onRedo: () => void;
  presentationId: string;
}) {
  return (
    <header className="flex h-14 items-center justify-between border-b border-neutral-200 bg-white px-4">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" onClick={onUndo} aria-label="Undo">
          <Undo2 className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="icon" onClick={onRedo} aria-label="Redo">
          <Redo2 className="h-4 w-4" />
        </Button>
      </div>
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" onClick={() => onZoom(zoom - 0.1)} aria-label="Zoom out">
          <ZoomOut className="h-4 w-4" />
        </Button>
        <span className="text-xs text-neutral-500">{Math.round(zoom * 100)}%</span>
        <Button variant="ghost" size="icon" onClick={() => onZoom(zoom + 0.1)} aria-label="Zoom in">
          <ZoomIn className="h-4 w-4" />
        </Button>
        <ExportMenu presentationId={presentationId} />
      </div>
    </header>
  );
}
