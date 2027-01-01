import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { DATA_COLORS, revenue } from "../data";
import { SPRING } from "../lib/motion";
import { cx } from "../lib/format";

const total = revenue.reduce((sum, [, value]) => sum + value, 0);
const max = Math.max(...revenue.map(([, value]) => value), 1);

/** Split the thousands so leading digits stay bright and trailing digits dim. */
function splitDigits(value: number) {
  const formatted = value.toLocaleString("en-US");
  const cut = Math.max(0, formatted.length - 3);
  return [formatted.slice(0, cut), formatted.slice(cut)] as const;
}

export function RevenueLollipops() {
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const [activeName, activeValue] = revenue[active] ?? revenue[0];
  const activeShare = (activeValue / total) * 100;
  const transition = reduce ? { duration: 0 } : SPRING;

  return (
    <div className="lollipops" data-testid="revenue-lollipops">
      <div className="lollipop-plot" role="group" aria-label="Tax receipts by source">
        {revenue.map(([name, value], index) => {
          const color = DATA_COLORS[index % DATA_COLORS.length];
          const share = (value / total) * 100;
          const height = (value / max) * 86;
          const selected = index === active;
          const [lead, tail] = splitDigits(value);
          return (
            <button
              key={name}
              type="button"
              className={cx("lollipop-col", selected && "is-selected")}
              style={{ ["--c" as string]: color }}
              aria-pressed={selected}
              aria-label={`${name}: R${value.toLocaleString("en-US")} million, ${share.toFixed(1)}% of collections`}
              onClick={() => setActive(index)}
            >
              <span className="lollipop-value" aria-hidden>
                <span className="figure-dim">R</span>
                {lead}
                <span className="figure-dim">
                  {tail}
                  <span className="lollipop-unit">m</span>
                </span>
              </span>
              <span className="lollipop-track" aria-hidden>
                <motion.span
                  className="lollipop-stem"
                  initial={reduce ? false : { height: 0 }}
                  animate={{ height: `${height}%` }}
                  transition={{ ...transition, delay: reduce ? 0 : index * 0.06 }}
                />
                <motion.span
                  className="lollipop-head"
                  style={{ ["--size" as string]: `${12 + Math.sqrt(height / 86) * 11}px` }}
                  initial={reduce ? false : { bottom: 0, opacity: 0 }}
                  animate={{ bottom: `${height}%`, opacity: 1 }}
                  transition={{ ...transition, delay: reduce ? 0 : 0.05 + index * 0.06 }}
                />
              </span>
              <span className="lollipop-name" aria-hidden>
                {name}
              </span>
              <span className="lollipop-share" aria-hidden>
                {share.toFixed(1)}%
              </span>
            </button>
          );
        })}
      </div>

      <div className="lollipop-summary">
        <p className="lollipop-big" aria-hidden>
          {activeShare.toFixed(1)}
          <small>%</small>
        </p>
        <p className="lollipop-copy">
          <strong>{activeName}</strong> contributes {activeShare.toFixed(1)}% of every R100 SARS
          collected in 2025/26.
        </p>
      </div>
    </div>
  );
}
