import type { ReactNode } from "react";
import { motion, type Variants } from "motion/react";
import { SPRING } from "../lib/motion";

/* Decorative shapes only. They carry no figures and are hidden from assistive technology. */

function shift(x = 0, y = 0, rotate = 0): Variants {
  return { hover: { x, y, rotate, transition: SPRING } };
}

const LEAF = "M48 8C66 22 68 42 48 56C28 42 30 22 48 8Z";

const GLYPHS: Record<string, ReactNode> = {
  spending: (
    <>
      {[
        ["#FFEE66", 76, 4],
        ["#FFAD87", 62, 8],
        ["#FF5CA8", 48, 12],
        ["#5CE1FF", 32, 16],
      ].map(([color, width, x], i) => (
        <motion.rect
          key={color}
          x="10"
          y={12 + i * 19}
          width={width}
          height="15"
          rx="7.5"
          fill={color as string}
          variants={shift(x as number)}
        />
      ))}
    </>
  ),
  places: (
    <>
      <motion.circle cx="36" cy="60" r="26" fill="#1F9D68" variants={shift(-5, 4)} />
      <motion.circle cx="40" cy="36" r="22" fill="#FFEE66" variants={shift(-2, -5)} />
      <motion.rect
        x="42"
        y="26"
        width="44"
        height="56"
        rx="22"
        fill="#FFAD87"
        variants={shift(5, 2)}
      />
    </>
  ),
  collected: (
    <>
      <motion.path d={LEAF} fill="#5CE1FF" variants={shift(0, -5)} />
      <motion.path
        d="M44 88C40 66 26 54 6 56C8 78 24 90 44 88Z"
        fill="#FFEE66"
        variants={shift(-5, 3, -4)}
      />
      <motion.path
        d="M52 88C56 66 70 54 90 56C88 78 72 90 52 88Z"
        fill="#FF5CA8"
        variants={shift(5, 3, 4)}
      />
    </>
  ),
  "my-tax": (
    <>
      {[16, 40, 64].map((y, i) => (
        <motion.circle
          key={y}
          cx="68"
          cy={y + 8}
          r="13"
          fill={["#FF5A2C", "#F59E0B", "#FFAD87"][i]}
          variants={shift(7)}
        />
      ))}
      <motion.rect
        x="14"
        y="10"
        width="52"
        height="76"
        rx="24"
        fill="#A78BFA"
        variants={shift(-5)}
      />
    </>
  ),
};

export function FeatureGlyph({ name }: { name: string }) {
  return (
    <svg className="feature-glyph" viewBox="0 0 96 96" aria-hidden>
      {GLYPHS[name]}
    </svg>
  );
}
