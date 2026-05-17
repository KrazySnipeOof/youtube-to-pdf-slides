import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { resolveUserId, withGuestCookie } from "@/lib/api-auth";
import { ensureSystemThemes } from "@/lib/ensure-system-themes";

export async function GET() {
  const actor = await resolveUserId();
  await ensureSystemThemes();
  const system = await prisma.theme.findMany({
    where: { userId: null },
    orderBy: { name: "asc" },
  });
  const mine = await prisma.theme.findMany({ where: { userId: actor.userId } });
  return withGuestCookie(NextResponse.json([...system, ...mine]), actor.setGuestCookie);
}

export async function POST(req: Request) {
  const actor = await resolveUserId();
  const body = (await req.json()) as {
    name: string;
    primaryColor: string;
    secondaryColor: string;
    fontFamily: string;
    bgColor: string;
  };
  const theme = await prisma.theme.create({
    data: {
      userId: actor.userId,
      name: body.name,
      primaryColor: body.primaryColor,
      secondaryColor: body.secondaryColor,
      fontFamily: body.fontFamily,
      bgColor: body.bgColor,
      isCustom: true,
    },
  });
  return withGuestCookie(NextResponse.json(theme, { status: 201 }), actor.setGuestCookie);
}
