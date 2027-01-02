/** Round axis ticks from zero up to, and never past, the largest value. */
export function niceTicks(max: number, target = 4): number[] {
  if (!Number.isFinite(max) || max <= 0) return [0];
  const raw = max / target;
  const magnitude = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((n) => n * magnitude).find((n) => n >= raw) ?? raw;
  const count = Math.floor(max / step + 1e-9);
  return Array.from({ length: count + 1 }, (_, i) => i * step);
}

/** R million to a short axis or in-bar label. The exact figure stays in the readout. */
export function shortMillions(value: number, decimals = 1): string {
  if (Math.abs(value) >= 1e6) return `R${(value / 1e6).toFixed(Math.max(decimals, 1))}tn`;
  if (Math.abs(value) >= 1000) return `R${(value / 1000).toFixed(decimals)}bn`;
  return `R${value.toFixed(0)}${value === 0 ? "" : "m"}`;
}
