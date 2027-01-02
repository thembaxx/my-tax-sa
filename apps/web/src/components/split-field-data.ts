import type { SplitRow } from "./split-types";
export const SPLIT_COLS = 10;
type Piece = { category: number; offset: number; width: number };
// The printed components may differ from the total by R0.1bn. Scale area only,
// leaving the official denominator intact for the monetary readouts.
export function buildTileMap(rows: SplitRow[]): Piece[][] {
  const units = rows.map((row) => Math.round(row.value * 10));
  const sum = units.reduce((a, b) => a + b, 0);
  if (!sum || units.some((n) => !Number.isSafeInteger(n) || n < 0))
    throw new RangeError("Invalid tile weights");
  const tiles: Piece[][] = Array.from({ length: 100 }, () => []);
  let start = 0;
  units.forEach((weight, category) => {
    const end = start + weight * 100;
    while (start < end) {
      const tile = Math.floor(start / sum);
      const next = Math.min((tile + 1) * sum, end);
      tiles[tile].push({ category, offset: (start % sum) / sum, width: (next - start) / sum });
      start = next;
    }
  });
  return tiles;
}
