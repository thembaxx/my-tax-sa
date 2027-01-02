import { useId, type KeyboardEvent } from "react";
import { motion } from "motion/react";
import { SPRING } from "../lib/motion";
import { cx } from "../lib/format";

/** Segmented control whose selected thumb slides between options. */
export function Segmented<T extends string | number>({
  label,
  options,
  value,
  onChange,
  className,
}: {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}) {
  const id = useId();

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const next = (
      { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: options.length - 1 } as Record<
        string,
        number
      >
    )[event.key];
    if (next === undefined || !options[next]) return;
    event.preventDefault();
    onChange(options[next].value);
    (event.currentTarget.parentElement!.children[next] as HTMLButtonElement).focus();
  }

  return (
    <div className={cx("segmented", className)} role="group" aria-label={label}>
      {options.map((option, index) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            onKeyDown={(event) => onKeyDown(event, index)}
          >
            {active && (
              <motion.span
                className="segmented-thumb"
                layoutId={`segment-${id}`}
                transition={SPRING}
                aria-hidden
              />
            )}
            <span>{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
