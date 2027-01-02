import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/geist/index.css";
import "@fontsource-variable/geist-serif/index.css";
import "@fontsource-variable/geist-mono/index.css";
import "./styles/tokens.css";
import "./styles/base.css";
import "./styles/layout.css";
import "./styles/chrome.css";
import "./styles/sheet.css";
import "./styles/settings.css";
import "./styles/dock.css";
import "./styles/chat.css";
import "./styles/split.css";
import "./styles/capsule.css";
import "./styles/pulse.css";
import "./styles/viz.css";
import "./styles/story.css";
import "./styles/repack.css";
import "./styles/provinces.css";
import "./styles/states.css";
import "./styles/landing.css";
import "./styles/spending.css";
import "./styles/places.css";
import "./styles/tax.css";
import "./styles/sculpture.css";
import "./styles/glass.css";
import "./styles/bars.css";
import "./styles/polish.css";
import { App } from "./App";
import { PrefsProvider } from "./lib/prefs";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <PrefsProvider>
      <App />
    </PrefsProvider>
  </StrictMode>,
);
