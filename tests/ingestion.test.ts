import { feeds, runDue } from "../apps/workers/feeds.mjs";
import { test } from "node:test";
import assert from "node:assert/strict";
import { connect, seed, fingerprint } from "../apps/workers/store.mjs";
process.env.DATABASE_URL = "";
process.env.PG_DIR = "memory://";
test("complete releases, review, rejection and last good version", async () => {
  const db = await connect();
  try {
    const baseline = fingerprint(seed);
    const fixture = async (_url: string, key: string) => {
      const code = key.startsWith("20") ? "4400" : key;
      const cells = seed.municipal.rows.map(({ id, name, total }) => ({
        "demarcation.code": id,
        "demarcation.label": name,
        "item.code": code,
        "item.label": code === "4400" ? "Total Expenditure" : "Test",
        "amount.sum": key === "4400" ? total : (seed.detail[key].values[id] ?? null),
      }));
      return JSON.stringify({ cells, total_cell_count: cells.length });
    };
    assert.equal((await db.refresh(fixture)).result, "matched");
    const changed = async (u: string, k: string) => {
      const f = JSON.parse(await fixture(u, k));
      if (k === "4400") f.cells[0]["amount.sum"]++;
      return JSON.stringify(f);
    };
    const { id } = await db.refresh(changed);
    assert.notEqual(baseline, id);
    assert.equal((await db.current()).id, baseline);
    await db.approve(id);
    await assert.rejects(db.approve(baseline));
    for (const type of ["duplicate", "missing", "wrong code", "truncated"]) {
      await assert.rejects(
        db.refresh(async (u: string, k: string) => {
          const f = JSON.parse(await fixture(u, k));
          if (type === "duplicate") f.cells[1] = f.cells[0];
          if (type === "missing") {
            f.cells.pop();
            f.total_cell_count--;
          }
          if (type === "wrong code") f.cells[0]["item.code"] = "0";
          if (type === "truncated") f.cells.pop();
          return JSON.stringify(f);
        }),
      );
      assert.equal((await db.latest()).result, "failed");
      assert.equal((await db.current()).id, id);
    }
    const original = (await db.feeds.current("budget")).payload;
    const candidate = structuredClone(original);
    candidate.values[0][1] += 1;
    candidate.values[1][1] -= 1;
    const source = await feeds(db.query, async () => candidate);
    const changedBudget = await source.refresh("budget", async () => Buffer.from("test"));
    assert.equal(changedBudget.result, "review");
    assert.deepEqual((await db.feeds.read()).national.budget, original);
    await db.feeds.approve(changedBudget.id);
    assert.deepEqual((await db.feeds.read()).national.budget, candidate);
    await assert.rejects(db.feeds.approve(changedBudget.id));
    await assert.rejects(
      source.refresh("tax", async () => {
        throw Error("offline");
      }),
    );
    assert.equal((await db.feeds.latest("tax")).result, "failed");
    assert.equal((await db.feeds.read()).national.tax.history.length, 5);
    await assert.rejects(
      db.feeds.refresh("projects", async () => {
        throw Error("offline");
      }),
    );
    for (const name of ["comparison", "contracts"])
      await assert.rejects(db.feeds.refresh(name, async () => Buffer.from("bad")));
    assert.deepEqual(await runDue(db), []);
  } finally {
    await db.close();
  }
});
