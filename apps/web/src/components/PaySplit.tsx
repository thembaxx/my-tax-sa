import { motion, useReducedMotion } from "motion/react";
import { SPRING } from "../lib/motion";
import { percent } from "../lib/format";

type Part = { name: string; value: number; color: string };

/** One capsule for the whole salary, divided by where each rand goes. */
export function PaySplit({ gross, parts }: { gross: number; parts: Part[] }) {
  const reduce = useReducedMotion();
  const shown = parts.filter((part) => part.value > 0);
  return (
    <div className="pay-split">
      <div className="pay-bar" aria-hidden>
        {shown.map((part) => (
          <motion.span
            key={part.name}
            style={{ background: part.color }}
            initial={reduce ? false : { width: 0 }}
            animate={{ width: `${(part.value / gross) * 100}%` }}
            transition={reduce ? { duration: 0 } : SPRING}
          />
        ))}
      </div>
      <ul className="pay-key">
        {shown.map((part) => (
          <li key={part.name}>
            <i style={{ background: part.color }} aria-hidden />
            {part.name}
            <b>{percent(part.value / gross, 1)}</b>
          </li>
        ))}
      </ul>
    </div>
  );
}
