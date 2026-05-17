"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Dropdown, DropdownItem } from "@/components/ui/Dropdown";
import { useUiStore } from "@/store/uiStore";
import { useJobPoller } from "@/hooks/useJobPoller";

export function ExportMenu({ presentationId }: { presentationId: string }) {
  const pushToast = useUiStore((s) => s.pushToast);
  const [jobId, setJobId] = useState<string | null>(null);
  useJobPoller(jobId, async (j) => {
    if (j.status === "done") {
      const res = await fetch(`/api/jobs/${jobId}?presign=1`, { credentials: "include" });
      const data = await res.json();
      if (data.downloadUrl) window.open(data.downloadUrl, "_blank");
      else pushToast({ title: "Export finished. Configure S3 for automatic download." });
    }
    if (j.status === "failed") pushToast({ title: "Export failed", variant: "error" });
  });

  const start = async () => {
    const res = await fetch(`/api/presentations/${presentationId}/export`, {
      method: "POST",
      credentials: "include",
    });
    const data = await res.json();
    if (!res.ok) {
      pushToast({ title: data.error ?? "Export failed", variant: "error" });
      return;
    }
    setJobId(data.jobId);
    pushToast({ title: "Export queued…" });
  };

  return (
    <Dropdown
      trigger={
        <Button variant="outline" size="sm">
          Export
        </Button>
      }
    >
      <DropdownItem onSelect={() => void start()}>PowerPoint (.pptx)</DropdownItem>
    </Dropdown>
  );
}
