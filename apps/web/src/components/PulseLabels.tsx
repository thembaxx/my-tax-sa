import { cx } from "../lib/format";

export function formatPulseValue(value: number) {
  return (
    "R" +
    value.toLocaleString("en-US", {
      minimumFractionDigits: value < 10000 ? 1 : 0,
      maximumFractionDigits: value < 10000 ? 1 : 0,
    })
  );
}

/** Short axis label so nearby periods never collide on narrow screens. */
export function formatPulseAxis(value: number) {
  if (Math.abs(value) >= 1e6) return `R${(value / 1e6).toFixed(2)}tn`;
  if (Math.abs(value) >= 1000) return `R${Math.round(value / 1000).toLocaleString("en-US")}bn`;
  return formatPulseValue(value);
}

type PulseLabelsProps = {
  points: { label: string; value: number }[];
  a: number;
  b: number;
  last: number;
  pct: (index: number) => number;
};

export function PulseLabels({ points, a, b, last, pct }: PulseLabelsProps) {
  return (
    <div className="pulse-labels" aria-hidden>
      {points.map((point, index) => (
        <span
          key={point.label}
          className={cx(
            "pulse-label",
            index === 0 && "is-first",
            index === last && "is-last",
            index >= a && index <= b && "is-lit",
          )}
          style={index === 0 || index === last ? undefined : { left: `${pct(index)}%` }}
        >
          <span>{point.label}</span>
          <span className="mono">{formatPulseAxis(point.value)}</span>
        </span>
      ))}
    </div>
  );
}
