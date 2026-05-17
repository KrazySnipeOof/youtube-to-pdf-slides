import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { resolveUserId, withGuestCookie } from "@/lib/api-auth";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, ctx: Ctx) {
  const actor = await resolveUserId();
  const { id } = await ctx.params;
  const existing = await prisma.theme.findFirst({ where: { id, userId: actor.userId } });
  if (!existing)
    return withGuestCookie(NextResponse.json({ error: "Not found" }, { status: 404 }), actor.setGuestCookie);
  const body = (await req.json()) as Partial<{
    name: string;
    primaryColor: string;
    secondaryColor: string;
    fontFamily: string;
    bgColor: string;
  }>;
  const theme = await prisma.theme.update({ where: { id }, data: body });
  return withGuestCookie(NextResponse.json(theme), actor.setGuestCookie);
}

export async function DELETE(_req: Request, ctx: Ctx) {
  const actor = await resolveUserId();
  const { id } = await ctx.params;
  const existing = await prisma.theme.findFirst({ where: { id, userId: actor.userId } });
  if (!existing)
    return withGuestCookie(NextResponse.json({ error: "Not found" }, { status: 404 }), actor.setGuestCookie);
  await prisma.theme.delete({ where: { id } });
  return withGuestCookie(NextResponse.json({ ok: true }), actor.setGuestCookie);
}
