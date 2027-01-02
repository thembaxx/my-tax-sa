import { motion, useReducedMotion, type MotionValue } from "motion/react";
import type { SeriesPoint } from "../lib/series";
import { SPRING } from "../lib/motion";
import { niceTicks } from "../lib/scale";
import { PulseLabels, formatPulseAxis, formatPulseValue } from "./PulseLabels";
import { PulseTick, ScrollPulseTick } from "./PulseTick";
import { usePulseRange } from "./usePulseRange";

type PulseProps = {
  points: SeriesPoint[];
  title?: string;
  scroll?: { progress: MotionValue<number>; start: number; end: number };
  testId?: string;
};

export function PulseTimeline({
  points,
  title = "Tax collections over time",
  scroll,
  testId = "pulse-timeline",
}: PulseProps) {
  const range = usePulseRange(points);
  const { n, last, a, b, left, right, from, to, deltaCopy, Trend, plotRef, max, pct } = range;
  const { begin, move, end, key } = range;
  const reduce = useReducedMotion();
  const [deltaLead, deltaTail] = deltaCopy.split(".");
  const level = (value: number) => `${(value / max) * 100}%`;
  const handles = [
    { id: "a", at: left, label: "Compare from period", min: 0, max: b, now: a, point: from },
    { id: "b", at: right, label: "Compare to period", min: a, max: last, now: b, point: to },
  ] as const;

  return (
    <div className="pulse-timeline" data-testid={testId} role="group" aria-label={title}>
      <div className="pulse-head">
        <strong className="pulse-delta-value" data-testid="pulse-delta" aria-live="polite">
          {deltaLead}
          {deltaTail !== undefined && <span className="figure-dim">.{deltaTail}</span>}
          <span className="sr-only">
            {" "}
            from {from.label} to {to.label}
          </span>
        </strong>
        <span className="pulse-delta-period" aria-hidden>
          <Trend size={18} weight="bold" />
          {from.label} to {to.label}
        </span>
      </div>

      <div className="pulse-plot" ref={plotRef}>
        {niceTicks(max, 5).map((tick) => (
          <span className="pulse-grid" key={tick} style={{ bottom: level(tick) }} aria-hidden>
            <em>{tick ? formatPulseAxis(tick).replace("0tn", "tn") : "R0"}</em>
          </span>
        ))}
        <div
          className="pulse-band"
          style={{ left: `${left}%`, width: `${right - left}%` }}
          onPointerDown={(event) => begin("band", event)}
          onPointerMove={move}
          onPointerUp={end}
          onPointerCancel={end}
        >
          {[from, to].map((point, i) => (
            <motion.span
              key={i}
              className={i ? "pulse-level is-to" : "pulse-level"}
              initial={false}
              animate={{ bottom: level(point.value) }}
              transition={reduce ? { duration: 0 } : SPRING}
              aria-hidden
            />
          ))}
        </div>
        {points.map((point, index) => {
          const height = (point.value / max) * 100;
          const tick = { height, active: index >= a && index <= b, end: index === b };
          const start = scroll
            ? scroll.start + (index / Math.max(1, n - 1)) * (scroll.end - scroll.start - 0.12)
            : 0;
          return (
            <div className="pulse-slot" key={point.label} style={{ left: `${pct(index)}%` }}>
              {scroll ? (
                <ScrollPulseTick
                  {...tick}
                  progress={scroll.progress}
                  from={start}
                  until={start + 0.12}
                />
              ) : (
                <PulseTick {...tick} delay={index * 0.07} />
              )}
            </div>
          );
        })}
        {handles.map((handle) => (
          <button
            key={handle.id}
            type="button"
            className={`pulse-handle is-${handle.id}`}
            style={{ left: `${handle.at}%` }}
            role="slider"
            aria-label={handle.label}
            aria-valuemin={handle.min}
            aria-valuemax={handle.max}
            aria-valuenow={handle.now}
            aria-valuetext={`${handle.point.label}, ${formatPulseValue(handle.point.value)}`}
            data-testid={`pulse-handle-${handle.id}`}
            onPointerDown={(event) => begin(handle.id, event)}
            onPointerMove={move}
            onPointerUp={end}
            onPointerCancel={end}
            onKeyDown={(event) => key(handle.id, event)}
          >
            <span aria-hidden />
          </button>
        ))}
      </div>

      <PulseLabels points={points} a={a} b={b} pct={pct} />
      <p className="pulse-hint">Drag the handles to compare other years.</p>
      <p className="sr-only">
        {points.map((point) => `${point.label}: ${formatPulseValue(point.value)}`).join(". ")}.
      </p>
    </div>
  );
}
