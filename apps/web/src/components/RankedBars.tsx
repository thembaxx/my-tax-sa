import type { CSSProperties } from "react";
import { motion, useReducedMotion } from "motion/react";
import { niceTicks } from "../lib/scale";
import { SPRING } from "../lib/motion";
import { cx } from "../lib/format";

export type RankedRow = { name: string; color: string; value: number; text: string };

/**
 * Horizontal capsules on a zero-based axis. Width is always the true proportion,
 * so very small values stay thin instead of being padded out to a full pill.
 */
export function RankedBars({
  rows,
  label,
  tickText,
  selected,
  onSelect,
}: {
  rows: RankedRow[];
  label: string;
  tickText: (value: number) => string;
  selected?: string;
  onSelect?: (name: string) => void;
}) {
  const reduce = useReducedMotion();
  const max = Math.max(...rows.map((row) => row.value), 0);
  const ticks = niceTicks(max);
  const at = (value: number) => (max ? (value / max) * 100 : 0);

  return (
    <div className="bars">
      <div className="bars-grid" aria-hidden>
        {ticks.map((tick) => (
          <span key={tick} style={{ left: `${at(tick)}%` }}>
            <em>{tickText(tick)}</em>
          </span>
        ))}
      </div>
      <ol className="bars-list" aria-label={label}>
        {rows.map((row, index) => {
          const width = at(row.value);
          const inside = width > 70;
          const content = (
            <>
              <span className="bar-name">{row.name}</span>
              <span className="bar-plot">
                <motion.span
                  className="bar-fill"
                  initial={reduce ? false : { width: 0 }}
                  whileInView={{ width: `${width}%` }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={reduce ? { duration: 0 } : { ...SPRING, delay: index * 0.035 }}
                >
                  {inside && <b>{row.text}</b>}
                </motion.span>
                {!inside && <b>{row.text}</b>}
              </span>
            </>
          );
          const style = { "--c": row.color } as CSSProperties;
          return (
            <li key={row.name} style={style}>
              {onSelect ? (
                <button
                  type="button"
                  className={cx("bar-row", row.name === selected && "is-selected")}
                  aria-pressed={row.name === selected}
                  aria-label={`${row.name}, ${row.text}`}
                  onClick={() => onSelect(row.name)}
                >
                  {content}
                </button>
              ) : (
                <div className="bar-row">{content}</div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
