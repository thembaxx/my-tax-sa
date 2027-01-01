import { useMemo } from "react";
import { motion, useReducedMotion } from "motion/react";
import { CaretLeft, CaretRight } from "./icons";
import { provinces, budget } from "../../../packages/finance";
import shapes from "./map.json";
const colors = budget();
function Relief({ i }: { i: number }) {
  const d = shapes[provinces[i][0]];
  const [box, step] = useMemo(() => {
    const pts = Array.from(d.matchAll(/([\d.]+),([\d.]+)/g), (m) => [+m[1], +m[2]]);
    const x = pts.map((v) => v[0]),
      y = pts.map((v) => v[1]);
    const w = Math.max(...x) - Math.min(...x),
      h = Math.max(...y) - Math.min(...y),
      s = Math.max(w, h) / 215;
    return [
      [Math.min(...x) - 6 * s, Math.min(...y) - 6 * s, w + 12 * s, h + 34 * s].join(" "),
      s,
    ] as const;
  }, [d]);
  const c = colors[[1, 4, 0, 6, 7, 3, 2, 5, 8][i]].color;
  return (
    <svg viewBox={box} aria-hidden className="relief" style={{ color: c }}>
      <defs>
        <path id={"land" + i} d={d} fillRule="evenodd" />
        <linearGradient id={"top" + i} x2=".8" y2="1">
          <stop stopColor="white" stopOpacity=".48" />
          <stop offset=".48" stopColor="white" stopOpacity=".04" />
          <stop offset="1" stopOpacity=".2" />
        </linearGradient>
        <linearGradient id={"side" + i}>
          <stop stopOpacity=".22" />
          <stop offset=".45" stopOpacity=".65" />
          <stop offset="1" stopOpacity=".14" />
        </linearGradient>
      </defs>
      {Array.from({ length: 19 }, (_, k) => (
        <g key={k} transform={"translate(0 " + (18 - k) * step + ")"}>
          <use
            href={"#land" + i}
            fill="currentColor"
            stroke="currentColor"
            strokeWidth={step * 1.6}
            strokeLinejoin="round"
          />
          <use href={"#land" + i} fill={"url(#" + (k === 18 ? "top" : "side") + i + ")"} />
        </g>
      ))}
    </svg>
  );
}
export function ProvinceDeck({ area, choose }: { area: number; choose: (i: number) => void }) {
  const reduce = useReducedMotion();
  const focus = area;
  const step = (n: number) => choose(((focus + n + 11) % 10) - 1);
  return (
    <section
      className="deck text-center"
      aria-label="Explore provinces"
      onKeyDown={(e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          step(e.key === "ArrowLeft" ? -1 : 1);
        }
      }}
    >
      <motion.div
        className="belt"
        drag={reduce ? false : "x"}
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.35}
        onDragEnd={(_, p) => {
          if (Math.abs(p.offset.x) > 36 || Math.abs(p.velocity.x) > 400)
            step(p.offset.x < 0 ? 1 : -1);
        }}
      >
        {[-1, 0, 1].map((pos) => {
          const i = ((focus + pos + 11) % 10) - 1;
          return (
            <motion.button
              key={i}
              aria-label={i === -1 ? "All nine provinces" : "Choose " + provinces[i][0]}
              className="slice"
              animate={{
                x: pos * 91 + "%",
                scale: pos ? 0.68 : 1,
                opacity: pos ? 0.44 : 1,
                rotateY: pos * -30,
              }}
              initial={false}
              transition={{ type: "spring", stiffness: 350, damping: 33 }}
              onClick={() => choose(i)}
            >
              {i === -1 ? (
                <svg className="relief" aria-hidden viewBox="-12 -12 650 552">
                  {provinces.map(([name], j) => (
                    <g
                      key={name}
                      fill={colors[[1, 4, 0, 6, 7, 3, 2, 5, 8][j]].color}
                      stroke="var(--bg)"
                      strokeWidth="3"
                      strokeLinejoin="round"
                      onClick={(e) => {
                        e.stopPropagation();
                        choose(j);
                      }}
                      style={{ pointerEvents: "auto" }}
                    >
                      <path d={shapes[name]} transform="translate(0 18)" opacity=".5" />
                      <path d={shapes[name]} fillRule="evenodd" />
                    </g>
                  ))}
                </svg>
              ) : (
                <Relief i={i} />
              )}
            </motion.button>
          );
        })}
      </motion.div>
      <div className="flex items-center justify-between mx-auto max-w-sm">
        <button className="round" aria-label="Previous province" onClick={() => step(-1)}>
          <CaretLeft />
        </button>
        <div className="provinceTitle" aria-live="polite">
          {focus === -1 ? (
            <>
              South Africa<small>Choose a province</small>
            </>
          ) : (
            <>
              {provinces[focus][0]}
              <small>2026/27 · Planned transfer</small>
            </>
          )}
        </div>
        <button className="round" aria-label="Next province" onClick={() => step(1)}>
          <CaretRight />
        </button>
      </div>
    </section>
  );
}
