"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { useUiStore } from "@/store/uiStore";
import { runConvertJob } from "@/lib/home-jobs";

export function URLInput() {
  const [url, setUrl] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const router = useRouter();
  const pushToast = useUiStore((s) => s.pushToast);

  const submit = async () => {
    if (!url.trim()) {
      pushToast({ title: "Paste a page URL first", variant: "error" });
      return;
    }
    setIsLoading(true);
    setProgress(8);
    try {
      await runConvertJob(router, pushToast, { kind: "url", url: url.trim() }, { onProgress: setProgress });
    } finally {
      setTimeout(() => {
        setIsLoading(false);
        setProgress(0);
      }, 800);
    }
  };

  return (
    <div className="space-y-3">
      <label className="text-sm text-neutral-600">Page URL</label>
      <Input
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        placeholder="https://example.com/article"
      />
      <Button onClick={() => void submit()} disabled={isLoading}>
        {isLoading ? "Converting..." : "Convert link"}
      </Button>
      {isLoading ? (
        <div className="space-y-1">
          <ProgressBar value={progress} />
          <p className="text-xs text-neutral-500">{Math.round(progress)}% complete</p>
        </div>
      ) : null}
    </div>
  );
}
