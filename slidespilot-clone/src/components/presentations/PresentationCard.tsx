"use client";

import Image from "next/image";
import Link from "next/link";
import { formatCreatedAt } from "@/lib/utils";
import { KebabMenu, KebabMenuItem } from "@/components/ui/KebabMenu";

export type CardModel = {
  id: string;
  title: string;
  thumbnailUrl: string | null;
  createdAt: string;
};

export function PresentationCard({
  item,
  onRename,
  onDuplicate,
  onTrash,
  onRestore,
  onDeleteForever,
  mode,
}: {
  item: CardModel;
  onRename?: () => void;
  onDuplicate?: () => void;
  onTrash?: () => void;
  onRestore?: () => void;
  onDeleteForever?: () => void;
  mode: "active" | "trash";
}) {
  const inner = (
    <>
      <div className="relative aspect-[16/10] bg-neutral-100">
        {item.thumbnailUrl ? (
          <Image src={item.thumbnailUrl} alt="" fill className="object-cover" unoptimized />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-neutral-400">No preview</div>
        )}
      </div>
      <div className="space-y-1 p-4">
        <h3 className="line-clamp-2 min-h-[2.5rem] text-sm font-semibold text-neutral-900">{item.title}</h3>
        <p className="text-xs text-neutral-500">{formatCreatedAt(item.createdAt)}</p>
      </div>
    </>
  );
  return (
    <div className="group relative overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm transition hover:shadow-md">
      {mode === "active" ? (
        <Link href={`/editor/${item.id}`} className="block">
          {inner}
        </Link>
      ) : (
        <div className="block">{inner}</div>
      )}
      <div className="absolute right-2 top-2 opacity-0 transition group-hover:opacity-100">
        <div className="rounded-md bg-white/90 shadow">
          <KebabMenu>
            {mode === "active" ? (
              <>
                <KebabMenuItem onSelect={onRename}>Rename</KebabMenuItem>
                <KebabMenuItem onSelect={onDuplicate}>Duplicate</KebabMenuItem>
                <KebabMenuItem destructive onSelect={onTrash}>
                  Move to Trash
                </KebabMenuItem>
              </>
            ) : (
              <>
                <KebabMenuItem onSelect={onRestore}>Restore</KebabMenuItem>
                <KebabMenuItem destructive onSelect={onDeleteForever}>
                  Permanently Delete
                </KebabMenuItem>
              </>
            )}
          </KebabMenu>
        </div>
      </div>
    </div>
  );
}
