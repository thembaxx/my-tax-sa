import { useId } from "react";
import { motion } from "motion/react";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import { SPRING } from "../lib/motion";
import { cx } from "../lib/format";

export type TabOption = { value: string; label: string };

export function SegmentedTabs({
  label,
  value,
  onValueChange,
  options,
  className,
}: {
  label: string;
  value: string;
  onValueChange: (value: string) => void;
  options: TabOption[];
  className?: string;
}) {
  const id = useId();
  return (
    <TabsPrimitive.Root
      value={value}
      onValueChange={onValueChange}
      className={cx("tabs-root", className)}
    >
      <TabsPrimitive.List className="tabs-list" aria-label={label}>
        {options.map((option) => (
          <TabsPrimitive.Trigger key={option.value} value={option.value} className="tabs-trigger">
            {option.value === value && (
              <motion.span
                className="tabs-thumb"
                layoutId={`tab-${id}`}
                transition={SPRING}
                aria-hidden
              />
            )}
            <span>{option.label}</span>
          </TabsPrimitive.Trigger>
        ))}
      </TabsPrimitive.List>
    </TabsPrimitive.Root>
  );
}
