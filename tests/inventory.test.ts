import { buildTileMap } from "../apps/web/src/components/split-field-data.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import records from "../docs/sources.json" with { type: "json" };
import national from "../packages/finance/national.json" with { type: "json" };
import local from "../apps/web/src/municipal.json" with { type: "json" };
import detail from "../apps/web/src/detail.json" with { type: "json" };
import { budget, revenue, provinces, rates } from "../packages/finance/index.ts";
import { sources } from "../apps/workers/national.mjs";

function canonical(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === "object")
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((k) => [k, canonical((value as Record<string, unknown>)[k])]),
    );
  return value;
}
const digest = (value: unknown) =>
  createHash("sha256")
    .update(JSON.stringify(canonical(value)))
    .digest("hex");
test("F02: national releases match the inventoried versions and exact queries", () => {
  for (const [key, entry] of Object.entries(records)) {
    assert.match(entry.sha256, /^[a-f0-9]{64}$/);
    assert.ok(Number.isFinite(Date.parse(entry.checked)));
    for (const url of [entry.url].flat()) assert.equal(new URL(url).protocol, "https:");
    if ("normalized" in entry) {
      const name = key as keyof typeof national;
      assert.equal(digest([name, national[name]]), entry.normalized, name);
      assert.deepEqual(entry.url, sources[name].url);
    }
  }
  assert.equal(
    Object.keys(national).length,
    Object.values(records).filter((e) => "normalized" in e).length,
  );
  assert.equal(records.payroll.url, rates);
  assert.deepEqual(
    revenue.map((t) => t[1]),
    national.tax.history.at(-1)?.values,
  );
  assert.deepEqual(
    provinces.map((t) => t[1]),
    national.tax.assessed,
  );
});
test("F02: municipal receipts bind the exact periods, item codes and amounts", () => {
  for (const [id, entry] of Object.entries(records)) {
    if (!/^\d{4}$/.test(id)) continue;
    const table = id === "4400" ? local : detail[id as keyof typeof detail];
    assert.equal(table.url, entry.url);
    const query = new URL(table.url).searchParams.get("cut")!;
    const year = id === "2023" || id === "2025" ? id : "2024";
    assert(query.includes("year:" + year));
    assert(query.includes('item.code:"' + (year === "2024" ? id : "4400") + '"'));
    assert.equal(digest("rows" in table ? table.rows : table.values), entry.sha256, id);
  }
  assert.equal(Object.keys(records).filter((k) => /^\d{4}$/.test(k)).length, 9);
});

test("F03: each budget displays 100 tiles and no tile for a zero amount", () => {
  for (const year of national.budget.totals.keys()) {
    const rows = budget(year, national.budget);
    const tiles = buildTileMap(rows);
    assert.equal(tiles.length, 100);
    assert(tiles.flat().every(({ category }) => rows[category].value > 0));
  }
});
