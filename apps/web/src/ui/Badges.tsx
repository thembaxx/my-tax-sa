import { LinkSimple } from "@phosphor-icons/react";
import { cx } from "../lib/format";

export type CoverageLevel = "Full" | "Partial" | "Baseline only";

export function CoverageBadge({ level }: { level: CoverageLevel }) {
  return (
    <span className="coverage">
      <span className="coverage-label">Data coverage</span>
      <span className={cx("coverage-badge", `coverage-${level.toLowerCase().replace(" ", "-")}`)}>
        {level}
      </span>
    </span>
  );
}

export function ProvenanceLinks({
  onVulekamali = true,
  onETenders = true,
}: {
  onVulekamali?: boolean;
  onETenders?: boolean;
}) {
  return (
    <span className="provenance">
      {onVulekamali && (
        <a
          href="https://vulekamali.gov.za/"
          target="_blank"
          rel="noreferrer"
          onClick={(e) => e.stopPropagation()}
        >
          <LinkSimple size={13} weight="bold" aria-hidden /> vulekamali
        </a>
      )}
      {onETenders && (
        <a
          href="https://data.etenders.gov.za/"
          target="_blank"
          rel="noreferrer"
          onClick={(e) => e.stopPropagation()}
        >
          <LinkSimple size={13} weight="bold" aria-hidden /> eTenders OCDS
        </a>
      )}
    </span>
  );
}
