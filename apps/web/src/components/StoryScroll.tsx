import { useRef, useState } from "react";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { COMPARISON, TAX_HISTORY } from "../lib/series";
import { cx } from "../lib/format";
import { CapsuleColumns } from "./CapsuleColumns";
import { PulseTimeline } from "./PulseTimeline";
import { RevenueLollipops } from "./RevenueLollipops";

type Phase = "capsule" | "pulse" | "revenue";

const STAGES: { id: Phase; label: string }[] = [
  { id: "capsule", label: "Plan vs spend" },
  { id: "pulse", label: "Tax over time" },
  { id: "revenue", label: "Where it comes from" },
];

export function StoryScroll() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [selected, setSelected] = useState("Health");
  const [phase, setPhase] = useState<Phase>("capsule");
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  useMotionValueEvent(scrollYProgress, "change", (value) => {
    const next: Phase = value < 0.37 ? "capsule" : value < 0.69 ? "pulse" : "revenue";
    setPhase((prev) => (prev === next ? prev : next));
  });

  const capsuleOpacity = useTransform(scrollYProgress, [0.04, 0.1, 0.3, 0.36], [0, 1, 1, 0]);
  const capsuleScale = useTransform(scrollYProgress, [0.06, 0.3], [0.92, 1]);
  const capsuleY = useTransform(scrollYProgress, [0.06, 0.3], [28, 0]);
  const pulseOpacity = useTransform(scrollYProgress, [0.36, 0.43, 0.62, 0.69], [0, 1, 1, 0]);
  const pulseScale = useTransform(scrollYProgress, [0.4, 0.58], [0.94, 1]);
  const pulseY = useTransform(scrollYProgress, [0.4, 0.58], [22, 0]);
  const revenueOpacity = useTransform(scrollYProgress, [0.69, 0.76, 0.94, 1], [0, 1, 1, 1]);
  const revenueScale = useTransform(scrollYProgress, [0.74, 0.92], [0.94, 1]);
  const revenueY = useTransform(scrollYProgress, [0.74, 0.92], [22, 0]);
  const dotsOpacity = useTransform(scrollYProgress, [0.05, 0.25], [0, 0.5]);
  const glowY = useTransform(scrollYProgress, [0, 1], ["-12%", "12%"]);

  if (reduce) {
    return (
      <div className="story-static" data-testid="story-static">
        <section className="story-block" aria-label="Budget against spend">
          <p className="eyebrow">Budget against spend</p>
          <h2 className="story-title">Sleeves hold the plan. Capsules show the spend.</h2>
          <CapsuleColumns rows={COMPARISON} selected={selected} onSelect={setSelected} />
        </section>
        <section className="story-block" aria-label="Tax collections over time">
          <p className="eyebrow">Tax collections over time</p>
          <h2 className="story-title">Tax collections over time</h2>
          <PulseTimeline points={TAX_HISTORY} />
        </section>
        <section className="story-block" aria-label="Where tax comes from">
          <p className="eyebrow">Where it comes from</p>
          <h2 className="story-title">Where every rand is collected.</h2>
          <RevenueLollipops />
        </section>
      </div>
    );
  }

  return (
    <div className="story" ref={ref} data-testid="story" data-phase={phase}>
      <div className="story-stage">
        <motion.span className="story-glow" style={{ y: glowY }} aria-hidden />
        <motion.span className="story-dots" style={{ opacity: dotsOpacity }} aria-hidden />

        <div className="story-chrome" aria-hidden>
          <div className="story-progress">
            <motion.span style={{ scaleX: scrollYProgress }} />
          </div>
          <ol className="story-rail">
            {STAGES.map((stage, index) => (
              <li key={stage.id} className={cx(phase === stage.id && "is-active")}>
                <span className="story-step">{String(index + 1).padStart(2, "0")}</span>
                <span className="story-rail-label">{stage.label}</span>
              </li>
            ))}
          </ol>
        </div>

        <motion.div
          className="story-panel"
          data-testid="story-capsules"
          style={{
            opacity: capsuleOpacity,
            scale: capsuleScale,
            y: capsuleY,
            pointerEvents: phase === "capsule" ? "auto" : "none",
          }}
          aria-hidden={phase !== "capsule"}
        >
          <p className="eyebrow">Budget against spend</p>
          <h2 className="story-title">Sleeves hold the plan. Capsules show the spend.</h2>
          <CapsuleColumns rows={COMPARISON} selected={selected} onSelect={setSelected} />
        </motion.div>

        <motion.div
          className="story-panel"
          style={{
            opacity: pulseOpacity,
            scale: pulseScale,
            y: pulseY,
            pointerEvents: phase === "pulse" ? "auto" : "none",
          }}
          aria-hidden={phase !== "pulse"}
        >
          <p className="eyebrow">Harmonic pulse</p>
          <h2 className="story-title">Tax collections over time</h2>
          <PulseTimeline
            points={TAX_HISTORY}
            title="Tax collections over time"
            testId="story-pulse"
            scroll={{ progress: scrollYProgress, start: 0.42, end: 0.64 }}
          />
        </motion.div>

        <motion.div
          className="story-panel"
          data-testid="story-revenue"
          style={{
            opacity: revenueOpacity,
            scale: revenueScale,
            y: revenueY,
            pointerEvents: phase === "revenue" ? "auto" : "none",
          }}
          aria-hidden={phase !== "revenue"}
        >
          <p className="eyebrow">Where it comes from</p>
          <h2 className="story-title">Where every rand is collected.</h2>
          <RevenueLollipops />
        </motion.div>
      </div>
    </div>
  );
}
