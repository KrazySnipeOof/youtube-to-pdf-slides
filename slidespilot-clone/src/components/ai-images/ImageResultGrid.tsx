"use client";

import Image from "next/image";
import { Copy, Download } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function ImageResultGrid({
  items,
}: {
  items: { id: string; prompt: string; imageUrl: string }[];
}) {
  return (
    <div className="columns-1 gap-4 space-y-4 sm:columns-2 lg:columns-3">
      {items.map((img) => (
        <div key={img.id} className="group break-inside-avoid overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm">
          <div className="relative aspect-square bg-neutral-100">
            <Image src={img.imageUrl} alt="" fill className="object-cover" unoptimized />
            <div className="absolute inset-0 flex items-start justify-end gap-2 bg-gradient-to-t from-black/40 to-transparent p-3 opacity-0 transition group-hover:opacity-100">
              <Button
                size="icon"
                variant="outline"
                className="bg-white/90"
                onClick={() => void navigator.clipboard.writeText(img.imageUrl)}
                aria-label="Copy URL"
              >
                <Copy className="h-4 w-4" />
              </Button>
              <Button size="icon" variant="outline" className="bg-white/90" asChild aria-label="Download">
                <a href={img.imageUrl} download target="_blank" rel="noreferrer">
                  <Download className="h-4 w-4" />
                </a>
              </Button>
            </div>
          </div>
          <p className="p-3 text-xs text-neutral-600">{img.prompt}</p>
        </div>
      ))}
    </div>
  );
}
