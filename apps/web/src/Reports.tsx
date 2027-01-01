import { useState } from "react";
import { motion } from "motion/react";
import { money } from "../../../packages/finance";
import { Bookmark, ArrowUpRight, CaretRight } from "./icons";
import { useRelease } from "./release";
const location: Record<string, [number, number, string?]> = {
  "Salvokop Precinct PPP Project": [2, 7, "TSH"],
  "Siloam District Hospital Project": [4, 3],
  "Northern and KwaMashu WWTW and Reuse PPP": [3, 4, "ETH"],
  "City of Cape Town Water Desalination": [8, 4, "CPT"],
  "Limpopo Central Hospital Project": [4, 3, "LIM354"],
  "Post-2026 Gautrain Rapid Rail Link System Project": [2, 5],
  "Midvaal Electricity Distribution Project": [2, 4, "GT422"],
  "Sol Plaatje Municipality Integrated Bulk Supply System Intervention": [7, 4, "NC091"],
  "Belhar Regional Hospital": [8, 3, "CPT"],
  "Klipfontein Hospital": [8, 3, "CPT"],
  "Berg River-Voëlvlei Dam Pipeline": [8, 4],
  "Lower uMkhomazi Bulk Water Supply Scheme": [3, 4],
  "Square Kilometre Array (SKA) MID AA": [7, 5],
  "SA Connect Phase 2": [-1, 5],
};
const stages: Record<string, [string, string]> = {
  "Concept design": ["#af8bff", "Designers are working out what the project could look like."],
  Feasibility: ["#5ac6ff", "The team is assessing whether the project can work."],
  Procurement: ["#ffbb37", "The project is at the stage of choosing a provider."],
  Construction: ["#ff8063", "Treasury listed building work as underway."],
  Implementation: ["#60d8af", "Work to deliver the project is underway."],
  Various: ["#f887c9", "Different parts of this project are at different stages."],
};
const earlier: Record<string, [string, number]> = {
  "City of Cape Town Water Desalination": ["Feasibility", 2.5],
  "Limpopo Central Hospital Project": ["Implementation", 4.5],
  "Midvaal Electricity Distribution Project": ["Procurement", 1],
  "Belhar Regional Hospital": ["Concept design", 4.6],
  "Klipfontein Hospital": ["Concept design", 4.3],
  "Berg River-Voëlvlei Dam Pipeline": ["Construction", 1.1],
  "Lower uMkhomazi Bulk Water Supply Scheme": ["Construction", 6.2],
};
export function Infrastructure({
  tracked = false,
  area,
  category,
  authority,
  url,
}: {
  tracked?: boolean;
  area?: number;
  category?: number;
  authority?: string;
  url: string;
}) {
  const { national } = useRelease();
  const [watch, setWatch] = useState<Record<string, string>>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("watch-projects") || "{}");
      return saved && typeof saved === "object" ? saved : {};
    } catch {
      return {};
    }
  });
  const [error, fail] = useState(false);
  function save(next: Record<string, string>) {
    try {
      localStorage.setItem("watch-projects", JSON.stringify(next));
      setWatch(next);
      fail(false);
    } catch {
      fail(true);
    }
  }
  const [filter, change] = useState(tracked ? "Following" : "All");
  const [selected, open] = useState("");
  const list = national.projects
    .filter((p) => {
      const loc = location[p.name];
      return (
        (area === undefined || loc?.[0] === area) &&
        (category === undefined || loc?.[1] === category) &&
        (!authority || loc?.[2] === authority)
      );
    })
    .sort((a, b) => b.millions - a.millions);
  if (!list.length) return null;
  const max = list[0].millions;
  const visible = list.filter((p) =>
    filter === "Following" ? !!watch[p.name] : filter === "All" || p.stage === filter,
  );
  return (
    <section className="infra">
      <h3>{tracked ? "Following" : "Major projects"}</h3>
      <p>
        Estimated costs for the whole project. Stages reflect the February 2026 budget review.
        Actual payments may differ.
      </p>
      {!tracked && list.length > 3 && (
        <div className="chips stagePicker">
          {["All", "Following", ...new Set(list.map((p) => p.stage))].map((stage) => (
            <button
              key={stage}
              aria-pressed={stage === filter}
              onClick={() => {
                change(stage);
                open("");
              }}
            >
              {stage}{" "}
              <span>
                {stage === "Following"
                  ? list.filter((p) => watch[p.name]).length
                  : stage === "All"
                    ? list.length
                    : list.filter((p) => p.stage === stage).length}
              </span>
            </button>
          ))}
        </div>
      )}
      <div className="box">
        {!visible.length && <p>Open a major project and choose Follow to keep it here.</p>}
        {visible.map((p) => {
          const prior = earlier[p.name],
            stamp = p.stage + " · " + money(p.millions / 1000, 1) + " bn";
          const changed = watch[p.name] && watch[p.name] !== stamp;
          const [color, meaning] = stages[p.stage];
          const active = p.name === selected;
          return (
            <div key={p.name} className="initiative">
              <button
                className="w-full text-left py-4"
                aria-expanded={active}
                onClick={() => open(active ? "" : p.name)}
              >
                <span className="flex items-center justify-between gap-4">
                  <strong>{p.name}</strong>
                  <b>{money(p.millions / 1000, 1)} bn</b>
                </span>
                <span className="flex items-center mt-2 gap-2">
                  <small className="flex items-center gap-2">
                    <i style={{ background: color }} />
                    {p.stage}
                    {changed ? " · Updated" : watch[p.name] ? " · Following" : ""}
                  </small>
                  <CaretRight className="ml-auto" />
                </span>
                <span className="costLine">
                  <motion.span
                    initial={{ scaleX: 0.75 }}
                    animate={{ scaleX: 1 }}
                    transition={{ type: "spring", stiffness: 260, damping: 26 }}
                    style={{ width: (p.millions / max) * 100 + "%", background: color }}
                  />
                </span>
              </button>
              {active && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="pb-4"
                >
                  <div>{meaning}</div>
                  <div className="projectLog">
                    {prior && (
                      <a
                        href="https://archive.treasury.gov.za/documents/national%20budget/2025May/review/FullBR.pdf#page=200"
                        target="_blank"
                        rel="noreferrer"
                      >
                        <small>May 2025 · Table D.6 ↗</small>
                        {prior[0]} · {money(prior[1], 1)} bn
                      </a>
                    )}
                    <div>
                      <small>February 2026 · Table D.8</small>
                      {stamp}
                    </div>
                  </div>
                  {changed && (
                    <button className="row" onClick={() => save({ ...watch, [p.name]: stamp })}>
                      When saved · {watch[p.name]} · Mark seen
                    </button>
                  )}
                  <button
                    className="row"
                    aria-pressed={!!watch[p.name]}
                    onClick={() => {
                      const next = { ...watch };
                      if (next[p.name]) delete next[p.name];
                      else next[p.name] = stamp;
                      save(next);
                    }}
                  >
                    <span className="flex gap-2 items-center">
                      <Bookmark weight={watch[p.name] ? "fill" : "regular"} />
                      {watch[p.name] ? "Unfollow" : "Follow"}
                    </span>
                    <small>On this device</small>
                  </button>
                  {error && <p role="alert">Couldn’t save. Check device storage and try again.</p>}
                  <a
                    className="inline-flex items-center gap-2 min-h-11 underline"
                    target="_blank"
                    rel="noreferrer"
                    href={url + "#page=196"}
                  >
                    Treasury · Table D.8 <ArrowUpRight />
                  </a>
                </motion.div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
export function ReportStatus() {
  const { reports } = useRelease();
  return (
    <div className="box mb-5">
      {(["budget", "tax", "projects", "comparison", "contracts"] as const).map((k, i) => {
        const report = reports?.[k];
        return (
          <div className="row" key={k}>
            <span>
              {
                [
                  "National budget",
                  "Tax collected",
                  "Major projects",
                  "Budget vs actual",
                  "eTenders contracts",
                ][i]
              }
              <small>
                {report?.result === "matched" && report.version === report.id
                  ? "Matched the report · " + new Date(report.finished).toLocaleDateString("en-ZA")
                  : report?.result === "failed"
                    ? "Last check failed · using saved figures"
                    : report?.result === "review" && report.id !== report.version
                      ? "Changes under review · using saved figures"
                      : "Reviewed figures"}
              </small>
            </span>
          </div>
        );
      })}
    </div>
  );
}
