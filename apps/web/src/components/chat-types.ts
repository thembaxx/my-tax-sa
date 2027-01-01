import type { AskSource } from "../lib/ask";

export type ChatMessage = {
  id: number;
  role: "user" | "assistant";
  text: string;
  sources: AskSource[];
};
