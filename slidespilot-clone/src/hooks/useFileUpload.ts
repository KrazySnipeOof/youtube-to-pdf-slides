"use client";

import { useState } from "react";

export function useFileUpload() {
  const [uploading, setUploading] = useState(false);
  const upload = async (file: File) => {
    setUploading(true);
    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filename: file.name, contentType: file.type || "application/octet-stream" }),
      });
      if (!res.ok) throw new Error("Presign failed");
      const { url } = (await res.json()) as { url: string };
      const put = await fetch(url, { method: "PUT", body: file, headers: { "Content-Type": file.type } });
      if (!put.ok) throw new Error("Upload failed");
      return { ok: true as const };
    } finally {
      setUploading(false);
    }
  };
  return { upload, uploading };
}
