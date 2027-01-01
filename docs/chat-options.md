# Chat options for My Tax SA

**Ship guided chat first.** Match questions locally to reviewed answers and app actions. For a question about national health spending, confirm the year and distinguish the plan from reported expenditure, then show the figure with a link to the corresponding Treasury table. Ask for clarification on ambiguous questions. For tax questions, show dated guidance linked to SARS and identify the tax year. Keep calculations in tested functions. Label this mode “Guided help” so users know what it can answer.

This approach needs no model, API key or inference service. It can work offline once the PWA, answers and relevant records are stored locally. Hosting, distribution and keeping guidance current still take resources.

## Optional on-device generation

Chrome’s [Prompt API requirements](https://developer.chrome.com/docs/ai/prompt-api) exclude Chrome on both Android and iOS for foundation models. Installing a PWA does not supply Gemini Nano.

[Transformers.js](https://huggingface.co/docs/transformers.js/en/index) can run downloaded models on the CPU via WebAssembly or use WebGPU. [Chrome’s Android rollout](https://developer.chrome.com/blog/new-in-webgpu-121) began with Android 12+ and Qualcomm or ARM GPUs. [WebKit shipped WebGPU in Safari 26 on iOS](https://webkit.org/blog/17333/). Test Chrome on iPhones separately. Check for a working GPU adapter and successful model load at runtime. Always keep guided help available.

| Model and license | Quantized ONNX weights alone, decimal MB |
| --- | ---: |
| [SmolLM2-135M-Instruct, Apache 2.0](https://huggingface.co/HuggingFaceTB/SmolLM2-135M-Instruct) | [137 MB, q8](https://huggingface.co/HuggingFaceTB/SmolLM2-135M-Instruct/tree/main/onnx) |
| [SmolLM2-360M-Instruct, Apache 2.0](https://huggingface.co/HuggingFaceTB/SmolLM2-360M-Instruct) | [365 MB, q8](https://huggingface.co/HuggingFaceTB/SmolLM2-360M-Instruct/tree/main/onnx) |

Local inference has no per-token fee. A thousand first downloads of the smaller weights transfer about 137 GB before runtime and tokenizer files. Budget for hosting bandwidth, mobile data, battery and storage. Runtime memory exceeds the file size. Follow [Apache 2.0 redistribution terms](https://www.apache.org/licenses/LICENSE-2.0#redistribution).

If piloting, offer a separate opt-in download with size, cancel and delete controls. Serve pinned assets locally, keep prompts and records on the device and avoid logging them. Limit the model to suggesting a supported action for user confirmation. Never let generated text determine tax amounts or change records. Measure cold start, response time, memory failures and offline reload on actual phones before promising support. No device benchmarks were run for this review.

