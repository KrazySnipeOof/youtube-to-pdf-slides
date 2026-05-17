import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { resolveUserId, withGuestCookie } from "@/lib/api-auth";
import { enqueue, QUEUE_NAMES } from "@/lib/queue";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(_req: Request, ctx: Ctx) {
  const actor = await resolveUserId();
  const { id } = await ctx.params;
  const pres = await prisma.presentation.findFirst({ where: { id, userId: actor.userId } });
  if (!pres)
    return withGuestCookie(NextResponse.json({ error: "Not found" }, { status: 404 }), actor.setGuestCookie);
  const job = await prisma.aIJob.create({
    data: { userId: actor.userId, type: "convert", status: "pending", inputRef: id },
  });
  try {
    await enqueue(QUEUE_NAMES.exportPPTX, {
      jobId: job.id,
      userId: actor.userId,
      presentationId: id,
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
