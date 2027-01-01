import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/inter/index.css";
import "@fontsource-variable/geist-mono/index.css";
import "./styles/tokens.css";
import "./styles/base.css";
import "./styles/layout.css";
import "./styles/sheet.css";
import "./styles/dock.css";
import "./styles/split.css";
import "./styles/capsule.css";
import "./styles/pulse.css";
import "./styles/story.css";
import "./styles/repack.css";
import "./styles/provinces.css";
import "./styles/states.css";
import "./styles/landing.css";
import "./styles/spending.css";
import "./styles/places.css";
import "./styles/tax.css";
import { App } from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
