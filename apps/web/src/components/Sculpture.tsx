import { illustrativeShare } from "../../../../packages/finance";
import { lazy, Suspense, useSyncExternalStore, useMemo, useRef, useState } from "react";
import { animate, motion, useSpring, useMotionValue, useScroll } from "motion/react";
import { CaretLeft, CaretRight, Stack, ArrowCounterClockwise } from "@phosphor-icons/react";
import { supportsWebGL, wantsFallback } from "../lib/webgl";
import { formatMoney } from "../lib/format";
import { ChartBoundary } from "../ui/States";
const query = window.matchMedia("(prefers-reduced-motion: reduce)");
function subscribe(update: () => void) {
  query.addEventListener("change", update);
  return () => query.removeEventListener("change", update);
}
const Layers3D = lazy(() => import("./Layers3D"));
export type Layer = { name: string; color: string; fraction: number; value: number; total: number };
export function Sculpture({
  rows,
  active,
  choose,
  base = 100,
}: {
  rows: Layer[];
  active: number;
  choose: (i: number) => void;
  base?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useSyncExternalStore(subscribe, () => query.matches);
  const enabled = useMemo(() => !reduce && !wantsFallback() && supportsWebGL(), [reduce]);
  const [open, toggle] = useState(false);
  const angle = useMotionValue(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const progress = useSpring(scrollYProgress, { stiffness: 240, damping: 30, restDelta: 0.001 });
  const item = rows[active];
  const step = (n: number) => choose((active + n + rows.length) % rows.length);
  const drag = useRef<{ id: number; x: number; start: number; moved: boolean } | null>(null);
  const flat = (
    <div className="layer-flat">
      {rows.map((r, i) => (
        <span
          key={r.name}
          style={{
            height: r.fraction * 100 + "%",
            background: r.color,
            transform: i === active ? "translateX(14px)" : "",
          }}
        />
      ))}
    </div>
  );
  return (
    <div
      className="sculpture"
      ref={ref}
      role="group"
      aria-label="Spending layers"
      style={{ "--tint": item.color } as React.CSSProperties}
    >
      <div
        className="layer-scene"
        aria-hidden
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          angle.stop();
          drag.current = { id: e.pointerId, x: e.clientX, start: angle.get(), moved: false };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d || d.id !== e.pointerId) return;
          const dx = e.clientX - d.x;
          if (d.moved || Math.abs(dx) > 6) {
            d.moved = true;
            e.currentTarget.setPointerCapture(e.pointerId);
            angle.set(d.start + dx * 0.012);
          }
        }}
        onPointerUp={(e) => {
          const d = drag.current;
          if (!d || d.id !== e.pointerId) return;
          if (enabled && d.moved) {
            const speed = Math.max(-6, Math.min(6, angle.getVelocity()));
            animate(angle, angle.get() + speed * 0.09, {
              type: "spring",
              stiffness: 170,
              damping: 26,
              velocity: speed,
            });
          }
          if (!enabled && Math.abs(e.clientX - d.x) > 35) step(e.clientX > d.x ? -1 : 1);
          drag.current = null;
        }}
        onPointerCancel={() => {
          drag.current = null;
        }}
        onPointerLeave={() => {
          drag.current = null;
        }}
      >
        {enabled ? (
          <ChartBoundary fallback={flat}>
            <Suspense fallback={flat}>
              <Layers3D
                rows={rows}
                active={active}
                choose={choose}
                angle={angle}
                progress={progress}
                open={open}
              />
            </Suspense>
          </ChartBoundary>
        ) : (
          flat
        )}
      </div>
      {enabled && (
        <div className="layer-tools">
          <button
            type="button"
            aria-label="Separate layers"
            title="Separate layers"
            aria-pressed={open}
            onClick={() => toggle(!open)}
          >
            <Stack size={20} />
          </button>
          <button
            type="button"
            aria-label="Reset view"
            title="Reset view"
            onClick={() => {
              const turn = 2 * Math.PI;
              animate(angle, Math.round(angle.get() / turn) * turn, {
                type: "spring",
                stiffness: 185,
                damping: 25,
              });
              toggle(false);
            }}
          >
            <ArrowCounterClockwise size={19} />
          </button>
        </div>
      )}
      <div className="layer-step">
        <button type="button" aria-label="Previous layer" onClick={() => step(-1)}>
          <CaretLeft size={20} />
        </button>
        <div aria-live="polite">
          <span>{item.name}</span>
          <motion.strong
            key={item.name}
            initial={reduce ? false : { opacity: 0.6, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18 }}
          >
            {formatMoney(illustrativeShare(base, item))}
          </motion.strong>
        </div>
        <button type="button" aria-label="Next layer" onClick={() => step(1)}>
          <CaretRight size={20} />
        </button>
      </div>
    </div>
  );
}
