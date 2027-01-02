import test from "node:test";
import assert from "node:assert/strict";
import { niceTicks, shortMillions } from "../apps/web/src/lib/scale.ts";

test("Axis ticks are round, start at zero and never pass the largest value", () => {
  assert.deepEqual(niceTicks(2010340), [0, 1000000, 2000000]);
  assert.deepEqual(niceTicks(19.75), [0, 5, 10, 15]);
  assert.deepEqual(niceTicks(100), [0, 25, 50, 75, 100]);
  for (const empty of [0, -4, Number.NaN, Number.POSITIVE_INFINITY])
    assert.deepEqual(niceTicks(empty), [0]);
});

test("Short labels keep the unit of a rand-million figure", () => {
  assert.equal(shortMillions(0), "R0");
  assert.equal(shortMillions(480), "R480m");
  assert.equal(shortMillions(283327), "R283.3bn");
  assert.equal(shortMillions(200000, 0), "R200bn");
  assert.equal(shortMillions(2010340), "R2.0tn");
  assert.equal(shortMillions(1000000, 0), "R1.0tn");
});
