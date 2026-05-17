import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { resolveUserId, withGuestCookie } from "@/lib/api-auth";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, ctx: Ctx) {
  const actor = await resolveUserId();
  const { id } = await ctx.params;
  const slide = await prisma.slide.findFirst({
    where: { id },
    include: { presentation: true },
  });
  if (!slide || slide.presentation.userId !== actor.userId) {
    return withGuestCookie(NextResponse.json({ error: "Not found" }, { status: 404 }), actor.setGuestCookie);
  }
  const body = (await req.json()) as {
    orderIndex?: number;
    background?: string;
    elements?: unknown;
    notes?: string | null;
  };
  const updated = await prisma.slide.update({
    where: { id },
    data: {
      ...(body.orderIndex !== undefined ? { orderIndex: body.orderIndex } : {}),
      ...(body.background !== undefined ? { background: body.background } : {}),
      ...(body.elements !== undefined ? { elements: body.elements as object[] } : {}),
      ...(body.notes !== undefined ? { notes: body.notes } : {}),
    },
  });
  return withGuestCookie(NextResponse.json(updated), actor.setGuestCookie);
}

export async function DELETE(_req: Request, ctx: Ctx) {
  const actor = await resolveUserId();
  const { id } = await ctx.params;
  const slide = await prisma.slide.findFirst({
    where: { id },
    include: { presentation: true },
  });
  if (!slide || slide.presentation.userId !== actor.userId) {
    return withGuestCookie(NextResponse.json({ error: "Not found" }, { status: 404 }), actor.setGuestCookie);
  }
  await prisma.slide.delete({ where: { id } });
  await prisma.presentation.update({
    where: { id: slide.presentationId },
    data: { slideCount: { decrement: 1 } },
  });
  return withGuestCookie(NextResponse.json({ ok: true }), actor.setGuestCookie);
}
