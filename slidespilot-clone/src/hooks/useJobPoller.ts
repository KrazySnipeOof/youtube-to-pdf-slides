"use client";

import { useEffect, useRef } from "react";

const fetchInit: RequestInit = { credentials: "include" };

export function useJobPoller(jobId: string | null, onDone?: (job: { status: string; outputRef: string | null }) => void) {
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;
  useEffect(() => {
    if (!jobId) return;
    let cancelled = false;
    const tick = async () => {
      const res = await fetch(`/api/jobs/${jobId}`, fetchInit);
      if (!res.ok) return;
      const j = await res.json();
      if (cancelled) return;
      if (j.status === "done" || j.status === "failed") {
        onDoneRef.current?.(j);
        return;
      }
      setTimeout(tick, 1500);
    };
    void tick();
    return () => {
      cancelled = true;
    };
  }, [jobId]);
}
