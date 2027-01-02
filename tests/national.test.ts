import { test } from "node:test";
import assert from "node:assert/strict";
import { plan, collections, projects } from "../apps/workers/national.mjs";
import national from "../packages/finance/national.json" with { type: "json" };
import { budget, years, provinces } from "../packages/finance/index.ts";
test("Budget parser checks units, duplicates, four periods and cross-footing", () => {
  const table =
    "CONSOLIDATED GOVERNMENT EXPENDITURE BY FUNCTION R billion 2025/26 2026/27 2027/28 2028/29 Revised estimate " +
    [
      "Learning and culture",
      "Social development",
      "Debt-service costs",
      "Health",
      "Community development",
      "Economic development",
      "Peace and security",
      "General public services",
      "Payments for financial assets",
      "Contingency reserve",
    ]
      .map(
        (label, i) =>
          label + " " + national.budget.values[i].map((v) => (v ? v.toFixed(1) : "–")).join(" "),
      )
      .join(" ") +
    " Consolidated expenditure 2 578.9 2 669.7 2 768.1 2 893.4 3.9% BUDGET FRAMEWORK";
  assert.deepEqual(plan(table), national.budget);
  for (const bad of [
    table.replace("R billion", "R million"),
    table.replace("Health", "Health Health"),
    table.replace("527.2", "567.2"),
    table.replace("310.4", "–"),
  ])
    assert.throws(() => plan(bad));
});
test("SARS nominal collections and residence stay separate", () => {
  const fmt = (n: number) => n.toLocaleString("en-US").replaceAll(",", " ");
  const first =
    "Table 1.5: Nominal Tax Collections, R million Indiv iduals Companies Value -added Tax CAGR 1 Tax Revenue " +
    national.tax.history
      .map(
        ({ year, values: v, total }, i) =>
          year + " " + [v[0], v[2], v[1], total].map((n) => fmt(n) + (i ? " 2.1%" : "")).join(" "),
      )
      .join(" ");
  const second = [
    "Table 2.10: Assessed individual taxpayers by province, 2024 - 2025 (based on taxpayers’ residence)",
    ...[...provinces, ["Total", 641431] as const].map(
      ([name, n]) =>
        name +
        " 111 222 111 222 111 222 111 222 " +
        (name === "Total" ? "8 715 336" : "111 222") +
        " 111 222 " +
        fmt(n) +
        " 100 200",
    ),
  ].join("\n");
  assert.deepEqual(collections(first, second), national.tax);
  assert.throws(() => collections(first.replace("2025/26", "2023/24"), second));
  assert.throws(() => collections(first, second.replace("Gauteng", "Limpopo")));
  assert.throws(() => collections(first, second.replace("641 431", "641 000")));
});
test("Infrastructure requires full rows, known stages and cost units", () => {
  const page = {
    text: "2026 BUDGET REVIEW Table D.8 Other major public-sector infrastructure projects",
    items: national.projects.flatMap(({ name, stage, millions }, i) =>
      [name, stage, "R" + millions / 1000 + " billion"].map((str, j) => ({
        str,
        transform: [0, 0, 0, 0, [102, 215, 482][j], 690 - i * 30],
      })),
    ),
  };
  assert.deepEqual(projects(page), national.projects);
  page.items[1].str = "Unknown";
  assert.throws(() => projects(page));
  page.items.pop();
  assert.throws(() => projects(page));
});

test("F01: Highlights matches the year columns printed in Review tables 5.3 and 5.4", () => {
  // PDF pages 72-73. Flattened extraction can swap the first two columns.
  const millions = [21576, 10779, 9171, 11462];
  assert.equal(years[1], "2026/27 original plan");
  for (const source of [undefined, national.budget]) {
    const row = budget(1, source).find(({ name }) => name === "Financial asset payments");
    assert.ok(row);
    assert.deepEqual(
      row.values,
      millions.map((m) => Math.round(m / 100) / 10),
    );
    assert.equal(row.value, 10.8);
    assert.equal((100 * row.fraction).toFixed(2), "0.40");
  }
});
