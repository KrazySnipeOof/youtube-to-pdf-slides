export type JobType = "generate" | "convert" | "summarize" | "image";
export type JobStatus = "pending" | "processing" | "done" | "failed";

export type JobDTO = {
  id: string;
  type: JobType;
  status: JobStatus;
  inputRef: string | null;
  outputRef: string | null;
  creditsUsed: number;
  createdAt: string;
};
