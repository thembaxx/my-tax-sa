import { test } from "node:test";
import assert from "node:assert/strict";
import { payroll, budget, totals, revenue, provinces } from "../packages/finance/index.ts";
test("published totals and rounding", () => {
  totals.forEach((t, i) =>
    assert.ok(Math.abs(budget(i).reduce((n, r) => n + r.value, 0) - t) < 0.3),
  );
  assert.equal(
    revenue.reduce((a, b) => a + b[1], 0),
    2010340,
  );
  assert.equal(
    provinces.reduce((a, b) => a + b[1], 0),
    641431,
  );
  assert.equal((budget()[3].fraction * 100).toFixed(2), "11.63");
});
test("tax and employer examples", () => {
  const p = payroll(25000, 0, 0, 0, true);
  assert.equal(p.net, 21441.88);
  assert.equal(p.cost, 25427.12);
  assert.equal(p.paye, 3381);
  assert.equal(payroll(25000, 0, 0, 3).paye, 2375);
  assert.equal(payroll(8250).paye, 0);
  assert.equal(payroll(10000, 1).paye, 0);
  assert.equal(payroll(0).net, 0);
  assert.equal(payroll(30000, 0, 5000).paye, 3381);
  assert.throws(() => payroll(-5));
});
test("rate boundaries", () =>
  [245100, 383100, 530200, 695800, 887000, 1878600].forEach((n, i) => {
    assert.equal(payroll((n + 1) / 12).rate, [26, 31, 36, 39, 41, 45][i]);
    assert.ok(Math.abs(payroll((n + 1) / 12).paye - payroll(n / 12).paye) < 0.06);
  }));
import { salaryText } from "../packages/finance/index.ts";
test("South African salary formatting", () => {
  assert.equal(salaryText("R 25 000,25"), "25000.25");
  assert.equal(salaryText("25,000.25"), "25000.25");
  assert.equal(salaryText("-200"), null);
  assert.equal(salaryText("1.2.3"), null);
});
test("age rebates, UIF ceiling, pension cap and credit floor", () => {
  assert.equal(payroll(12847.5, 2).paye, 0);
  assert.equal(payroll(17712).uif, 177.12);
  assert.equal(payroll(12000).uif, 120);
  assert.equal(payroll(1000000, 0, 80000).taxable, 11570000);
  assert.equal(payroll(10000, 0, 0, 2).paye, 0);
  assert.throws(() => payroll(1000, 0, 1500));
});
