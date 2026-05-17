const FETCH_TIMEOUT_MS = 20_000;

export type UrlSource = {
  canonicalUrl: string;
  title: string;
  text: string;
  isYouTube: boolean;
  videoId?: string;
};

export async function fetchUrlSource(rawUrl: string): Promise<UrlSource> {
  const normalizedUrl = normalizeUrl(rawUrl);
  const videoId = extractYouTubeVideoId(normalizedUrl);
  if (videoId) {
    return fetchYouTubeSource(normalizedUrl, videoId);
  }

  const html = await fetchText(normalizedUrl);
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? decodeHtml(titleMatch[1]).trim() : "Web import";
  const text = stripHtmlToText(html).slice(0, 200_000);
  return {
    canonicalUrl: normalizedUrl,
    title: title || "Web import",
    text,
    isYouTube: false,
  };
}

export async function fetchUrlText(url: string) {
  const source = await fetchUrlSource(url);
  return source.text;
}

function normalizeUrl(rawUrl: string) {
  const trimmed = rawUrl.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function extractYouTubeVideoId(url: string) {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }

  const host = parsed.hostname.replace(/^www\./, "").toLowerCase();
  if (host === "youtu.be") {
    const id = parsed.pathname.split("/").filter(Boolean)[0];
    return id ?? null;
  }
  if (host !== "youtube.com" && host !== "m.youtube.com" && host !== "music.youtube.com") {
    return null;
  }

  const directId = parsed.searchParams.get("v");
  if (directId) return directId;

  const segments = parsed.pathname.split("/").filter(Boolean);
  if (segments[0] === "shorts" || segments[0] === "embed") {
    return segments[1] ?? null;
  }
  return null;
}

async function fetchYouTubeSource(canonicalUrl: string, videoId: string): Promise<UrlSource> {
  const watchUrl = `https://www.youtube.com/watch?v=${videoId}`;
  const watchHtml = await fetchText(watchUrl).catch(() => "");
  const metadata = await fetchYouTubeMetadata(videoId, watchHtml);
  const transcript = await fetchYouTubeTranscript(videoId, watchHtml);
  const textParts = [
    metadata.title ? `Video title: ${metadata.title}` : "",
    metadata.author ? `Creator: ${metadata.author}` : "",
    metadata.description ? `Description:\n${metadata.description}` : "",
    transcript ? `Transcript:\n${transcript}` : "",
  ].filter(Boolean);

  const text = textParts.join("\n\n").slice(0, 200_000);
  if (!text) {
    throw new Error("Unable to extract content from YouTube URL");
  }

  return {
    canonicalUrl,
    title: metadata.title || "YouTube import",
    text,
    isYouTube: true,
    videoId,
  };
}

