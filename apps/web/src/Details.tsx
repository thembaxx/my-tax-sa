import { Infrastructure } from "./Reports";
import { money } from "../../../packages/finance";
import { ArrowUpRight } from "./icons";
export const review =
  "https://archive.treasury.gov.za/documents/national%20budget/2026/review/FullBR.pdf";
const items: Record<number, [string, number][]> = {
  0: [
    ["Basic education", 358556],
    ["Post-school education and training", 157505],
  ],
  1: [
    ["Social protection", 330490],
    ["Social security funds", 107566],
    ["Public-sector pensions", 8541],
  ],
  3: [
    ["District health services", 137848],
    ["Central hospital services", 59666],
    ["Provincial hospital services", 50567],
  ],
  5: [
    ["Regulation and infrastructure", 153063],
    ["Industrialisation and exports", 43801],
    ["Agriculture and rural development", 38709],
    ["Science and innovation", 20889],
    ["Labour and works programmes", 12638],
  ],
  6: [
    ["Police services", 140144],
    ["Courts and prisons", 60904],
    ["Defence and state security", 60241],
  ],
  7: [
    ["Public administration and finance", 54786],
    ["Executive and legislative bodies", 22583],
  ],
};
export function Programmes({ category }: { category: number }) {
  const list = items[category];
  if (!list) return null;
  return (
    <>
      <h3>Selected allocations</h3>
      <div className="box">
        {list.map(([title, n]) => (
          <div className="row" key={title}>
            {title}
            <b>{money(n / 1000, 3)} bn</b>
          </div>
        ))}
      </div>
      <a
        className="row"
        href={review + "#page=" + (category === 3 ? 76 : 73)}
        target="_blank"
        rel="noreferrer"
      >
        Budget Review · Table {category === 3 ? "5.6" : "5.4"}
        <ArrowUpRight />
      </a>
    </>
  );
}
const western =
  "https://www.westerncape.gov.za/sites/default/files/2025-10/doi-final-ar2c-2024-25-30092025.pdf#page=9";
export const projects = [
  {
    name: "Macassar Primary School No. 2",
    area: 8,
    category: 0,
    authority: "CPT",
    label: "Completed · November 2024",
    detail:
      "Western Cape reported a R106 million school with 46 classrooms and capacity for 1 860 learners.",
    source: "Western Cape · Infrastructure annual report 2024/25",
    url: western,
  },
  {
    name: "Happy Valley Primary School No. 2",
    area: 8,
    category: 0,
    authority: "CPT",
    label: "Opened · January 2025",
    detail: "The province reported a R78 million investment providing space for 1 240 learners.",
    source: "Western Cape · Infrastructure annual report 2024/25",
    url: western,
  },
  {
    name: "Giyani water infrastructure",
    area: 4,
    category: 4,
    authority: "DC33",
    label: "In progress · 13 November 2025",
    detail:
      "The monitoring team reported that 23 of 55 villages were connected to the water network in Mopani District. This is a count of villages, not an overall completion percentage.",
    source: "Department of Planning, Monitoring and Evaluation · Oversight visit",
    url: "https://www.gov.za/news/media-statements/deputy-minister-seiso-mohai-conclusion-oversight-monitoring-visit-limpopo-13",
  },
];
export function Projects({
  area,
  category,
  authority,
}: {
  area?: number;
  category?: number;
  authority?: string;
}) {
  const records = projects.filter(
    (p) =>
      (area === undefined || area === p.area) &&
      (category === undefined || p.category === category) &&
      (!authority || authority === p.authority),
  );
  const pipeline = (
    <Infrastructure area={area} category={category} authority={authority} url={review} />
  );
  if (!records.length) return pipeline;
  return (
    <>
      {pipeline}
      <h3>Earlier project reports</h3>
      <p>
        Selected historical updates. Reported values describe the project and do not establish
        payments or funding from this budget.
      </p>
      {records.map((p) => (
        <details className="box project" key={p.name}>
          <summary>
            {p.name}
            <small>{p.label}</small>
          </summary>
          <p>{p.detail}</p>
          {p.url === western && (
            <small>The original report link was unavailable at our last check.</small>
          )}
          <a className="row" href={p.url} target="_blank" rel="noreferrer">
            {p.source}
            <ArrowUpRight />
          </a>
        </details>
      ))}
    </>
  );
}

import { useRelease } from "./release";
const labels: Record<string, string> = {
  "3100": "Employee costs",
  "3200": "Councillor remuneration",
  "3300": "Bulk electricity purchases",
  "3800": "Contracted services",
  "1800": "Property rates",
  "2900": "Revenue before capital transfers and contributions",
};
export function MunicipalDetails({ id, total }: { id: string; total: number }) {
  const { municipal, detail } = useRelease();
  const metrics: Record<string, { url: string; values: Record<string, number> }> = detail;
  const periods = [2023, 2024, 2025].map((end) => ({
    label: end - 1 + "/" + String(end).slice(-2),
    amount: end === 2024 ? total : metrics[end].values[id],
    link: end === 2024 ? municipal.url : metrics[end].url,
  }));
  const max = Math.max(...periods.map((p) => p.amount ?? 0));
  return (
    <>
      <h3>Audited expenditure over time</h3>
      <p>Nominal rand, July to June. Select a year for the original municipal data.</p>
      <div className="box pad">
        {periods.map((p) => (
          <a className="bar block" href={p.link} target="_blank" rel="noreferrer" key={p.label}>
            {p.label}
            <b>{p.amount == null ? "Unavailable" : money(p.amount, 0)}</b>
            <div>
              <span style={{ width: ((p.amount ?? 0) / max) * 100 + "%" }} />
            </div>
          </a>
        ))}
      </div>
      {["Selected costs", "Income"].map((title, i) => (
        <section key={title}>
          <h3>{title} · 2023/24</h3>
          <div className="box">
            {(i ? ["2900", "1800"] : ["3100", "3200", "3300", "3800"]).map((k) => {
              const a = metrics[k].values[id];
              return (
                <a className="row" key={k} href={metrics[k].url} target="_blank" rel="noreferrer">
                  {labels[k]}
                  <b>{a == null ? "Unavailable" : money(a, 0)}</b>
                </a>
              );
            })}
          </div>
          <p>
            {i
              ? "Property rates are included in revenue."
              : "Selected spending lines do not represent the full budget."}{" "}
            Missing figures are not zero.
          </p>
        </section>
      ))}
    </>
  );
}
