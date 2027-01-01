import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { Receipt } from "@phosphor-icons/react";
import { budgetRows, years } from "../data";
import { CapsuleCompare } from "../components/CapsuleCompare";
import { Button } from "../ui/Button";
import { Money } from "../ui/Money";
import { Sheet } from "../ui/Sheet";
import { ProvenanceLinks } from "../ui/Badges";
import { SPRING } from "../lib/motion";
import { cx, formatMoney } from "../lib/format";
import { usePrefs } from "../lib/prefs";

export function Spending() {
  const { fiscalYear } = usePrefs();
  const rows = useMemo(() => budgetRows(fiscalYear), [fiscalYear]);
  const [active, setActive] = useState(0);
  const [detailOpen, setDetailOpen] = useState(false);
  const selected = rows[active] ?? rows[0];

  return (
    <div className="view wrap page">
      <header className="view-head">
        <p className="eyebrow">National budget · R100 view</p>
        <h2>Spending</h2>
        <p className="view-lede">
          Each category below shows its share of every R100 the national government plans to spend.
        </p>
      </header>

      <section aria-labelledby="scrubber-title">
        <div className="section-head">
          <p className="eyebrow">{rows.length} functions · one rand each</p>
          <h3 id="scrubber-title">Choose a category</h3>
        </div>
        <div className="scrubber" role="group" aria-label="Choose a spending category">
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
      </section>

      <section className="compare" aria-labelledby="compare-title">
        <div className="section-head">
          <p className="eyebrow">Budget vs actual · R million</p>
          <h3 id="compare-title">Planned against what was spent</h3>
        </div>
        <CapsuleCompare />
      </section>

      <Sheet
        open={detailOpen}
        onOpenChange={setDetailOpen}
        title={`${selected.name} over time`}
        eyebrow="Budget plan · R billion"
      >
        <div className="year-list">
          {years.map((year, index) => (
            <div className="year-row" key={year}>
              <span>{year}</span>
              <span>
                <Money value={selected.values[index] ?? 0} decimals={1} unit="bn" />
              </span>
            </div>
          ))}
        </div>
        <p className="sheet-note">
          Values come from the 2026 Budget Review. They describe planned national spending, not
          money already spent.
        </p>
        <ProvenanceLinks onETenders={false} />
      </Sheet>
    </div>
  );
}
