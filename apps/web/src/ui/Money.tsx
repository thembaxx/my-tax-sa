import { cx } from "../lib/format";

type MoneyProps = {
  value: number;
  decimals?: number;
  unit?: string;
  className?: string;
  label?: string;
};

export function Money({ value, decimals = 2, unit = "", className, label }: MoneyProps) {
  const negative = value < 0;
  const fixed = Math.abs(value).toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  const [integer, fraction] = fixed.split(".");
  const joiner = unit === "m" || unit === "bn" ? "" : " ";
  return (
    <span className={cx("money", className)} aria-label={label}>
      {negative && <span className="money-sign">−</span>}
      <span className="currency">R</span>
      <span className="integer">{integer}</span>
      {decimals > 0 && fraction !== undefined && <span className="fraction">.{fraction}</span>}
      {unit && (
        <span className="unit">
          {joiner}
          {unit}
        </span>
      )}
    </span>
  );
}
