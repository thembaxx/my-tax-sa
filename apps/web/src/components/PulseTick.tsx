import { motion, useReducedMotion, useTransform, type MotionValue } from "motion/react";
import { SPRING } from "../lib/motion";
import { cx } from "../lib/format";

type TickStyle = { height: number; active: boolean; end: boolean };

function tickClass({ active, end }: TickStyle) {
  return cx("pulse-tick", active && "is-lit", end && "is-to");
}

export function PulseTick({ height, active, end, delay = 0 }: TickStyle & { delay?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.span
      className={tickClass({ height, active, end })}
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
  end,
  progress,
  from,
  until,
}: TickStyle & { progress: MotionValue<number>; from: number; until: number }) {
  const scaleY = useTransform(progress, [from, until], [0.06, 1]);
  return (
    <motion.span
      className={tickClass({ height, active, end })}
      style={{ height: `${height}%`, scaleY, transformOrigin: "bottom" }}
    />
  );
}
