import { coverageOf } from "../data";
import { CoverageBadge } from "../ui/Badges";
import type { Place } from "./PlaceDetail";

const compact = new Intl.NumberFormat("en-ZA", {
  notation: "compact",
  maximumFractionDigits: 1,
});

export function PlaceRow({ row, onOpen }: { row: Place; onOpen: (row: Place) => void }) {
  return (
    <li>
      <button type="button" className="place-row" onClick={() => onOpen(row)}>
        <span className="place-row-main">
          <strong>{row.name}</strong>
          <span className="mono muted">{row.id}</span>
        </span>
        <span className="place-row-side">
          <span className="place-row-money">{compact.format(row.total)} rand</span>
          <CoverageBadge level={coverageOf(row.id).label} />
        </span>
      </button>
    </li>
  );
}
