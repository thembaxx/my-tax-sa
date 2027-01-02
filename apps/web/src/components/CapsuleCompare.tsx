import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Info, ArrowUpRight } from "@phosphor-icons/react";
import { variance, table8 } from "../../../../packages/finance/comparison";
import { ALL_SPENDING, COMPARISON } from "../lib/series";
import { Sheet } from "../ui/Sheet";
import { Money } from "../ui/Money";
import { StatPair } from "./StatPair";
import { CapsuleColumns, millions, differenceText } from "./CapsuleColumns";

function Scope({ open, close }: { open: boolean; close: () => void }) {
  return (
    <Sheet
      open={open}
      onOpenChange={close}
      eyebrow="2024/25 · National Treasury"
      title="What’s included?"
    >
      <div className="scope-copy">
        <h3>How the plan adds up</h3>
        <dl>
          {(
            [
              ["Planned across ten categories", table8.planSubtotal],
              ["Reserve for unexpected costs", table8.reserve],
              ["Original plan", ALL_SPENDING.plan],
              ["Reported spending", ALL_SPENDING.actual],
            ] as const
          ).map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>
                <Money value={value} unit="m" decimals={1} />
              </dd>
            </div>
          ))}
        </dl>
        <p>
          The reserve was already in the plan. Treasury shows no separate reserve in the outcome.
          The printed category amounts add up to R0.1 million more than the planned subtotal because
          of rounding.
        </p>
        <h3>Who’s covered?</h3>
        <p>
          Both reports combine national and provincial government, social security funds and
          selected public bodies. They exclude municipal accounts. Treasury estimates some figures.
        </p>
        <p>
          The list changed. For example, the 2026 list includes the Information Regulator, which is
          absent from the 2024 list. The reports don’t isolate how much of the difference this
          explains.
        </p>
        <p>
          Both tables group spending by purpose. General public services includes interest on debt.
          The R100 view shows debt costs separately.
        </p>
        <h3>Check the reports</h3>
        {[2024, 2026].map((year, i) => {
          const base =
            "https://archive.treasury.gov.za/documents/National%20Budget/" + year + "/review/";
          return (
            <div className="edition" key={year}>
              <strong>
                {i ? "Outcome · 25 February 2026" : "Original plan · 21 February 2024"}
              </strong>
              <a
                target="_blank"
                rel="noreferrer"
                href={base + "FullBR.pdf#page=" + (i ? 259 : 266)}
              >
                Table 8 <ArrowUpRight />
              </a>
              <a
                target="_blank"
                rel="noreferrer"
                href={base + "Annexure%20W2.pdf#page=" + (i ? 12 : 11)}
              >
                Public bodies <ArrowUpRight />
              </a>
            </div>
          );
        })}
      </div>
    </Sheet>
  );
}
export function CapsuleCompare({ compact = false }: { compact?: boolean }) {
  const [index, select] = useState(0);
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();
  const row = COMPARISON[index];
  const diff = variance(row.plan, row.actual)!;
  const total = variance(ALL_SPENDING.plan, ALL_SPENDING.actual)!;
  return (
    <div className="comparison">
      <div className="compare-focus" role="status">
        <div className="comparison-heading">
          <strong>{row.name}</strong>
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="What’s included in the comparison?"
          >
            <Info size={22} />
          </button>
        </div>
        <motion.div
          className="comparison-readout"
          key={row.name}
          initial={reduce ? false : { opacity: 0.65, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18 }}
        >
          <StatPair
            first={{
              label: "Reported spending",
              figure: <Money value={row.actual} decimals={1} unit="m" />,
            }}
            second={{
              label: "Original plan",
              figure: <Money value={row.plan} decimals={1} unit="m" />,
            }}
            value={row.actual}
            against={row.plan}
          />
          <div className="comparison-change">
            {differenceText(diff.amount)}
            {diff.percent !== null && diff.amount !== 0 && (
              <span>
                {diff.percent > 0 ? "+" : ""}
                {diff.percent.toFixed(2)}%
              </span>
            )}
          </div>
        </motion.div>
      </div>
      <p className="comparison-key">
        Line = plan <span /> Colour = spending <span /> Amber = over plan
      </p>
      <CapsuleColumns
        rows={COMPARISON}
        selected={row.name}
        onSelect={(name) => select(COMPARISON.findIndex((r) => r.name === name))}
      />
      {!compact && (
        <div className="national-result">
          <p>
            <strong>All spending</strong> · {millions(ALL_SPENDING.actual)} against{" "}
            {millions(ALL_SPENDING.plan)} planned.
          </p>
          <p>
            That’s {differenceText(total.amount)} ({total.percent}%). The original plan includes a
            R5 billion reserve.
          </p>
          <button type="button" onClick={() => setOpen(true)}>
            Compare the two reports <ArrowUpRight />
          </button>
        </div>
      )}
      <Scope open={open} close={() => setOpen(false)} />
    </div>
  );
}
