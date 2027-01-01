import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cx } from "../lib/format";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "outline" | "ghost";
  size?: "sm" | "md" | "icon";
  icon?: ReactNode;
  trailing?: ReactNode;
};

export function IconButton({
  label,
  children,
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { label: string; children: ReactNode }) {
  return (
    <button type="button" className={cx("icon-button", className)} aria-label={label} {...props}>
      {children}
    </button>
  );
}

export function Button({
  variant = "primary",
  size = "md",
  icon,
  trailing,
  children,
  className,
  ...props
}: ButtonProps) {
  if (size === "icon") {
    return (
      <button type="button" className={cx("icon-button", className)} {...props}>
        {children}
      </button>
    );
  }
  return (
    <button type="button" className={cx("button", variant, size, className)} {...props}>
      {icon && <span className="button-icon">{icon}</span>}
      {children && <span className="button-label">{children}</span>}
      {trailing && <span className="button-trailing">{trailing}</span>}
    </button>
  );
}
