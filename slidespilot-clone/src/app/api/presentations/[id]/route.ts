import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { resolveUserId, withGuestCookie } from "@/lib/api-auth";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, ctx: Ctx) {
  const actor = await resolveUserId();
  const { id } = await ctx.params;
  const pres = await prisma.presentation.findFirst({
    where: { id, userId: actor.userId },
    include: { slides: { orderBy: { orderIndex: "asc" } } },
  });
  if (!pres)
    return withGuestCookie(NextResponse.json({ error: "Not found" }, { status: 404 }), actor.setGuestCookie);
  return withGuestCookie(NextResponse.json(pres), actor.setGuestCookie);
}

export async function PATCH(req: Request, ctx: Ctx) {
  const actor = await resolveUserId();
  const { id } = await ctx.params;
  const body = (await req.json()) as { title?: string; isTrashed?: boolean; thumbnailUrl?: string };
  const existing = await prisma.presentation.findFirst({ where: { id, userId: actor.userId } });
  if (!existing)
    return withGuestCookie(NextResponse.json({ error: "Not found" }, { status: 404 }), actor.setGuestCookie);
  const pres = await prisma.presentation.update({
    where: { id },
    data: {
      ...(body.title !== undefined ? { title: body.title } : {}),
      ...(body.isTrashed !== undefined ? { isTrashed: body.isTrashed } : {}),
      ...(body.thumbnailUrl !== undefined ? { thumbnailUrl: body.thumbnailUrl } : {}),
    },
  });
  return withGuestCookie(NextResponse.json(pres), actor.setGuestCookie);
}

export async function DELETE(_req: Request, ctx: Ctx) {
  const actor = await resolveUserId();
  const { id } = await ctx.params;
  const existing = await prisma.presentation.findFirst({ where: { id, userId: actor.userId } });
  if (!existing)
    return withGuestCookie(NextResponse.json({ error: "Not found" }, { status: 404 }), actor.setGuestCookie);
  await prisma.presentation.delete({ where: { id } });
  return withGuestCookie(NextResponse.json({ ok: true }), actor.setGuestCookie);
}
