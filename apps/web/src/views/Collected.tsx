import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { assessmentCoverage } from "../../../../packages/finance/collections";
import { PROVENANCE, release, provinces, DATA_COLORS } from "../data";
import { TAX_HISTORY } from "../lib/series";
import { SPRING } from "../lib/motion";
import { PulseTimeline } from "../components/PulseTimeline";
import { RevenueFan } from "../components/RevenueFan";

const { history, assessmentTotal } = release.national.tax;
const ranked = provinces
  .map(([name, amount], i) => ({ name, amount, color: DATA_COLORS[i] }))
  .sort((a, b) => b.amount - a.amount);
const money = (n: number) => "R" + n.toLocaleString("en-US") + " million";
function Residence() {
  const [amounts, showAmounts] = useState(false);
  return (
    <section className="residence" aria-labelledby="residence-title">
      <div className="section-head">
        <p className="eyebrow">2025 tax year · March 2024 to February 2025</p>
        <h3 id="residence-title">Personal tax by home province</h3>
      </div>
      <p className="tax-caption">
        SARS assessed {money(assessmentTotal)} in personal income tax. This shows what people owed
        based on where they lived. Cash payments can differ.
      </p>
      <div className="tax-switch" role="group" aria-label="Show provincial assessments as">
        <button type="button" aria-pressed={!amounts} onClick={() => showAmounts(false)}>
          Share
        </button>
        <button type="button" aria-pressed={amounts} onClick={() => showAmounts(true)}>
          Rand millions
        </button>
      </div>
      <ol className="residence-list">
        {ranked.map(({ name, amount, color }) => (
          <li key={name}>
            <span>{name}</span>
            <strong>
              {amounts
                ? "R" + amount.toLocaleString("en-US") + "m"
                : ((amount / assessmentTotal) * 100).toFixed(1) + "%"}
            </strong>
            <span className="assessment-track" aria-hidden>
              <i
                style={{ width: (amount / assessmentTotal) * 100 + "%", backgroundColor: color }}
              />
            </span>
          </li>
        ))}
      </ol>
      <p className="tax-caption">
        All nine provinces are shown. SARS gives no separate figure for unknown addresses.
      </p>
      <details className="pool-note">
        <summary>Whose returns are included?</summary>
        <p>
          SARS assessed {assessmentCoverage.assessed.toLocaleString("en-US")} people, or{" "}
          {((assessmentCoverage.assessed / assessmentCoverage.expected) * 100).toFixed(1)}% of the{" "}
          {assessmentCoverage.expected.toLocaleString("en-US")} expected to file. The chart divides
          each province’s assessed tax by the total assessed across all nine provinces.
        </p>
        <p>
          Home addresses come from tax returns. The local SARS office may be in a different
          province.
        </p>
        <p>
          <a href={PROVENANCE.sars + "#page=64"} target="_blank" rel="noreferrer">
            SARS Table 2.4 · Returns
          </a>{" "}
          ·{" "}
          <a href={PROVENANCE.sars + "#page=80"} target="_blank" rel="noreferrer">
            Table 2.10 · Provinces
          </a>
        </p>
      </details>
    </section>
  );
}

export function Collected() {
  const [index, choose] = useState(history.length - 1);
  const reduce = useReducedMotion();
  const { year, total } = history[index];
  const formattedTotal = total.toLocaleString("en-US");
  const cut = Math.max(0, formattedTotal.length - 3);
  const leadTotal = formattedTotal.slice(0, cut);
  const tailTotal = formattedTotal.slice(cut);

  return (
    <div className="view wrap page receipts">
      <header className="view-head">
        <p className="eyebrow">Tax collected · {year}</p>
        <h2>Collected</h2>
        <p className="view-lede">Where did each R100 come from?</p>
      </header>

      <section className="collected-card" aria-labelledby="collected-total">
        <span className="eyebrow" id="collected-total">
          Total tax collected
        </span>
        <motion.p
          aria-live="polite"
          className="collected-total"
          key={year}
          initial={reduce ? false : { opacity: 0.65, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.17 }}
        >
          <span className="figure-currency">R</span>
          <span>{leadTotal}</span>
          <span className="figure-dim">{tailTotal}</span>
          <span className="figure-unit">m</span>
        </motion.p>
        <p className="muted">Million rand collected by SARS</p>
      </section>

      <section aria-labelledby="revenue-title">
        <div className="section-head">
          <h3 id="revenue-title">Where it comes from</h3>
        </div>
        <div className="tax-switch collection-years" role="group" aria-label="Collection year">
          {history.map((point, i) => (
            <button
              key={point.year}
              type="button"
              aria-label={point.year}
              aria-pressed={i === index}
              onClick={() => choose(i)}
              onKeyDown={(e) => {
                const next = (
                  {
                    ArrowLeft: i - 1,
                    ArrowRight: i + 1,
                    Home: 0,
                    End: history.length - 1,
                  } as Record<string, number>
                )[e.key];
                if (!history[next]) return;
                e.preventDefault();
                choose(next);
                (e.currentTarget.parentElement!.children[next] as HTMLButtonElement).focus();
              }}
            >
              {i === index && (
                <motion.span
                  className="year-thumb"
                  layoutId="cash-year"
                  transition={reduce ? { duration: 0 } : SPRING}
                />
              )}
              <span>{point.year}</span>
            </button>
          ))}
        </div>
        <RevenueFan year={index} />
      </section>

      <section aria-labelledby="history-title">
        <div className="section-head">
          <p className="eyebrow">Five financial years</p>
          <h3 id="history-title">Tax collections over time</h3>
        </div>
        <PulseTimeline points={TAX_HISTORY} title="Tax collections over time" />
      </section>

      <p className="source-note">
        <a href={PROVENANCE.sars + "#page=32"} target="_blank" rel="noreferrer">
          SARS Tax Statistics 2026, Table 1.5
        </a>
        . Each point covers April to March, four years apart. The change compares the two selected
        totals before inflation adjustments.
      </p>
      <Residence />
    </div>
  );
}
