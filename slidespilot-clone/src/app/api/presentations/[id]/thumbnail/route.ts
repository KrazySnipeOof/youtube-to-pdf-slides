import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { resolveUserId, withGuestCookie } from "@/lib/api-auth";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(req: Request, ctx: Ctx) {
  const actor = await resolveUserId();
  const { id } = await ctx.params;
  const body = (await req.json()) as { thumbnailUrl?: string };
  if (!body.thumbnailUrl)
    return withGuestCookie(
      NextResponse.json({ error: "thumbnailUrl required" }, { status: 400 }),
      actor.setGuestCookie,
    );
  const pres = await prisma.presentation.findFirst({ where: { id, userId: actor.userId } });
  if (!pres)
    return withGuestCookie(NextResponse.json({ error: "Not found" }, { status: 404 }), actor.setGuestCookie);
  const updated = await prisma.presentation.update({
    where: { id },
    data: { thumbnailUrl: body.thumbnailUrl },
  });
  return withGuestCookie(NextResponse.json(updated), actor.setGuestCookie);
}
