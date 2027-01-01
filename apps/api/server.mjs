import { runDue } from "../workers/feeds.mjs";
import Fastify from "fastify";
import { connect } from "../workers/store.mjs";
import { readFile } from "node:fs/promises";
import { timingSafeEqual, createHash } from "node:crypto";
import { budget, years, treasury } from "../../packages/finance/index.ts";
const vercel = process.env.VERCEL === "1";
if (vercel && !process.env.DATABASE_URL)
  console.error("Vercel API: DATABASE_URL is not set; embedded PGlite data is ephemeral.");
const db = await connect();
const app = Fastify({ logger: false });
app.get("/api/v1/municipalities", async () => (await db.current()).payload.municipal);
app.get("/api/v1/release", async () => {
  const { id, payload, approved } = await db.current();
  return { id, approved, ...payload, ...(await db.feeds.read()), check: await db.latest() };
});
if (vercel && process.env.AUTO_IMPORT !== "off")
  console.error(
    "Vercel API: in-process scheduled imports are disabled; use an external scheduler.",
  );
if (process.env.AUTO_IMPORT !== "off" && !vercel) {
  let busy = false;
  const tick = async () => {
    if (busy) return;
    busy = true;
    try {
      for (const row of await runDue(db)) console.log(row);
    } catch (e) {
      console.error("Treasury check failed", e.message);
    } finally {
      busy = false;
    }
  };
  setInterval(tick, 900000).unref();
  void tick();
}
app.get("/api/v1/plan", async () => {
  const { payload } = await db.feeds.current("budget");
  return { years, totals: payload.totals, budget: budget(1, payload), url: treasury };
});
app.get("/api/v1/reports", () => db.feeds.read());
app.get("/health", async () => {
  const { id, payload } = await db.current();
  return {
    ready: true,
    reports: (await db.feeds.read()).reports,
    digest: id,
    municipalities: payload.municipal.rows.length,
    check: await db.latest(),
  };
});
const hash = (v) => createHash("sha256").update(v).digest();
app.get("/admin", async (req, res) => {
  res.header("Cache-Control", "no-store");
  const password = process.env.ADMIN_PASSWORD;
  if (!password) return res.code(404).send();
  if (
    !timingSafeEqual(
      hash(req.headers.authorization || ""),
      hash("Basic " + Buffer.from("owner:" + password).toString("base64")),
    )
  )
    return res.header("WWW-Authenticate", 'Basic realm="Local review"').code(401).send();
  const active = await db.current();
  const release = { ...active.payload.municipal, digest: active.id };
  const files = (
    await db.query(
      "SELECT id FROM finance_versions WHERE approved IS NULL OR id=$1 ORDER BY imported DESC LIMIT 50",
      [active.id],
    )
  ).map((v) => v.id);
  const reports = await db.query(
    "SELECT id,name FROM report_versions WHERE approved IS NULL ORDER BY imported DESC LIMIT 50",
  );
  const template = await readFile("apps/admin/index.html", "utf8");
  return res.type("text/html").send(
    template
      .replace("RELEASE_ID", release.digest)
      .replace(
        "REPORTS",
        reports.map((r) => "<li>" + r.name + " · " + r.id + "</li>").join("") ||
          "No new reports awaiting review.",
      )
      .replace("RECORD_COUNT", release.rows.length)
      .replace("CHECK_DATE", release.checked)
      .replace(
        "CANDIDATES",
        files
          .filter((f) => /^[a-f0-9]{64}$/.test(f))
          .map(
            (f) =>
              "<li>" +
              f +
              (f === release.digest ? " · Published snapshot" : " · Needs review") +
              "</li>",
          )
          .join("") || "No staged files.",
      ),
  );
});
await app.listen({
  port: Number(process.env.PORT || (vercel ? 80 : 4410)),
  host: process.env.HOST || (vercel ? "0.0.0.0" : "127.0.0.1"),
});
