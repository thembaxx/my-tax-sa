import { test } from "node:test";
import assert from "node:assert/strict";
import { highlights, spendingQuestion } from "../packages/finance/editions.ts";
test("R100 edition order stays aligned to February Highlights", () => {
  assert.deepEqual(
    highlights.map((h) => h.label),
    ["2025/26 revised estimate", "2026/27 original plan", "2027/28 estimate", "2028/29 estimate"],
  );
  assert.equal(spendingQuestion("Health 2025 / 26 revised estimate", 1).index, 0);
  assert.equal(spendingQuestion("Health 2027/2028", 1).index, 2);
  assert.equal(spendingQuestion("Health", 3).index, 3);
});
test("Ask never substitutes the selected plan for a different year or stage", () => {
  for (const q of [
    "Health in 2024/25",
    "Health in 2030/31",
    "Health 2025-26 actual",
    "2025/26 original plan",
    "2026/27 revised",
    "actual spending",
    "2027/28 and 2026/27",
    "October adjustments",
    "latest budget",
    "Health 2026/27 outcome",
  ]) {
    const answer = spendingQuestion(q, 1);
    assert.ok(answer.message, q);
    assert.equal(answer.index, undefined, q);
  }
});
