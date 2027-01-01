import { CaretLeft, LinkSimple } from "@phosphor-icons/react";
import { DETAIL_KEYS, DETAIL_LABELS, coverageOf, detailValue, release } from "../data";
import { formatCompact } from "../lib/format";
import { CoverageBadge, ProvenanceLinks } from "../ui/Badges";
import { IconButton } from "../ui/Button";

export type Place = { id: string; name: string; total: number };

export function PlaceDetail({ place, onBack }: { place: Place; onBack: () => void }) {
  const coverage = coverageOf(place.id);
  const projects = release.national.projects.slice(0, 3);
  const tenders = release.national.contracts.slice(0, 3);

  return (
    <div className="place-detail">
      <div className="place-detail-head">
        <IconButton label="Back to municipalities" onClick={onBack}>
          <CaretLeft size={18} weight="bold" />
        </IconButton>
        <CoverageBadge level={coverage.label} />
      </div>
      <ProvenanceLinks />

      <section aria-labelledby="place-categories">
        <h3 id="place-categories" className="sheet-section-title">
          Spending categories
        </h3>
        <p className="sheet-note">
          Audited baseline totals for {place.name}. {coverage.available} of {coverage.total} fields
          reported.
        </p>
        <ul className="category-rows">
          {DETAIL_KEYS.map((key) => {
            const value = detailValue(key, place.id);
            return (
              <li key={key} className="category-row">
                <span>{DETAIL_LABELS[key] ?? key}</span>
                <span className={value === undefined ? "muted" : "place-detail-value"}>
                  {value === undefined ? "Not reported" : formatCompact(value)}
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="place-projects">
        <h3 id="place-projects" className="sheet-section-title">
          Infrastructure projects
        </h3>
        <ul className="plain-list">
          {projects.map((project) => (
            <li key={project.name} className="tender-row">
              <strong>{project.name}</strong>
              <span className="muted">
                {project.stage} · {formatCompact(project.millions * 1_000_000)}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="place-tenders">
        <h3 id="place-tenders" className="sheet-section-title">
          Recent tenders
        </h3>
        <ul className="plain-list">
          {tenders.map((tender) => (
            <li key={tender.ocid + tender.id} className="tender-row">
              <a href="https://data.etenders.gov.za/" target="_blank" rel="noreferrer">
                <strong>{tender.description}</strong>
                <LinkSimple size={13} weight="bold" aria-hidden />
              </a>
              <span className="muted">
                {tender.buyer} · {tender.supplier || "Supplier not listed"} ·{" "}
                {formatCompact(tender.amount)}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
