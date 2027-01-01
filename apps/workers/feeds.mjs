import { createHash } from "node:crypto";
import baseline from "../../packages/finance/national.json" with { type: "json" };
import { sources, extract } from "./national.mjs";
const hash = (b) => createHash("sha256").update(b).digest("hex");
function canonical(v) {
  if (Array.isArray(v)) return v.map(canonical);
  if (v && typeof v === "object")
    return Object.fromEntries(
      Object.keys(v)
        .sort()
        .map((k) => [k, canonical(v[k])]),
    );
  return v;
}
const identity = (name, v) => hash(JSON.stringify([name, canonical(v)]));
export const names = Object.keys(sources);
async function fetchFile(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(120000) });
  if (!res.ok || !res.url.startsWith("https://")) throw Error("Source unavailable " + res.status);
  let size = 0;
  const chunks = [];
  for await (const chunk of res.body) {
    if ((size += chunk.length) > 60000000) throw Error("Source too large");
    chunks.push(chunk);
  }
  const data = Buffer.concat(chunks);
  if (!url.endsWith(".json") && data.toString("ascii", 0, 5) !== "%PDF-")
    throw Error("Expected PDF");
  return data;
}
export async function feeds(query, decode = extract) {
  await query(
    "CREATE TABLE IF NOT EXISTS report_versions (id text PRIMARY KEY, name text NOT NULL, payload jsonb NOT NULL, imported timestamptz DEFAULT now(), approved timestamptz)",
  );
  await query(
    "CREATE TABLE IF NOT EXISTS report_runs (seq bigserial PRIMARY KEY, name text NOT NULL, started timestamptz DEFAULT now(), finished timestamptz, result text, version text, digest text, source jsonb, problem text)",
  );
  for (const name of names)
    await query(
      "INSERT INTO report_versions (id,name,payload,approved) VALUES ($1,$2,$3,now()) ON CONFLICT DO NOTHING",
      [identity(name, baseline[name]), name, JSON.stringify(baseline[name])],
    );
  const latest = async (name) =>
    (
      await query(
        "SELECT started,finished,result,version,digest,source FROM report_runs WHERE name=$1 ORDER BY seq DESC LIMIT 1",
        [name],
      )
    )[0];
  const current = async (name) =>
    (
      await query(
        "SELECT * FROM report_versions WHERE name=$1 AND approved IS NOT NULL ORDER BY approved DESC LIMIT 1",
        [name],
      )
    )[0];
  async function read() {
    const data = {},
      checks = {};
    for (const name of names) {
      const { payload, approved, id } = await current(name);
      data[name] = payload;
      checks[name] = { approved, id, ...(await latest(name)) };
    }
    return { national: data, reports: checks };
  }
  async function refresh(name, download = fetchFile) {
    if (!names.includes(name)) throw Error("Unknown source");
    const [{ seq }] = await query(
      "INSERT INTO report_runs(name,source) VALUES($1,$2) RETURNING seq",
      [name, JSON.stringify(sources[name])],
    );
    let digest = null;
    try {
      const { url } = sources[name];
      const bytes = Array.isArray(url)
        ? await Promise.all(url.map((u) => download(u)))
        : await download(url);
      digest = Array.isArray(bytes) ? hash(bytes.map(hash).join(":")) : hash(bytes);
      const payload = await decode(name, bytes);
      const id = identity(name, payload);
      const active = await current(name);
      if (
        name === "contracts" &&
        active.payload.some((old) => !payload.some((r) => r.id === old.id && r.ocid === old.ocid))
      )
        throw Error("Missing previous contract");
      const result = id === active.id ? "matched" : "review";
      await query(
        "INSERT INTO report_versions (id,name,payload) VALUES ($1,$2,$3) ON CONFLICT DO NOTHING",
        [id, name, JSON.stringify(payload)],
      );
      await query(
        "UPDATE report_runs SET finished=now(),result=$2,version=$3,digest=$4 WHERE seq=$1",
        [seq, result, id, digest],
      );
      return { name, result, id };
    } catch (e) {
      await query(
        "UPDATE report_runs SET finished=now(),result='failed',problem=$2,digest=$3 WHERE seq=$1",
        [seq, e.message.slice(0, 250), digest],
      );
      throw e;
    }
  }
  async function approve(id) {
    const [candidate] = await query("SELECT * FROM report_versions WHERE id=$1", [id]);
    if (!candidate || candidate.approved || identity(candidate.name, candidate.payload) !== id)
      throw Error("Invalid candidate");
    const old = await current(candidate.name);
    if (
      candidate.imported < old.approved ||
      !(
        await query(
          `UPDATE report_versions SET approved=now() WHERE id=$1 AND approved IS NULL AND (SELECT id FROM report_versions WHERE name=$2 AND approved IS NOT NULL ORDER BY approved DESC LIMIT 1)=$3 AND (SELECT version FROM report_runs WHERE name=$2 ORDER BY seq DESC LIMIT 1)=$1 RETURNING id`,
          [id, candidate.name, old.id],
        )
      ).length
    )
      throw Error("Stale candidate");
  }
  return { refresh, read, latest, current, approve };
}
export async function runDue(db, force = false) {
  const outcomes = [];
  for (const name of ["municipal", ...names]) {
    try {
      const last = name === "municipal" ? await db.latest() : await db.feeds.latest(name);
      const delay = ["matched", "review"].includes(last?.result)
        ? name === "contracts"
          ? 86400000
          : 604800000
        : 3600000;
      if (force || !last || Date.now() - Date.parse(last.finished || last.started) >= delay)
        outcomes.push(name === "municipal" ? await db.refresh() : await db.feeds.refresh(name));
    } catch (e) {
      outcomes.push({ name, result: "failed", problem: e.message });
    }
  }
  return outcomes;
}
