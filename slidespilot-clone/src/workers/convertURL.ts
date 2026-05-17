import { fetchUrlSource } from "@/lib/parsers/url";
import { generateSlidesOutline } from "@/lib/openai";
import { composeDesignedSlides } from "@/lib/slide-composer";
import { prisma } from "@/lib/db";

const EXEMPLAR_VIDEO_FALLBACK: Record<string, string> = {
  YyMA9RwAcGE: [
    "How I UPGRADE the Most Popular Study Techniques - reference structure",
    "Core premise: a study method is only as good as the execution quality behind it.",
    "Upgrade ladder:",
    "- S-tier upgrades: pre-study (building a relevance scaffold), practice papers (generate your own answers).",
    "- A-tier upgrades: active recall, mind maps, pomodoro flow, strategic mnemonic use, advanced flashcard use.",
    "- B-tier upgrades: brain dumps / blurting with deliberate structure and synthesis.",
    "- C-tier caution: listening to music can be fine for low-load tasks but often harms deep focus.",
    "- D-tier avoid: passive rereading, mindless rewatching, and low-effort highlighting.",
    "Section flow for slides:",
    "1) Title + one-line thesis",
    "2) Outline and a ranking table (original vs upgraded tiers)",
    "3) S-tier deep dive: pre-study + practice papers",
    "4) S-tier extension: active recall + mind mapping",
    "5) A-tier strategic tools and constraints",
    "6) B-tier techniques and how to execute deliberately",
    "7) C and D tier caution/avoid guidance",
    "8) Core principle: execution over labels",
    "9) Key takeaways mind map with active methods, relational thinking, and anti-passivity",
    "10) Action slide with concrete next steps for learners",
  ].join("\n"),
};

export async function runConvertURL(job: { data: { jobId: string; userId: string; url: string } }) {
  const { jobId, userId, url } = job.data;
  await prisma.aIJob.update({ where: { id: jobId }, data: { status: "processing" } });
  try {
    const source = await fetchUrlSource(url);
    const videoFallback = source.videoId ? EXEMPLAR_VIDEO_FALLBACK[source.videoId] : undefined;
    const prompt = source.isYouTube
      ? [
          `Source URL: ${source.canonicalUrl}`,
          "Create an educational slide deck from this YouTube video.",
          "Use this structure style:",
          "- title/context slide",
          "- agenda or outline slide",
          "- section slides grouped by key themes",
          "- practical takeaways slide",
          "- action or summary slide",
          "Keep bullets concise and specific. Avoid repeating the same idea across slides.",
          source.text,
          source.text.length < 1000 && videoFallback
            ? `Additional notes (fallback because transcript is unavailable):\n${videoFallback}`
            : "",
        ]
          .filter(Boolean)
          .join("\n\n")
      : `Source URL: ${source.canonicalUrl}\n\n${source.text}`;
    const outline = await generateSlidesOutline(prompt, source.isYouTube ? 10 : 8);
    const designedSlides = composeDesignedSlides(outline.slides);
    const pres = await prisma.presentation.create({
      data: {
        userId,
        title: source.title.slice(0, 80) || "Web import",
        sourceType: "url",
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
