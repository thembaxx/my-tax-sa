import { useCategoryStrip } from "../lib/useCategoryStrip";
import { lazy, Suspense, useMemo } from "react";
import { useReducedMotion } from "motion/react";
import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import type { SplitRow } from "./split-types";
import { R100Split2D } from "./R100Split2D";
import { ChartBoundary, FieldSkeleton } from "../ui/States";
import { IconButton } from "../ui/Button";
import { supportsWebGL, wantsFallback } from "../lib/webgl";
import { cx, formatMoney } from "../lib/format";

const R100Split = lazy(() => import("./R100Split"));

type SplitHostProps = {
  rows: SplitRow[];
  active: number;
  onChange: (index: number) => void;
  dark: boolean;
  showChips?: boolean;
};

export function R100SplitHost({ rows, active, onChange, dark, showChips = false }: SplitHostProps) {
  const reduce = useReducedMotion();
  const use3d = useMemo(() => !reduce && !wantsFallback() && supportsWebGL(), [reduce]);
  const strip = useCategoryStrip(active);
  const current = rows[active] ?? rows[0];
  const share = current.fraction * 100;
  const formatted = share.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const [whole, fraction = "00"] = formatted.split(".");
  const step = (direction: number) => onChange((active + direction + rows.length) % rows.length);
  const gridLabel = `R100 Split Field. 100 tiles, one rand each. ${current.name} takes R${formatted} of every R100. Drag across the tiles or use the arrow keys.`;

  function onKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      step(-1);
    }
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      step(1);
    }
  }

  return (
    <div
      className={cx("split", `split-${use3d ? "3d" : "2d"}-host`)}
      data-testid="r100-field"
      data-dial={use3d ? "3d" : "2d"}
      style={{ ["--active" as string]: current.color }}
    >
      <div
        className="split-stage"
        role="group"
        aria-roledescription="interactive grid"
        aria-label={gridLabel}
        tabIndex={0}
        onKeyDown={onKeyDown}
      >
        {use3d ? (
          <ChartBoundary
            fallback={
              <R100Split2D rows={rows} active={active} label="R100 Split Field" onPick={onChange} />
            }
          >
            <Suspense fallback={<FieldSkeleton />}>
              <R100Split rows={rows} active={active} dark={dark} onPick={onChange} />
            </Suspense>
          </ChartBoundary>
        ) : (
          <R100Split2D rows={rows} active={active} label="R100 Split Field" onPick={onChange} />
        )}
      </div>

      <div className="split-info" aria-live="polite">
        <p
          className="split-readout"
          data-testid="split-total"
          aria-label={`${current.name}: R${formatted} of every R100`}
        >
          <span className="split-currency">R</span>
          <span>{whole}</span>
          <span className="split-frac">.{fraction}</span>
        </p>
        <p className="split-caption">
          <span className="split-swatch" style={{ background: current.color }} aria-hidden />
          <strong>{current.name}</strong>
          <span className="muted">of every R100</span>
        </p>
      </div>

      <div className="split-controls">
        <IconButton label="Previous category" onClick={() => step(-1)}>
          <CaretLeft size={18} weight="bold" />
        </IconButton>
        <span className="split-count">
          {String(active + 1).padStart(2, "0")} / {String(rows.length).padStart(2, "0")}
        </span>
        <IconButton label="Next category" onClick={() => step(1)}>
          <CaretRight size={18} weight="bold" />
        </IconButton>
      </div>

      {showChips && (
        <div ref={strip} className="scrubber" role="group" aria-label="Choose a spending category">
          {rows.map((row, index) => (
            <button
              key={row.name}
              type="button"
              className={cx("scrub-chip", index === active && "is-active")}
              aria-pressed={index === active}
              aria-label={`${row.name} ${formatMoney(row.fraction * 100)}`}
              onClick={() => onChange(index)}
            >
              <span className="scrub-dot" style={{ background: row.color }} aria-hidden />
              <span className="scrub-name">{row.name}</span>
              <span className="scrub-value">{formatMoney(row.fraction * 100)}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
