import { useState } from "react";
import {
  ArrowClockwise,
  ArrowUpRight,
  Bank,
  CaretDown,
  ChartBar,
  CheckCircle,
  CloudCheck,
  Database,
  FileText,
} from "@phosphor-icons/react";
import { PROVENANCE } from "../data";
import { sx } from "../lib/format";

const LINKS = [
  {
    title: "vulekamali",
    Icon: Bank,
    copy: "Budgets and departmental spending",
    href: PROVENANCE.vulekamali,
  },
  {
    title: "eTenders OCDS (ocds-9t57fa)",
    Icon: FileText,
    copy: "Contract releases, June–July 2026 snapshot",
    href: PROVENANCE.etenders,
  },
  {
    title: "Stats SA",
    Icon: ChartBar,
    copy: "Quarterly population and economic benchmarks",
    href: PROVENANCE.statsSa,
  },
];

export function SettingsSources() {
  const [coverageOpen, setCoverageOpen] = useState(false);
  const [cache, setCache] = useState<"idle" | "checking" | "ready" | "unavailable">("idle");

  async function checkCache() {
    setCache("checking");
    try {
      if (!("serviceWorker" in navigator)) throw new Error("unsupported");
      await navigator.serviceWorker.ready;
      setCache("ready");
    } catch {
      setCache("unavailable");
    }
  }

  return (
    <section className="settings-group" aria-labelledby="settings-data">
      <h3 className="settings-group-title" id="settings-data">
        Data &amp; Sources
      </h3>
      <div className="settings-card">
        <button
          type="button"
          className="settings-row is-button"
          aria-expanded={coverageOpen}
          onClick={() => setCoverageOpen((open) => !open)}
        >
          <Database className="settings-glyph" size={21} aria-hidden />
          <span className="settings-copy">
            <span className="settings-label">Coverage &amp; Freshness</span>
            <small>Which years and records are included</small>
          </span>
          <CaretDown
            className={sx("settings-chevron", coverageOpen && "is-open")}
            size={16}
            weight="bold"
            aria-hidden
          />
        </button>
        {coverageOpen && (
          <p className="settings-note is-inset">
            February 2026 plans and estimates for 2025/26–2028/29, SARS collections for 2025/26,
            audited municipal totals for the year ending June 2024, a 2024/25 plan-versus-outcome
            comparison, and 14 eTenders contract records for June–July 2026. Live imports are not
            published until reviewed.
          </p>
        )}
        {LINKS.map((link) => (
          <a
            key={link.href}
            className="settings-row is-link"
            href={link.href}
            target="_blank"
            rel="noreferrer"
          >
            <link.Icon className="settings-glyph" size={21} aria-hidden />
            <span className="settings-copy">
              <span className="settings-label">{link.title}</span>
              <small>{link.copy}</small>
            </span>
            <ArrowUpRight size={16} weight="bold" aria-hidden />
          </a>
        ))}
        <button type="button" className="settings-row is-button" onClick={checkCache}>
          <CloudCheck className="settings-glyph" size={21} aria-hidden />
          <span className="settings-copy">
            <span className="settings-label">Offline Cache</span>
            <small>App shell and reviewed dataset</small>
          </span>
          <span className="settings-value">
            {cache === "checking" && <ArrowClockwise size={14} weight="bold" aria-hidden />}
            {cache === "ready" && <CheckCircle size={14} weight="fill" aria-hidden />}
            {cache === "idle" && "Check"}
            {cache === "checking" && "Checking…"}
            {cache === "ready" && "Precached"}
            {cache === "unavailable" && "Unavailable"}
          </span>
        </button>
      </div>
    </section>
  );
}
