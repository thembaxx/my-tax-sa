import { motion, useReducedMotion } from "motion/react";
import { DATA_COLORS } from "../data";
import { cx } from "../lib/format";
import { SPRING } from "../lib/motion";

export type ComparisonRow = {
  name: string;
  plan: number;
  actual: number;
};

export function millions(value: number) {
  return (
    "R" +
    value.toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) +
    "m"
  );
}

export function CapsuleColumns({
  rows,
  selected,
  onSelect,
}: {
  rows: ComparisonRow[];
  selected: string;
  onSelect: (name: string) => void;
}) {
  const reduce = useReducedMotion();
  const transition = reduce ? { duration: 0 } : SPRING;
  const scale = Math.max(...rows.map((row) => Math.max(row.plan, row.actual)), 1);
  return (
    <div className="capsule-scroll" data-testid="capsules">
      {rows.map((row, index) => {
        const color = DATA_COLORS[index % DATA_COLORS.length];
        const delta = row.actual - row.plan;
        const over = delta > 0.05;
        const isSelected = row.name === selected;
        const planPct = (row.plan / scale) * 100;
        const actualPct = (row.actual / scale) * 100;
        const [valueLead, valueTail] = millions(row.actual).split(".");
        const deltaCopy =
          Math.abs(delta) < 0.05
            ? "on plan"
            : `${millions(Math.abs(delta))} ${delta > 0 ? "over" : "under"} plan`;
        return (
          <button
            key={row.name}
            type="button"
            className={cx("capsule-col", isSelected && "is-selected", over && "is-over")}
            style={{ ["--c" as string]: color }}
            data-over={over}
            aria-pressed={isSelected}
            aria-label={`${row.name}: ${millions(row.actual)} actual against ${millions(row.plan)} budget, ${deltaCopy}`}
            onClick={() => onSelect(row.name)}
          >
            <span className="capsule-value">
              <span>{valueLead}</span>
              {valueTail !== undefined && <span className="figure-dim">.{valueTail}</span>}
            </span>
            <span className="capsule-track" aria-hidden>
              <motion.span
                className="capsule-sleeve"
                initial={reduce ? false : { scaleY: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                whileInView={{ scaleY: 1 }}
                style={{ transformOrigin: "bottom" }}
                animate={{ height: `${planPct}%` }}
                transition={transition}
              />
              <motion.span
                className="capsule-fill"
                initial={reduce ? false : { scaleY: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                whileInView={{ scaleY: 1 }}
                style={{ transformOrigin: "bottom" }}
                animate={{ height: `${actualPct}%` }}
                transition={transition}
              >
                {actualPct >= 40 && (
                  <span className="capsule-inside">
                    {Math.round(row.actual).toLocaleString("en-US")}
                  </span>
                )}
              </motion.span>
            </span>
            <span className="capsule-name">{row.name}</span>
          </button>
        );
      })}
    </div>
  );
}
