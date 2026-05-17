"use client";

import { useEffect, useMemo, useState } from "react";
import { LayoutGrid, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ThemeGrid } from "@/components/themes/ThemeGrid";
import { ThemeEditor } from "@/components/themes/ThemeEditor";
import { SELECTED_THEME_STORAGE_KEY } from "@/lib/system-themes";
import type { ThemeDTO } from "@/types/theme";
import { cn } from "@/lib/utils";

type Tab = "system" | "custom";

export default function ThemesPage() {
  const [items, setItems] = useState<ThemeDTO[]>([]);
  const [tab, setTab] = useState<Tab>("system");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  const load = () => {
    void fetch("/api/themes", { credentials: "include" })
      .then((r) => r.json())
      .then((data: ThemeDTO[]) => {
        setItems(data);
        const stored = localStorage.getItem(SELECTED_THEME_STORAGE_KEY);
        if (stored && data.some((t) => t.id === stored)) {
          setSelectedId(stored);
        } else {
          const firstSystem = data.find((t) => !t.isCustom);
          if (firstSystem) {
            setSelectedId(firstSystem.id);
            localStorage.setItem(SELECTED_THEME_STORAGE_KEY, firstSystem.id);
          }
        }
      })
      .catch(() => setItems([]));
  };

  useEffect(() => {
    load();
  }, []);

  const systemThemes = useMemo(() => items.filter((t) => !t.isCustom), [items]);
  const customThemes = useMemo(() => items.filter((t) => t.isCustom), [items]);
  const visible = tab === "system" ? systemThemes : customThemes;

  const selectTheme = (theme: ThemeDTO) => {
    setSelectedId(theme.id);
    localStorage.setItem(SELECTED_THEME_STORAGE_KEY, theme.id);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-neutral-900">Themes</h1>
          <p className="mt-1 text-sm text-neutral-600">
            Choose a system theme for new slideshows. Your selection is saved for this browser.
          </p>
        </div>
        {tab === "custom" ? (
          <Button onClick={() => setOpen(true)}>Create custom theme</Button>
        ) : null}
      </div>

      <div className="inline-flex rounded-lg border border-neutral-200 bg-white p-1">
        <button
          type="button"
          onClick={() => setTab("custom")}
          className={cn(
            "inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition",
            tab === "custom" ? "bg-sky-50 text-sky-800" : "text-neutral-600 hover:text-neutral-900",
          )}
        >
          <Wand2 className="h-4 w-4" />
          Custom
        </button>
        <button
          type="button"
          onClick={() => setTab("system")}
          className={cn(
            "inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition",
            tab === "system"
              ? "bg-sky-50 text-sky-800"
              : "text-neutral-600 hover:text-neutral-900",
          )}
        >
          <LayoutGrid className="h-4 w-4" />
          System
        </button>
      </div>

      <ThemeGrid items={visible} selectedId={selectedId} onSelect={selectTheme} />

      {open ? (
        <ThemeEditor
          onClose={() => setOpen(false)}
          onSave={async (payload) => {
            await fetch("/api/themes", {
              method: "POST",
              credentials: "include",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(payload),
            });
            setTab("custom");
            load();
          }}
        />
      ) : null}
    </div>
  );
}
