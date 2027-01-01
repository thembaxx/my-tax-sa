import { Calculator, ChartPieSlice, Coins, MapPin } from "@phosphor-icons/react";
import { motion } from "motion/react";
import { cx } from "../lib/format";

const DESTINATIONS = [
  { route: "spending", label: "Spending", Icon: ChartPieSlice },
  { route: "places", label: "Places", Icon: MapPin },
  { route: "collected", label: "Collected", Icon: Coins },
  { route: "my-tax", label: "My Tax", Icon: Calculator },
] as const;

export const APP_ROUTES: Record<string, string> = {
  spending: "Spending",
  places: "Places",
  collected: "Collected",
  "my-tax": "My Tax",
};

export function Dock({ route, go }: { route: string; go: (to: string) => void }) {
  return (
    <nav className="dock" aria-label="Primary">
      {DESTINATIONS.map(({ route: id, label, Icon }) => {
        const active = route === id;
        return (
          <button
            key={id}
            type="button"
            className={cx("dock-item", active && "is-active")}
            aria-current={active ? "page" : undefined}
            onClick={() => go(id)}
          >
            {active && (
              <motion.span
                layoutId="dock-indicator"
                className="dock-indicator"
                transition={{ type: "spring", stiffness: 520, damping: 38 }}
              />
            )}
            <Icon
              size={22}
              weight={active ? "fill" : "regular"}
              className="dock-icon"
              aria-hidden
            />
            <span className="dock-label">{label}</span>
          </button>
        );
      })}
    </nav>
  );
}
