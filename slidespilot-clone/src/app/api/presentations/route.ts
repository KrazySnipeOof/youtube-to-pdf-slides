import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { resolveUserId, withGuestCookie } from "@/lib/api-auth";

export async function GET(req: Request) {
  const actor = await resolveUserId();
  const { searchParams } = new URL(req.url);
  const trash = searchParams.get("trash") === "1";
  const items = await prisma.presentation.findMany({
    where: { userId: actor.userId, isTrashed: trash },
    orderBy: { updatedAt: "desc" },
  });
  return withGuestCookie(NextResponse.json(items), actor.setGuestCookie);
}

export async function POST(req: Request) {
  const actor = await resolveUserId();
  const body = (await req.json()) as {
    title?: string;
    sourceType?: string;
    blank?: boolean;
    templateId?: string;
  };
  const title = body.title?.trim() || "Untitled presentation";
  const sourceType = body.blank ? "blank" : body.sourceType ?? "blank";

  if (body.templateId) {
    const tpl = await prisma.template.findUnique({ where: { id: body.templateId } });
    if (!tpl)
      return withGuestCookie(NextResponse.json({ error: "Template not found" }, { status: 404 }), actor.setGuestCookie);
    const slideData = tpl.slideData as { slides?: { title: string; bullets: string[] }[] };
    const slidesIn = slideData.slides ?? [];
    const pres = await prisma.presentation.create({
      data: {
        userId: actor.userId,
        title: tpl.title,
        sourceType: "blank",
        slideCount: Math.max(1, slidesIn.length),
        thumbnailUrl: tpl.thumbnailUrl,
      },
    });
    let order = 0;
    for (const s of slidesIn.length ? slidesIn : [{ title: tpl.title, bullets: [] }]) {
      const elements = [
        {
          id: crypto.randomUUID(),
          type: "text",
          x: 60,
          y: 40,
          width: 840,
          height: 80,
          content: s.title,
          fontSize: 34,
          fontFamily: "Georgia",
          color: "#111827",
          align: "left",
        },
        {
          id: crypto.randomUUID(),
          type: "text",
          x: 60,
          y: 130,
          width: 840,
          height: 380,
          content: s.bullets.map((b: string) => `• ${b}`).join("\n"),
          fontSize: 18,
          fontFamily: "Arial",
          color: "#374151",
          align: "left",
        },
      ];
      await prisma.slide.create({
        data: {
          presentationId: pres.id,
          orderIndex: order++,
          background: "#ffffff",
          elements: elements as object[],
        },
      });
    }
    await prisma.presentation.update({
      where: { id: pres.id },
      data: { slideCount: order },
    });
    return withGuestCookie(NextResponse.json(pres, { status: 201 }), actor.setGuestCookie);
  }

  const pres = await prisma.presentation.create({
    data: {
      userId: actor.userId,
      title,
      sourceType,
      slideCount: 1,
    },
  });
  await prisma.slide.create({
    data: {
      presentationId: pres.id,
      orderIndex: 0,
      background: "#ffffff",
      elements: [
        {
          id: crypto.randomUUID(),
          type: "text",
          x: 80,
          y: 200,
          width: 800,
          height: 120,
          content: "Click to add title",
          fontSize: 44,
          fontFamily: "Georgia",
          color: "#111827",
          align: "center",
        },
      ],
    },
  });
  return withGuestCookie(NextResponse.json(pres, { status: 201 }), actor.setGuestCookie);
}
