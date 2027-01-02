import { useId, type KeyboardEvent } from "react";
import { motion } from "motion/react";
import { useCategoryStrip } from "../lib/useCategoryStrip";
import { SPRING } from "../lib/motion";
import { cx, formatMoney } from "../lib/format";
import type { SplitRow } from "./split-types";

/** Category chips shared by the landing field and Spending. The highlight slides between chips. */
export function CategoryStrip({
  rows,
  active,
  onChange,
  tracks = false,
}: {
  rows: SplitRow[];
  active: number;
  onChange: (index: number) => void;
  tracks?: boolean;
}) {
  const id = useId();
  const strip = useCategoryStrip(active);
  const peak = Math.max(...rows.map((row) => row.fraction));

  // One tab stop for the whole strip; arrows move the highlight between chips.
  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const last = rows.length - 1;
    const next =
      event.key === "ArrowRight" || event.key === "ArrowDown"
        ? Math.min(last, index + 1)
        : event.key === "ArrowLeft" || event.key === "ArrowUp"
          ? Math.max(0, index - 1)
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? last
              : null;
    if (next === null) return;
    event.preventDefault();
    onChange(next);
    (strip.current?.children[next] as HTMLElement | undefined)?.focus();
  }

  return (
    <motion.div
      ref={strip}
      layoutScroll
      className="scrubber"
      role="group"
      aria-label="Choose a spending category"
    >
      {rows.map((row, index) => (
        <button
          key={row.name}
          type="button"
          className={cx("scrub-chip", index === active && "is-active")}
          aria-pressed={index === active}
          aria-label={`${row.name} ${formatMoney(row.fraction * 100)}`}
          tabIndex={index === active ? 0 : -1}
          onKeyDown={(event) => onKeyDown(event, index)}
          onClick={() => onChange(index)}
        >
          {index === active && (
            <motion.span
              className="scrub-thumb"
              layoutId={`chip-${id}`}
              transition={SPRING}
              aria-hidden
            />
          )}
          <span className="scrub-dot" style={{ background: row.color }} aria-hidden />
          <span className="scrub-name">{row.name}</span>{" "}
          {tracks && (
            <span className="share-track" aria-hidden>
              <motion.span
                initial={false}
                animate={{ width: `${(row.fraction / peak) * 100}%` }}
                transition={SPRING}
                style={{ background: row.color }}
              />
            </span>
          )}
          <span className="scrub-value">{formatMoney(row.fraction * 100)}</span>
        </button>
      ))}
    </motion.div>
  );
}
