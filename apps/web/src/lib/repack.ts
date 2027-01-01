import { revenue } from "../data";

export type RepackKey = "income" | "vat" | "other";

export type RepackBucket = {
  key: RepackKey;
  name: string;
  color: string;
  value: number;
};

export const REPACK_BUCKETS: RepackBucket[] = [
  { key: "income", name: "Income tax", color: "#7DFFB3", value: revenue[0][1] },
  { key: "vat", name: "VAT", color: "#2E7BFF", value: revenue[1][1] },
  {
    key: "other",
    name: "Fuel/Other levies",
    color: "#F59E0B",
    value: revenue[2][1] + revenue[3][1],
  },
];

/** Weights start as the rounded SARS 2025/26 mix (income, VAT, corporate + other). */
export const REPACK_DEFAULT: Record<RepackKey, number> = {
  income: 39,
  vat: 25,
  other: 36,
};

export const REPACK_KEYS = REPACK_BUCKETS.map((bucket) => bucket.key);

export function repackShares(weights: Record<RepackKey, number>) {
  const safe = REPACK_KEYS.map((key) => Math.max(0, Number(weights[key]) || 0));
  const sum = safe.reduce((total, value) => total + value, 0);
  const shares = safe.map((value) => (sum > 0 ? value / sum : 1 / safe.length));
  const raw = shares.map((share) => share * 100);
  const counts = raw.map(Math.floor);
  const order = raw
    .map((value, index) => ({ index, remainder: value - Math.floor(value) }))
    .sort((a, b) => b.remainder - a.remainder);
  let remaining = 100 - counts.reduce((total, value) => total + value, 0);
  for (let i = 0; remaining > 0; i = (i + 1) % order.length) {
    counts[order[i].index] += 1;
    remaining -= 1;
  }
  return { shares, counts, tiles: buildTiles(counts) };
}

function buildTiles(counts: number[]) {
  return counts.flatMap((count, bucket) => Array.from({ length: count }, () => bucket)) as number[];
}
