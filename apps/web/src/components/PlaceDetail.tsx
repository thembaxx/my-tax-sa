import { motion } from "motion/react";
import { CaretLeft, LinkSimple } from "@phosphor-icons/react";
import { DATA_COLORS, DETAIL_LABELS, coverageOf, detailValue, release } from "../data";
import { formatCompact } from "../lib/format";
import { CoverageBadge, ProvenanceLinks } from "../ui/Badges";
import { IconButton } from "../ui/Button";

export type Place = { id: string; name: string; total: number };

export function PlaceDetail({ place, onBack }: { place: Place; onBack: () => void }) {
  const coverage = coverageOf(place.id);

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

      <p className="sheet-note">
        {coverage.available} of {coverage.total} additional figures reported for {place.name}.
      </p>
      {[
        { title: "Audited spending", keys: ["2023", "4400", "2025"] },
        { title: "Spending categories", keys: ["3100", "3200", "3300", "3800"] },
        { title: "Revenue", keys: ["2900", "1800"] },
      ].map(({ title, keys }, i) => {
        const values = keys.map((key) =>
          key === "4400" ? place.total : detailValue(key, place.id),
        );
        const peak = Math.max(1, ...values.map((n) => Math.abs(n ?? 0)));
        return (
          <section key={title}>
            <h3 className="sheet-section-title">{title}</h3>
            <p className="sheet-note">
              {
                [
                  "Totals for each financial year",
                  "2023/24 · Selected costs",
                  "2023/24 · Property rates are part of total revenue",
                ][i]
              }
            </p>
            <ul className="municipal-lines">
              {keys.map((key, j) => {
                const value = values[j];
                const url =
                  key === "4400"
                    ? release.municipal.url
                    : release.detail[key as keyof typeof release.detail].url;
                return (
                  <li key={key}>
                    <a href={url} target="_blank" rel="noreferrer">
                      <span>
                        {key === "4400" ? "2023/24" : DETAIL_LABELS[key]}{" "}
                        <LinkSimple size={13} aria-hidden />
                      </span>
                      <b>{value === undefined ? "Not reported" : formatCompact(value)}</b>
                    </a>
                    {value !== undefined && (
                      <div aria-hidden>
                        <motion.div
                          initial={{ scaleX: 0 }}
                          whileInView={{ scaleX: Math.abs(value) / peak }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.36, delay: j * 0.04 }}
                          style={{ background: DATA_COLORS[[3, 0, 7][i]] }}
                        />
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
      <section aria-labelledby="place-tenders">
        <h3 id="place-tenders" className="sheet-section-title">
          National contracts
        </h3>
        <p className="sheet-note">
          National examples from June and July 2026. These contracts have no verified link to{" "}
          {place.name}. Award and contract amounts disagree, so values are hidden.
        </p>
        <ul className="plain-list">
          {tenders.map((tender) => (
            <li key={tender.ocid + tender.id} className="tender-row">
              <a href="https://data.etenders.gov.za/" target="_blank" rel="noreferrer">
                <strong>{tender.description}</strong>
                <LinkSimple size={13} weight="bold" aria-hidden />
              </a>
              <span className="muted">
                {tender.buyer} · {tender.supplier || "Supplier not listed"}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
