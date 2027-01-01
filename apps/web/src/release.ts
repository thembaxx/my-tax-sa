import national from "../../../packages/finance/national.json";
type ReportCheck = {
  approved: string;
  id: string;
  result?: string;
  finished: string;
  version?: string;
};
function complete(n: typeof national) {
  const positive = (x: number) => Number.isFinite(x) && x > 0;
  return (
    n.budget.values.length === 10 &&
    n.budget.values.every((r) => r.length === 4 && r.every((x) => Number.isFinite(x) && x >= 0)) &&
    n.budget.totals.length === 4 &&
    n.budget.totals.every(
      (t, i) => positive(t) && Math.abs(n.budget.values.reduce((v, r) => v + r[i], 0) - t) < 0.21,
    ) &&
    n.tax.history.length === 5 &&
    n.tax.history.every(
      (r, i) =>
        r.year === national.tax.history[i].year &&
        r.values.length === 4 &&
        r.values.every(positive) &&
        r.values.reduce((a, b) => a + b) === r.total,
    ) &&
    n.tax.assessed.length === 9 &&
    n.tax.assessed.every(positive) &&
    Math.abs(n.tax.assessed.reduce((a, b) => a + b) - n.tax.assessmentTotal) <= 4 &&
    n.comparison.length === 11 &&
    n.comparison.every(
      (r, i) => r.name === national.comparison[i].name && positive(r.plan) && positive(r.actual),
    ) &&
    n.contracts.length <= 250 &&
    national.contracts.every((b) => n.contracts.some((r) => r.ocid === b.ocid && r.id === b.id)) &&
    new Set(n.contracts.map((r) => r.ocid + "/" + r.id)).size === n.contracts.length &&
    n.contracts.every(
      (r) =>
        ["2026-06", "2026-07"].includes(r.month) &&
        r.date.startsWith(r.month + "-") &&
        Number.isFinite(Date.parse(r.date)) &&
        [r.ocid, r.id, r.buyer, r.description, r.supplier, r.status].every(
          (x) => typeof x === "string",
        ) &&
        Number.isFinite(r.amount) &&
        r.amount >= 0 &&
        typeof r.conflict === "boolean",
    ) &&
    n.projects.length === 14 &&
    new Set(n.projects.map((p) => p.name)).size === 14 &&
    n.projects.every(
      (p) =>
        typeof p.name === "string" &&
        positive(p.millions) &&
        national.projects.some((r) => r.stage === p.stage),
    )
  );
}
import baseline from "./municipal.json";
import details from "./detail.json";
import { useSyncExternalStore } from "react";
type Release = {
  national: typeof national;
  reports: Record<keyof typeof national, ReportCheck>;
  municipal: typeof baseline;
  detail: typeof details;
  approved: string;
  id: string;
  check?: { result: string; finished: string };
};
let active: Release | undefined;
const cache = "treasury-v1";
function valid(v: Release) {
  const rows = v.municipal.rows;
  const ids = new Set(rows.map((r) => r.id));
  const prev = active?.municipal || baseline;
  return (
    complete(v.national) &&
    (Object.keys(national) as (keyof typeof national)[]).every(
      (k) =>
        Date.parse(v.reports[k].approved) >= (active ? Date.parse(active.reports[k].approved) : 0),
    ) &&
    /^[a-f0-9]{64}$/.test(v.id) &&
    Date.parse(v.approved) >= (active ? Date.parse(active.approved) : 0) &&
    v.municipal.url === baseline.url &&
    v.municipal.period === baseline.period &&
    ids.size === rows.length &&
    prev.rows.every((r) => ids.has(r.id)) &&
    rows.every(
      (r) =>
        typeof r.name === "string" &&
        typeof r.id === "string" &&
        Number.isFinite(r.total) &&
        r.total >= 0,
    ) &&
    (Object.keys(details) as (keyof typeof details)[]).every((k) => {
      const d = v.detail[k];
      return (
        d.url === details[k].url &&
        Object.keys((active?.detail || details)[k].values).every((id) =>
          Object.hasOwn(d.values, id),
        ) &&
        Object.values(d.values).every(Number.isFinite)
      );
    })
  );
}
try {
  const saved = JSON.parse(localStorage.getItem(cache) || "null");
  if (saved && !saved.national) {
    saved.national = national;
    saved.reports = Object.fromEntries(
      Object.keys(national).map((k) => [k, { approved: new Date(0).toISOString() }]),
    );
  }
  if (saved?.national && saved.reports)
    for (const k of ["comparison", "contracts"] as const) {
      if (!saved.national[k] && !saved.reports[k]) {
        saved.national[k] = national[k];
        saved.reports[k] = { approved: new Date(0).toISOString() };
      }
    }
  if (saved && valid(saved)) active = saved;
} catch {}
const subs = new Set<() => void>();
let state = "loading";
function update(s: string) {
  state = s;
  subs.forEach((fn) => fn());
}
export function useStatus() {
  return useSyncExternalStore(subscribe, () => state);
}
export async function sync() {
  update("loading");
  try {
    const response = await fetch("/api/v1/release", {
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw Error();
    const next = await response.json();
    if (!valid(next)) throw Error();
    active = next;
    update("ready");
    try {
      localStorage.setItem(cache, JSON.stringify(next));
    } catch {
      update("unsaved");
    }
  } catch {
    update("failed");
  }
}
window.addEventListener("online", sync);
if (navigator.onLine) void sync();
else update("failed");
function subscribe(fn: () => void) {
  subs.add(fn);
  return () => {
    subs.delete(fn);
  };
}
const fallback = {
  national,
  reports: undefined,
  municipal: baseline,
  detail: details,
  check: undefined,
};
export function useRelease() {
  return useSyncExternalStore(subscribe, () => active || fallback);
}
