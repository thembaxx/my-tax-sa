import { PROVENANCE, revenue } from "../data";
import { TAX_HISTORY } from "../lib/series";
import { PulseTimeline } from "../components/PulseTimeline";
import { RevenueLollipops } from "../components/RevenueLollipops";

const total = revenue.reduce((sum, [, value]) => sum + value, 0);
const formattedTotal = total.toLocaleString("en-US");
const cut = Math.max(0, formattedTotal.length - 3);
const leadTotal = formattedTotal.slice(0, cut);
const tailTotal = formattedTotal.slice(cut);

export function Collected() {
  return (
    <div className="view wrap page">
      <header className="view-head">
        <p className="eyebrow">Tax collected · 2025/26</p>
        <h2>Collected</h2>
        <p className="view-lede">
          Before government can spend a rand, it has to collect it. Here is where the money comes
          from.
        </p>
      </header>

      <section className="collected-card" aria-labelledby="collected-total">
        <span className="eyebrow" id="collected-total">
          Total tax collected
        </span>
        <p className="collected-total">
          <span className="figure-currency">R</span>
          <span>{leadTotal}</span>
          <span className="figure-dim">{tailTotal}</span>
          <span className="figure-unit">m</span>
        </p>
        <p className="muted">R million collected by SARS in 2025/26.</p>
        <div className="collected-meta" aria-hidden>
          <span>{revenue.length} tax heads</span>
          <span>Nominal receipts</span>
          <span>National</span>
        </div>
      </section>

      <section aria-labelledby="revenue-title">
        <div className="section-head">
          <p className="eyebrow">Receipts by source</p>
          <h3 id="revenue-title">Where it comes from</h3>
        </div>
        <RevenueLollipops />
      </section>

      <section aria-labelledby="history-title">
        <div className="section-head">
          <p className="eyebrow">Five tax years</p>
          <h3 id="history-title">Tax collections over time</h3>
        </div>
        <PulseTimeline points={TAX_HISTORY} title="Tax collections over time" />
      </section>

      <p className="source-note">
        Source:{" "}
        <a href={PROVENANCE.sars} target="_blank" rel="noreferrer">
          SARS Tax Statistics 2026
        </a>
        . Values are nominal collections in rand million.
      </p>
    </div>
  );
}
