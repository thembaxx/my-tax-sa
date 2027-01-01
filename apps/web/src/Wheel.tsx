import { useRelease } from "./release";
import { useMemo } from "react";
import { ChartBoundary } from "./Recovery";
import { lazy, Suspense, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useMotionValueEvent,
} from "motion/react";
import { CaretLeft, CaretRight, HandSwipe } from "./icons";
import { budget, money, revenue } from "../../../packages/finance";
import { icons } from "./Viewer";
const Orbit = lazy(() => import("./Orbit"));
const webgl = !!document.createElement("canvas").getContext("webgl2");
export function Wheel({
  pick,
  collected = false,
  simple = false,
  period = 4,
}: {
  pick: (i: number) => void;
  collected?: boolean;
  simple?: boolean;
  period?: number;
}) {
  const { national } = useRelease();
  const entries = useMemo(() => {
    const plan = budget(1, national.budget);
    const record = national.tax.history[period];
    return collected
      ? revenue.map(([name], i) => ({
          name,
          fraction: record.values[i] / record.total,
          color: plan[[0, 2, 4, 6][i]].color,
        }))
      : plan;
  }, [national, collected, period]);
  const [index, set] = useState(0);
  const turn = useMotionValue(0),
    offset = useMotionValue(0);
  const reduced = useReducedMotion();
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (y) => {
    if (!collected && !reduced) offset.set(Math.min(y / 800, 1) * 1.1);
  });
  const drag = useRef<{
    x: number;
    y: number;
    a: number;
    moved: boolean;
    last: number;
    time: number;
    speed: number;
    id: number;
  } | null>(null);
  const curr = entries[index];
  const Icon = icons[index];
  let end = 0;
  const gradient = entries
    .map((d) => d.color + " " + end + "% " + (end += 100 * d.fraction) + "%")
    .join(",");
  const fallback = (
    <div className="flatWheel" style={{ background: "conic-gradient(" + gradient + ")" }} />
  );
  function shift(delta: number) {
    const n = (index + delta + entries.length) % entries.length;
    set(n);
    const mid = entries.slice(0, n).reduce((a, d) => a + d.fraction, 0) + entries[n].fraction / 2;
    const to = 0.62 - offset.get() - mid * Math.PI * 2;
    turn.set(to + Math.round((turn.get() - to) / (Math.PI * 2)) * Math.PI * 2);
  }
  return (
    <div
      className={"wheel " + (collected ? "mini" : "")}
      role="group"
      aria-label={collected ? "Share of tax collected" : "Planned spending per R100"}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          shift(e.key === "ArrowLeft" ? -1 : 1);
        }
      }}
    >
      <div
        className="orbit"
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          drag.current = {
            x: e.clientX,
            y: e.clientY,
            a: turn.get(),
            last: e.clientX,
            time: e.timeStamp,
            speed: 0,
            id: e.pointerId,
            moved: false,
          };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d || d.id !== e.pointerId || !e.buttons) return;
          const dx = e.clientX - d.x,
            dy = e.clientY - d.y;
          if (!d.moved) {
            if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 6) {
              drag.current = null;
              return;
            }
            if (Math.abs(dx) < 6) return;
            d.moved = true;
            e.currentTarget.setPointerCapture(e.pointerId);
          }
          d.speed = (e.clientX - d.last) / Math.max(e.timeStamp - d.time, 8);
          d.last = e.clientX;
          d.time = e.timeStamp;
          turn.set(d.a + dx * 0.012);
        }}
        onPointerUp={(e) => {
          const d = drag.current;
          if (!d || d.id !== e.pointerId) return;
          if (d.moved) {
            const momentum =
              reduced || e.timeStamp - d.time > 90 ? 0 : Math.max(-1, Math.min(1, d.speed)) * 0.55;
            const fraction =
              ((((0.62 - offset.get() - turn.get() - momentum) / (Math.PI * 2)) % 1) + 1) % 1;
            let edge = 0;
            const target = entries.findIndex((r) => (edge += r.fraction) > fraction);
            shift((target < 0 ? 0 : target) - index);
          } else if (simple || !webgl) {
            const rect = e.currentTarget.querySelector(".flatWheel")!.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width - 0.5,
              y = (e.clientY - rect.top) / rect.height - 0.5;
            const f = (Math.atan2(x, -y) / (2 * Math.PI) - 6 / 360 + 1) % 1;
            let edge = 0;
            const target = entries.findIndex((r) => (edge += r.fraction) > f);
            if (Math.hypot(x, y) < 0.52 && Math.hypot(x, y) > 0.15 && target >= 0) set(target);
          }
          drag.current = null;
        }}
        onPointerCancel={() => {
          if (drag.current?.moved) shift(0);
          drag.current = null;
        }}
        onPointerLeave={() => {
          if (!drag.current?.moved) drag.current = null;
        }}
      >
        {webgl && !simple ? (
          <ChartBoundary fallback={fallback}>
            <Suspense fallback={fallback}>
              <Orbit
                entries={entries}
                index={index}
                turn={turn}
                offset={offset}
                choose={(n) => {
                  if (!drag.current?.moved) {
                    if (n === index) pick(n);
                    else shift(n - index);
                  }
                }}
              />
            </Suspense>
          </ChartBoundary>
        ) : (
          fallback
        )}
      </div>
      <div className="wheelRead">
        <button aria-label="Previous category" onClick={() => shift(-1)}>
          <CaretLeft />
        </button>
        <button className="read" onClick={() => pick(index)} aria-live="polite">
          <motion.span
            key={index}
            className="flex items-center gap-2"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {collected ? (
              <i style={{ background: curr.color }} />
            ) : (
              <Icon size={23} color={curr.color} weight="fill" />
            )}
            {curr.name}
          </motion.span>
          <motion.b
            key={curr.fraction}
            initial={{ opacity: 0.5, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 420, damping: 30 }}
            style={{ color: curr.color }}
          >
            {collected ? (curr.fraction * 100).toFixed(2) + "%" : money(curr.fraction * 100)}
          </motion.b>
        </button>
        <button aria-label="Next category" onClick={() => shift(1)}>
          <CaretRight />
        </button>
      </div>
      {!collected && webgl && !simple && (
        <div className="hint">
          <HandSwipe size={20} />
          Drag to rotate
        </div>
      )}
    </div>
  );
}
