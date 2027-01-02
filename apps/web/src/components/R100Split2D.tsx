import { useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import type { SplitRow } from "./split-types";
import { buildTileMap } from "./split-field-data";
import { SPRING } from "../lib/motion";

export function R100Split2D({
  rows,
  active,
  label,
  onPick,
}: {
  rows: SplitRow[];
  active: number;
  label: string;
  onPick?: (category: number) => void;
}) {
  const reduce = useReducedMotion();
  const dragging = useRef(false);
  const tiles = buildTileMap(rows);

  function pick(event: React.PointerEvent<HTMLDivElement>) {
    if (!onPick) return;
    const node = document.elementFromPoint(event.clientX, event.clientY);
    const tile = node instanceof HTMLElement ? node.closest<HTMLElement>("[data-cat]") : null;
    if (!tile?.dataset.cat) return;
    const category = Number(tile.dataset.cat);
    if (Number.isInteger(category) && category >= 0 && category < rows.length) onPick(category);
  }

  return (
    <div
      className="split-grid split-2d"
      role="img"
      aria-label={label}
      onPointerDown={(event) => {
        if (!onPick || !event.isPrimary || event.button !== 0) return;
        dragging.current = true;
        pick(event);
        try {
          event.currentTarget.setPointerCapture(event.pointerId);
        } catch {
          /* pointer capture is best-effort */
        }
      }}
      onPointerMove={(event) => {
        if (dragging.current) pick(event);
      }}
      onPointerUp={() => {
        dragging.current = false;
      }}
      onPointerCancel={() => {
        dragging.current = false;
      }}
    >
      {tiles.map((pieces, index) => (
        <span key={index} className="tile-cell">
          {pieces.map(({ category, width }) => {
            const isActive = active === category;
            return (
              <motion.span
                key={category}
                className="split-tile"
                data-cat={category}
                initial={false}
                style={{ background: rows[category].color, width: width * 100 + "%" }}
                animate={{ opacity: isActive ? 1 : 0.46, y: reduce || !isActive ? 0 : -2 }}
                transition={reduce ? { duration: 0 } : SPRING}
              />
            );
          })}
        </span>
      ))}
    </div>
  );
}
