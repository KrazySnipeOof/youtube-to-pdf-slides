import mammoth from "mammoth";

export async function parseDocxBuffer(buffer: Buffer) {
  const res = await mammoth.extractRawText({ buffer });
  return res.value;
}
