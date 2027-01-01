import { DATA_COLORS } from "../data";
import { cx } from "../lib/format";

export type ComparisonRow = {
  name: string;
  plan: number;
  actual: number;
};

export function millions(value: number) {
  return (
    "R" +
    value.toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) +
    "m"
  );
}

export function CapsuleColumns({
  rows,
  selected,
  onSelect,
}: {
  rows: ComparisonRow[];
  selected: string;
  onSelect: (name: string) => void;
}) {
  const scale = Math.max(...rows.map((row) => Math.max(row.plan, row.actual)), 1);
  return (
    <div className="capsule-scroll">
      {rows.map((row, index) => {
        const color = DATA_COLORS[index % DATA_COLORS.length];
        const delta = row.actual - row.plan;
        const isSelected = row.name === selected;
        const deltaCopy =
          Math.abs(delta) < 0.05
            ? "on plan"
            : `${millions(Math.abs(delta))} ${delta > 0 ? "over" : "under"} plan`;
        return (
          <button
            key={row.name}
            type="button"
            className={cx("capsule-col", isSelected && "is-selected")}
            style={{ ["--c" as string]: color }}
            aria-pressed={isSelected}
            aria-label={`${row.name}: ${millions(row.actual)} actual against ${millions(row.plan)} budget, ${deltaCopy}`}
            onClick={() => onSelect(row.name)}
          >
            <span className="capsule-value mono">{millions(row.actual)}</span>
            <span className="capsule-track" aria-hidden>
              <span className="capsule-sleeve" style={{ height: `${(row.plan / scale) * 100}%` }} />
              <span className="capsule-fill" style={{ height: `${(row.actual / scale) * 100}%` }} />
            </span>
            <span className="capsule-name">{row.name}</span>
          </button>
        );
      })}
    </div>
  );
}
