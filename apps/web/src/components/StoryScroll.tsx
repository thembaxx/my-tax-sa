import { useRef, useState, useSyncExternalStore } from "react";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { TAX_HISTORY } from "../lib/series";
import { cx } from "../lib/format";
import { CapsuleCompare } from "./CapsuleCompare";
import { PulseTimeline } from "./PulseTimeline";
import { RevenueFan } from "./RevenueFan";

type Phase = "capsule" | "pulse" | "revenue";

const STAGES: { id: Phase; label: string }[] = [
  { id: "capsule", label: "Plan vs spend" },
  { id: "pulse", label: "Tax over time" },
  { id: "revenue", label: "Where it comes from" },
];

const compact = window.matchMedia("(max-height: 670px)");
const SEEK: Record<Phase, number> = { capsule: 0.12, pulse: 0.52, revenue: 0.8 };
function observeSize(update: () => void) {
  compact.addEventListener("change", update);
  return () => compact.removeEventListener("change", update);
}
export function StoryScroll() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  const [phase, setPhase] = useState<Phase>("capsule");
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  useMotionValueEvent(scrollYProgress, "change", (value) => {
    const next: Phase = value < 0.37 ? "capsule" : value < 0.69 ? "pulse" : "revenue";
    setPhase((prev) => (prev === next ? prev : next));
  });

  const capsuleScale = useTransform(scrollYProgress, [0.06, 0.3], [0.92, 1]);
  const capsuleY = useTransform(scrollYProgress, [0.06, 0.3], [28, 0]);
  const pulseScale = useTransform(scrollYProgress, [0.4, 0.58], [0.94, 1]);
  const pulseY = useTransform(scrollYProgress, [0.4, 0.58], [22, 0]);
  const revenueScale = useTransform(scrollYProgress, [0.74, 0.92], [0.94, 1]);
  const revenueY = useTransform(scrollYProgress, [0.74, 0.92], [22, 0]);
  const dotsOpacity = useTransform(scrollYProgress, [0.05, 0.25], [0, 0.5]);
  const glowY = useTransform(scrollYProgress, [0, 1], ["-12%", "12%"]);

  const short = useSyncExternalStore(observeSize, () => compact.matches);

  // The rail doubles as transport: tapping a stage scrolls the story to it.
  function seek(stage: Phase) {
    const node = ref.current;
    if (!node) return;
    const top = window.scrollY + node.getBoundingClientRect().top;
    const travel = node.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + travel * SEEK[stage], behavior: reduce ? "auto" : "smooth" });
  }
  if (reduce || short) {
    return (
      <div className="story-static" data-testid="story-static">
        <section className="story-block" aria-label="Budget against spend">
          <p className="eyebrow">2024/25 · R million</p>
          <h2 className="story-title">How close was spending to the plan?</h2>
          <CapsuleCompare compact />
        </section>
        <section className="story-block" aria-label="Tax collections over time">
          <p className="eyebrow">Tax collections over time</p>
          <h2 className="story-title">Tax collections over time</h2>
          <PulseTimeline points={TAX_HISTORY} />
        </section>
        <section className="story-block" aria-label="Where tax comes from">
          <p className="eyebrow">Tax collected · 2025/26</p>
          <h2 className="story-title">What makes up R100?</h2>
          <RevenueFan />
        </section>
      </div>
    );
  }

  return (
    <div className="story" ref={ref} data-testid="story" data-phase={phase}>
      <div className="story-stage">
        <motion.span className="story-glow" style={{ y: glowY }} aria-hidden />
        <motion.span className="story-dots" style={{ opacity: dotsOpacity }} aria-hidden />

        <div className="story-chrome">
          <div className="story-progress" aria-hidden>
            <motion.span style={{ scaleX: scrollYProgress }} />
          </div>
          <ol className="story-rail" aria-label="Story stages">
            {STAGES.map((stage, index) => (
              <li key={stage.id} className={cx(phase === stage.id && "is-active")}>
                <button
                  type="button"
                  aria-current={phase === stage.id ? "step" : undefined}
                  onClick={() => seek(stage.id)}
                >
                  <span className="story-step">{String(index + 1).padStart(2, "0")}</span>
                  <span className="story-rail-label">{stage.label}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>

        <motion.div
          className="story-panel"
          data-testid="story-capsules"
          style={{
            scale: capsuleScale,
            y: capsuleY,
            pointerEvents: phase === "capsule" ? "auto" : "none",
          }}
          inert={phase !== "capsule"}
          initial={false}
          animate={{ opacity: phase === "capsule" ? 1 : 0 }}
          transition={{ duration: 0.16, ease: "easeOut" }}
        >
          <p className="eyebrow">2024/25 · R million</p>
          <h2 className="story-title">How close was spending to the plan?</h2>
          <CapsuleCompare compact />
        </motion.div>

        <motion.div
          className="story-panel"
          style={{
            scale: pulseScale,
            y: pulseY,
            pointerEvents: phase === "pulse" ? "auto" : "none",
          }}
          inert={phase !== "pulse"}
          initial={false}
          animate={{ opacity: phase === "pulse" ? 1 : 0 }}
          transition={{ duration: 0.16, ease: "easeOut" }}
        >
          <p className="eyebrow">Five tax years</p>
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
            scale: revenueScale,
            y: revenueY,
            pointerEvents: phase === "revenue" ? "auto" : "none",
          }}
          inert={phase !== "revenue"}
          initial={false}
          animate={{ opacity: phase === "revenue" ? 1 : 0 }}
          transition={{ duration: 0.16, ease: "easeOut" }}
        >
          <p className="eyebrow">Tax collected · 2025/26</p>
          <h2 className="story-title">What makes up R100?</h2>
          <RevenueFan progress={scrollYProgress} />
        </motion.div>
      </div>
    </div>
  );
}
