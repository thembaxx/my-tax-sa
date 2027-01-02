import { test } from "node:test";
import assert from "node:assert/strict";
import national from "../packages/finance/national.json" with { type: "json" };
import { contracts } from "../apps/workers/contracts.mjs";
import { compareTables } from "../apps/workers/comparison.mjs";
test("Treasury 2024/25 comparison reconciles including reserve", () => {
  const [total, ...rows] = national.comparison;
  assert.equal(total.plan, 2368996.1);
  assert.equal(total.actual, 2389810.6);
  const header = "Table 8 R million ";
  const plan =
    header +
    "Budget 2023/24 2024/25 2025/26 2026/27\n" +
    [
      ...rows,
      { name: "Subtotal: functional classification", plan: 2363996.1 },
      { name: "Contingency reserve", plan: 5000 },
      { ...total, name: "Total consolidated expenditure" },
    ]
      .map((r) => r.plan.toFixed(1).replace(/\B(?=(\d{3})+\.)/g, " ") + " 1.0 1.0 " + r.name)
      .join("\n");
  const outcome =
    header +
    "Outcome 2022/23 2023/24 2024/25 2025/26\n" +
    "Contingency reserve – – – –\n" +
    [
      ...rows,
      { ...total, name: "Subtotal: functional classification" },
      { ...total, name: "Total consolidated expenditure" },
    ]
      .map(
        (r) =>
          r.name + " 1.0 1.0 " + r.actual.toFixed(1).replace(/\B(?=(\d{3})+\.)/g, " ") + " 2.0",
      )
      .join("\n");
  assert.deepEqual(compareTables(plan, outcome), national.comparison);
  assert.throws(() => compareTables(plan.replace("2 363 996.1", "2 363 995.1"), outcome));
  assert.throws(() => compareTables(plan, outcome.replace("– – – –", "– – 0.1 –")));
  assert.throws(() => compareTables(plan, outcome.replace("Contingency reserve", "Missing")));
  assert.throws(() => compareTables(plan.replace("Defence", "Missing"), outcome));
  assert.throws(() => compareTables(plan, outcome.replace("Education", "Missing")));
  assert.throws(() => compareTables(plan.replace("5 000.0", "4 000.0"), outcome));
  assert.throws(() => compareTables(plan, outcome.replace("2024/25", "2025/26")));
});
test("Contracts retain distinct processes and ignore duplicate releases", () => {
  const files = [6, 7].map((m) => {
    const releases = Array.from({ length: 7 }, (_, i) => ({
      ocid: "ocds-9t57fa-" + m + i,
      id: "release" + i,
      date: "2026-0" + m + "-12",
      contracts: [{ id: "1", awardID: "2", value: { amount: i ? 100 : 0, currency: "ZAR" } }],
      awards: [{ id: "2", suppliers: [{ Name: " - " }], value: { currency: "ZAR", amount: 11 } }],
    }));
    return Buffer.from(
      JSON.stringify({
        Publisher: { Name: "National Treasury (South Africa)" },
        Releases: [...releases, ...releases, ...Array(1511).fill({})],
      }),
    );
  });
  const rows = contracts(files);
  assert.equal(rows.length, 14);
  assert(rows.every((r: { supplier: string; conflict: boolean }) => !r.supplier && r.conflict));
  assert.throws(() => contracts(files.slice(1)));
  assert.throws(() => contracts([Buffer.from("{}"), files[1]]));
});
