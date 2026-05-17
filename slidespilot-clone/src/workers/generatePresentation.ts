import { generateSlidesOutline } from "@/lib/openai";
import { composeDesignedSlides } from "@/lib/slide-composer";
import { prisma } from "@/lib/db";

export async function runGeneratePresentation(job: {
  data: { jobId: string; userId: string; prompt: string; presentationId?: string };
}) {
  const { jobId, userId, prompt, presentationId } = job.data;
  await prisma.aIJob.update({ where: { id: jobId }, data: { status: "processing" } });
  try {
    const outline = await generateSlidesOutline(prompt, 8);
    const designedSlides = composeDesignedSlides(outline.slides);
    let presId = presentationId;
    if (!presId) {
      const pres = await prisma.presentation.create({
        data: {
          userId,
          title: outline.slides[0]?.title?.slice(0, 80) ?? "Generated deck",
          sourceType: "ai",
          slideCount: designedSlides.length,
        },
      });
      presId = pres.id;
    } else {
      await prisma.slide.deleteMany({ where: { presentationId: presId } });
    }

    let order = 0;
    for (const s of designedSlides) {
      await prisma.slide.create({
        data: {
          presentationId: presId!,
          orderIndex: order++,
          background: s.background,
          elements: s.elements as unknown as object[],
        },
      });
    }

    await prisma.presentation.update({
      where: { id: presId! },
      data: { slideCount: order, updatedAt: new Date() },
    });

    const creditsUsed = 5;
    await prisma.user.update({
      where: { id: userId },
      data: { creditsRemaining: { decrement: creditsUsed } },
    });

    await prisma.aIJob.update({
      where: { id: jobId },
      data: { status: "done", outputRef: presId!, creditsUsed },
    });
  } catch (e) {
    console.error(e);
    await prisma.aIJob.update({
      where: { id: jobId },
      data: { status: "failed", outputRef: String(e) },
    });
  }
}
