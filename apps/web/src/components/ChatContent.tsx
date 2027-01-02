import { ArrowUpRight, LinkSimple } from "@phosphor-icons/react";
import { sx } from "../lib/format";
import { SUGGESTIONS } from "../lib/ask";
import type { ChatMessage } from "./chat-types";

export function ChatWelcome({ onPick }: { onPick: (question: string) => void }) {
  return (
    <div className="chat-welcome">
      <p className="chat-welcome-title">Ask from the reviewed data</p>
      <p className="sheet-note">
        Answers are worked out on this device from the same figures shown in the app. Questions stay
        in this session only.
      </p>
      <div className="chat-suggestions">
        {SUGGESTIONS.map((question) => (
          <button
            key={question}
            type="button"
            className="chat-suggestion"
            onClick={() => onPick(question)}
          >
            {question}
          </button>
        ))}
      </div>
    </div>
  );
}

export function ChatMessages({
  messages,
  streamingId,
  revealed,
  onPick,
  onNavigate,
}: {
  messages: ChatMessage[];
  streamingId: number | null;
  revealed: number;
  onPick: (question: string) => void;
  onNavigate?: (href: string) => void;
}) {
  if (messages.length === 0) return <ChatWelcome onPick={onPick} />;
  return (
    <div className="chat-log" role="log" aria-live="polite" aria-label="Conversation">
      {messages.map((message) => {
        const streaming = message.id === streamingId;
        const text = streaming ? message.text.slice(0, revealed) : message.text;
        return (
          <article
            key={message.id}
            className={sx("chat-msg", `is-${message.role}`)}
            aria-label={message.role === "user" ? "You" : "My Tax SA"}
            data-testid={message.role === "assistant" ? "chat-answer" : "chat-question"}
          >
            <p className="chat-bubble">
              {text}
              {streaming && <span className="chat-caret" aria-hidden />}
            </p>
            {message.role === "assistant" && !streaming && message.sources.length > 0 && (
              <div className="chat-sources">
                {message.sources.map((source) =>
                  source.href.startsWith("#") ? (
                    <a
                      key={source.href}
                      className="chat-source"
                      href={source.href}
                      onClick={() => onNavigate?.(source.href)}
                    >
                      <LinkSimple size={13} weight="bold" aria-hidden />
                      <span>{source.label}</span>
                    </a>
                  ) : (
                    <a
                      key={source.href}
                      className="chat-source"
                      href={source.href}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <LinkSimple size={13} weight="bold" aria-hidden />
                      <span>{source.label}</span>
                      <ArrowUpRight size={12} weight="bold" aria-hidden />
                    </a>
                  ),
                )}
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}
