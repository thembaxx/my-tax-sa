import { useState } from "react";
import {
  ArrowUpRight,
  CaretRight,
  ChatCircle,
  Info,
  ShieldCheck,
  Tag,
} from "@phosphor-icons/react";
import { APP_VERSION, FEEDBACK_URL } from "../lib/version";
import { Switch } from "../ui/Switch";
import { AboutDialog } from "./AboutDialog";

export function SettingsPrivacy() {
  const [aboutOpen, setAboutOpen] = useState(false);
  return (
    <section className="settings-group" aria-labelledby="settings-privacy">
      <h3 className="settings-group-title" id="settings-privacy">
        Privacy &amp; About
      </h3>
      <div className="settings-card">
        <div className="settings-row">
          <ShieldCheck className="settings-glyph" size={21} aria-hidden />
          <span className="settings-copy">
            <span className="settings-label">Local-Only Tax Calculator</span>
            <small>Zero PII. Salary stays in memory on this device.</small>
          </span>
          <Switch label="Local-only calculator always on" checked disabled />
        </div>
        <button type="button" className="settings-row is-button" onClick={() => setAboutOpen(true)}>
          <Info className="settings-glyph" size={21} aria-hidden />
          <span className="settings-copy">
            <span className="settings-label">About My Tax SA</span>
            <small>Independent, account-free guide</small>
          </span>
          <CaretRight size={16} weight="bold" aria-hidden />
        </button>
        <div className="settings-row">
          <Tag className="settings-glyph" size={21} aria-hidden />
          <span className="settings-copy">
            <span className="settings-label">App Version</span>
            <small>{APP_VERSION} · Local preview</small>
          </span>
          <span className="settings-value mono">{APP_VERSION}</span>
        </div>
        <a className="settings-row is-link" href={FEEDBACK_URL} target="_blank" rel="noreferrer">
          <ChatCircle className="settings-glyph" size={21} aria-hidden />
          <span className="settings-copy">
            <span className="settings-label">Version &amp; feedback</span>
            <small>Factual corrections and issue reports</small>
          </span>
          <ArrowUpRight size={16} weight="bold" aria-hidden />
        </a>
      </div>
      <AboutDialog open={aboutOpen} onOpenChange={setAboutOpen} />
    </section>
  );
}
