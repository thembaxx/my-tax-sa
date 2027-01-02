import { highlights, adjustments, march } from "../../../../packages/finance/editions";
import { useCategoryStrip } from "../lib/useCategoryStrip";
import { useMemo, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Sculpture } from "../components/Sculpture";
import { Projects } from "../components/Projects";
import { Receipt, ArrowUpRight, Info } from "@phosphor-icons/react";
import { budgetRows, years, PROVENANCE } from "../data";
import { CapsuleCompare } from "../components/CapsuleCompare";
import { Button } from "../ui/Button";
import { Money } from "../ui/Money";
import { Sheet } from "../ui/Sheet";

import { SPRING } from "../lib/motion";
import { cx, formatMoney } from "../lib/format";
import { usePrefs } from "../lib/prefs";

export function Spending() {
  const { fiscalYear, setFiscalYear } = usePrefs();
  const reduced = useReducedMotion();
  const [editionOpen, showEdition] = useState(false);
  const rows = useMemo(() => budgetRows(fiscalYear), [fiscalYear]);
  const [active, setActive] = useState(0);
  const strip = useCategoryStrip(active);
  const [detailOpen, setDetailOpen] = useState(false);
  const peak = Math.max(...rows.map((r) => r.fraction));
  const selected = rows[active] ?? rows[0];

  return (
    <div className="view wrap page spending-page">
      <header className="view-head">
        <button
          type="button"
          className="eyebrow budget-caption"
          onClick={() => showEdition(true)}
          aria-haspopup="dialog"
        >
          {years[fiscalYear]} · R100 view <Info aria-hidden size={18} />
        </button>
        <h2>Spending</h2>
        <p className="view-lede">Thicker layers get more of each R100.</p>
      </header>

      <section className="budget-stage" aria-labelledby="scrubber-title">
        <Sculpture rows={rows} active={active} choose={setActive} />

        <div className="section-head">
          <p className="eyebrow">{rows.length} categories · R100 in total</p>
          <h3 id="scrubber-title">Choose a category</h3>
        </div>
        <div ref={strip} className="scrubber" role="group" aria-label="Choose a spending category">
          {rows.map((row, index) => (
            <button
              key={row.name}
              type="button"
              className={cx("scrub-chip", index === active && "is-active")}
              aria-pressed={index === active}
              aria-label={`${row.name} ${formatMoney(row.fraction * 100)}`}
              onClick={() => setActive(index)}
            >
              <span className="scrub-dot" style={{ background: row.color }} aria-hidden />
              <span className="scrub-name">{row.name}</span>
              <span className="share-track" aria-hidden>
                <motion.span
                  initial={false}
                  animate={{ scaleX: row.fraction / peak }}
                  transition={SPRING}
                  style={{ background: row.color }}
                />
              </span>
              <span className="scrub-value">{formatMoney(row.fraction * 100)}</span>
            </button>
          ))}
        </div>

        <motion.article
          key={selected.name}
          className="category-card"
          style={{ ["--active" as string]: selected.color }}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={SPRING}
        >
          <div className="category-copy">
            <span className="eyebrow">Of every R100</span>
            <h3>{selected.name}</h3>
            <p className="category-detail">{selected.detail}</p>
          </div>
          <div className="category-numbers">
            <Money className="category-share" value={selected.fraction * 100} decimals={2} />
            <Button
              variant="outline"
              size="sm"
              icon={<Receipt size={16} aria-hidden />}
              onClick={() => setDetailOpen(true)}
            >
              Explore details
            </Button>
          </div>
        </motion.article>
        <details className="pool-note">
          <summary>How does the R100 split work?</summary>
          <p>
            Government pools taxes with other income and borrows to cover the shortfall. We divide
            each category by total planned spending and multiply by R100. This shows the national
            mix, not where your own payment went.
          </p>
          <p>
            Treasury rounds these figures to the nearest R100 million. We round each share to cents,
            so they may add up to slightly more or less than R100.
          </p>
        </details>
      </section>

      <section className="compare" aria-labelledby="compare-title">
        <div className="section-head">
          <p className="eyebrow">2024/25 · R million</p>
          <h3 id="compare-title">Plan vs outcome</h3>
        </div>
        <CapsuleCompare />
      </section>

      <Projects />
      <Sheet
        open={editionOpen}
        onOpenChange={showEdition}
        title="Which figures am I seeing?"
        eyebrow="Checked 2 January 2027"
      >
        <div className="edition-notes">
          <strong>{years[fiscalYear]}</strong>
          <p>{highlights[fiscalYear].detail}</p>
          <p>
            Each R100 includes national and provincial government, social security funds and
            selected public bodies.
          </p>
          <a href={PROVENANCE.treasury} target="_blank" rel="noreferrer">
            25 February 2026{" "}
            <b>
              Budget Highlights <ArrowUpRight />
            </b>
          </a>
          <a href={march} target="_blank" rel="noreferrer">
            Year to 31 March 2026{" "}
            <b>
              National revenue and expenses <ArrowUpRight />
            </b>
          </a>
          <a href={adjustments} target="_blank" rel="noreferrer">
            21 October 2026{" "}
            <b>
              Department adjustments <ArrowUpRight />
            </b>
          </a>
          <p>
            The last two reports cover a smaller group. Adding them to the R100 figures would count
            some money twice.
          </p>
          <p>
            For a full year with both a plan and a reported result, see Plan vs outcome for 2024/25
            below.
          </p>
        </div>
      </Sheet>
      <Sheet
        open={detailOpen}
        onOpenChange={setDetailOpen}
        title={`${selected.name} over time`}
        eyebrow="February 2026 · R billion"
      >
        <p className="year-hint">Choose a year to update your R100 view.</p>
        <div className="year-list">
          {years.map((year, index) => (
            <button
              type="button"
              onClick={() => {
                setFiscalYear(index);
                setDetailOpen(false);
              }}
              className="year-row"
              key={year}
              aria-current={index === fiscalYear ? "true" : undefined}
            >
              <span>{year}</span>
              <span className="year-track" aria-hidden>
                <motion.span
                  style={{ background: selected.color }}
                  initial={reduced ? false : { scaleX: 0 }}
                  animate={{ scaleX: selected.values[index] / Math.max(1, ...selected.values) }}
                  transition={{ duration: 0.38, delay: index * 0.045 }}
                />
              </span>
              <span>
                <Money value={selected.values[index] ?? 0} decimals={1} unit="bn" />
              </span>
            </button>
          ))}
        </div>
        <p className="sheet-note">{highlights[fiscalYear].detail}</p>
        <p className="sheet-note">
          The{" "}
          <a href={PROVENANCE.treasury} target="_blank" rel="noreferrer">
            2026 Budget Highlights
          </a>{" "}
          show a revised estimate for 2025/26 and plans for the next three years. Figures are
          rounded to the nearest R100 million.
          {selected.name === "Financial asset payments" && (
            <>
              {" "}
              For 2026/27,{" "}
              <a href={PROVENANCE.review + "#page=73"} target="_blank" rel="noreferrer">
                Table 5.4
              </a>{" "}
              shows R10,779 million, rounded here to R10.8 billion.
            </>
          )}
        </p>
      </Sheet>
    </div>
  );
}
