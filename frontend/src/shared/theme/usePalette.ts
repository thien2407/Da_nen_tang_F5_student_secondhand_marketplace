import { useColorScheme } from "react-native";
import { palette } from "./colors";

export function usePalette() {
  return palette(useColorScheme());
}
