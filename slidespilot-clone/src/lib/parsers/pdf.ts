import pdf from "pdf-parse";

export async function parsePdfBuffer(buffer: Buffer) {
  const data = await pdf(buffer);
  return data.text ?? "";
}
