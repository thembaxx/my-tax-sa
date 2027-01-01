import { motion, useReducedMotion, useTransform, type MotionValue } from "motion/react";
import { SPRING } from "../lib/motion";
import { cx } from "../lib/format";

type TickStyle = { height: number; active: boolean; peak: boolean };

function tickClass({ active, peak }: TickStyle) {
  return cx("pulse-tick", active && "is-lit", peak && "is-peak");
}

export function PulseTick({ height, active, peak, delay = 0 }: TickStyle & { delay?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.span
      className={tickClass({ height, active, peak })}
      style={{ height: `${height}%`, transformOrigin: "bottom" }}
      initial={reduce ? false : { scaleY: 0 }}
      whileInView={{ scaleY: 1 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={reduce ? { duration: 0 } : { ...SPRING, delay }}
    />
  );
}

export function ScrollPulseTick({
  height,
  active,
  peak,
  progress,
  start,
  end,
}: TickStyle & { progress: MotionValue<number>; start: number; end: number }) {
  const scaleY = useTransform(progress, [start, end], [0.06, 1]);
  return (
    <motion.span
      className={tickClass({ height, active, peak })}
      style={{ height: `${height}%`, scaleY, transformOrigin: "bottom" }}
    />
  );
}
