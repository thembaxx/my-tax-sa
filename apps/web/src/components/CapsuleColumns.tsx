import { useId, useRef } from "react";
import { motion, useReducedMotion, type Variants } from "motion/react";
import { variance } from "../../../../packages/finance/comparison";
import { DATA_COLORS } from "../data";
import { cx } from "../lib/format";
import { SPRING } from "../lib/motion";
import { niceTicks, shortMillions } from "../lib/scale";

// Reveals each column from its base. Clipping leaves the measured heights untouched.
const RISE: Variants = {
  hidden: { clipPath: "inset(100% -12px -4px -12px)" },
  show: (index: number) => ({
    clipPath: "inset(-32px -12px -4px -12px)",
    transition: { duration: 0.6, delay: index * 0.04, ease: [0.22, 1, 0.36, 1] },
  }),
};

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

export function differenceText(amount: number) {
  return amount === 0
    ? "on plan"
    : millions(Math.abs(amount)) + (amount > 0 ? " over plan" : " under plan");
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
  const drag = useRef<{ x: number; left: number; active: boolean } | null>(null);
  const suppress = useRef(false);
  const id = useId();
  const reduce = useReducedMotion();
  const scale = Math.max(...rows.map((row) => Math.max(row.plan, row.actual)), 1);
  return (
    <motion.div
      className="capsule-chart"
      initial={reduce ? false : "hidden"}
      whileInView="show"
      viewport={{ once: true, amount: 0.2 }}
    >
      <div className="capsule-axis" aria-hidden>
        {niceTicks(scale).map((tick) => (
          <span key={tick} style={{ bottom: `${(tick / scale) * 100}%` }}>
            <em>{shortMillions(tick, 0)}</em>
          </span>
        ))}
      </div>
      <motion.div
        layoutScroll
        className="capsule-scroll"
        data-testid="capsules"
        onPointerDown={(e) => {
          suppress.current = false;
          if (e.pointerType === "mouse" && e.button === 0)
            drag.current = { x: e.clientX, left: e.currentTarget.scrollLeft, active: false };
        }}
        onPointerMove={(e) => {
          const start = drag.current,
            strip = e.currentTarget;
          if (!start || !e.buttons || strip.scrollWidth <= strip.clientWidth) return;
          const dx = e.clientX - start.x;
          if (!start.active && Math.abs(dx) > 5) {
            strip.setPointerCapture(e.pointerId);
            strip.dataset.dragging = "true";
            start.active = true;
            suppress.current = true;
          }
          if (start.active) strip.scrollLeft = start.left - dx;
        }}
        onPointerUp={(e) => {
          drag.current = null;
          delete e.currentTarget.dataset.dragging;
        }}
        onPointerCancel={(e) => {
          drag.current = null;
          delete e.currentTarget.dataset.dragging;
        }}
        onClickCapture={(e) => {
          if (suppress.current && e.detail) e.stopPropagation();
        }}
      >
        {rows.map((row, index) => {
          const color = DATA_COLORS[index % DATA_COLORS.length];
          const delta = variance(row.plan, row.actual)!.amount;
          const over = delta > 0;
          const isSelected = row.name === selected;
          const planPct = (row.plan / scale) * 100;
          const actualPct = (row.actual / scale) * 100;
          const inside = Math.min(planPct, actualPct) > 42;
          const deltaCopy = differenceText(delta);
          return (
            <button
              key={row.name}
              type="button"
              className={cx("capsule-col", isSelected && "is-selected", over && "is-over")}
              style={{ ["--c" as string]: color }}
              data-over={over}
              aria-pressed={isSelected}
              aria-label={`${shortMillions(row.actual)} ${row.name}: ${millions(row.actual)} actual against ${millions(row.plan)} budget, ${deltaCopy}`}
              onClick={() => onSelect(row.name)}
              onKeyDown={(e) => {
                const next = (
                  {
                    Home: 0,
                    End: rows.length - 1,
                    ArrowLeft: index - 1,
                    ArrowRight: index + 1,
                  } as Record<string, number>
                )[e.key];
                if (next === undefined || !rows[next]) return;
                e.preventDefault();
                const target = e.currentTarget.parentElement!.children[next] as HTMLButtonElement;
                target.focus({ preventScroll: true });
                target.scrollIntoView({ block: "nearest", inline: "center" });
                onSelect(rows[next].name);
              }}
            >
              {isSelected && (
                <motion.span
                  className="capsule-focus"
                  layoutId={`capsule-${id}`}
                  transition={SPRING}
                  aria-hidden
                />
              )}
              <motion.span className="capsule-track" aria-hidden custom={index} variants={RISE}>
                <span className="capsule-sleeve" style={{ height: planPct + "%" }} />
                <span
                  className="capsule-fill"
                  style={
                    {
                      height: actualPct + "%",
                      "--limit": (actualPct > 0 ? (100 * planPct) / actualPct : 100) + "%",
                    } as React.CSSProperties
                  }
                />
                <span className="capsule-plan" style={{ bottom: planPct + "%" }} />
                <span
                  className={cx("capsule-value", inside && "is-inside")}
                  style={
                    inside ? undefined : { bottom: `calc(${Math.max(planPct, actualPct)}% + 6px)` }
                  }
                >
                  {shortMillions(row.actual)}
                </span>
              </motion.span>{" "}
              <span className="capsule-name">{row.name}</span>
            </button>
          );
        })}
      </motion.div>
    </motion.div>
  );
}
