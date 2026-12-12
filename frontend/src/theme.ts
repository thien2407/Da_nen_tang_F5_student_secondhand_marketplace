import { StyleSheet, type TextStyle } from "react-native";
import tokens from "./styles.json";

export const colors = {
  primary: "#007560",
  ink: "#142e35",
  muted: "#48616a",
  paper: "#f4f8f7",
  tint: "#dff5ef",
  white: "#fff",
};
export const designWidth = 390;
export function makeStyles(width: number, dark = false) {
  const ratio = width / designWidth;
  const styles: Record<number, TextStyle> = {};
  tokens.forEach((token, index) => {
    const scaled = Object.entries(token).map(([key, value]) => [
      key,
      typeof value === "number" &&
      !["flex", "borderWidth", "opacity", "zIndex"].includes(key)
        ? Math.round(value * ratio * 1000) / 1000
        : dark && typeof value === "string"
          ? ((
              {
                "#ffffff": "#19373b",
                "#f4f8f7": "#11272d",
                "#142e35": "#f1faf8",
                "#48616a": "#c3d7d3",
                "#dff5ef": "#25484a",
                "#007560": key === "color" ? "#80ebd1" : "#007560",
              } as Record<string, string>
            )[value] ?? value)
          : value,
    ]);
    styles[index] = Object.fromEntries(scaled);
  });
  return StyleSheet.create(styles);
}
