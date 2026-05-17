import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

const GUEST_COOKIE = "ss_guest";

/**
 * Resolve a per-browser guest User via HttpOnly cookie.
 */
export async function resolveUserId(): Promise<{ userId: string; setGuestCookie?: string }> {
  const jar = cookies();
  const existingId = jar.get(GUEST_COOKIE)?.value;
  if (existingId) {
    const user = await prisma.user.findUnique({ where: { id: existingId } });
    if (user) return { userId: user.id };
  }

  const user = await prisma.user.create({
    data: {
      email: `guest-${crypto.randomUUID()}@guest.local`,
      name: "Guest",
      creditsRemaining: 500,
    },
  });
  const setGuestCookie = `${GUEST_COOKIE}=${user.id}; Path=/; HttpOnly; SameSite=Lax; Max-Age=31536000`;
  return { userId: user.id, setGuestCookie };
}

export function withGuestCookie(res: NextResponse, setGuestCookie?: string) {
  if (setGuestCookie) res.headers.append("Set-Cookie", setGuestCookie);
  return res;
}
