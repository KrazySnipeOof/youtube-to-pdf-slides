import { NextResponse } from "next/server";
import { resolveUserId, withGuestCookie } from "@/lib/api-auth";
import { getPresignedUploadUrl } from "@/lib/s3";

export async function POST(req: Request) {
  const actor = await resolveUserId();
  try {
    const body = (await req.json()) as { filename: string; contentType: string };
    const safe = body.filename.replace(/[^a-zA-Z0-9._-]/g, "_");
    const key = `uploads/${actor.userId}/${Date.now()}-${safe}`;
    const url = await getPresignedUploadUrl(key, body.contentType || "application/octet-stream");
    return withGuestCookie(NextResponse.json({ url, key }), actor.setGuestCookie);
  } catch (e) {
    return withGuestCookie(NextResponse.json({ error: String(e) }, { status: 500 }), actor.setGuestCookie);
  }
}
