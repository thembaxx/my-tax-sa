import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { CaretDown } from "@phosphor-icons/react";
import { release, DATA_COLORS } from "../data";
import { formatCompact } from "../lib/format";
import { SPRING } from "../lib/motion";
const history: Record<string, [string, number]> = {
  "City of Cape Town Water Desalination": ["Feasibility", 2500],
  "Limpopo Central Hospital Project": ["Implementation", 4500],
  "Midvaal Electricity Distribution Project": ["Procurement", 1000],
  "Belhar Regional Hospital": ["Concept design", 4600],
  "Klipfontein Hospital": ["Concept design", 4300],
  "Berg River-Voëlvlei Dam Pipeline": ["Construction", 1100],
  "Lower uMkhomazi Bulk Water Supply Scheme": ["Construction", 6200],
};
const projects = release.national.projects;
const stages = [...new Set(projects.map((p) => p.stage))];
export function Projects() {
  const [filter, setFilter] = useState("All");
  const reduce = useReducedMotion();
  return (
    <section className="milestones">
      <div className="section-head">
        <p className="eyebrow">Treasury · February 2026</p>
        <h2>Infrastructure projects</h2>
      </div>
      <p className="compare-note">
        Explore national reports by stage. Amounts are estimated costs for the whole project.
      </p>
      <div className="scrubber">
        {["All", ...stages].map((stage) => (
          <button
            className="scrub-chip"
            type="button"
            key={stage}
            aria-pressed={filter === stage}
            onClick={() => setFilter(stage)}
          >
            {stage} ·{" "}
            {stage === "All" ? projects.length : projects.filter((r) => r.stage === stage).length}
          </button>
        ))}
      </div>
      {projects
        .filter((p) => filter === "All" || filter === p.stage)
        .map((p) => {
          const prior = history[p.name];
          const points: [string, string, number, string][] = [
            ["Feb 2026", p.stage, p.millions, "2026/review/FullBR.pdf#page=196"],
          ];
          if (prior)
            points.unshift(["May 2025", prior[0], prior[1], "2025May/review/FullBR.pdf#page=200"]);
          return (
            <details
              key={p.name}
              style={{ "--tone": DATA_COLORS[stages.indexOf(p.stage)] } as React.CSSProperties}
            >
              <summary>
                <span>
                  {p.name}
                  <small>{p.stage}</small>
                </span>
                <CaretDown />
              </summary>
              <div className="project-track">
                {points.map(([date, stage, cost, url], i) => (
                  <motion.a
                    key={date}
                    initial={reduce ? false : { opacity: 0, x: -8 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ ...SPRING, delay: i * 0.07 }}
                    href={"https://archive.treasury.gov.za/documents/national%20budget/" + url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <span>{date} ↗</span>
                    <strong>{stage}</strong>
                    {formatCompact(cost * 1e6)}
                  </motion.a>
                ))}
              </div>
            </details>
          );
        })}
    </section>
  );
}
