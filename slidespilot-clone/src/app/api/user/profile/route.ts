import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { resolveUserId, withGuestCookie } from "@/lib/api-auth";

export async function GET() {
  const actor = await resolveUserId();
  const user = await prisma.user.findUnique({ where: { id: actor.userId } });
  if (!user)
    return withGuestCookie(NextResponse.json({ error: "Not found" }, { status: 404 }), actor.setGuestCookie);
  return withGuestCookie(
    NextResponse.json({
      id: user.id,
      email: user.email,
      name: user.name,
      image: user.image,
      avatarUrl: user.avatarUrl,
      creditsRemaining: user.creditsRemaining,
    }),
    actor.setGuestCookie,
  );
}

export async function PATCH(req: Request) {
  const actor = await resolveUserId();
  const body = (await req.json()) as { name?: string; avatarUrl?: string | null };
  const user = await prisma.user.update({
    where: { id: actor.userId },
    data: {
      ...(body.name !== undefined ? { name: body.name } : {}),
      ...(body.avatarUrl !== undefined ? { avatarUrl: body.avatarUrl } : {}),
    },
  });
  return withGuestCookie(
    NextResponse.json({
      id: user.id,
      email: user.email,
      name: user.name,
      image: user.image,
      avatarUrl: user.avatarUrl,
      creditsRemaining: user.creditsRemaining,
    }),
    actor.setGuestCookie,
  );
}
