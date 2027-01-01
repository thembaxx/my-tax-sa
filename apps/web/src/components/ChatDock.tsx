import { ChatComposer } from "./ChatComposer";

export function ChatDock({
  value,
  onChange,
  onSubmit,
  onSuggestions,
}: {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (value: string) => void;
  onSuggestions: () => void;
}) {
  return (
    <div className="chat-dock-shell" data-testid="chat-dock">
      <ChatComposer
        variant="dock"
        value={value}
        onChange={onChange}
        onSubmit={onSubmit}
        onSuggestions={onSuggestions}
      />
    </div>
  );
}
