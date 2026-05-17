import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { generateDalleImage } from "@/lib/openai";
import { prisma } from "@/lib/db";

export async function runGenerateImage(job: { data: { jobId: string; userId: string; prompt: string } }) {
  const { jobId, userId, prompt } = job.data;
  await prisma.aIJob.update({ where: { id: jobId }, data: { status: "processing" } });
  try {
    const url = await generateDalleImage(prompt);
    let imageUrl = url;
    if (process.env.S3_BUCKET && process.env.AWS_ACCESS_KEY_ID) {
      const res = await fetch(url);
      const buf = Buffer.from(await res.arrayBuffer());
      const key = `ai-images/${userId}/${jobId}.png`;
      const client = new S3Client({ region: process.env.AWS_REGION });
      await client.send(
        new PutObjectCommand({
          Bucket: process.env.S3_BUCKET,
          Key: key,
          Body: buf,
          ContentType: "image/png",
        }),
      );
      imageUrl = `https://${process.env.S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;
    }

    await prisma.aIImage.create({
      data: { userId, prompt, imageUrl },
    });
    await prisma.user.update({
      where: { id: userId },
      data: { creditsRemaining: { decrement: 2 } },
    });
    await prisma.aIJob.update({
      where: { id: jobId },
      data: { status: "done", outputRef: imageUrl, creditsUsed: 2 },
    });
  } catch (e) {
    console.error(e);
    await prisma.aIJob.update({
      where: { id: jobId },
      data: { status: "failed", outputRef: String(e) },
    });
  }
}
