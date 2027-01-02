import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import type { SplitRow } from "./split-types";
import { R100Split2D } from "./R100Split2D";
import { ChartBoundary } from "../ui/States";
import { IconButton } from "../ui/Button";
import { supportsWebGL, wantsFallback } from "../lib/webgl";
import { cx } from "../lib/format";
import { SPRING } from "../lib/motion";
import { CategoryStrip } from "./CategoryStrip";

const R100Split = lazy(() => import("./R100Split"));

/**
 * The 3D field weighs about 236 kB, so the flat field paints first and the
 * three.js chunk arrives when the browser is idle. Data-saving or small
 * devices keep the flat field.
 */
function useDeferred3D(enabled: boolean) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!enabled) return;
    const nav = navigator as Navigator & {
      connection?: { saveData?: boolean };
      deviceMemory?: number;
    };
    if (nav.connection?.saveData || (nav.deviceMemory ?? 8) <= 2) return;
    let cancelled = false;
    const arm = () => {
      if (!cancelled) setReady(true);
    };
    const idle = window.requestIdleCallback
      ? window.requestIdleCallback(arm, { timeout: 1500 })
      : window.setTimeout(arm, 400);
    return () => {
      cancelled = true;
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle);
      window.clearTimeout(idle);
    };
  }, [enabled]);
  return ready;
}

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
  const ready3d = useDeferred3D(use3d);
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
        {use3d && ready3d ? (
          <ChartBoundary
            fallback={
              <R100Split2D rows={rows} active={active} label="R100 Split Field" onPick={onChange} />
            }
          >
            <Suspense
              fallback={
                <R100Split2D
                  rows={rows}
                  active={active}
                  label="R100 Split Field"
                  onPick={onChange}
                />
              }
            >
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
          <motion.span
            key={current.name}
            className="split-digits"
            initial={reduce ? false : { y: "0.18em", opacity: 0.35 }}
            animate={{ y: 0, opacity: 1 }}
            transition={SPRING}
          >
            {whole}
            <span className="split-frac">.{fraction}</span>
          </motion.span>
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

      {showChips && <CategoryStrip rows={rows} active={active} onChange={onChange} />}
    </div>
  );
}
