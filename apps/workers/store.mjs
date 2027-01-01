import { feeds } from "./feeds.mjs";
import { mkdir } from "node:fs/promises";
import { createHash } from "node:crypto";
import { z } from "zod";
import municipal from "../web/src/municipal.json" with { type: "json" };
import detail from "../web/src/detail.json" with { type: "json" };
export const seed = { municipal, detail };
const hash = (data) => createHash("sha256").update(data).digest("hex");
export const fingerprint = ({ municipal: m, detail: d }) =>
  hash(
    JSON.stringify([
      m.rows.map((r) => [r.id, r.name, r.total]).sort(),
      Object.keys(detail).map((k) => Object.entries(d[k].values).sort()),
    ]),
  );
const keys = ["4400", ...Object.keys(detail).filter((k) => k !== "2022")];
const schema = z.object({
  total_cell_count: z.number().int(),
  cells: z.array(
    z.object({
      "demarcation.code": z.string().regex(/^[A-Z0-9]+$/),
      "demarcation.label": z.string().trim().min(2),
      "item.code": z.string(),
      "item.label": z.string().min(2),
      "amount.sum": z.number().nullable(),
    }),
  ),
});
export function parse(raw, key) {
  const data = schema.parse(JSON.parse(raw));
  const code = key.startsWith("20") ? "4400" : key;
  if (
    !data.cells.length ||
    data.cells.length !== data.total_cell_count ||
    new Set(data.cells.map((c) => c["demarcation.code"])).size !== data.cells.length
  )
    throw Error("Incomplete or duplicate cells " + key);
  return data.cells.map((c) => {
    const total = c["amount.sum"];
    if (
      c["item.code"] !== code ||
      (code === "4400" && (c["item.label"] !== "Total Expenditure" || total < 0)) ||
      (key === "4400" && total === null)
    )
      throw Error("Unexpected value " + key);
    return { id: c["demarcation.code"], name: c["demarcation.label"], total };
  });
}
export function coverage(next, old) {
  const ids = new Set(next.municipal.rows.map((r) => r.id));
  if (old.municipal.rows.some((r) => !ids.has(r.id))) throw Error("Missing municipality");
  for (const k in detail)
    if (Object.keys(old.detail[k].values).some((id) => !Object.hasOwn(next.detail[k].values, id)))
      throw Error("Missing coverage " + k);
}
async function download(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(60000) });
  if (!res.ok) throw Error("Treasury HTTP " + res.status);
  return await res.text();
}
export async function connect() {
  let query, close;
  if (process.env.DATABASE_URL) {
    const sql = (await import("postgres")).default(process.env.DATABASE_URL, {
      connect_timeout: 6,
    });
    query = (s, p = []) => sql.unsafe(s, p);
    close = () => sql.end();
  } else {
    const dir = process.env.PG_DIR || (process.env.VERCEL ? "memory://" : ".staging/pgdata");
    if (dir !== "memory://") await mkdir(dir, { recursive: true });
    const db = new (await import("@electric-sql/pglite")).PGlite(dir);
    query = async (s, p) => (await db.query(s, p)).rows;
    close = () => db.close();
  }
  await query(
    "CREATE TABLE IF NOT EXISTS finance_versions (id text primary key, payload jsonb not null, imported timestamptz default now(), approved timestamptz)",
  );
  await query(
    "CREATE TABLE IF NOT EXISTS finance_checks (started timestamptz primary key default now(), finished timestamptz, result text, version text, evidence jsonb)",
  );
  await query(
    "INSERT INTO finance_versions(id,payload,approved) VALUES($1,$2,now()) ON CONFLICT DO NOTHING",
    [fingerprint(seed), JSON.stringify(seed)],
  );
  const current = async () =>
    (
      await query(
        "SELECT * FROM finance_versions WHERE approved IS NOT NULL ORDER BY approved DESC LIMIT 1",
      )
    )[0];
  const latest = async () =>
    (
      await query(
        "SELECT started,finished,result,version FROM finance_checks ORDER BY started DESC LIMIT 1",
      )
    )[0];
  async function refresh(fetchText = download) {
    const [{ stamp }] = await query(
      "INSERT INTO finance_checks DEFAULT VALUES RETURNING started::text as stamp",
    );
    try {
      const raw = {},
        parsed = {};
      for (let i = 0; i < keys.length; i += 3)
        await Promise.all(
          keys.slice(i, i + 3).map(async (k) => {
            raw[k] = await fetchText(k === "4400" ? municipal.url : detail[k].url, k);
            parsed[k] = parse(raw[k], k);
          }),
        );
      const rows = parsed["4400"].sort((a, b) => a.name.localeCompare(b.name, "en"));
      const names = new Map(rows.map((r) => [r.id, r.name]));
      const next = {
        municipal: {
          ...municipal,
          rows,
          digest: hash(raw["4400"]),
          checked: new Date().toISOString(),
        },
        detail: { ...detail },
      };
      for (const k of keys.slice(1))
        next.detail[k] = {
          url: detail[k].url,
          values: Object.fromEntries(
            parsed[k]
              .filter((r) => r.total !== null && names.get(r.id) === r.name)
              .map((r) => [r.id, r.total]),
          ),
        };
      const active = await current();
      coverage(next, active.payload);
      const id = fingerprint(next);
      await query("INSERT INTO finance_versions(id,payload) VALUES($1,$2) ON CONFLICT DO NOTHING", [
        id,
        JSON.stringify(next),
      ]);
      const result = active.id === id ? "matched" : "review";
      await query(
        "UPDATE finance_checks SET finished=now(),result=$2,version=$3,evidence=$4 WHERE started=$1",
        [stamp, result, id, JSON.stringify(Object.fromEntries(keys.map((k) => [k, hash(raw[k])])))],
      );
      return { id, result, queries: keys.length, rows: rows.length };
    } catch (e) {
      await query("UPDATE finance_checks SET finished=now(),result='failed' WHERE started=$1", [
        stamp,
      ]);
      throw e;
    }
  }
  async function approve(id) {
    const [candidate] = await query("SELECT * FROM finance_versions WHERE id=$1", [id]);
    const active = await current();
    if (
      !candidate ||
      candidate.approved ||
      candidate.imported < active.approved ||
      fingerprint(candidate.payload) !== id
    )
      throw Error("Invalid or stale candidate");
    coverage(candidate.payload, active.payload);
    if (
      !(
        await query(
          "UPDATE finance_versions SET approved=now() WHERE id=$1 AND approved IS NULL AND (SELECT id FROM finance_versions WHERE approved IS NOT NULL ORDER BY approved DESC LIMIT 1)=$2 RETURNING id",
          [id, active.id],
        )
      ).length
    )
      throw Error("Review conflict");
  }
  return { feeds: await feeds(query), query, close, current, refresh, latest, approve };
}
