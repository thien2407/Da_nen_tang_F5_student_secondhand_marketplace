import { useColorScheme } from "react-native";
import { palette } from "./colors";

import { create } from "zustand";
type Mode = "system" | "light" | "dark";
export const useAppearance = create<{
  mode: Mode;
  choose: (mode: Mode) => void;
}>((set) => ({ mode: "system", choose: (mode) => set({ mode }) }));
export function usePalette() {
  const system = useColorScheme(),
    mode = useAppearance((s) => s.mode);
  return palette(mode === "system" ? system : mode);
}
