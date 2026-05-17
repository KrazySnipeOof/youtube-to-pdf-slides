import { Queue, Worker, type JobsOptions } from "bullmq";
import IORedis from "ioredis";

let shared: IORedis | null = null;

function getRedis() {
  const url = process.env.REDIS_URL;
  if (!url) throw new Error("REDIS_URL is not configured");
  if (!shared) {
    shared = new IORedis(url, { maxRetriesPerRequest: null });
  }
  return shared;
}

export const QUEUE_NAMES = {
  generatePresentation: "generatePresentation",
  convertFile: "convertFile",
  convertURL: "convertURL",
  convertText: "convertText",
  exportPPTX: "exportPPTX",
  generateImage: "generateImage",
} as const;

export type QueueName = (typeof QUEUE_NAMES)[keyof typeof QUEUE_NAMES];

export function getQueue(name: QueueName) {
  return new Queue(name, { connection: getRedis() });
}

export function enqueue<T extends Record<string, unknown>>(name: QueueName, data: T, opts?: JobsOptions) {
  const q = getQueue(name);
  return q.add(name, data, { removeOnComplete: 100, removeOnFail: 200, ...opts });
}

export function createWorker<T>(
  name: QueueName,
  processor: (job: { data: T; id?: string }) => Promise<void>,
) {
  const url = process.env.REDIS_URL;
  if (!url) throw new Error("REDIS_URL is not configured");
  const connection = new IORedis(url, { maxRetriesPerRequest: null });
  return new Worker(
    name,
    async (job) => {
      await processor(job as { data: T; id?: string });
    },
    { connection, concurrency: 2 },
  );
}
