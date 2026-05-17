"use client";

import { useCallback, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { useUiStore } from "@/store/uiStore";
import { runConvertJob } from "@/lib/home-jobs";

function toBase64(buf: ArrayBuffer) {
  let binary = "";
  const bytes = new Uint8Array(buf);
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

export function FileDropZone() {
  const [drag, setDrag] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const pushToast = useUiStore((s) => s.pushToast);

  const onFiles = useCallback(
    async (files: FileList | null) => {
      const file = files?.[0];
      if (!file) return;
      const buf = await file.arrayBuffer();
      const b64 = toBase64(buf);
      await runConvertJob(router, pushToast, {
        kind: "file",
        bufferBase64: b64,
        mime: file.type,
        filename: file.name,
      });
    },
    [pushToast, router],
  );

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDrag(true);
      }}
      onDragLeave={() => setDrag(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDrag(false);
        void onFiles(e.dataTransfer.files);
      }}
      className={`flex min-h-[220px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition ${
        drag ? "border-neutral-900 bg-neutral-50" : "border-neutral-300 bg-neutral-50/40"
      }`}
      onClick={() => inputRef.current?.click()}
      role="presentation"
    >
      <p className="text-sm text-neutral-700">Drag and drop a PDF or Word file</p>
      <p className="mt-2 text-xs text-neutral-500">Or click anywhere in this zone to browse.</p>
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.doc,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        className="hidden"
        onChange={(e) => void onFiles(e.target.files)}
      />
      <Button type="button" variant="outline" className="mt-6" onClick={(e) => e.stopPropagation()}>
        <span onClick={() => inputRef.current?.click()}>Upload file</span>
      </Button>
    </div>
  );
}
