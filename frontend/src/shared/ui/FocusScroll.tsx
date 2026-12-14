import {
  createContext,
  useContext,
  useRef,
  useCallback,
  useEffect,
  type ComponentRef,
  type ComponentProps,
} from "react";
import { Platform, ScrollView, TextInput } from "react-native";
import { useAndroidKeyboard } from "./mobileLayout";
type Input = ComponentRef<typeof TextInput>;
const Focus = createContext<(input: Input | null) => void>(() => {});

export function scrollDelta(
  y: number,
  height: number,
  top: number,
  bottom: number,
) {
  const room = bottom - top - 24;
  if (room <= 0) return 0;
  if (y < top + 12) return y - top - 12;
  return Math.max(0, y + Math.min(height, room) - bottom + 12);
}

export function FocusScroll({
  children,
  ...props
}: ComponentProps<typeof ScrollView>) {
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const active = useRef<Input | null>(null);
  const offset = useRef(0);
  const keyboard = useAndroidKeyboard();
  const reveal = useCallback(() => {
    if (keyboard === null) return;
    requestAnimationFrame(() => {
      const host = scroll.current,
        field = active.current;
      if (!host || !field?.isFocused()) return;
      host.measureInWindow((_, top, _w, h) =>
        field.measureInWindow((_x, y, _width, height) => {
          if (
            !field.isFocused() ||
            scroll.current !== host ||
            active.current !== field
          )
            return;
          const delta = scrollDelta(
            y,
            height,
            top,
            Math.min(top + h, keyboard),
          );
          if (delta)
            host.scrollTo({
              y: Math.max(0, offset.current + delta),
              animated: false,
            });
        }),
      );
    });
  }, [keyboard]);
  useEffect(reveal, [reveal]);
  return (
    <Focus.Provider
      value={(field) => {
        active.current = field;
        reveal();
      }}
    >
      <ScrollView
        {...props}
        ref={scroll}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode={
          Platform.OS === "android" ? "on-drag" : props.keyboardDismissMode
        }
        scrollEventThrottle={16}
        onScroll={(e) => {
          offset.current = e.nativeEvent.contentOffset.y;
          props.onScroll?.(e);
        }}
        onLayout={(e) => {
          props.onLayout?.(e);
          reveal();
        }}
      >
        {children}
      </ScrollView>
    </Focus.Provider>
  );
}

export function FocusInput({
  inputRef,
  ...props
}: Omit<ComponentProps<typeof TextInput>, "ref"> & {
  inputRef?: (node: Input | null) => void;
}) {
  const focus = useContext(Focus);
  const box = useRef<Input | null>(null);
  return (
    <TextInput
      {...props}
      ref={(node) => {
        box.current = node;
        inputRef?.(node);
      }}
      onFocus={(e) => {
        focus(box.current);
        props.onFocus?.(e);
      }}
    />
  );
}
