import { useRef, type RefObject } from "react";
import { motion } from "motion/react";
import { coverageOfProvince, provinces } from "../data";
import { CoverageBadge, ProvenanceLinks } from "../ui/Badges";
import { SPRING } from "../lib/motion";
import { cx } from "../lib/format";
import { Landscape } from "./Landscape";

type DeckProps = {
  active: number;
  railVisible: boolean;
  onActive: (index: number) => void;
  onOpen: (index: number) => void;
  deckRef: RefObject<HTMLDivElement | null>;
  scrollLock: RefObject<boolean>;
};

export function ProvinceDeck({
  active,
  railVisible,
  onActive,
  onOpen,
  deckRef,
  scrollLock,
}: DeckProps) {
  const drag = useRef<{ x: number; left: number } | null>(null);
  const moved = useRef(false);

  function onScroll() {
    const el = deckRef.current;
    if (!el || scrollLock.current) return;
    const center = el.scrollLeft + el.clientWidth / 2;
    let best = active;
    let bestDist = Infinity;
    el.querySelectorAll<HTMLElement>("[data-province]").forEach((card) => {
      const mid = card.offsetLeft + card.offsetWidth / 2;
      const dist = Math.abs(mid - center);
      if (dist < bestDist) {
        bestDist = dist;
        best = Number(card.dataset.province);
      }
    });
    if (Number.isInteger(best) && best !== active) onActive(best);
  }

  return (
    <div
      className="place-deck"
      ref={deckRef}
      onScroll={onScroll}
      role="region"
      aria-label="Province carousel"
      onPointerDown={(event) => {
        moved.current = false;
        scrollLock.current = false;
        if (event.pointerType !== "mouse" || !deckRef.current || event.button !== 0) return;
        drag.current = { x: event.clientX, left: deckRef.current.scrollLeft };
      }}
      onPointerMove={(event) => {
        if (!drag.current || !deckRef.current) return;
        const dx = event.clientX - drag.current.x;
        if (Math.abs(dx) > 6) moved.current = true;
        deckRef.current.scrollLeft = drag.current.left - dx;
      }}
      onPointerUp={() => {
        drag.current = null;
      }}
      onPointerCancel={() => {
        drag.current = null;
      }}
      onPointerLeave={() => {
        drag.current = null;
      }}
    >
      {provinces.map(([name, assessed], index) => {
        const coverage = coverageOfProvince(index);
        const isActive = index === active;
        const showFocus = !railVisible;
        return (
          <motion.article
            key={name}
            data-province={index}
            className={cx("place-card", isActive && "is-active", index < active && "is-left")}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...SPRING, delay: index * 0.035 }}
          >
            <button
              type="button"
              className="place-card-main"
              aria-label={`${name} — ${coverage.label} data coverage, ${assessed.toLocaleString("en-US")} million rand in assessed personal income tax · 2024/25`}
              onClick={() => {
                if (!moved.current) onOpen(index);
                moved.current = false;
              }}
            >
              <span className="province-head">
                {isActive && showFocus ? (
                  <motion.span
                    layoutId="active-province"
                    className="province-focus"
                    transition={SPRING}
                  >
                    <span className="place-card-index mono">
                      {String(index + 1).padStart(2, "0")}
                      <span> / 09</span>
                    </span>
                    <span className="place-card-title">{name}</span>
                  </motion.span>
                ) : isActive ? (
                  <span className="province-focus is-placeholder" aria-hidden />
                ) : (
                  <span className="province-focus">
                    <span className="place-card-index mono">
                      {String(index + 1).padStart(2, "0")}
                      <span> / 09</span>
                    </span>
                    <span className="place-card-title">{name}</span>
                  </span>
                )}
              </span>
              <Landscape province={index} />
              <span className="place-card-metric">
                <b>
                  <i>R</i>
                  {assessed.toLocaleString("en-US")}
                  <i>m</i>
                </b>
                personal income tax assessed in 2024/25
              </span>
              <CoverageBadge level={coverage.label} />
            </button>
            <ProvenanceLinks />
          </motion.article>
        );
      })}
    </div>
  );
}
