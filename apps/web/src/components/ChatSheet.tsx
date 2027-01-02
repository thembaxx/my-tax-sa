import { useEffect, useMemo, useRef, useState } from "react";
import { Drawer } from "../ui/Sheet";
import { ChatComposer } from "./ChatComposer";
import { ChatMessages } from "./ChatContent";
import type { ChatMessage } from "./chat-types";

export function ChatSheet({
  open,
  onOpenChange,
  messages,
  draft,
  onDraftChange,
  onSend,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  messages: ChatMessage[];
  draft: string;
  onDraftChange: (value: string) => void;
  onSend: (question: string) => void;
}) {
  const lastAssistant = useMemo(
    () => [...messages].reverse().find((message) => message.role === "assistant"),
    [messages],
  );
  const [revealed, setRevealed] = useState(0);
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!lastAssistant) {
      setRevealed(0);
      return;
    }
    const reduce =
      typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setRevealed(lastAssistant.text.length);
      return;
    }
    setRevealed(0);
    const timer = window.setInterval(() => {
      setRevealed((prev) => {
        const next = Math.min(lastAssistant.text.length, prev + 8);
        if (next >= lastAssistant.text.length) window.clearInterval(timer);
        return next;
      });
    }, 16);
    return () => window.clearInterval(timer);
  }, [lastAssistant]);

  useEffect(() => {
    const log = bodyRef.current?.querySelector(".chat-log");
    if (log) log.scrollIntoView({ block: "end" });
  }, [messages.length, revealed]);

  const streamingId =
    lastAssistant && revealed < lastAssistant.text.length ? lastAssistant.id : null;

  return (
    <Drawer
      open={open}
      onOpenChange={onOpenChange}
      title="Ask My Tax SA"
      eyebrow="On-device · cited answers"
      className="chat-sheet"
      footer={
        <ChatComposer
          variant="sheet"
          value={draft}
          onChange={onDraftChange}
          onSubmit={onSend}
          onSuggestions={() => onDraftChange("")}
        />
      }
    >
      <div ref={bodyRef}>
        <ChatMessages
          messages={messages}
          streamingId={streamingId}
          revealed={revealed}
          onPick={onSend}
          onNavigate={(href) => {
            onOpenChange(false);
            location.hash = href.slice(1);
          }}
        />
      </div>
    </Drawer>
  );
}
