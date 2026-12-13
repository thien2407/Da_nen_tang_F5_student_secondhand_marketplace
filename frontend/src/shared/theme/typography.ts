import {
  useFonts,
  BeVietnamPro_400Regular,
  BeVietnamPro_500Medium,
  BeVietnamPro_600SemiBold,
  BeVietnamPro_700Bold,
} from "@expo-google-fonts/be-vietnam-pro";
import type { TextStyle } from "react-native";

export function useMarketFonts() {
  return useFonts({
    BeVietnamPro_400Regular,
    BeVietnamPro_500Medium,
    BeVietnamPro_600SemiBold,
    BeVietnamPro_700Bold,
  });
}
const face = (
  fontFamily: string,
  fontSize: number,
  lineHeight: number,
): TextStyle => ({ fontFamily, fontSize, lineHeight });
export const type = {
  title: face("BeVietnamPro_600SemiBold", 20, 28),
  hero: face("BeVietnamPro_700Bold", 24, 32),
  label: face("BeVietnamPro_600SemiBold", 14, 20),
  body: face("BeVietnamPro_400Regular", 14, 20),
  small: face("BeVietnamPro_500Medium", 12, 16),
  price: face("BeVietnamPro_700Bold", 16, 24),
  caption: face("BeVietnamPro_400Regular", 12, 16),
};
