import { Calculator, ChartPieSlice, Coins, MapPin } from "@phosphor-icons/react";
import { motion } from "motion/react";
import { cx } from "../lib/format";
import { SPRING } from "../lib/motion";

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
        const weight = active ? "fill" : "regular";
        return (
          <button
            key={id}
            type="button"
            className={cx("dock-item", active && "is-active")}
            aria-label={label}
            title={label}
            aria-current={active ? "page" : undefined}
            onClick={() => go(id)}
          >
            {active && (
              <motion.span
                layoutId="dock-indicator"
                className="dock-indicator"
                transition={SPRING}
              />
            )}
            <Icon
              size={24}
              weight={weight}
              data-weight={weight}
              className="dock-icon"
              aria-hidden
            />
          </button>
        );
      })}
    </nav>
  );
}
