import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { Minus, TrendDown, TrendUp } from "@phosphor-icons/react";
import type { SeriesPoint } from "../lib/series";

export function usePulseRange(points: SeriesPoint[]) {
  const n = points.length;
  const last = n - 1;
  const [range, setRange] = useState<[number, number]>(() => [Math.max(0, n - 2), last]);
  const [a, b] = range;
  const plotRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ mode: "band" | "a" | "b"; x: number; start: [number, number] } | null>(
    null,
  );
  const max = Math.max(...points.map((point) => point.value), 1);
  const peak = points.reduce(
    (best, point, index) => (point.value > points[best].value ? index : best),
    0,
  );
  const pct = (index: number) => (last ? (index / last) * 100 : 0);
  const left = pct(a);
  const right = pct(b);
  const from = points[a] ?? points[0];
  const to = points[b] ?? points[0];
  const change = from.value ? ((to.value - from.value) / from.value) * 100 : 0;
  const deltaCopy = `${change > 0 ? "+" : change < 0 ? "−" : ""}${Math.abs(change).toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;
  const Trend = change > 0 ? TrendUp : change < 0 ? TrendDown : Minus;

  function indexAt(clientX: number) {
    const rect = plotRef.current?.getBoundingClientRect();
    if (!rect) return a;
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    return Math.round(ratio * last);
  }

  function begin(mode: "band" | "a" | "b", event: PointerEvent<HTMLElement>) {
    event.preventDefault();
    event.stopPropagation();
    drag.current = { mode, x: event.clientX, start: [a, b] };
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      /* pointer capture is best-effort */
    }
  }

  function move(event: PointerEvent<HTMLElement>) {
    const current = drag.current;
    if (!current) return;
    if (current.mode === "a") {
      const idx = Math.min(b, Math.max(0, indexAt(event.clientX)));
      if (idx !== a) setRange([idx, b]);
      return;
    }
    if (current.mode === "b") {
      const idx = Math.max(a, Math.min(last, indexAt(event.clientX)));
      if (idx !== b) setRange([a, idx]);
      return;
    }
    const rect = plotRef.current?.getBoundingClientRect();
    if (!rect) return;
    const step = last ? rect.width / last : 1;
    const shift = Math.round((event.clientX - current.x) / step);
    const span = current.start[1] - current.start[0];
    const next = Math.min(last - span, Math.max(0, current.start[0] + shift));
    if (next !== a || next + span !== b) setRange([next, next + span]);
  }

  function end() {
    drag.current = null;
  }

  function key(which: "a" | "b", event: KeyboardEvent<HTMLButtonElement>) {
    const step =
      event.key === "ArrowLeft" || event.key === "ArrowDown"
        ? -1
        : event.key === "ArrowRight" || event.key === "ArrowUp"
          ? 1
          : 0;
    if (step) {
      event.preventDefault();
      setRange(([x, y]) =>
        which === "a"
          ? [Math.min(y, Math.max(0, x + step)), y]
          : [x, Math.max(x, Math.min(last, y + step))],
      );
    } else if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      const edge = event.key === "Home" ? (which === "a" ? 0 : a) : which === "a" ? b : last;
      setRange(([x, y]) => (which === "a" ? [edge, y] : [x, edge]));
    }
  }

  return {
    n,
    last,
    a,
    b,
    left,
    right,
    from,
    to,
    change,
    deltaCopy,
    Trend,
    plotRef,
    peak,
    max,
    pct,
    begin,
    move,
    end,
    key,
  };
}
