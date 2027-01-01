# Downloadable speech for My Tax SA

**First trial** — Offer English as an optional download with Kokoro. Keep device speech and readable text available. Local inference avoids per-character API fees and can keep tax figures on the device. Hosting and data still cost money. Sizes below exclude runtime files and working memory.

## English

[Kokoro.js](https://github.com/hexgrad/kokoro/tree/main/kokoro.js) runs in a browser via Transformers.js. Start with WebAssembly and the [92.4 MB q8 ONNX model](https://huggingface.co/onnx-community/Kokoro-82M-ONNX/blob/main/onnx/model_quantized.onnx). Add one [524 kB voice file](https://huggingface.co/onnx-community/Kokoro-82M-ONNX/tree/main/voices). Try British English `bf_emma` and American English `af_heart`. The [voice list](https://huggingface.co/hexgrad/Kokoro-82M/blob/main/VOICES.md) has no South African English voice. Here `af` means American female.

[Hexgrad](https://huggingface.co/hexgrad/Kokoro-82M) permits commercial deployment under Apache 2.0. The ONNX repository including its voice files carries the same label. Preserve licence and applicable notices, check the selected voice and bundled dependencies separately, and review any additional third-party voices before distribution.

## South African languages

The [Piper catalogue](https://huggingface.co/rhasspy/piper-voices/blob/main/voices.json) lists four ZA packs, each about 76.8 MB plus a small JSON file. I found no en_ZA or zu_ZA entry. Links open the individual model cards.

| Language | Pack | Speakers | Minimum Piper |
|---|---|---:|---|
| Afrikaans | [af_ZA-google-medium](https://huggingface.co/rhasspy/piper-voices/blob/main/af/af_ZA/google/medium/MODEL_CARD) | 9 | 1.5 |
| Sesotho | [st_ZA-google-medium](https://huggingface.co/rhasspy/piper-voices/blob/main/st/st_ZA/google/medium/MODEL_CARD) | 4 | 1.9.0 with rule-based phonemizer |
| Setswana | [tn_ZA-google-medium](https://huggingface.co/rhasspy/piper-voices/blob/main/tn/tn_ZA/google/medium/MODEL_CARD) | 4 | 1.9.0 with rule-based phonemizer |
| isiXhosa | [xh_ZA-google-medium](https://huggingface.co/rhasspy/piper-voices/blob/main/xh/xh_ZA/google/medium/MODEL_CARD) | 7 | 1.9.0 with rule-based phonemizer |

[Browser wrappers](https://github.com/therealtimex/piper-tts-web) can run Piper models via ONNX Runtime Web and WASM. Verify each pack's phonemizer and speaker selection before promising support. A wrapper that only handles eSpeak cannot supply the three rule-based front ends.

The [voice repository](https://huggingface.co/rhasspy/piper-voices) is labelled MIT. All four cards identify [OpenSLR 32](https://openslr.org/32/) training data under CC BY-SA 4.0. The cards describe the dataset licence separately from the weights. Confirm redistribution terms and any attribution or share-alike obligations for the selected assets. The [current Piper engine](https://github.com/OHF-Voice/piper1-gpl) is GPL-3.0. Review the actual shipped code and WASM dependencies for copyleft obligations before commercial release.

## Release checks

Show total bytes before download, allow removal and test cached playback after an offline restart. Check low-memory phones and have native speakers review rand amounts, decimals, dates, negatives and tax acronyms. These are research candidates. No browser performance or pronunciation tests were run.
