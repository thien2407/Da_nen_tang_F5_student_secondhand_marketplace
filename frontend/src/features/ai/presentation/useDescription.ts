import { useState } from "react";
import type { Result } from "../data/api";
export type Fields = Partial<
  Pick<Result["describe"], "title" | "description" | "categoryId">
>;
export function useDescription(draft: Result["describe"], valid: boolean) {
  const [chosen, set] = useState<Fields>({});
  const fields: Fields = { title: draft.title, description: draft.description };
  if (valid && draft.categoryId) fields.categoryId = draft.categoryId;
  return {
    chosen,
    all: () => set(fields),
    toggle: (k: keyof Fields) =>
      set((prev) => {
        const copy = { ...prev };
        if (copy[k]) delete copy[k];
        else if (fields[k]) copy[k] = fields[k];
        return copy;
      }),
  };
}
