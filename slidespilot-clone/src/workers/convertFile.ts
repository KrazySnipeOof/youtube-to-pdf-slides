import { parsePdfBuffer } from "@/lib/parsers/pdf";
import { parseDocxBuffer } from "@/lib/parsers/docx";
import { generateSlidesOutline } from "@/lib/openai";
import { composeDesignedSlides } from "@/lib/slide-composer";
import { prisma } from "@/lib/db";

export async function runConvertFile(job: {
  data: { jobId: string; userId: string; bufferBase64: string; mime: string; filename: string };
}) {
  const { jobId, userId, bufferBase64, mime, filename } = job.data;
  await prisma.aIJob.update({ where: { id: jobId }, data: { status: "processing" } });
  try {
    const buf = Buffer.from(bufferBase64, "base64");
    let text = "";
    if (mime.includes("pdf")) text = await parsePdfBuffer(buf);
    else if (mime.includes("word") || mime.endsWith("officedocument")) text = await parseDocxBuffer(buf);
    else throw new Error("Unsupported file type");

    const outline = await generateSlidesOutline(`Filename: ${filename}\n\n${text}`, 8);
    const designedSlides = composeDesignedSlides(outline.slides);
    const pres = await prisma.presentation.create({
      data: {
        userId,
        title: filename.replace(/\.[^.]+$/, "") || "Imported deck",
        sourceType: "upload",
        slideCount: designedSlides.length,
      },
    });
    let order = 0;
    for (const s of designedSlides) {
      await prisma.slide.create({
        data: {
          presentationId: pres.id,
          orderIndex: order++,
          background: s.background,
          elements: s.elements as unknown as object[],
        },
      });
    }
    await prisma.presentation.update({
      where: { id: pres.id },
      data: { slideCount: order },
    });
    await prisma.user.update({
      where: { id: userId },
      data: { creditsRemaining: { decrement: 5 } },
    });
    await prisma.aIJob.update({
      where: { id: jobId },
      data: { status: "done", outputRef: pres.id, creditsUsed: 5 },
    });
  } catch (e) {
    console.error(e);
    await prisma.aIJob.update({
      where: { id: jobId },
      data: { status: "failed", outputRef: String(e) },
    });
  }
}
