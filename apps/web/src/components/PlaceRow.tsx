import { coverageOf } from "../data";
import { CoverageBadge } from "../ui/Badges";
import { shortMillions } from "../lib/scale";
import type { Place } from "./PlaceDetail";

/** `peak` is the largest total in the list, so the bar compares places within it. */
export function PlaceRow({
  row,
  peak,
  color,
  onOpen,
}: {
  row: Place;
  peak: number;
  color: string;
  onOpen: (row: Place) => void;
}) {
  return (
    <li>
      <button type="button" className="place-row" onClick={() => onOpen(row)}>
        <span className="place-row-main">
          <strong>{row.name}</strong>
          <span className="mono muted">{row.id}</span>
        </span>
        <span className="place-row-side">
          <span className="place-row-money">{shortMillions(row.total / 1e6)}</span>
          <CoverageBadge level={coverageOf(row.id).label} />
        </span>
        <span className="place-row-track" aria-hidden>
          <span style={{ width: `${(row.total / peak) * 100}%`, background: color }} />
        </span>
      </button>
    </li>
  );
}
