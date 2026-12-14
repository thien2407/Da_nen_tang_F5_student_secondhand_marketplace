import { useSyncExternalStore } from "react";
import { Keyboard, Platform } from "react-native";
export function marketEdges(results: boolean) {
  return results
    ? (["top", "left", "right", "bottom"] as const)
    : (["top", "left", "right"] as const);
}

function subscribe(listener: () => void) {
  if (Platform.OS !== "android") return () => {};
  const show = Keyboard.addListener("keyboardDidShow", listener);
  const hide = Keyboard.addListener("keyboardDidHide", listener);
  return () => {
    show.remove();
    hide.remove();
  };
}
function keyboardTop() {
  return Platform.OS === "android"
    ? (Keyboard.metrics?.()?.screenY ?? null)
    : null;
}
export function useAndroidKeyboard() {
  return useSyncExternalStore(subscribe, keyboardTop, () => null);
}

export function composerSpace(top: number | null, height: number) {
  const available = Math.min(top ?? height, height);
  return {
    tight: available < 500,
    tiny: available < 350,
    limit: available < 350 ? 50 : available < 500 ? 62 : 94,
  };
}

export function tabForm(name: string) {
  return ["Account", "Favorites", "Chat"].includes(name);
}

export function narrowControls(width: number, scale: number) {
  return width / Math.max(1, scale) < 380;
}
