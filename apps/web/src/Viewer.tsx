import { useRelease } from "./release";
import { ChartBoundary } from "./Recovery";
import { lazy, Suspense, useRef, useState } from "react";
import {
  Rotate3d,
  RotateCcw,
  Layers,
  GraduationCap,
  HeartPulse,
  Building2,
  HandCoins,
  Shield,
  Landmark,
  Coins,
  Wallet,
  TrendingUp,
  LifeBuoy,
} from "./icons";
import { budget, money } from "../../../packages/finance";
import { Button } from "./button";
const Stack = lazy(() => import("./Stack"));
export const icons = [
  GraduationCap,
  HandCoins,
  Coins,
  HeartPulse,
  Building2,
  TrendingUp,
  Shield,
  Landmark,
  Wallet,
  LifeBuoy,
];
const webgl = !!document.createElement("canvas").getContext("webgl2");
export function Viewer({
  year = 1,
  pick,
  home = false,
  totalMode = false,
  base = 100,
  selected,
  angle,
  setAngle,
}: {
  year?: number;
  pick: (i: number) => void;
  home?: boolean;
  totalMode?: boolean;
  base?: number;
  selected?: number;
  angle: number;
  setAngle: (v: number) => void;
}) {
  const [spread, expand] = useState(false),
    start = useRef<[number, number] | null>(null);
  const data = budget(year, useRelease().national.budget);
  const fallback = (
    <div className="fallback">
      {data.map((d, i) => (
        <button
          aria-label={d.name}
          key={i}
          onClick={() => pick(i)}
          style={{ background: d.color, height: d.fraction * 100 + "%" }}
        >
          {i ? "" : money(base, 0)}
        </button>
      ))}
    </div>
  );
  return (
    <div className={"viewer " + (home ? "heroViewer" : "")}>
      <div
        className="sculpture"
        onPointerDown={(e) => {
          start.current = [e.clientX, angle];
        }}
        onPointerMove={(e) => {
          if (start.current && e.buttons)
            setAngle(start.current[1] + (e.clientX - start.current[0]) * 0.014);
        }}
        onPointerLeave={() => (start.current = null)}
        onPointerUp={() => (start.current = null)}
        onPointerCancel={() => (start.current = null)}
      >
        {webgl ? (
          <ChartBoundary fallback={fallback}>
            <Suspense fallback={fallback}>
              <Stack
                spread={spread}
                angle={angle}
                pick={pick}
                label={totalMode ? money(base, 1) + " bn" : money(base, base === 100 ? 0 : 2)}
                selected={selected}
                year={year}
              />
            </Suspense>
          </ChartBoundary>
        ) : (
          fallback
        )}
      </div>
      {webgl && (
        <div className="viewerTools">
          <button onClick={() => setAngle(angle + 0.65)} aria-label="Rotate sculpture">
            <Rotate3d size={17} />
            <span>Drag to rotate</span>
          </button>
          <b />
          <button onClick={() => expand(!spread)}>
            <Layers size={16} />
            {spread ? "Stack" : "Separate"}
          </button>
          {Math.abs(angle + 0.61) > 0.02 && (
            <Button
              size="icon"
              variant="ghost"
              aria-label="Reset rotation"
              onClick={() => setAngle(-0.61)}
            >
              <RotateCcw size={16} />
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
