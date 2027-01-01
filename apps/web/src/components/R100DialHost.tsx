import { lazy, Suspense, useMemo, useRef } from "react";
import { useReducedMotion } from "motion/react";
import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import type { DialRow } from "./dial-types";
import { R100Dial2D } from "./R100Dial2D";
import { ChartBoundary, ChartSkeleton } from "../ui/States";
import { supportsWebGL, wantsFallback } from "../lib/webgl";
import { IconButton } from "../ui/Button";
import { Money } from "../ui/Money";

const R100Dial = lazy(() => import("./R100Dial"));

type DialProps = {
  rows: DialRow[];
  active: number;
  onChange: (index: number) => void;
  dark: boolean;
};

export function R100DialHost({ rows, active, onChange, dark }: DialProps) {
  const reduce = useReducedMotion();
  const use3d = useMemo(() => !reduce && !wantsFallback() && supportsWebGL(), [reduce]);
  const current = rows[active] ?? rows[0];
  const drag = useRef<{ x: number } | null>(null);
  const step = (direction: number) => onChange((active + direction + rows.length) % rows.length);

  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    drag.current = { x: event.clientX };
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      /* pointer capture is best-effort */
    }
  }
  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!drag.current) return;
    const dx = event.clientX - drag.current.x;
    if (Math.abs(dx) >= 28) {
      step(dx < 0 ? 1 : -1);
      drag.current = { x: event.clientX };
    }
  }
  function onPointerUp() {
    drag.current = null;
  }
  function onKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      step(-1);
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      step(1);
    }
  }

  return (
    <div className="dial" data-dial={use3d ? "3d" : "2d"} data-testid="r100-dial">
      <div
        className="dial-stage"
        role="group"
        aria-roledescription="carousel"
        aria-label={`R100 spending dial. ${current.name} receives R${(current.fraction * 100).toFixed(2)} of every R100. Swipe or use the arrow keys to rotate.`}
        tabIndex={0}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onKeyDown={onKeyDown}
      >
        <div className="dial-canvas" aria-hidden>
          {use3d ? (
            <ChartBoundary
              fallback={<R100Dial2D rows={rows} active={active} label="R100 spending categories" />}
            >
              <Suspense fallback={<ChartSkeleton label="Preparing the R100 dial" />}>
                <R100Dial rows={rows} active={active} dark={dark} />
              </Suspense>
            </ChartBoundary>
          ) : (
            <R100Dial2D rows={rows} active={active} label="R100 spending categories" />
          )}
        </div>
      </div>

      <div className="dial-readout" aria-live="polite">
        <span className="dial-swatch" style={{ background: current.color }} aria-hidden />
        <span className="dial-name">{current.name}</span>
        <Money className="dial-money" value={current.fraction * 100} decimals={2} />
        <span className="dial-caption">of every R100</span>
      </div>

      <div className="dial-controls">
        <IconButton label="Previous category" onClick={() => step(-1)}>
          <CaretLeft size={18} weight="bold" />
        </IconButton>
        <span className="dial-count mono">
          {String(active + 1).padStart(2, "0")} / {String(rows.length).padStart(2, "0")}
        </span>
        <IconButton label="Next category" onClick={() => step(1)}>
          <CaretRight size={18} weight="bold" />
        </IconButton>
      </div>
    </div>
  );
}
