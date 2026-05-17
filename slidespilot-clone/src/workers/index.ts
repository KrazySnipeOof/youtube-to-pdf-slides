import { createWorker, QUEUE_NAMES } from "@/lib/queue";
import { runGeneratePresentation } from "./generatePresentation";
import { runConvertFile } from "./convertFile";
import { runConvertURL } from "./convertURL";
import { runConvertText } from "./convertText";
import { runExportPPTX } from "./exportPPTX";
import { runGenerateImage } from "./generateImage";

async function main() {
  console.log("[workers] starting BullMQ workers…");
  const workers = [
    createWorker(QUEUE_NAMES.generatePresentation, runGeneratePresentation),
    createWorker(QUEUE_NAMES.convertFile, runConvertFile),
    createWorker(QUEUE_NAMES.convertURL, runConvertURL),
    createWorker(QUEUE_NAMES.convertText, runConvertText),
    createWorker(QUEUE_NAMES.exportPPTX, runExportPPTX),
    createWorker(QUEUE_NAMES.generateImage, runGenerateImage),
  ];
  void workers;
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
