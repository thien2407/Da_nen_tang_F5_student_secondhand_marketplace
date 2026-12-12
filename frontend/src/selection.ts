import { createContext } from "react";
export type Choices = Record<string, string>;
export const Favorites = createContext<{
  changes: Record<string, boolean>;
  update: (data: Record<string, boolean>) => void;
}>({ changes: {}, update: () => {} });
export const Selection = createContext<{
  values: Choices;
  change: (key: string, value: string) => void;
  commit: (data: Choices) => void;
}>({ values: {}, change: () => {}, commit: () => {} });
