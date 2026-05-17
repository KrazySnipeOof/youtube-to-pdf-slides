import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { resolveUserId, withGuestCookie } from "@/lib/api-auth";

export async function GET() {
  const actor = await resolveUserId();
  const [user, usage] = await Promise.all([
    prisma.user.findUnique({
      where: { id: actor.userId },
      select: { creditsRemaining: true },
    }),
    prisma.aIJob.aggregate({
      where: { userId: actor.userId },
      _sum: { creditsUsed: true },
    }),
  ]);

  const creditsRemaining = user?.creditsRemaining ?? 0;
  const creditsUsed = usage._sum.creditsUsed ?? 0;
  const creditsTotal = creditsRemaining + creditsUsed;

  return withGuestCookie(
    NextResponse.json({ creditsRemaining, creditsUsed, creditsTotal }),
    actor.setGuestCookie,
  );
}
