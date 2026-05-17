import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { buildPptxBuffer } from "@/lib/pptx";
import { prisma } from "@/lib/db";
import type { SlideElement } from "@/types/slide";

export async function runExportPPTX(job: {
  data: { jobId: string; userId: string; presentationId: string };
}) {
  const { jobId, presentationId } = job.data;
  await prisma.aIJob.update({ where: { id: jobId }, data: { status: "processing" } });
  try {
    const slides = await prisma.slide.findMany({
      where: { presentationId },
      orderBy: { orderIndex: "asc" },
    });
    const buf = await buildPptxBuffer(
      slides.map((s) => ({
        background: s.background,
        elements: (s.elements as unknown as SlideElement[]) ?? [],
      })),
    );
    if (!process.env.S3_BUCKET) {
      await prisma.aIJob.update({
        where: { id: jobId },
        data: { status: "failed", outputRef: "S3_BUCKET not configured" },
      });
      return;
    }
    const key = `exports/${presentationId}-${jobId}.pptx`;
    const client = new S3Client({ region: process.env.AWS_REGION });
    await client.send(
      new PutObjectCommand({
        Bucket: process.env.S3_BUCKET,
        Key: key,
        Body: buf,
        ContentType: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      }),
    );
    await prisma.aIJob.update({
      where: { id: jobId },
      data: { status: "done", outputRef: key, creditsUsed: 0 },
    });
  } catch (e) {
    console.error(e);
    await prisma.aIJob.update({
      where: { id: jobId },
      data: { status: "failed", outputRef: String(e) },
    });
  }
}
