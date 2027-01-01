import { cx } from "../lib/format";
import { usePrefs } from "../lib/prefs";

type MoneyProps = {
  value: number;
  decimals?: number;
  unit?: string;
  className?: string;
  label?: string;
};

function exactValue(value: number, unit: string) {
  if (unit === "m") return Math.round(value * 1_000_000);
  if (unit === "bn") return Math.round(value * 1_000_000_000);
  return value;
}

export function Money({ value, decimals = 2, unit = "", className, label }: MoneyProps) {
  const { numberFormat } = usePrefs();
  const exact = numberFormat === "exact" && (unit === "m" || unit === "bn");
  const shownValue = exact ? exactValue(value, unit) : value;
  const shownDecimals = exact ? 0 : decimals;
  const shownUnit = exact ? "" : unit;
  const negative = shownValue < 0;
  const fixed = Math.abs(shownValue).toLocaleString("en-US", {
    minimumFractionDigits: shownDecimals,
    maximumFractionDigits: shownDecimals,
  });
  const [integer, fraction] = fixed.split(".");
  const joiner = shownUnit === "m" || shownUnit === "bn" ? "" : " ";
  return (
    <span className={cx("money", className)} aria-label={label}>
      {negative && <span className="money-sign">−</span>}
      <span className="currency">R</span>
      <span className="integer">{integer}</span>
      {shownDecimals > 0 && fraction !== undefined && <span className="fraction">.{fraction}</span>}
      {shownUnit && (
        <span className="unit">
          {joiner}
          {shownUnit}
        </span>
      )}
    </span>
  );
}
