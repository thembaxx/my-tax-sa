import * as SliderPrimitive from "@radix-ui/react-slider";
import type { CSSProperties } from "react";
import { cx } from "../lib/format";

export function Slider({
  label,
  valueText,
  value,
  min,
  max,
  step = 1,
  onValueChange,
  testId,
  className,
  style,
}: {
  label: string;
  valueText: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onValueChange: (value: number) => void;
  testId?: string;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <SliderPrimitive.Root
      className={cx("slider", className)}
      value={[value]}
      min={min}
      max={max}
      step={step}
      onValueChange={(next) => onValueChange(next[0] ?? min)}
      style={style}
    >
      <SliderPrimitive.Track className="slider-track">
        <SliderPrimitive.Range className="slider-range" />
      </SliderPrimitive.Track>
      <SliderPrimitive.Thumb
        className="slider-thumb"
        aria-label={label}
        aria-valuetext={valueText}
        data-testid={testId}
      />
    </SliderPrimitive.Root>
  );
}
