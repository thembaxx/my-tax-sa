import { Moon, Sun } from "@phosphor-icons/react";
import { IconButton } from "./Button";

export function ThemeToggle({ dark, onToggle }: { dark: boolean; onToggle: () => void }) {
  return (
    <IconButton label={dark ? "Switch to light theme" : "Switch to dark theme"} onClick={onToggle}>
      {dark ? <Sun size={20} weight="bold" /> : <Moon size={20} weight="bold" />}
    </IconButton>
  );
}
