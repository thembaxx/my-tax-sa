import { useId, useRef, useState } from "react";
import {
  motion,
  useScroll,
  useSpring,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "motion/react";
import { revenue, DATA_COLORS, release } from "../data";
import { SPRING } from "../lib/motion";

const history = release.national.tax.history;
const mixes = history.map(({ total, values }) =>
  revenue.map(([name], i) => {
    const n = values[i],
      share = n / total;
    const start = values.slice(0, i).reduce((sum, v) => sum + v, 0) / total;
    return {
      name,
      n,
      share,
      start,
      color: DATA_COLORS[[0, 3, 4, 6][i]],
      ribs: Math.max(1, Math.round(share * 84)),
    };
  }),
);
function Petals({
  sector,
  selected,
}: {
  sector: (typeof mixes)[number][number];
  selected: boolean;
}) {
  const { start, share, ribs, color } = sector;
  const id = useId().replace(/:/g, "");
  const reduce = useReducedMotion();

  const step = (share * 360) / ribs;
  const half = Math.tan((step * Math.PI) / 360);
  return (
    <g transform={"rotate(" + start * 360 + ")"}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="0">
          <stop stopColor={color} stopOpacity=".72" />
          <stop offset=".62" stopColor={color} />
          <stop offset="1" stopColor={color} stopOpacity=".92" />
        </linearGradient>
      </defs>
      <motion.g
        className={selected ? "raised-petals" : undefined}
        animate={{ opacity: selected ? 1 : 0.82 }}
        initial={false}
        transition={reduce ? { duration: 0 } : SPRING}
      >
        {Array.from({ length: ribs }, (_, j) => {
          const radius = (selected ? 127 : 117) + 14 * Math.sin((Math.PI * (j + 0.5)) / ribs);
          const x = radius * half;
          return (
            <path
              key={j}
              transform={"rotate(" + step * (j + 0.5) + ")"}
              fill={"url(#" + id + ")"}
              d={`M ${-68 * half} -68 L ${-x} -${radius - 6} Q ${-x} -${radius} 0 -${radius} Q ${x} -${radius} ${x} -${radius - 6} L ${68 * half} -68 Z`}
            />
          );
        })}
      </motion.g>
    </g>
  );
}

export function RevenueFan({
  progress,
  year = history.length - 1,
}: {
  progress?: MotionValue<number>;
  year?: number;
}) {
  const sectors = mixes[year];
  const flower = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: flower, offset: ["start end", "center center"] });
  const arrival = useSpring(scrollYProgress, { stiffness: 190, damping: 27 });
  const phase = progress ?? arrival;
  const turn = useTransform(phase, [0.68, 0.88], [-42, 0]);
  const pitch = useTransform(arrival, [0, 1], [18, 0]);
  const [active, select] = useState(0);
  const drag = useRef<number | null>(null);
  const item = sectors[active];
  function scrub(e: React.PointerEvent<HTMLDivElement>) {
    const r = flower.current!.getBoundingClientRect();
    const dx = e.clientX - r.left - r.width / 2,
      dy = e.clientY - r.top - r.height / 2;
    if (Math.hypot(dx, dy) < r.width * 0.215 || Math.hypot(dx, dy) > r.width * 0.5) return;
    const rotation = reduce ? 0 : turn.get();
    const f = (Math.atan2(dx, -dy) / (2 * Math.PI) + 1 - rotation / 360) % 1;
    select(
      Math.max(
        0,
        sectors.findIndex((s) => f < s.start + s.share),
      ),
    );
  }
  return (
    <div className="fan" data-testid="revenue-fan">
      <motion.div
        ref={flower}
        className="fan-flower"
        // A tilted fan can hand touches to this wrapper instead of a rib, so listen here.
        onPointerDown={(e) => {
          if (e.isPrimary && e.button === 0) {
            drag.current = e.pointerId;
            e.currentTarget.setPointerCapture(e.pointerId);
            scrub(e);
          }
        }}
        onPointerMove={(e) => {
          if (drag.current === e.pointerId) scrub(e);
        }}
        onPointerUp={() => {
          drag.current = null;
        }}
        onPointerCancel={() => {
          drag.current = null;
        }}
        onLostPointerCapture={() => {
          drag.current = null;
        }}
        style={{
          touchAction: "pan-y pinch-zoom",
          ...(reduce || progress ? {} : { rotateX: pitch, transformPerspective: 800 }),
        }}
      >
        <motion.svg
          aria-hidden="true"
          viewBox="0 0 300 300"
          style={{
            touchAction: "pan-y pinch-zoom",
            rotate: reduce ? 0 : turn,
            transformOrigin: "50% 50%",
          }}
        >
          <g transform="translate(150 150)">
            <circle
              r="146"
              fill="none"
              stroke="currentColor"
              opacity=".4"
              pathLength="100"
              strokeDasharray=".12 .88"
              strokeWidth="3"
            />
            {sectors.map((s, i) => (
              <Petals key={s.name} sector={s} selected={active === i} />
            ))}
          </g>
        </motion.svg>
        <div className="fan-centre" aria-hidden>
          <motion.span
            key={item.name + year}
            initial={reduce ? false : { opacity: 0.5, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16 }}
          >
            R{(item.share * 100).toFixed(2)}
          </motion.span>
          of R100
        </div>
      </motion.div>
      <div className="fan-list" role="group" aria-label="Tax receipts by source">
        {sectors.map(({ name, n, share, color }, i) => (
          <button
            key={name}
            type="button"
            aria-label={`${name} ${(share * 100).toFixed(1)}% — R${n.toLocaleString("en-US")} million of collections`}
            aria-pressed={i === active}
            onKeyDown={(e) => {
              const step = (
                { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 } as Record<
                  string,
                  number
                >
              )[e.key];
              if (!step) return;
              e.preventDefault();
              const next = (i + step + sectors.length) % sectors.length;
              select(next);
              e.currentTarget.parentElement?.querySelectorAll("button")[next].focus();
            }}
            onClick={() => select(i)}
          >
            <span style={{ background: color }} />
            {name} <b>{(share * 100).toFixed(1)}%</b>
          </button>
        ))}
        <p className="fan-copy" aria-live="polite">
          {item.name} · R{item.n.toLocaleString("en-US")} million · R{(item.share * 100).toFixed(2)}{" "}
          of every R100
          {active === 3 && !progress && (
            <small className="other-taxes">
              What remains after personal income tax, company tax and VAT.
            </small>
          )}
        </p>
      </div>
    </div>
  );
}
