import { generateSlidesOutline } from "@/lib/openai";
import { composeDesignedSlides } from "@/lib/slide-composer";
import { prisma } from "@/lib/db";

export async function runConvertText(job: { data: { jobId: string; userId: string; text: string } }) {
  const { jobId, userId, text } = job.data;
  await prisma.aIJob.update({ where: { id: jobId }, data: { status: "processing" } });
  try {
    const outline = await generateSlidesOutline(text, 8);
    const designedSlides = composeDesignedSlides(outline.slides);
    const pres = await prisma.presentation.create({
      data: {
        userId,
        title: outline.slides[0]?.title?.slice(0, 80) ?? "Pasted content",
        sourceType: "text",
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
    await prisma.presentation.update({ where: { id: pres.id }, data: { slideCount: order } });
    await prisma.user.update({ where: { id: userId }, data: { creditsRemaining: { decrement: 5 } } });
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
