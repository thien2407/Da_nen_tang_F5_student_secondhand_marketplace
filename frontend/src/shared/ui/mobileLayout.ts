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
