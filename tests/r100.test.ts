import { test } from "node:test";
import assert from "node:assert/strict";
import { budget, years, illustrativeShare } from "../packages/finance/index.ts";
import national from "../packages/finance/national.json" with { type: "json" };
import { buildTileMap } from "../apps/web/src/components/split-field-data.ts";

// Treasury 2026 Budget Highlights p.1, expenditure by function, in printed order.
// The colour key is editorial. Column values are R billion, before any rounding to cents.
const reference = [
  ["Learning and culture", "#FFEE66", 514.3, 527.2, 552.2, 568.7],
  ["Health", "#FF5CA8", 295.4, 310.4, 323.9, 334.3],
  ["Social development", "#FFAD87", 412.2, 446.6, 452.9, 466.4],
  ["Community development", "#A78BFA", 291, 294.3, 308.9, 326.8],
  ["Economic development", "#2E7BFF", 269.1, 283.9, 290.6, 319.1],
  ["Peace and security", "#5CE1FF", 268.2, 274.6, 282.3, 291.2],
  ["General public services", "#7DFFB3", 86.5, 84.4, 86.2, 89.1],
  ["Financial asset payments", "#F59E0B", 21.6, 10.8, 9.2, 11.5],
  ["Debt-service costs", "#FF5A2C", 420.6, 432.4, 451.4, 469.3],
  ["Contingency reserve", "#FB7185", 0, 5, 10.6, 17],
] as const;
const published = [2578.9, 2669.7, 2768.1, 2893.4];
const summed = [2578.9, 2669.6, 2768.2, 2893.4];
test("Highlights columns, categories, component rounding and colours", () => {
  assert.deepEqual(national.budget.totals, published);
  assert.deepEqual(
    years.map((y) => y.split(" ")[0]),
    ["2025/26", "2026/27", "2027/28", "2028/29"],
  );
  for (const plan of [national.budget, undefined])
    for (const [y, total] of published.entries()) {
      const rows = budget(y, plan);
      assert.equal(new Set(rows.map((r) => r.color)).size, 10);
      assert.equal(
        rows.reduce((a, r) => a + Math.round(10 * r.value), 0),
        Math.round(10 * summed[y]),
      );
      for (const [name, color, ...values] of reference) {
        const row = rows.find((r) => r.name === name)!;
        assert.equal(row.value, values[y]);
        assert.equal(row.color, color);
        assert.equal(row.fraction, values[y] / total);
      }
    }
});
test("A tile can be split, preserving even the smallest nonzero share", () => {
  for (const y of published.keys()) {
    const rows = budget(y, national.budget);
    const map = buildTileMap(rows);
    assert.equal(map.length, 100);
    const areas = rows.map(() => 0);
    for (const tile of map) {
      let end = 0;
      for (const piece of tile) {
        assert(Math.abs(piece.offset - end) < 1e-9);
        assert(piece.width > 0);
        areas[piece.category] += piece.width;
        end += piece.width;
      }
      assert(Math.abs(end - 1) < 1e-9);
    }
    rows.forEach((r, i) => assert(Math.abs(areas[i] - (100 * r.value) / summed[y]) < 1e-8));
  }
});

test("Personal illustrations use the published denominator, including tiny and large PAYE", () => {
  for (const [year, total] of published.entries())
    for (const [name, , ...values] of reference) {
      const row = budget(year, national.budget).find((r) => r.name === name)!;
      for (const cents of [0, 1, 3, 10000, 123456, 99999999999999]) {
        const raw = BigInt(cents) * BigInt(Math.round(values[year] * 10));
        const divisor = BigInt(Math.round(total * 10));
        const expected = raw / divisor + ((raw % divisor) * 2n >= divisor ? 1n : 0n);
        assert.equal(illustrativeShare(cents / 100, row), Number(expected) / 100);
      }
    }
  assert.equal(illustrativeShare(0.01, { value: 1, total: 2 }), 0.01);
  assert.throws(() => illustrativeShare(100, { value: 0, total: 0 }));
});
