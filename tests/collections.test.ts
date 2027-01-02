import { test } from "node:test";
import assert from "node:assert/strict";
import national from "../packages/finance/national.json" with { type: "json" };
import { assessmentCoverage, taxMix } from "../packages/finance/collections.ts";
import { provinces, revenue } from "../packages/finance/index.ts";

// Independent Table 1.5 transcription in print order, R million. Last column is derived.
const samples = [
  ["2009/10", 205145, 134883, 147941, 598705, 110736],
  ["2013/14", 309931, 177460, 237667, 900015, 174957],
  ["2017/18", 460953, 217412, 297998, 1216464, 240101],
  ["2021/22", 553951, 320447, 390895, 1563754, 298461],
  ["2025/26", 790619, 345432, 500587, 2010340, 373702],
] as const;
test("Table 1.5 collection totals, four-year annualised growth and remaining taxes", () => {
  assert.equal(national.tax.history.length, samples.length);
  samples.forEach(([year, pit, cit, vat, total, other], i) => {
    const values = [pit, vat, cit, other];
    assert.deepEqual(taxMix(total, pit, cit, vat), values);
    assert.deepEqual(national.tax.history[i], { year, total, values });
    if (i)
      assert.equal(
        +((Math.pow(total / samples[i - 1][4], 1 / 4) - 1) * 100).toFixed(1),
        [0, 10.7, 7.8, 6.5, 6.5][i],
      );
  });
  assert.deepEqual(
    revenue.map((r) => r[1]),
    national.tax.history.at(-1)?.values,
  );
  assert.throws(() => taxMix(10, 4, 3, 4));
  assert.throws(() => taxMix(10, NaN, 3, 2));
});
test("2025 residence totals and assessed population use separate denominators", () => {
  const amounts = {
    "Eastern Cape": 39592,
    "Free State": 21367,
    Gauteng: 283327,
    "KwaZulu-Natal": 77821,
    Limpopo: 30096,
    Mpumalanga: 33730,
    "North West": 27629,
    "Northern Cape": 10885,
    "Western Cape": 116984,
  };
  assert.deepEqual(Object.fromEntries(provinces), amounts);
  assert.deepEqual(national.tax.assessed, Object.values(amounts));
  assert.equal(national.tax.assessmentTotal, 641431);
  assert.equal(
    national.tax.assessed.reduce((a, b) => a + b),
    641431,
  );
  assert.equal(((283327 / 641431) * 100).toFixed(1), "44.2");
  assert.equal(
    ((assessmentCoverage.assessed / assessmentCoverage.expected) * 100).toFixed(1),
    "86.4",
  );
});
