import { StyleSheet, type TextStyle } from "react-native";
import tokens from "./styles.json";

export const colors = {
  primary: "#15803d",
  ink: "#1e293b",
  muted: "#475569",
  paper: "#f8fafc",
  tint: "#dcfce7",
  white: "#fff",
};
export const designWidth = 390;
export function makeStyles(width: number) {
  const ratio = width / designWidth;
  const styles: Record<number, TextStyle> = {};
  tokens.forEach((token, index) => {
    const scaled = Object.entries(token).map(([key, value]) => [
      key,
      typeof value === "number" &&
      !["flex", "borderWidth", "opacity", "zIndex"].includes(key)
        ? Math.round(value * ratio * 1000) / 1000
        : value,
    ]);
    styles[index] = Object.fromEntries(scaled);
  });
  return StyleSheet.create(styles);
}
