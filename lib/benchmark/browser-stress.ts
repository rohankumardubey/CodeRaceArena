import type { BrowserCalibration } from "@/types/benchmark";

type StressRequest = {
  algorithmId: string;
  inputSize: number;
  durationMs: number;
  seed: number;
};

type WorkerMessage =
  | { type: "progress"; elapsedMs: number }
  | ({ type: "complete" } & BrowserCalibration)
  | { type: "error"; message: string };

export function runBrowserStress(
  request: StressRequest,
  onProgress?: (elapsedMs: number) => void,
): Promise<BrowserCalibration> {
  if (typeof Worker === "undefined") {
    return Promise.reject(new Error("This browser does not support background benchmark workers"));
  }

  return new Promise((resolve, reject) => {
    const worker = new Worker("/workers/stress-benchmark.worker.js");
    const timeout = window.setTimeout(() => {
      worker.terminate();
      reject(new Error("Browser stress calibration exceeded its safety window"));
    }, request.durationMs + 8_000);

    const finish = () => {
      window.clearTimeout(timeout);
      worker.terminate();
    };

    worker.onmessage = (event: MessageEvent<WorkerMessage>) => {
      const message = event.data;
      if (message.type === "progress") {
        onProgress?.(message.elapsedMs);
        return;
      }
      finish();
      if (message.type === "error") reject(new Error(message.message));
      else {
        const { type: _type, ...calibration } = message;
        void _type;
        resolve(calibration);
      }
    };

    worker.onerror = () => {
      finish();
      reject(new Error("The background benchmark worker failed"));
    };

    worker.postMessage(request);
  });
}
