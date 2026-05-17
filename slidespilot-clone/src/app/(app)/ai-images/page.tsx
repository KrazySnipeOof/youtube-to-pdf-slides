"use client";

import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { ImagePromptInput } from "@/components/ai-images/ImagePromptInput";
import { ImageResultGrid } from "@/components/ai-images/ImageResultGrid";
import { useJobPoller } from "@/hooks/useJobPoller";
import { useUiStore } from "@/store/uiStore";

export default function AiImagesPage() {
  const [prompt, setPrompt] = useState("");
  const [items, setItems] = useState<{ id: string; prompt: string; imageUrl: string }[]>([]);
  const [jobId, setJobId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const pushToast = useUiStore((s) => s.pushToast);

  useEffect(() => {
    void fetch("/api/ai-images", { credentials: "include" })
      .then((r) => r.json())
      .then(setItems)
      .catch(() => setItems([]));
  }, []);

  useJobPoller(jobId, async (j) => {
    if (j.status === "done") {
      setLoading(false);
      setJobId(null);
      const list = await fetch("/api/ai-images", { credentials: "include" }).then((r) => r.json());
      setItems(list);
      pushToast({ title: "Image ready" });
    }
    if (j.status === "failed") {
      setLoading(false);
      setJobId(null);
      pushToast({ title: "Generation failed", variant: "error" });
    }
  });

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-3">
        <h1 className="text-2xl font-semibold text-neutral-900">AI Images</h1>
        <Badge variant="new">New</Badge>
      </div>
      <ImagePromptInput
        value={prompt}
        onChange={setPrompt}
        loading={loading}
        onSubmit={async () => {
          setLoading(true);
          const res = await fetch("/api/ai-images", {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ prompt }),
          });
          const body = await res.json();
          if (!res.ok) {
            setLoading(false);
            pushToast({ title: body.error ?? "Failed to queue", variant: "error" });
            return;
          }
          setJobId(body.jobId);
        }}
      />
      <ImageResultGrid items={items} />
    </div>
  );
}
