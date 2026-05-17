import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { resolveUserId, withGuestCookie } from "@/lib/api-auth";
import { enqueue, QUEUE_NAMES } from "@/lib/queue";
import { runConvertText } from "@/workers/convertText";
import { runConvertFile } from "@/workers/convertFile";
import type { SlideElement } from "@/types/slide";

type PythonSlide = {
  title?: string;
  bullet_points?: string[];
  speaker_notes?: string;
};

type PythonConvertResponse = {
  title?: string;
  slides?: PythonSlide[];
  download_url?: string;
  filename?: string;
  error?: string;
};

function buildSlideElements(title: string, points: string[]): SlideElement[] {
  return [
    {
      id: crypto.randomUUID(),
      type: "text",
      x: 60,
      y: 40,
      width: 840,
      height: 80,
      content: title,
      fontSize: 34,
      fontFamily: "Arial",
      color: "#111827",
      align: "left",
    },
    {
      id: crypto.randomUUID(),
      type: "text",
      x: 60,
      y: 130,
      width: 840,
      height: 380,
      content: points.map((p) => `• ${p}`).join("\n"),
      fontSize: 18,
      fontFamily: "Arial",
      color: "#374151",
      align: "left",
    },
  ];
}

async function createPresentationFromPython(userId: string, response: PythonConvertResponse) {
  const slides = Array.isArray(response.slides) ? response.slides : [];
  if (!slides.length) {
    throw new Error("Python backend returned empty slide data");
  }

  const title = (response.title || slides[0]?.title || "YouTube Summary").slice(0, 80);
  const pres = await prisma.presentation.create({
    data: {
      userId,
      title,
      sourceType: "url",
      slideCount: slides.length,
    },
  });

  let order = 0;
  for (const slide of slides) {
    const slideTitle = (slide.title || `Section ${order + 1}`).slice(0, 120);
    const points = Array.isArray(slide.bullet_points)
      ? slide.bullet_points.map((p) => String(p).trim()).filter(Boolean)
      : [];
    const elements = buildSlideElements(slideTitle, points);
    await prisma.slide.create({
      data: {
        presentationId: pres.id,
        orderIndex: order++,
        background: "#f4f1ea",
        elements: elements as unknown as object[],
        notes: slide.speaker_notes ? String(slide.speaker_notes) : null,
      },
    });
  }

  await prisma.presentation.update({ where: { id: pres.id }, data: { slideCount: order } });
  await prisma.user.update({ where: { id: userId }, data: { creditsRemaining: { decrement: 5 } } });
  return pres.id;
}

async function runPythonUrlConvert(jobId: string, userId: string, url: string) {
  const backendBase = process.env.PY_BACKEND_URL ?? "http://127.0.0.1:5001";
  let res: Response;
  try {
    res = await fetch(`${backendBase}/convert`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
      cache: "no-store",
    });
  } catch {
    throw new Error(`Python backend is unavailable at ${backendBase}`);
  }
  const data = (await res.json().catch(() => ({}))) as PythonConvertResponse;
  if (!res.ok) {
    throw new Error(data.error ?? "Python backend convert failed");
  }
  if (!data.slides?.length) {
    throw new Error("Python backend returned an invalid conversion response");
  }
  const presentationId = await createPresentationFromPython(userId, data);
  await prisma.aIJob.update({
    where: { id: jobId },
    data: { status: "done", outputRef: presentationId, creditsUsed: 5 },
  });
}

function startPythonUrlConvertJob(jobId: string, userId: string, url: string) {
  void (async () => {
    try {
      await prisma.aIJob.update({ where: { id: jobId }, data: { status: "processing" } });
      await runPythonUrlConvert(jobId, userId, url);
    } catch (error) {
      await prisma.aIJob.update({
        where: { id: jobId },
        data: { status: "failed", outputRef: String(error) },
      });
    }
  })();
}

export async function POST(req: Request) {
  const actor = await resolveUserId();
  const body = (await req.json()) as
    | { kind: "url"; url: string }
    | { kind: "text"; text: string }
    | { kind: "file"; bufferBase64: string; mime: string; filename: string };

  const job = await prisma.aIJob.create({
    data: { userId: actor.userId, type: "convert", status: "pending", inputRef: body.kind },
  });

  const runInline = async () => {
    if (body.kind === "text") {
      await runConvertText({ data: { jobId: job.id, userId: actor.userId, text: body.text } });
      return;
    }
    if (body.kind === "file") {
      await runConvertFile({
        data: {
          jobId: job.id,
          userId: actor.userId,
          bufferBase64: body.bufferBase64,
          mime: body.mime,
          filename: body.filename,
        },
      });
      return;
    }
    throw new Error("Invalid kind");
  };

  try {
    if (body.kind === "url") {
      startPythonUrlConvertJob(job.id, actor.userId, body.url);
    } else if (body.kind === "text") {
      await enqueue(QUEUE_NAMES.convertText, { jobId: job.id, userId: actor.userId, text: body.text });
    } else if (body.kind === "file") {
      await enqueue(QUEUE_NAMES.convertFile, {
        jobId: job.id,
        userId: actor.userId,
        bufferBase64: body.bufferBase64,
        mime: body.mime,
        filename: body.filename,
      });
    } else {
      return withGuestCookie(NextResponse.json({ error: "Invalid kind" }, { status: 400 }), actor.setGuestCookie);
    }
  } catch (e) {
    console.warn("Queue unavailable, running convert job inline", e);
    try {
      if (body.kind === "url") {
        startPythonUrlConvertJob(job.id, actor.userId, body.url);
      } else {
        await runInline();
      }
    } catch (inlineError) {
      await prisma.aIJob.update({
        where: { id: job.id },
        data: { status: "failed", outputRef: String(inlineError) },
      });
      return withGuestCookie(
        NextResponse.json({ error: "Convert failed", jobId: job.id }, { status: 500 }),
        actor.setGuestCookie,
      );
    }
  }
  return withGuestCookie(NextResponse.json({ jobId: job.id }), actor.setGuestCookie);
}
