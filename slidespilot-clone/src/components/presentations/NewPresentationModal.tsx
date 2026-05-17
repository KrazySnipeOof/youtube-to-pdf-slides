"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Textarea";

export function NewPresentationModal({
  open,
  onOpenChange,
  onCreateBlank,
  onCreateAi,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onCreateBlank: (title?: string) => void;
  onCreateAi: (prompt: string) => void;
}) {
  const [tab, setTab] = useState<"ai" | "blank">("ai");
  const [title, setTitle] = useState("");
  const [prompt, setPrompt] = useState("");
  return (
    <Modal open={open} onOpenChange={onOpenChange} title="Create presentation">
      <div className="flex gap-2">
        <Button variant={tab === "ai" ? "default" : "outline"} size="sm" onClick={() => setTab("ai")}>
          With AI
        </Button>
        <Button variant={tab === "blank" ? "default" : "outline"} size="sm" onClick={() => setTab("blank")}>
          Blank
        </Button>
      </div>
      {tab === "blank" ? (
        <div className="space-y-3">
          <label className="text-sm text-neutral-600">Title</label>
          <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Untitled presentation" />
          <Button
            onClick={() => {
              onCreateBlank(title);
              onOpenChange(false);
            }}
          >
            Create
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          <label className="text-sm text-neutral-600">Describe your deck</label>
          <Textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} rows={5} />
          <Button
            onClick={() => {
              onCreateAi(prompt);
              onOpenChange(false);
            }}
          >
            Generate
          </Button>
        </div>
      )}
    </Modal>
  );
}
