import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { resolveUserId, withGuestCookie } from "@/lib/api-auth";
import { enqueue, QUEUE_NAMES } from "@/lib/queue";

export async function POST(req: Request) {
  const actor = await resolveUserId();
  const body = (await req.json()) as { prompt: string; presentationId?: string };
  if (!body.prompt?.trim())
    return withGuestCookie(NextResponse.json({ error: "prompt required" }, { status: 400 }), actor.setGuestCookie);
  const job = await prisma.aIJob.create({
    data: { userId: actor.userId, type: "generate", status: "pending", inputRef: body.prompt.slice(0, 2000) },
  });
  try {
    await enqueue(QUEUE_NAMES.generatePresentation, {
      jobId: job.id,
      userId: actor.userId,
      prompt: body.prompt,
      presentationId: body.presentationId,
    });
  } catch (e) {
    await prisma.aIJob.update({
      where: { id: job.id },
      data: { status: "failed", outputRef: String(e) },
    });
    return withGuestCookie(
      NextResponse.json({ error: "Queue unavailable", jobId: job.id }, { status: 503 }),
      actor.setGuestCookie,
    );
  }
  return withGuestCookie(NextResponse.json({ jobId: job.id }), actor.setGuestCookie);
}
