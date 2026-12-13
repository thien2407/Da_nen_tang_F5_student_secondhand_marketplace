import { useState } from "react";
import type { Result } from "../data/api";
type Turn = Result["advice"] & { question: string };
export function useConversation() {
  const [turns, set] = useState<Turn[]>([]);
  return {
    turns,
    context: turns.map(({ question, answer }) => ({ question, answer })),
    add: (question: string, result: Result["advice"]) =>
      set((old) => [...old, { question, ...result }].slice(-6)),
    clear: () => set([]),
  };
}
