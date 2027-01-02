import { useState } from "react";
import { CaretDown, CaretLeft, Check, GearSix } from "@phosphor-icons/react";
import { sx } from "../lib/format";
import { usePrefs } from "../lib/prefs";
import { provinces, years } from "../data";
import { IconButton } from "../ui/Button";
import { Popover } from "../ui/Popover";

const TITLES: Record<string, string> = {
  collected: "SARS",
  "my-tax": "2026/27",
};

function YearMenu() {
  const { fiscalYear, setFiscalYear, shortYear } = usePrefs();
  const [open, setOpen] = useState(false);
  return (
    <Popover
      open={open}
      onOpenChange={setOpen}
      label="Choose budget year"
      trigger={
        <button type="button" className="topbar-context" aria-label={`Budget year ${shortYear()}`}>
          <span>{shortYear()}</span>
          <CaretDown size={12} weight="bold" aria-hidden />
        </button>
      }
    >
      <div className="popover-list" role="group" aria-label="Budget years">
        {years.map((label, index) => (
          <button
            key={label}
            type="button"
            className={sx("popover-item", index === fiscalYear && "is-active")}
            aria-pressed={index === fiscalYear}
            onClick={() => {
              setFiscalYear(index);
              setOpen(false);
            }}
          >
            <span>{label}</span>
            {index === fiscalYear && <Check size={14} weight="bold" aria-hidden />}
          </button>
        ))}
      </div>
    </Popover>
  );
}

function PlaceMenu({ active, onPick }: { active: number; onPick: (index: number) => void }) {
  const [open, setOpen] = useState(false);
  const name = provinces[active]?.[0] ?? "National";
  return (
    <Popover
      open={open}
      onOpenChange={setOpen}
      label="Choose province"
      trigger={
        <button type="button" className="topbar-context" aria-label={`National, viewing ${name}`}>
          <span>National</span>
          <CaretDown size={12} weight="bold" aria-hidden />
        </button>
      }
    >
      <div className="popover-list" role="group" aria-label="Provinces">
        {provinces.map(([provinceName], index) => (
          <button
            key={provinceName}
            type="button"
            className={sx("popover-item", index === active && "is-active")}
            aria-pressed={index === active}
            onClick={() => {
              onPick(index);
              setOpen(false);
            }}
          >
            <span>{provinceName}</span>
            {index === active && <Check size={14} weight="bold" aria-hidden />}
          </button>
        ))}
      </div>
    </Popover>
  );
}

export function TopBar({
  route,
  inApp,
  go,
  onSettings,
  placesActive,
  onPickProvince,
}: {
  route: string;
  inApp: boolean;
  go: (to: string) => void;
  onSettings: () => void;
  placesActive: number;
  onPickProvince: (index: number) => void;
}) {
  return (
    <header className="topbar" role="banner">
      <div className="topbar-inner wrap">
        <div className="topbar-side">
          {inApp ? (
            <IconButton label="Back to overview" className="topbar-btn" onClick={() => go("home")}>
              <CaretLeft size={20} weight="bold" />
            </IconButton>
          ) : (
            <button
              type="button"
              className="brand"
              onClick={() => go("home")}
              aria-label="R100 My Tax SA home"
            >
              <span className="brand-mark" aria-hidden>
                R100
              </span>{" "}
              <span className="brand-name">My Tax SA</span>
            </button>
          )}
        </div>
        <div className="topbar-center">
          {route === "home" || route === "spending" ? (
            <YearMenu />
          ) : route === "places" ? (
            <PlaceMenu active={placesActive} onPick={onPickProvince} />
          ) : (
            <span className="topbar-context is-static">{TITLES[route] ?? "My Tax SA"}</span>
          )}
        </div>
        <div className="topbar-side is-end">
          <IconButton label="Settings" className="topbar-btn" onClick={onSettings}>
            <GearSix size={20} weight="regular" />
          </IconButton>
        </div>
      </div>
    </header>
  );
}
