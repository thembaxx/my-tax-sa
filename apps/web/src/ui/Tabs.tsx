import * as TabsPrimitive from "@radix-ui/react-tabs";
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
  return (
    <TabsPrimitive.Root
      value={value}
      onValueChange={onValueChange}
      className={cx("tabs-root", className)}
    >
      <TabsPrimitive.List className="tabs-list" aria-label={label}>
        {options.map((option) => (
          <TabsPrimitive.Trigger key={option.value} value={option.value} className="tabs-trigger">
            {option.label}
          </TabsPrimitive.Trigger>
        ))}
      </TabsPrimitive.List>
    </TabsPrimitive.Root>
  );
}
