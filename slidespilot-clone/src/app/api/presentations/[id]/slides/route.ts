import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { resolveUserId, withGuestCookie } from "@/lib/api-auth";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, ctx: Ctx) {
  const actor = await resolveUserId();
  const { id } = await ctx.params;
  const pres = await prisma.presentation.findFirst({ where: { id, userId: actor.userId } });
  if (!pres)
    return withGuestCookie(NextResponse.json({ error: "Not found" }, { status: 404 }), actor.setGuestCookie);
  const slides = await prisma.slide.findMany({
    where: { presentationId: id },
    orderBy: { orderIndex: "asc" },
  });
  return withGuestCookie(NextResponse.json(slides), actor.setGuestCookie);
}

export async function POST(req: Request, ctx: Ctx) {
  const actor = await resolveUserId();
  const { id } = await ctx.params;
  const pres = await prisma.presentation.findFirst({ where: { id, userId: actor.userId } });
  if (!pres)
    return withGuestCookie(NextResponse.json({ error: "Not found" }, { status: 404 }), actor.setGuestCookie);
  const body = (await req.json()) as { orderIndex?: number; background?: string };
  const max = await prisma.slide.aggregate({
    where: { presentationId: id },
    _max: { orderIndex: true },
  });
  const orderIndex = body.orderIndex ?? (max._max.orderIndex ?? -1) + 1;
  const slide = await prisma.slide.create({
    data: {
      presentationId: id,
      orderIndex,
      background: body.background ?? "#ffffff",
      elements: [],
    },
  });
  await prisma.presentation.update({
    where: { id },
    data: { slideCount: { increment: 1 } },
  });
  return withGuestCookie(NextResponse.json(slide, { status: 201 }), actor.setGuestCookie);
}
