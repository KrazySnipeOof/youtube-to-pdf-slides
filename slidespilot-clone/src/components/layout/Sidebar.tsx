"use client";

import {
  BookOpen,
  HelpCircle,
  Home,
  Image as ImageIcon,
  LayoutTemplate,
  Layers,
  Presentation,
} from "lucide-react";
import Link from "next/link";
import { NavItem } from "@/components/layout/NavItem";
import { Badge } from "@/components/ui/Badge";

export function Sidebar() {
  const label = "Guest";
  const initial = "G";
  return (
    <aside className="fixed left-0 top-0 z-40 flex h-screen w-[240px] flex-col border-r border-shell-border bg-shell text-neutral-200">
      <div className="flex h-14 items-center border-b border-shell-border px-4">
        <Link href="/home" className="text-sm font-semibold tracking-tight text-white">
          Slides Studio
        </Link>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-2 py-4">
        <NavItem href="/home" icon={Home} label="Home" />
        <NavItem href="/presentations" icon={Presentation} label="Presentations" />
        <NavItem
          href="/ai-images"
          icon={ImageIcon}
          label="AI Images"
          badge={<Badge variant="new">New</Badge>}
        />
        <div className="my-3 border-t border-white/10" />
        <NavItem href="/themes" icon={Layers} label="Themes" badge={<Badge variant="new">New</Badge>} />
        <NavItem href="/help" icon={HelpCircle} label="Help Center" />
        <NavItem href="/templates" icon={LayoutTemplate} label="Templates" />
        <NavItem href="/blog" icon={BookOpen} label="Resources" />
      </nav>
      <div className="border-t border-shell-border p-3">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-sm font-medium text-white">
            {initial}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs text-neutral-400">{label}</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
