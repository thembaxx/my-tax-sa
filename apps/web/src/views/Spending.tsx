import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { Receipt } from "@phosphor-icons/react";
import { budgetRows, DATA_COLORS, release, years } from "../data";
import { CapsuleColumns, millions, type ComparisonRow } from "../components/CapsuleColumns";
import { Button } from "../ui/Button";
import { Money } from "../ui/Money";
import { Sheet } from "../ui/Sheet";
import { ProvenanceLinks } from "../ui/Badges";
import { cx, formatMoney } from "../lib/format";

const comparison = (release.national.comparison as ComparisonRow[]).filter(
  (row) => row.name !== "All spending",
);
const allSpending = (release.national.comparison as ComparisonRow[])[0];

export function Spending() {
  const rows = useMemo(() => budgetRows(1), []);
  const [active, setActive] = useState(0);
  const [compareName, setCompareName] = useState("Health");
  const [detailOpen, setDetailOpen] = useState(false);
  const selected = rows[active] ?? rows[0];
  const compared = comparison.find((row) => row.name === compareName) ?? comparison[0];
  const delta = compared.actual - compared.plan;
  const deltaCopy =
    Math.abs(delta) < 0.05
      ? "on plan"
      : `${millions(Math.abs(delta))} ${delta > 0 ? "over" : "under"} plan`;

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
              <span className="scrub-value mono">{formatMoney(row.fraction * 100)}</span>
            </button>
          ))}
        </div>

        <motion.article
          key={selected.name}
          className="category-card"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 320, damping: 28 }}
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
              icon={<Receipt size={16} />}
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

        <div className="delta-pill" role="status">
          <span
            className="delta-dot"
            style={{
              background:
                DATA_COLORS[Math.max(0, comparison.indexOf(compared)) % DATA_COLORS.length],
            }}
            aria-hidden
          />
          <strong>{compared.name}</strong>
          <span className="mono delta-values">
            <Money value={compared.actual} decimals={1} unit="m" /> actual
          </span>
          <span className="delta-chip mono">{deltaCopy}</span>
        </div>

        <CapsuleColumns rows={comparison} selected={compared.name} onSelect={setCompareName} />
        <p className="compare-note">
          Sleeves show the budget allocation; solid glowing fills show actual spend. All spending:{" "}
          <span className="mono">
            <Money value={allSpending.actual} decimals={1} unit="m" />
          </span>{" "}
          actual against{" "}
          <span className="mono">
            <Money value={allSpending.plan} decimals={1} unit="m" />
          </span>{" "}
          budget.
        </p>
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
              <span className="mono">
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
