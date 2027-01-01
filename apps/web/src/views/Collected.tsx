import { motion } from "motion/react";
import { DATA_COLORS, PROVENANCE, release, revenue } from "../data";
import { Money } from "../ui/Money";
import { percent } from "../lib/format";

const total = revenue.reduce((sum, [, value]) => sum + value, 0);
const history = release.national.tax.history;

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
          <Money value={total} decimals={0} unit="m" />
        </p>
        <p className="muted">R million collected by SARS in 2025/26.</p>
      </section>

      <section aria-labelledby="revenue-title">
        <div className="section-head">
          <h3 id="revenue-title">Where it comes from</h3>
        </div>
        <ul className="revenue-list">
          {revenue.map(([name, value], index) => {
            const share = (value / total) * 100;
            const color = DATA_COLORS[index % DATA_COLORS.length];
            return (
              <li key={name} className="revenue-row">
                <div className="revenue-head">
                  <span>{name}</span>
                  <span className="mono">
                    <Money value={value} decimals={0} unit="m" />
                  </span>
                </div>
                <div className="revenue-bar" aria-hidden>
                  <motion.span
                    initial={{ width: 0 }}
                    whileInView={{ width: `${share}%` }}
                    viewport={{ once: true }}
                    transition={{ type: "spring", stiffness: 160, damping: 26 }}
                    style={{ background: color }}
                  />
                </div>
                <span className="revenue-share mono">
                  {percent(share, 1)} of every R100 collected
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="history-title">
        <div className="section-head">
          <h3 id="history-title">Tax collections over time</h3>
        </div>
        <div className="year-list">
          {history.map(({ year, total: yearTotal }) => (
            <div className="year-row" key={year}>
              <span>{year}</span>
              <span className="mono">
                <Money value={yearTotal} decimals={0} unit="m" />
              </span>
            </div>
          ))}
        </div>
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
