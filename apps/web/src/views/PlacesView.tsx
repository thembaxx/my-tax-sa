import { useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import { coverageOf, coverageOfProvince, municipalitiesInProvince, provinces } from "../data";
import { CoverageBadge, ProvenanceLinks } from "../ui/Badges";
import { IconButton } from "../ui/Button";
import { Sheet } from "../ui/Sheet";
import { PlaceDetail, type Place } from "../components/PlaceDetail";

export function PlacesView() {
  const deckRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; left: number } | null>(null);
  const moved = useRef(false);
  const [province, setProvince] = useState<number | null>(null);
  const [place, setPlace] = useState<Place | null>(null);

  const rows = useMemo(() => municipalitiesInProvince(province ?? 0), [province]);
  const provinceName = province === null ? "" : (provinces[province]?.[0] ?? "");
  const provinceCoverage = useMemo(
    () => (province === null ? null : coverageOfProvince(province)),
    [province],
  );

  function nudge(direction: number) {
    deckRef.current?.scrollBy({ left: direction * 276, behavior: "smooth" });
  }
  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse" || !deckRef.current) return;
    drag.current = { x: event.clientX, left: deckRef.current.scrollLeft };
    moved.current = false;
  }
  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!drag.current || !deckRef.current) return;
    const dx = event.clientX - drag.current.x;
    if (Math.abs(dx) > 6) moved.current = true;
    deckRef.current.scrollLeft = drag.current.left - dx;
  }
  function endDrag() {
    drag.current = null;
    window.setTimeout(() => {
      moved.current = false;
    }, 0);
  }
  function openProvince(index: number) {
    if (moved.current) return;
    setPlace(null);
    setProvince(index);
  }
  function closeSheet(open: boolean) {
    if (!open) {
      setProvince(null);
      setPlace(null);
    }
  }

  return (
    <div className="view wrap page">
      <header className="view-head">
        <p className="eyebrow">Province & metro deck</p>
        <h2>Places</h2>
        <p className="view-lede">
          Swipe through the nine provinces. Tap a card to open its metros, municipalities,
          categories and recent tenders.
        </p>
      </header>

      <div
        className="place-deck"
        ref={deckRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerLeave={endDrag}
      >
        {provinces.map(([name, assessed], index) => {
          const coverage = coverageOfProvince(index);
          return (
            <motion.article
              key={name}
              className="place-card"
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 240, damping: 26, delay: index * 0.035 }}
            >
              <button
                type="button"
                className="place-card-main"
                aria-label={`${name} — ${coverage.label} data coverage, ${assessed.toLocaleString("en-US")} assessed taxpayers`}
                onClick={() => openProvince(index)}
              >
                <span className="place-card-index mono">
                  {String(index + 1).padStart(2, "0")}
                  <span> / 09</span>
                </span>
                <span className="place-card-title">{name}</span>
                <span className="place-card-metric">
                  {assessed.toLocaleString("en-US")} assessed taxpayers
                </span>
                <CoverageBadge level={coverage.label} />
              </button>
              <ProvenanceLinks />
            </motion.article>
          );
        })}
      </div>

      <div className="deck-controls">
        <IconButton label="Previous province" onClick={() => nudge(-1)}>
          <CaretLeft size={18} weight="bold" />
        </IconButton>
        <span className="deck-caption muted">Swipe or scroll</span>
        <IconButton label="Next province" onClick={() => nudge(1)}>
          <CaretRight size={18} weight="bold" />
        </IconButton>
      </div>

      <Sheet
        open={province !== null}
        onOpenChange={closeSheet}
        title={place ? place.name : provinceName}
        eyebrow={place ? "Municipality" : "Province"}
      >
        {place ? (
          <PlaceDetail place={place} onBack={() => setPlace(null)} />
        ) : (
          <div className="province-body">
            <div className="sheet-summary">
              {provinceCoverage && <CoverageBadge level={provinceCoverage.label} />}
              <ProvenanceLinks />
            </div>
            <p className="sheet-note">
              {rows.length} municipalities. Solid coverage comes from the audited municipal
              baseline; places without enough fields are marked baseline only.
            </p>
            <ul className="place-list">
              {[...rows]
                .sort((a, b) => b.total - a.total)
                .map((row) => (
                  <li key={row.id}>
                    <button type="button" className="place-row" onClick={() => setPlace(row)}>
                      <span className="place-row-main">
                        <strong>{row.name}</strong>
                        <span className="mono muted">{row.id}</span>
                      </span>
                      <span className="place-row-money mono">
                        {Intl.NumberFormat("en-ZA", {
                          notation: "compact",
                          maximumFractionDigits: 1,
                        }).format(row.total)}{" "}
                        rand
                      </span>
                      <CoverageBadge level={coverageOf(row.id).label} />
                    </button>
                  </li>
                ))}
            </ul>
          </div>
        )}
      </Sheet>
    </div>
  );
}
