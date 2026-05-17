"use client";

import Image from "next/image";
import Link from "next/link";

export function TemplateCard({
  title,
  thumbnailUrl,
  href,
}: {
  title: string;
  thumbnailUrl: string;
  href: string;
}) {
  return (
    <div className="group relative overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm">
      <Link href={href} className="block">
        <div className="relative aspect-[4/3] bg-neutral-100">
          <Image src={thumbnailUrl} alt="" fill className="object-cover transition group-hover:opacity-90" unoptimized />
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition group-hover:opacity-100">
            <span className="rounded-md bg-white px-4 py-2 text-sm font-semibold text-neutral-900 shadow">
              Use template
            </span>
          </div>
        </div>
        <div className="p-3">
          <h3 className="truncate text-sm font-semibold text-neutral-900">{title}</h3>
        </div>
      </Link>
    </div>
  );
}
