import assert from "node:assert/strict";
import { test } from "node:test";
import national from "../packages/finance/national.json" with { type: "json" };
import { variance, table8 } from "../packages/finance/comparison.ts";

// Manual transcription in Table 8 print order. 2024 Review p.217 column 2024/25
// and 2026 Review p.210 outcome column 2024/25. All amounts in R million.
const reference = [
  ["General public services", 496051.6, 517054.1],
  ["Defence", 53086.2, 52637.1],
  ["Public order and safety", 183230.2, 182434.4],
  ["Economic affairs", 235614.9, 238435.2],
  ["Environmental protection", 15201.3, 15056],
  ["Housing and community amenities", 228736.7, 235377.6],
  ["Health", 267225.9, 267109.8],
  ["Recreation and culture", 14520.6, 14886.8],
  ["Education", 474866.7, 476906.9],
  ["Social protection", 395462.1, 389912.7],
] as const;
test("Table 8 matches both printed editions without assigning the reserve to a function", () => {
  const [total, ...rows] = national.comparison;
  assert.equal(rows.length, 10);
  for (const [name, plan, actual] of reference)
    assert.deepEqual(
      rows.find((r) => r.name === name),
      { name, plan, actual },
    );
  assert.deepEqual(total, { name: "All spending", plan: 2368996.1, actual: 2389810.6 });
  assert.equal(table8.planSubtotal, 2363996.1);
  assert.equal(table8.reserve, 5000);
  assert.equal(table8.planSubtotal + table8.reserve, total.plan);
  assert.equal(
    rows.reduce((s, r) => s + Math.round(r.plan * 10), 0),
    23639962,
  );
  assert.equal(
    rows.reduce((s, r) => s + Math.round(r.actual * 10), 0),
    23898106,
  );
  assert.deepEqual(variance(total.plan, total.actual), { amount: 20814.5, percent: 0.88 });
});
test("Variance keeps direction, rounds symmetrically, and distinguishes missing from zero", () => {
  assert.deepEqual(variance(0, 0), { amount: 0, percent: null });
  assert.deepEqual(variance(0, 20), { amount: 20, percent: null });
  assert.deepEqual(variance(100, 0), { amount: -100, percent: -100 });
  assert.deepEqual(variance(267225.9, 267109.8), { amount: -116.1, percent: -0.04 });
  assert.deepEqual(variance(800, 800.1), { amount: 0.1, percent: 0.01 });
  assert.deepEqual(variance(4000, 3999), { amount: -1, percent: -0.03 });
  assert.deepEqual(variance(4000, 4001), { amount: 1, percent: 0.03 });
  for (const bad of [undefined, null, NaN, Infinity, -1]) {
    assert.equal(variance(1, bad), null);
    assert.equal(variance(bad, 1), null);
  }
});
