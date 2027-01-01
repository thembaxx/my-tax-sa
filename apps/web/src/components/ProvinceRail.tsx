import { motion } from "motion/react";
import { coverageOfProvince, provinces } from "../data";
import { SPRING } from "../lib/motion";
import { cx } from "../lib/format";

export function ProvinceRail({
  active,
  visible,
  onJump,
}: {
  active: number;
  visible: boolean;
  onJump: (index: number) => void;
}) {
  const [name] = provinces[active] ?? provinces[0];
  const coverage = coverageOfProvince(active);

  return (
    <nav
      className="place-rail"
      data-visible={visible}
      data-testid="province-rail"
      aria-label="Province navigation"
    >
      {visible && (
        <div className="place-rail-bar">
          <motion.div
            layoutId="active-province"
            className="province-focus is-rail"
            transition={SPRING}
          >
            <span className="rail-index mono">{String(active + 1).padStart(2, "0")}</span>
            <strong className="rail-name">{name}</strong>
            <span
              className={cx(
                "rail-coverage",
                `coverage-${coverage.label.toLowerCase().replace(" ", "-")}`,
              )}
            />
            <span className="sr-only">{coverage.label} data coverage</span>
          </motion.div>
          <div className="rail-dots" role="group" aria-label="Jump to province">
            {provinces.map(([provinceName], index) => (
              <button
                key={provinceName}
                type="button"
                className={cx("rail-dot", index === active && "is-active")}
                aria-label={`Jump to ${provinceName}`}
                aria-current={index === active ? "true" : undefined}
                onClick={() => onJump(index)}
              >
                {index === active && (
                  <motion.span
                    layoutId="rail-dot-active"
                    className="rail-dot-active"
                    transition={SPRING}
                  />
                )}
                <span className="rail-dot-core" aria-hidden />
              </button>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
}
