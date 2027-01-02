import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import { SPRING } from "../lib/motion";
import { DATA_COLORS, coverageOfProvince, municipalitiesInProvince, provinces } from "../data";
import { CoverageBadge, ProvenanceLinks } from "../ui/Badges";
import { IconButton } from "../ui/Button";
import { Sheet } from "../ui/Sheet";
import { PlaceDetail, type Place } from "../components/PlaceDetail";
import { PlaceRow } from "../components/PlaceRow";
import { ProvinceDeck } from "../components/ProvinceDeck";
import { ProvinceRail } from "../components/ProvinceRail";

type PlacesProps = {
  active: number;
  onActive: (index: number) => void;
  jumpSignal: number;
};

export function PlacesView({ active, onActive, jumpSignal }: PlacesProps) {
  const deckRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const scrollLock = useRef(false);
  const scrollTimer = useRef<number | null>(null);
  const activeRef = useRef(active);
  activeRef.current = active;
  const [railVisible, setRailVisible] = useState(false);
  const [province, setProvince] = useState<number | null>(null);
  const [place, setPlace] = useState<Place | null>(null);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => setRailVisible(!entry.isIntersecting && entry.boundingClientRect.top < 0),
      { rootMargin: "-72px 0px 0px 0px", threshold: 0 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  function scrollToProvince(index: number) {
    const deck = deckRef.current;
    const card = deck?.querySelector<HTMLElement>(`[data-province="${index}"]`);
    if (!deck || !card) return;
    const left = card.offsetLeft - (deck.clientWidth - card.offsetWidth) / 2;
    const reduce =
      typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
    scrollLock.current = true;
    if (scrollTimer.current) window.clearTimeout(scrollTimer.current);
    scrollTimer.current = window.setTimeout(
      () => {
        scrollLock.current = false;
      },
      reduce ? 0 : 650,
    );
    if (reduce) {
      deck.scrollLeft = left;
      scrollLock.current = false;
      return;
    }
    deck.scrollTo({
      left,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }

  useEffect(() => {
    if (!jumpSignal) return;
    scrollToProvince(activeRef.current);
    window.scrollTo({
      top: 0,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }, [jumpSignal]);

  useEffect(
    () => () => {
      if (scrollTimer.current) window.clearTimeout(scrollTimer.current);
    },
    [],
  );

  const activeName = provinces[active]?.[0] ?? "";
  const rows = useMemo(() => municipalitiesInProvince(active), [active]);
  const topRows = useMemo(() => [...rows].sort((a, b) => b.total - a.total).slice(0, 10), [rows]);
  const provinceRows = useMemo(
    () => (province === null ? [] : municipalitiesInProvince(province)),
    [province],
  );
  const provinceName = province === null ? "" : (provinces[province]?.[0] ?? "");
  const provinceCoverage = useMemo(
    () => (province === null ? null : coverageOfProvince(province)),
    [province],
  );

  function nudge(direction: number) {
    deckRef.current?.scrollBy({
      left: direction * 300,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }
  function jump(index: number) {
    onActive(index);
    scrollToProvince(index);
    window.scrollTo({
      top: 0,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }
  function openProvince(index: number) {
    setPlace(null);
    setProvince(index);
  }
  function openPlace(index: number, row: Place) {
    setProvince(index);
    setPlace(row);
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
        <p className="eyebrow">South Africa · 9 provinces</p>
        <h2>Places</h2>
        <p className="view-lede">
          Swipe through the provinces. Tap a card to explore municipal spending.
        </p>
      </header>

      <ProvinceRail active={active} visible={railVisible} onJump={jump} />

      <ProvinceDeck
        active={active}
        railVisible={railVisible}
        onActive={onActive}
        onOpen={openProvince}
        deckRef={deckRef}
        scrollLock={scrollLock}
      />
      <div ref={sentinelRef} className="rail-sentinel" aria-hidden />

      <div className="deck-controls">
        <IconButton label="Previous province" onClick={() => nudge(-1)}>
          <CaretLeft size={18} weight="bold" />
        </IconButton>
        <span className="deck-caption muted">Swipe or scroll</span>
        <IconButton label="Next province" onClick={() => nudge(1)}>
          <CaretRight size={18} weight="bold" />
        </IconButton>
      </div>

      <section className="province-overview" aria-labelledby="overview-title">
        <div className="section-head">
          <p className="eyebrow">Showing {String(active + 1).padStart(2, "0")} / 09</p>
          <h3 id="overview-title">{activeName} at a glance</h3>
        </div>
        <p className="compare-note">
          Up to ten municipalities ranked by audited spending in 2023/24. Tap one for the breakdown.
        </p>
        <ul className="place-list">
          {topRows.map((row) => (
            <PlaceRow
              key={row.id}
              row={{ id: row.id, name: row.name, total: row.total }}
              peak={topRows[0].total}
              color={DATA_COLORS[active]}
              onOpen={(next) => openPlace(active, next)}
            />
          ))}
        </ul>
      </section>

      <Sheet
        open={province !== null}
        onOpenChange={closeSheet}
        title={place ? place.name : provinceName}
        eyebrow={place ? "Municipality" : "Province"}
      >
        {place ? (
          <motion.div
            key={place.id}
            initial={{ opacity: 0.3, x: 36 }}
            animate={{ opacity: 1, x: 0 }}
            transition={SPRING}
          >
            <PlaceDetail place={place} onBack={() => setPlace(null)} />
          </motion.div>
        ) : (
          <motion.div
            key="list"
            className="province-body"
            initial={{ opacity: 0.3, x: -36 }}
            animate={{ opacity: 1, x: 0 }}
            transition={SPRING}
          >
            <div className="sheet-summary">
              {provinceCoverage && <CoverageBadge level={provinceCoverage.label} />}
              <ProvenanceLinks />
            </div>
            <p className="sheet-note">
              {provinceRows.length} municipalities. Solid coverage comes from the audited municipal
              baseline; places without enough fields are marked baseline only.
            </p>
            <ul className="place-list">
              {[...provinceRows]
                .sort((a, b) => b.total - a.total)
                .map((row) => (
                  <PlaceRow
                    key={row.id}
                    row={row}
                    peak={Math.max(...provinceRows.map((item) => item.total))}
                    color={DATA_COLORS[province ?? 0]}
                    onOpen={setPlace}
                  />
                ))}
            </ul>
          </motion.div>
        )}
      </Sheet>
    </div>
  );
}
