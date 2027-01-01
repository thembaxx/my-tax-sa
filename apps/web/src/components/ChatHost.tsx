import { useCallback, useRef, useState } from "react";
import { answerQuestion } from "../lib/ask";
import { usePrefs } from "../lib/prefs";
import { ChatDock } from "./ChatDock";
import { ChatSheet } from "./ChatSheet";
import type { ChatMessage } from "./chat-types";

export function ChatHost() {
  const { fiscalYear } = usePrefs();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const nextId = useRef(1);

  const send = useCallback(
    (raw: string) => {
      const question = raw.trim();
      if (!question) return;
      const answer = answerQuestion(question, fiscalYear);
      const user = { id: nextId.current++, role: "user" as const, text: question, sources: [] };
      const assistant = {
        id: nextId.current++,
        role: "assistant" as const,
        text: answer.text,
        sources: answer.sources,
      };
      setMessages((prev) => [...prev, user, assistant]);
      setDraft("");
      setOpen(true);
    },
    [fiscalYear],
  );

  const showSuggestions = useCallback(() => setOpen(true), []);

  return (
    <>
      <ChatDock value={draft} onChange={setDraft} onSubmit={send} onSuggestions={showSuggestions} />
      <ChatSheet
        open={open}
        onOpenChange={setOpen}
        messages={messages}
        draft={draft}
        onDraftChange={setDraft}
        onSend={send}
      />
    </>
  );
}
