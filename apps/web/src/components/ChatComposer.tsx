import type { FormEvent } from "react";
import { ArrowUp, Plus } from "@phosphor-icons/react";
import { sx } from "../lib/format";
import { IconButton } from "../ui/Button";

export function ChatComposer({
  value,
  onChange,
  onSubmit,
  onSuggestions,
  variant = "dock",
}: {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (value: string) => void;
  onSuggestions: () => void;
  variant?: "dock" | "sheet";
}) {
  const canSend = value.trim().length > 0;
  function submit(event: FormEvent) {
    event.preventDefault();
    if (canSend) onSubmit(value);
  }
  return (
    <form
      className={sx("chat-composer", variant === "dock" ? "chat-dock" : "chat-composer-sheet")}
      onSubmit={submit}
    >
      <IconButton
        label={variant === "dock" ? "Open question suggestions" : "Show suggested questions"}
        className="chat-round"
        onClick={onSuggestions}
      >
        <Plus size={18} weight="bold" />
      </IconButton>
      <input
        className="chat-input"
        aria-label="Ask where your R100 goes"
        placeholder="Ask where your R100 goes…"
        value={value}
        maxLength={240}
        autoComplete="off"
        enterKeyHint="send"
        onChange={(event) => onChange(event.target.value)}
      />
      <button
        type="submit"
        className="chat-send chat-round"
        aria-label="Send question"
        disabled={!canSend}
      >
        <ArrowUp size={18} weight="bold" aria-hidden />
      </button>
    </form>
  );
}
