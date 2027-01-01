import type { SplitRow } from "./split-types";

export const SPLIT_COLS = 10;

export function splitCounts(rows: SplitRow[]): number[] {
  const raw = rows.map((row) => Math.max(0, row.fraction) * 100);
  const counts = raw.map((value) => (value === 0 ? 0 : Math.max(1, Math.floor(value))));
  let diff = 100 - counts.reduce((sum, count) => sum + count, 0);
  const order = raw
    .map((value, index) => ({ index, remainder: value - Math.floor(value) }))
    .filter(({ index }) => raw[index] > 0)
    .sort((a, b) => b.remainder - a.remainder);
  for (const { index } of order) {
    if (diff <= 0) break;
    counts[index] += 1;
    diff -= 1;
  }
  const largestFirst = [...counts.keys()].sort((a, b) => counts[b] - counts[a]);
  for (const index of largestFirst) {
    if (diff >= 0) break;
    if (counts[index] > 1) {
      counts[index] -= 1;
      diff += 1;
    }
  }
  return counts;
}

export function buildTileMap(rows: SplitRow[]): number[] {
  return splitCounts(rows).flatMap((count, category) =>
    Array.from({ length: count }, () => category),
  );
}
