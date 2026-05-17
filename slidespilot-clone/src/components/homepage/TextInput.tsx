"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { useUiStore } from "@/store/uiStore";
import { runConvertJob } from "@/lib/home-jobs";

export function TextInput() {
  const [text, setText] = useState("");
  const router = useRouter();
  const pushToast = useUiStore((s) => s.pushToast);

  const submit = async () => {
    if (!text.trim()) {
      pushToast({ title: "Paste some text first", variant: "error" });
      return;
    }
    await runConvertJob(router, pushToast, { kind: "text", text: text });
  };

  return (
    <div className="space-y-3">
      <label className="text-sm text-neutral-600">Paste your notes or article</label>
      <Textarea value={text} onChange={(e) => setText(e.target.value)} rows={8} />
      <Button onClick={() => void submit()}>Create deck from text</Button>
    </div>
  );
}
