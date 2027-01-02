import { rates } from "../../../../packages/finance";
import { TaxSalary } from "../components/TaxSalary";
import { TaxRepack } from "../components/TaxRepack";

export function MyTax() {
  return (
    <div className="view wrap page">
      <header className="view-head">
        <p className="eyebrow">Private estimate · 2026/27 tax year</p>
        <h1 tabIndex={-1}>My Tax</h1>
        <p className="view-lede">
          Estimate your monthly PAYE, UIF and take-home pay using the latest South African brackets
          and rebates, then repack your own R100.
        </p>
      </header>

      <TaxSalary />
      <TaxRepack />

      <p className="privacy-note">
        Private by default. This estimate runs only in your browser — no salary data is sent, saved
        or logged. Slider changes stay in memory and reset on reload.
      </p>
      <p className="tax-version">
        Version: 2026/27 SARS brackets and rebates ·{" "}
        <a href={rates} target="_blank" rel="noreferrer">
          PAYE guide
        </a>
        . Estimate only, not a tax assessment.
      </p>
    </div>
  );
}
