import { useRef, useState } from "react";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { COMPARISON, TAX_HISTORY } from "../lib/series";
import { CapsuleColumns } from "./CapsuleColumns";
import { PulseTimeline } from "./PulseTimeline";

export function StoryScroll() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [selected, setSelected] = useState("Health");
  const [phase, setPhase] = useState<"capsule" | "pulse">("capsule");
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  useMotionValueEvent(scrollYProgress, "change", (value) => {
    const next = value < 0.56 ? "capsule" : "pulse";
    setPhase((prev) => (prev === next ? prev : next));
  });

  const capsuleOpacity = useTransform(scrollYProgress, [0.22, 0.36, 0.52, 0.6], [0, 1, 1, 0]);
  const capsuleScale = useTransform(scrollYProgress, [0.22, 0.42], [0.92, 1]);
  const capsuleY = useTransform(scrollYProgress, [0.22, 0.42], [28, 0]);
  const pulseOpacity = useTransform(scrollYProgress, [0.55, 0.66, 0.86, 0.98], [0, 1, 1, 1]);
  const pulseScale = useTransform(scrollYProgress, [0.55, 0.72], [0.94, 1]);
  const dots = useTransform(scrollYProgress, [0.5, 0.7], [0, 0.55]);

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
          <PulseTimeline points={TAX_HISTORY} />
        </section>
      </div>
    );
  }

  return (
    <div className="story" ref={ref} data-testid="story">
      <div className="story-stage">
        <motion.span className="story-dots" style={{ opacity: dots }} aria-hidden />
        <motion.div
          className="story-panel"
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
            scroll={{ progress: scrollYProgress, start: 0.55, end: 0.86 }}
          />
        </motion.div>
      </div>
    </div>
  );
}
