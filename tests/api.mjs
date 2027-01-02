import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
const pw = randomUUID();
const s = spawn(process.execPath, ["apps/api/server.mjs"], {
  env: {
    ...process.env,
    PG_DIR: "memory://",
    DATABASE_URL: "",
    AUTO_IMPORT: "off",
    PORT: "4416",
    ADMIN_PASSWORD: pw,
  },
  stdio: "inherit",
});
try {
  const get = (path, opts) => fetch("http://127.0.0.1:4416" + path, opts);
  const deadline = Date.now() + 180_000;
  for (;;) {
    if (s.exitCode !== null) throw Error("API stopped before startup");
    if (Date.now() > deadline) throw Error("API did not start within three minutes");
    try {
      await get("/health");
      break;
    } catch {
      await new Promise((r) => setTimeout(r, 200));
    }
  }
  assert.equal((await get("/admin")).status, 401);
  assert.equal(
    (
      await get("/admin", {
        headers: {
          Authorization: "Basic " + Buffer.from("owner:" + pw).toString("base64"),
        },
      })
    ).status,
    200,
  );
  assert.equal(
    (await (await get("/api/v1/release")).json()).detail["3100"].values.CPT,
    17201029675,
  );
  const { national, reports } = await (await get("/api/v1/release")).json();
  assert.equal(national.tax.history.at(-1).total, 2010340);
  assert.equal(national.contracts.length, 14);
  assert.equal(national.comparison[0].actual, 2389810.6);
  assert.equal(national.projects.length, 14);
  assert.equal(national.budget.values[3][1], 310.4);
  assert.equal(reports.projects.id.length, 64);
  const records = await (await get("/api/v1/municipalities")).json();
  assert.equal(records.rows.length, 246);
  assert.equal(records.rows.find((r) => r.id === "CPT").total, 58313923784);
  assert.equal((await (await get("/api/v1/plan")).json()).budget.length, 10);
  console.log("API and admin checks passed");
} finally {
  s.kill();
}
