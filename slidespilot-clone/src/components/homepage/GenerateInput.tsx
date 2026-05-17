"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { useUiStore } from "@/store/uiStore";
import { runGenerateJob } from "@/lib/home-jobs";

export function GenerateInput() {
  const [prompt, setPrompt] = useState("");
  const router = useRouter();
  const pushToast = useUiStore((s) => s.pushToast);

  const submit = async () => {
    if (!prompt.trim()) {
      pushToast({ title: "Describe what you want in the deck", variant: "error" });
      return;
    }
    await runGenerateJob(router, pushToast, prompt);
  };

  return (
    <div className="space-y-3">
      <label className="text-sm text-neutral-600">What should the deck cover?</label>
      <Textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} rows={6} />
      <Button onClick={() => void submit()}>Generate deck</Button>
    </div>
  );
}
