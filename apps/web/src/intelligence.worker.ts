/// <reference lib="webworker" />
import { env, pipeline } from "@huggingface/transformers";
import { KokoroTTS } from "kokoro-js";
env.allowLocalModels = false;
env.useBrowserCache = true;
if (env.backends.onnx.wasm) {
  env.backends.onnx.wasm.numThreads = 1;
  env.backends.onnx.wasm.wasmPaths = location.origin + "/engine/";
}
let speaker: KokoroTTS | undefined;
let embed: ((texts: string[], opts: object) => Promise<{ tolist: () => number[][] }>) | undefined;
const topics = [
  "education schools universities and learning",
  "social grants social development",
  "government debt interest costs",
  "public healthcare hospitals doctors and clinics",
  "housing and community services",
  "economic development and transport",
  "police courts and defence",
  "public administration",
  "financial asset payments",
  "contingency reserve",
  "income tax and VAT revenue collections",
  "my personal salary deductions take home pay and payslip",
];
let matrix: number[][] = [];
const opts = { pooling: "mean", normalize: true };
const send = (data: object) => self.postMessage(data);
self.onmessage = async ({ data: { task, text } }) => {
  try {
    if (task === "speech" || task === "speak") {
      speaker ??= await KokoroTTS.from_pretrained("onnx-community/Kokoro-82M-v1.0-ONNX", {
        dtype: "q8",
        device: "wasm",
      });
      const audio = await speaker.generate(
        task === "speech" ? "Welcome to My Tax South Africa." : text,
        { voice: "bf_emma" },
      );
      send({ task, audio: audio.toBlob() });
    } else {
      if (!embed) {
        const model = await pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2", {
          dtype: "q8",
          device: "wasm",
        });
        embed = (texts, settings) => model(texts, settings);
      }
      if (!matrix.length) matrix = (await embed(topics, opts)).tolist();
      if (task === "search") {
        send({ task });
        return;
      }
      const [q] = (await embed([text], opts)).tolist();
      const scores = matrix.map((vec) => vec.reduce((a, n, i) => a + n * q[i], 0));
      const best = Math.max(...scores);
      send({ task, topic: best > 0.35 ? topics[scores.indexOf(best)] : null });
    }
  } catch {
    send({ task, error: true });
    console.warn("Local model unavailable", task);
  }
};
