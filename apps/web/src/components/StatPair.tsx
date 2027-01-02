import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { SPRING } from "../lib/motion";

/** Two large figures over one bar: bright is the amount, dim is what it is measured against. */
export function StatPair({
  first,
  second,
  value,
  against,
}: {
  first: { label: string; figure: ReactNode };
  second: { label: string; figure: ReactNode };
  value: number;
  against: number;
}) {
  const reduce = useReducedMotion();
  const max = Math.max(value, against, 1);
  const within = (Math.min(value, against) / max) * 100;
  const over = (Math.max(0, value - against) / max) * 100;
  const transition = reduce ? { duration: 0 } : SPRING;
  return (
    <div className="stat-pair">
      <div className="compare-figures">
        <div>
          <b>{first.figure}</b>
          <span>{first.label}</span>
        </div>
        <div className="is-dim">
          <b>{second.figure}</b>
          <span>{second.label}</span>
        </div>
      </div>
      <div className="stat-bar" aria-hidden>
        <motion.i initial={false} animate={{ width: `${within}%` }} transition={transition} />
        <motion.i
          className="is-over"
          initial={false}
          animate={{ width: `${over}%` }}
          transition={transition}
        />
      </div>
    </div>
  );
}
