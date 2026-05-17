import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { resolveUserId, withGuestCookie } from "@/lib/api-auth";
import { getPresignedDownloadUrl } from "@/lib/s3";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(req: Request, ctx: Ctx) {
  const actor = await resolveUserId();
  const { id } = await ctx.params;
  const job = await prisma.aIJob.findFirst({ where: { id, userId: actor.userId } });
  if (!job)
    return withGuestCookie(NextResponse.json({ error: "Not found" }, { status: 404 }), actor.setGuestCookie);
  const { searchParams } = new URL(req.url);
  if (searchParams.get("presign") === "1" && job.status === "done" && job.outputRef) {
    try {
      const downloadUrl = await getPresignedDownloadUrl(job.outputRef);
      return withGuestCookie(NextResponse.json({ ...job, downloadUrl }), actor.setGuestCookie);
    } catch {
      return withGuestCookie(NextResponse.json(job), actor.setGuestCookie);
    }
  }
  return withGuestCookie(NextResponse.json(job), actor.setGuestCookie);
}
