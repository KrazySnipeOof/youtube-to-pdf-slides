import OpenAI from "openai";

export function getOpenAI() {
  const key = process.env.OPENAI_API_KEY;
  if (!key) throw new Error("OPENAI_API_KEY is not configured");
  return new OpenAI({ apiKey: key });
}

export async function generateSlidesOutline(prompt: string, slideCount = 6) {
  const client = getOpenAI();
  const completion = await client.chat.completions.create({
    model: "gpt-4o",
    messages: [
      {
        role: "system",
        content: `You return JSON only.
Create ${slideCount} slide outlines from the user content.
Each slide must include:
- title: short, clear, specific
- bullets: 3-6 concise points with concrete details
Avoid vague bullets and repeated phrasing.
The deck should progress logically: intro/context, core sections, synthesis/takeaways, close.
Schema: {"slides":[{"title":"","bullets":[]}]} `,
      },
      { role: "user", content: prompt.slice(0, 120_000) },
    ],
    response_format: { type: "json_object" },
    temperature: 0.4,
  });
  const raw = completion.choices[0]?.message?.content;
  if (!raw) throw new Error("Empty model response");
  return JSON.parse(raw) as { slides: { title: string; bullets: string[] }[] };
}

export async function generateDalleImage(prompt: string) {
  const client = getOpenAI();
  const res = await client.images.generate({
    model: "dall-e-3",
    prompt: prompt.slice(0, 4000),
    size: "1024x1024",
    n: 1,
  });
  const url = res.data?.[0]?.url;
  if (!url) throw new Error("No image URL returned");
  return url;
}
