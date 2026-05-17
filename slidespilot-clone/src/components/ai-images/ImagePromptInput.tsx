"use client";

import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

export function ImagePromptInput({
  value,
  onChange,
  onSubmit,
  loading,
}: {
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  loading?: boolean;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
      <div className="flex-1">
        <label className="text-sm text-neutral-600">Prompt</label>
        <Input value={value} onChange={(e) => onChange(e.target.value)} placeholder="Describe the image you need" />
      </div>
      <Button onClick={onSubmit} disabled={loading}>
        Generate
      </Button>
    </div>
  );
}
