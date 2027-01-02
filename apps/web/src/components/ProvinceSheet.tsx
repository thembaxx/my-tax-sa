import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import { DATA_COLORS, coverageOfProvince, municipalitiesInProvince, provinces } from "../data";
import { CoverageBadge, ProvenanceLinks } from "../ui/Badges";
import { Sheet } from "../ui/Sheet";
import { SPRING } from "../lib/motion";
import { PlaceDetail, type Place } from "./PlaceDetail";
import { PlaceRow } from "./PlaceRow";

/** Province list and municipality detail, sharing one sheet with a searchable list. */
export function ProvinceSheet({
  province,
  place,
  onPlace,
  onOpenChange,
}: {
  province: number | null;
  place: Place | null;
  onPlace: (place: Place | null) => void;
  onOpenChange: (open: boolean) => void;
}) {
  const open = province !== null;
  const [query, setQuery] = useState("");
  const listScroll = useRef(0);
  const wasOpen = useRef(false);

  const info = useMemo(() => {
    if (province === null) return null;
    const rows = [...municipalitiesInProvince(province)].sort((a, b) => b.total - a.total);
    return {
      name: provinces[province]?.[0] ?? "",
      rows,
      coverage: coverageOfProvince(province),
      peak: Math.max(1, ...rows.map((row) => row.total)),
    };
  }, [province]);

  const needle = query.trim().toLowerCase();
  const shown = info
    ? needle
      ? info.rows.filter(
          (row) => row.name.toLowerCase().includes(needle) || row.id.toLowerCase().includes(needle),
        )
      : info.rows
    : [];

  // Opening a municipality starts at the top; coming back restores the list position.
  useLayoutEffect(() => {
    if (!open) {
      wasOpen.current = false;
      return;
    }
    const body = document.querySelector<HTMLElement>(".sheet-body");
    if (!body) return;
    if (place) {
      body.scrollTop = 0;
      wasOpen.current = true;
      return;
    }
    if (!wasOpen.current) listScroll.current = 0;
    body.scrollTop = listScroll.current;
    wasOpen.current = true;
    const frame = requestAnimationFrame(() => {
      const next = document.querySelector<HTMLElement>(".sheet-body");
      if (next) next.scrollTop = listScroll.current;
    });
    return () => cancelAnimationFrame(frame);
  }, [open, place]);

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  function openPlace(row: Place) {
    listScroll.current = document.querySelector<HTMLElement>(".sheet-body")?.scrollTop ?? 0;
    onPlace(row);
  }

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      title={place ? place.name : (info?.name ?? "")}
      eyebrow={place ? "Municipality" : "Province"}
    >
      {place ? (
        <motion.div
          key={place.id}
          initial={{ opacity: 0.3, x: 36 }}
          animate={{ opacity: 1, x: 0 }}
          transition={SPRING}
        >
          <PlaceDetail place={place} onBack={() => onPlace(null)} />
        </motion.div>
      ) : (
        info && (
          <motion.div
            key="list"
            className="province-body"
            initial={{ opacity: 0.3, x: -36 }}
            animate={{ opacity: 1, x: 0 }}
            transition={SPRING}
          >
            <div className="sheet-summary">
              <CoverageBadge level={info.coverage.label} />
              <ProvenanceLinks />
            </div>
            <p className="sheet-note">
              {info.rows.length} municipalities. Solid coverage comes from the audited municipal
              baseline; places without enough fields are marked baseline only.
            </p>
            <input
              className="place-search"
              type="search"
              aria-label={`Search municipalities in ${info.name}`}
              placeholder="Search municipalities"
              autoComplete="off"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            {shown.length > 0 ? (
              <ul className="place-list">
                {shown.map((row) => (
                  <PlaceRow
                    key={row.id}
                    row={row}
                    peak={info.peak}
                    color={DATA_COLORS[province ?? 0]}
                    onOpen={openPlace}
                  />
                ))}
              </ul>
            ) : (
              <p className="sheet-note" role="status">
                No municipality matches “{query.trim()}”. Check the spelling or clear the search.
              </p>
            )}
          </motion.div>
        )
      )}
    </Sheet>
  );
}
