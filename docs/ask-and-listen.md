# Ask My Tax SA and Listen

## Free-only selection criteria

A free public app may eventually have commercial partners. Require permission to distribute each file and operate the selected runtime in that setting. Do not depend on credit cards, paid API calls, trials or expiring free quotas. Hosting and the user's data plan still have costs.

- [Duplex](https://research.google/blog/how-google-duplex-evolved-to-also-call-businesses-for-you-in-gemini/) handles conversations with businesses. No supported downloadable PWA voice was identified. [Google Cloud TTS](https://cloud.google.com/text-to-speech) is metered above its free allowance.
- [ElevenLabs pricing](https://elevenlabs.io/pricing) places commercial rights on a paid plan. Its [TTS terms summary](https://elevenlabs.io/text-to-speech) describes personal, noncommercial free use. Downloading rendered audio does not provide a reusable offline synthesizer.
- [Apple](https://support.apple.com/en-in/111798) and [Android](https://support.google.com/accessibility/android/answer/6006983) document installing speech data through device settings. Show only voices the browser exposes, check [localService](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesisVoice/localService) and test playback with networking disabled. Never fall back to a remote voice for personal content.
- Test [MiniLM](https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2) with [23 MB quantized weights](https://huggingface.co/Xenova/all-MiniLM-L6-v2/tree/main/onnx) for English question matching. It retrieves similar text and does not compose novel answers. Retrieve a reviewed question type, confirm place, time and measure, then use validated functions to populate an answer and cite the release. Low-confidence matches should request clarification.

## Proposed evaluation before release

1. Compare ordinary search and MiniLM on paraphrases, ambiguous towns, missing records and unsupported questions. Test that “What was spent?” never returns a plan without explanation. Measure answer accuracy and abstentions separately.
2. Ask about Health, then “What about last year?” Change tabs and verify the scope is visible. Clear the thread and confirm salary details do not appear in storage, URLs or logs.
3. Test downloaded speech on real phones in airplane mode. Check rand and cents, financial years, PAYE, UIF, eThekwini, Gqeberha and isiXhosa with local listeners. Keep the screen text unchanged while normalising speech. Confirm stop, interruption, deletion and recovery after browser data eviction.
4. Measure cold start, first spoken sentence, storage, memory pressure and 3D responsiveness. Release only voices with documented rights, acceptable pronunciation and tested device support. No device benchmarks have been performed yet.