async function fetchYouTubeMetadata(videoId: string, watchHtml: string) {
  const watchUrl = `https://www.youtube.com/watch?v=${videoId}`;
  const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(watchUrl)}&format=json`;
  const descriptionFromHtml = extractMetaContent(watchHtml, "name", "description");
  const shortDescriptionMatch = watchHtml.match(/"shortDescription":"([\s\S]*?)"/);
  const shortDescription = shortDescriptionMatch ? decodeEscapedJsonString(shortDescriptionMatch[1]) : "";
  const description = descriptionFromHtml || shortDescription;

  try {
    const raw = await fetchText(oembedUrl);
    const parsed = JSON.parse(raw) as { title?: string; author_name?: string };
    return { title: parsed.title ?? "", author: parsed.author_name ?? "", description };
  } catch {
    const titleFromHtml = extractMetaContent(watchHtml, "property", "og:title");
    const authorFromHtml = extractMetaContent(watchHtml, "itemprop", "author");
    return { title: titleFromHtml, author: authorFromHtml, description };
  }
}

async function fetchYouTubeTranscript(videoId: string, watchHtml: string) {
  const tracksXml = await fetchText(`https://video.google.com/timedtext?type=list&v=${videoId}`).catch(() => "");
  const tracks = Array.from(tracksXml.matchAll(/<track\s+([^>]+?)\/>/g)).map((match) => parseTrackAttrs(match[1]));
  if (tracks.length) {
    const preferred =
      tracks.find((t) => /^en(?:-|$)/i.test(t.lang_code || "")) ||
      tracks.find((t) => t.lang_code && !t.kind) ||
      tracks[0];
    if (preferred.lang_code) {
      const params = new URLSearchParams({ v: videoId, lang: preferred.lang_code });
      if (preferred.name) params.set("name", preferred.name);
      if (preferred.kind) params.set("kind", preferred.kind);
      const transcriptXml = await fetchText(`https://video.google.com/timedtext?${params.toString()}`).catch(() => "");
      const fromTimedText = extractXmlTranscriptText(transcriptXml);
      if (fromTimedText) return fromTimedText;
    }
  }

  if (!watchHtml) return "";
  const captionUrls = extractCaptionTrackUrls(watchHtml);
  if (!captionUrls.length) return "";

  const preferredUrl =
    captionUrls.find((u) => /[?&]lang=en(?:[-_A-Za-z]*)?(?:[&]|$)/i.test(u)) ?? captionUrls[0];
  const transcriptBody = await fetchText(preferredUrl).catch(() => "");
  const transcript = extractXmlTranscriptText(transcriptBody) || extractVttTranscriptText(transcriptBody);
  return transcript;
}

function extractCaptionTrackUrls(watchHtml: string) {
  const tracksMatch = watchHtml.match(/"captionTracks":(\[[\s\S]*?\])/);
  if (!tracksMatch) return [];
  try {
    const tracks = JSON.parse(tracksMatch[1]) as Array<{ baseUrl?: string }>;
    return tracks
      .map((track) => track.baseUrl || "")
      .map((url) => decodeEscapedJsonString(url))
      .filter(Boolean);
  } catch {
    return [];
  }
}

function extractXmlTranscriptText(transcriptXml: string) {
  return Array.from(transcriptXml.matchAll(/<text[^>]*>([\s\S]*?)<\/text>/g))
    .map((m) => decodeHtml(m[1]))
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .join(" ");
}

function parseTrackAttrs(attrsRaw: string) {
  const attrs: Record<string, string> = {};
  for (const m of attrsRaw.matchAll(/([a-zA-Z0-9_:-]+)="([^"]*)"/g)) {
    attrs[m[1]] = decodeHtml(m[2]);
  }
  return attrs;
}

async function fetchText(url: string) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { "User-Agent": "SlidesStudioBot/1.0" },
    });
    if (!response.ok) throw new Error(`Fetch failed for ${url}: ${response.status}`);
    return await response.text();
  } finally {
    clearTimeout(timeout);
  }
}

function stripHtmlToText(html: string) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function decodeHtml(value: string) {
  return value
    .replace(/&#(\d+);/g, (_, n: string) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, n: string) => String.fromCharCode(parseInt(n, 16)))
    .replace(/&quot;/g, "\"")
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ");
}

function decodeEscapedJsonString(value: string) {
  const wrapped = `"${value.replace(/"/g, '\\"')}"`;
  try {
    return JSON.parse(wrapped) as string;
  } catch {
    return value;
  }
}

function extractMetaContent(html: string, keyName: string, keyValue: string) {
  if (!html) return "";
  const re = new RegExp(
    `<meta[^>]*${keyName}=["']${escapeRegExp(keyValue)}["'][^>]*content=["']([^"']*)["'][^>]*>`,
    "i",
  );
  const contentMatch = html.match(re);
  return contentMatch ? decodeHtml(contentMatch[1]).trim() : "";
}

function extractVttTranscriptText(vttBody: string) {
  if (!vttBody.includes("WEBVTT")) return "";
  return vttBody
    .split("\n")
    .map((line) => line.trim())
    .filter(
      (line) =>
        line &&
        !line.startsWith("WEBVTT") &&
        !line.includes("-->") &&
        !/^\d+$/.test(line) &&
        !line.startsWith("NOTE"),
    )
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
