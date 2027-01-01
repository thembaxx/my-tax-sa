import type { MotionValue } from "motion/react";
import type { SeriesPoint } from "../lib/series";
import { PulseLabels, formatPulseValue } from "./PulseLabels";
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
  const { n, last, a, b, left, right, from, to, deltaCopy, Trend, plotRef, peak, max, pct } = range;
  const { begin, move, end, key } = range;
  const [deltaLead, deltaTail] = deltaCopy.split(".");

  return (
    <div className="pulse-timeline" data-testid={testId} role="group" aria-label={title}>
      <div className="pulse-head">
        <div className="pulse-delta" data-testid="pulse-delta" aria-live="polite">
          <span className="pulse-delta-icon" aria-hidden>
            <Trend size={15} weight="bold" />
          </span>
          <strong className="pulse-delta-value">
            {deltaLead}
            {deltaTail !== undefined && <span className="figure-dim">.{deltaTail}</span>}
          </strong>
          <span className="pulse-delta-period">
            {from.label} → {to.label}
          </span>
        </div>
        <span className="pulse-scale">Peak {formatPulseValue(max)}</span>
      </div>

      <div className="pulse-plot" ref={plotRef}>
        <span className="pulse-baseline" aria-hidden />
        <div
          className="pulse-band"
          style={{ left: `${left}%`, width: `${right - left}%` }}
          onPointerDown={(event) => begin("band", event)}
          onPointerMove={move}
          onPointerUp={end}
          onPointerCancel={end}
        >
          <span className="pulse-band-glow" aria-hidden />
        </div>
        {points.map((point, index) => {
          const height = Math.max(8, (point.value / max) * 100);
          const lit = index >= a && index <= b;
          const start = scroll
            ? scroll.start + (index / Math.max(1, n - 1)) * (scroll.end - scroll.start - 0.12)
            : 0;
          return (
            <div className="pulse-slot" key={point.label} style={{ left: `${pct(index)}%` }}>
              {index === peak && (
                <span
                  className="pulse-peak"
                  style={{
                    bottom: `calc(${height}% + 8px)`,
                    transform:
                      pct(peak) > 85
                        ? "translateX(-100%)"
                        : pct(peak) < 15
                          ? "translateX(0%)"
                          : "translateX(-50%)",
                  }}
                >
                  <i aria-hidden /> Peak
                </span>
              )}
              {scroll ? (
                <ScrollPulseTick
                  height={height}
                  active={lit}
                  peak={index === peak}
                  progress={scroll.progress}
                  start={start}
                  end={start + 0.12}
                />
              ) : (
                <PulseTick
                  height={height}
                  active={lit}
                  peak={index === peak}
                  delay={index * 0.07}
                />
              )}
            </div>
          );
        })}
        <button
          type="button"
          className="pulse-handle is-a"
          style={{ left: `${left}%` }}
          role="slider"
          aria-label="Compare from period"
          aria-valuemin={0}
          aria-valuemax={b}
          aria-valuenow={a}
          aria-valuetext={`${from.label}, ${formatPulseValue(from.value)}`}
          data-testid="pulse-handle-a"
          onPointerDown={(event) => begin("a", event)}
          onPointerMove={move}
          onPointerUp={end}
          onPointerCancel={end}
          onKeyDown={(event) => key("a", event)}
        >
          <span aria-hidden />
        </button>
        <button
          type="button"
          className="pulse-handle is-b"
          style={{ left: `${right}%` }}
          role="slider"
          aria-label="Compare to period"
          aria-valuemin={a}
          aria-valuemax={last}
          aria-valuenow={b}
          aria-valuetext={`${to.label}, ${formatPulseValue(to.value)}`}
          data-testid="pulse-handle-b"
          onPointerDown={(event) => begin("b", event)}
          onPointerMove={move}
          onPointerUp={end}
          onPointerCancel={end}
          onKeyDown={(event) => key("b", event)}
        >
          <span aria-hidden />
        </button>
      </div>

      <PulseLabels points={points} a={a} b={b} last={last} pct={pct} />
      <p className="sr-only">
        {points.map((point) => `${point.label}: ${formatPulseValue(point.value)}`).join(". ")}.
      </p>
    </div>
  );
}
