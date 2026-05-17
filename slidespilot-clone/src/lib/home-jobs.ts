type ToastFn = (t: { title: string; variant?: "default" | "error" }) => void;

type AppRouter = { push: (href: string) => void };
type ProgressFn = (value: number) => void;
type RunConvertJobOptions = { onProgress?: ProgressFn };

const reqInit: RequestInit = { credentials: "include" };

function selectedThemeId() {
  if (typeof window === "undefined") return undefined;
  return localStorage.getItem("ss_selected_theme_id") ?? undefined;
}
const POLL_INTERVAL_MS = 1200;

function isDownloadRef(ref: unknown): ref is string {
  return typeof ref === "string" && ref.includes("/download/");
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function pollJobOnce(jobId: string) {
  const jr = await fetch(`/api/jobs/${jobId}`, reqInit);
  if (!jr.ok) return null;
  return (await jr.json()) as { status?: string; outputRef?: string | null };
}

function handleJobDone(router: AppRouter, outputRef: string) {
  if (isDownloadRef(outputRef)) {
    window.location.assign(outputRef);
    return;
  }
  router.push(`/editor/${outputRef}`);
}

async function pollJobUntilEditor(router: AppRouter, pushToast: ToastFn, jobId: string) {
  while (true) {
    const j = await pollJobOnce(jobId);
    if (!j) {
      pushToast({ title: "Could not check job status", variant: "error" });
      return;
    }
    if (j.status === "done" && j.outputRef) {
      handleJobDone(router, j.outputRef);
      return;
    }
    if (j.status === "failed") {
      pushToast({ title: String(j.outputRef ?? "Job failed").slice(0, 200), variant: "error" });
      return;
    }
    await sleep(POLL_INTERVAL_MS);
  }
}

function nextProgress(current: number, status: unknown): number {
  if (status === "pending") return Math.min(35, current + 6);
  if (status === "processing") return Math.min(92, current + 8);
  return Math.min(92, current + 4);
}

async function pollJobUntilComplete(
  router: AppRouter,
  pushToast: ToastFn,
  jobId: string,
  onProgress?: ProgressFn,
  progress: number = 15,
) {
  let currentProgress = progress;
  while (true) {
    const j = await pollJobOnce(jobId);
    if (!j) {
      pushToast({ title: "Could not check job status", variant: "error" });
      return;
    }
    if (j.status === "done" && j.outputRef) {
      onProgress?.(100);
      handleJobDone(router, j.outputRef);
      return;
    }
    if (j.status === "failed") {
      pushToast({ title: String(j.outputRef ?? "Job failed").slice(0, 200), variant: "error" });
      return;
    }
    currentProgress = nextProgress(currentProgress, j.status);
    onProgress?.(currentProgress);
    await sleep(POLL_INTERVAL_MS);
  }
}

export async function runConvertJob(
  router: AppRouter,
  pushToast: ToastFn,
  body: { kind: "url"; url: string } | { kind: "text"; text: string } | { kind: "file"; bufferBase64: string; mime: string; filename: string },
  options?: RunConvertJobOptions,
) {
  options?.onProgress?.(12);
  try {
    const res = await fetch("/api/jobs/convert", {
      ...reqInit,
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string; jobId?: string };
    if (!res.ok) {
      pushToast({ title: data.error ?? "Could not start import", variant: "error" });
      return;
    }
    if (!data.jobId) {
      pushToast({ title: "Convert request returned an invalid response", variant: "error" });
      return;
    }
    options?.onProgress?.(24);
    pushToast({ title: "Building your deck…" });
    if (options?.onProgress) {
      await pollJobUntilComplete(router, pushToast, data.jobId, options.onProgress, 24);
      return;
    }
    await pollJobUntilEditor(router, pushToast, data.jobId);
  } catch {
    pushToast({ title: "Could not start import", variant: "error" });
  }
}

export async function runGenerateJob(router: AppRouter, pushToast: ToastFn, prompt: string) {
  try {
    const res = await fetch("/api/jobs/generate", {
      ...reqInit,
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, themeId: selectedThemeId() }),
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string; jobId?: string };
    if (!res.ok) {
      pushToast({ title: data.error ?? "Could not start generation", variant: "error" });
      return;
    }
    if (!data.jobId) {
      pushToast({ title: "Generate request returned an invalid response", variant: "error" });
      return;
    }
    pushToast({ title: "Generating slides…" });
    await pollJobUntilEditor(router, pushToast, data.jobId);
  } catch {
    pushToast({ title: "Could not start generation", variant: "error" });
  }
}
