import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

async function ensureSeed() {
  const count = await prisma.template.count();
  if (count > 0) return;
  await prisma.template.createMany({
    data: [
      {
        title: "Quarterly business review",
        category: "business",
        thumbnailUrl: "/logo.svg",
        tags: ["business", "review"],
        slideData: { slides: [{ title: "QBR", bullets: ["Revenue", "Pipeline"] }] },
      },
      {
        title: "Lesson plan overview",
        category: "education",
        thumbnailUrl: "/logo.svg",
        tags: ["education", "lesson"],
        slideData: { slides: [{ title: "Lesson 1", bullets: ["Goals", "Activities"] }] },
      },
      {
        title: "Product roadmap",
        category: "business",
        thumbnailUrl: "/logo.svg",
        tags: ["product"],
        slideData: { slides: [{ title: "Roadmap", bullets: ["Now", "Next", "Later"] }] },
      },
    ],
  });
}

export async function GET(req: Request) {
  await ensureSeed();
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim();
  const cat = searchParams.get("category");
  const items = await prisma.template.findMany({
    where: {
      ...(cat && cat !== "all" ? { category: cat } : {}),
      ...(q ? { title: { contains: q, mode: "insensitive" } } : {}),
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(items);
}
