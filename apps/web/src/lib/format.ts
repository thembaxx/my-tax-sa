export function cx(...parts: (string | false | null | undefined)[]) {
  return parts.filter(Boolean).join(" ");
}

/** Alias kept for shadcn-style primitives. */
export const sx = cx;

export function formatMoney(value: number, decimals = 2) {
  return (
    "R" +
    value.toLocaleString("en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })
  );
}

export function formatCompact(value: number) {
  if (Math.abs(value) >= 1e9) return formatMoney(value / 1e9, 2) + " billion";
  if (Math.abs(value) >= 1e6) return formatMoney(value / 1e6, 2) + " million";
  return formatMoney(value, 0);
}

export function percent(value: number, decimals = 2) {
  return (
    (value * 100).toLocaleString("en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }) + "%"
  );
}

export function deltaPercent(plan: number, actual: number) {
  if (!plan) return "0.00%";
  return (
    (((actual - plan) / plan) * 100).toLocaleString("en-US", {
      signDisplay: "exceptZero",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }) + "%"
  );
}

export function share(value: number, total: number) {
  return total ? (value / total) * 100 : 0;
}
