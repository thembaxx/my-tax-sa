import { useRelease } from "./release";
import { motion } from "motion/react";
import { years, money, budget, provinces } from "../../../packages/finance";
import { useState } from "react";
export function Columns({
  values,
  color,
  selected,
  choose,
}: {
  values: readonly number[];
  color: string;
  selected: number;
  choose: (i: number) => void;
}) {
  const max = Math.max(...values);
  return (
    <div className="box pad">
      <div className="flex items-center justify-between mb-4">
        <strong className="figure">{money(values[selected], 1)} bn</strong>
        <small>{years[selected].split(" ").slice(1).join(" ")}</small>
      </div>
      <div className="columns">
        {values.map((n, i) => (
          <button
            key={i}
            onClick={() => choose(i)}
            aria-label={years[i] + ", " + money(n, 1) + " billion"}
            aria-pressed={i === selected}
          >
            <div className="tube">
              <motion.div
                className="pillbar"
                style={{ height: (n / max) * 100 + "%", backgroundColor: color, originY: 1 }}
                initial={{ scaleY: 0.85 }}
                whileInView={{ scaleY: 1 }}
                viewport={{ once: true }}
                transition={{ type: "spring", bounce: 0.08, duration: 0.6, delay: i * 0.07 }}
              >
                {n / max > 0.45 && <b>{money(n, 1)}</b>}
              </motion.div>
              {n / max <= 0.45 && <span className="tiny">{money(n, 1)}</span>}
            </div>
            <span>{years[i].slice(0, 7)}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
export function ProvincialTax({ source }: { source: (name: string, n: number) => void }) {
  const { tax } = useRelease().national;
  const sorted = provinces
    .map(([name], i) => ({ name, i, n: tax.assessed[i] }))
    .sort((a, b) => b.n - a.n);
  const [current, select] = useState(0);
  const d = sorted[current];
  return (
    <div className="box pad">
      <button
        className="flex items-center justify-between w-full text-left"
        onClick={() => source(d.name, d.n)}
      >
        <span>
          {d.name}
          <strong className="figure block">{money(d.n / 1000)} bn</strong>
        </span>
        <span className="mono">{((d.n / tax.assessmentTotal) * 100).toFixed(1)}% ↗</span>
      </button>
      <div className="ranking mt-5">
        {sorted.map(({ i, name, n }, j) => (
          <button
            className="rank"
            key={name}
            aria-pressed={j === current}
            onClick={() => (j === current ? source(name, n) : select(j))}
          >
            <span>{name}</span>
            <span className="track">
              <motion.i
                style={{
                  width: (n / sorted[0].n) * 100 + "%",
                  backgroundColor: budget()[[1, 4, 0, 6, 7, 3, 2, 5, 8][i]].color,
                  originX: 0,
                }}
                initial={{ scaleX: 0.8 }}
                whileInView={{ scaleX: 1 }}
                transition={{ delay: j * 0.04, duration: 0.46 }}
                viewport={{ once: true }}
              />
            </span>
            <b>{money(n / 1000)}</b>
          </button>
        ))}
      </div>
      <small className="mt-3">R billion · Tap a province twice for its source.</small>
    </div>
  );
}
