"use client";

import { useState } from "react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

const fonts = ["Georgia, serif", "system-ui, sans-serif", "Inter, system-ui, sans-serif", "monospace"];

export function ThemeEditor({
  onSave,
  onClose,
}: {
  onSave: (payload: {
    name: string;
    primaryColor: string;
    secondaryColor: string;
    fontFamily: string;
    bgColor: string;
  }) => Promise<void> | void;
  onClose: () => void;
}) {
  const [name, setName] = useState("Custom theme");
  const [primaryColor, setPrimaryColor] = useState("#111827");
  const [secondaryColor, setSecondaryColor] = useState("#6366f1");
  const [bgColor, setBgColor] = useState("#f5f0eb");
  const [fontFamily, setFontFamily] = useState(fonts[0]);
  const [saving, setSaving] = useState(false);

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md border-l border-neutral-200 bg-white p-6 shadow-xl">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Create custom theme</h2>
        <Button variant="ghost" size="sm" onClick={onClose}>
          Close
        </Button>
      </div>
      <div className="mt-6 space-y-4">
        <label className="block text-sm text-neutral-600">
          Name
          <Input value={name} onChange={(e) => setName(e.target.value)} className="mt-1" />
        </label>
        <label className="block text-sm text-neutral-600">
          Primary
          <Input type="color" value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} className="mt-1 h-10" />
        </label>
        <label className="block text-sm text-neutral-600">
          Secondary
          <Input type="color" value={secondaryColor} onChange={(e) => setSecondaryColor(e.target.value)} className="mt-1 h-10" />
        </label>
        <label className="block text-sm text-neutral-600">
          Background
          <Input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="mt-1 h-10" />
        </label>
        <label className="block text-sm text-neutral-600">
          Font family
          <select
            className="mt-1 w-full rounded-md border border-neutral-300 px-3 py-2 text-sm"
            value={fontFamily}
            onChange={(e) => setFontFamily(e.target.value)}
          >
            {fonts.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </label>
        <Button
          disabled={saving}
          onClick={async () => {
            setSaving(true);
            try {
              await onSave({ name, primaryColor, secondaryColor, fontFamily, bgColor });
              onClose();
            } finally {
              setSaving(false);
            }
          }}
        >
          Save theme
        </Button>
      </div>
    </div>
  );
}
