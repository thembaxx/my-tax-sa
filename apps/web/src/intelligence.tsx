import { useState, useEffect } from "react";
import { Button } from "./button";
let worker: Worker | undefined;
let player: HTMLAudioElement | undefined;
let url = "";
const state = {
  speech: false,
  search: false,
  busy: "",
  error: "",
  playing: false,
  topic: "",
};
const listeners = new Set<() => void>();
function update(change: Partial<typeof state>) {
  Object.assign(state, change);
  listeners.forEach((cb) => cb());
}
export function stopAudio() {
  player?.pause();
  if (url) URL.revokeObjectURL(url);
  url = "";
  update({ playing: false });
}
function failed() {
  update({
    busy: "",
    error:
      "Download or playback unavailable. Check your connection, free space and browser support.",
  });
}
export function run(task: string, text = "") {
  if (state.busy) return;
  stopAudio();
  update({ busy: task, error: "", topic: "" });
  if (!worker) {
    worker = new Worker(new URL("./intelligence.worker.ts", import.meta.url), {
      type: "module",
    });
    worker.onerror = () => {
      worker?.terminate();
      worker = undefined;
      failed();
    };
    worker.onmessage = ({ data }) => {
      if (data.error) return failed();
      update({ busy: "" });
      if (data.audio) {
        update({ speech: true });
        url = URL.createObjectURL(data.audio);
        player = new Audio(url);
        player.onended = stopAudio;
        player
          .play()
          .then(() => update({ playing: true }))
          .catch(failed);
      } else update({ search: true, topic: data.topic || "" });
    };
  }
  worker.postMessage({ task, text: text.slice(0, 500) });
}
export function useModel() {
  const [, render] = useState(0);
  useEffect(() => {
    const cb = () => render((n) => n + 1);
    listeners.add(cb);
    return () => {
      listeners.delete(cb);
    };
  }, []);
  return state;
}
export function Downloads() {
  const m = useModel();
  return (
    <>
      <p>
        Optional on-device tools. Model files come from Hugging Face. Your text stays here. Allow
        another 25 MB for the shared engine. Use Wi-Fi and keep this page open.
      </p>
      <div className="box">
        <button className="row" disabled={!!m.busy} onClick={() => run("speech")}>
          Emma · British English
          <small>{m.speech ? "Preview" : "92.4 MB + voice"}</small>
        </button>
        <button className="row" disabled={!!m.busy || m.search} onClick={() => run("search")}>
          MiniLM · topic suggestions
          <small>{m.search ? "Enabled" : "23 MB"}</small>
        </button>
      </div>
      <p role="status">
        {m.busy
          ? "Preparing local model…"
          : m.error ||
            "Choose a tool to download and activate it. Reopen this panel to reactivate cached models after reloading. Browser storage can be cleared by your phone."}
      </p>
      <Button
        variant="outline"
        onClick={async () => {
          worker?.terminate();
          worker = undefined;
          stopAudio();
          for (const key of ["transformers-cache", "kokoro-voices", "model-engine"])
            await caches.delete(key);
          update({
            speech: false,
            search: false,
            topic: "",
            busy: "",
            error: "Model caches cleared.",
          });
        }}
      >
        Cancel and clear model files
      </Button>
    </>
  );
}
