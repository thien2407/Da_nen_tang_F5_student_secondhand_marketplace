import { ModalFrame } from "../../../shared/ui/ModalFrame";
import type { ReactNode } from "react";
import { Modal, View, Text, Pressable, StyleSheet } from "react-native";
import { FocusScroll } from "../../../shared/ui/FocusScroll";
import { useAndroidKeyboard } from "../../../shared/ui/mobileLayout";
import { IconButton } from "./BrowseUI";
import { type } from "../../../shared/theme/typography";
import { usePalette } from "../../../shared/theme/usePalette";
export function Sheet({
  title,
  close,
  children,
  footer,
  center = false,
  extra,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
  footer?: ReactNode;
  center?: boolean;
  extra?: ReactNode;
}) {
  const c = usePalette(),
    typing = useAndroidKeyboard() !== null;
  return (
    <Modal transparent animationType="fade" onRequestClose={close}>
      <ModalFrame>
        <View
          style={{
            flex: 1,
            justifyContent: center ? "center" : "flex-end",
            alignItems: "center",
            paddingTop: 12,
            paddingHorizontal: center ? 20 : 0,
            backgroundColor: "rgba(5,18,23,.38)",
          }}
        >
          <Pressable
            style={StyleSheet.absoluteFill}
            accessible={false}
            onPress={close}
          />
          <View
            accessibilityViewIsModal
            style={{
              width: "100%",
              maxWidth: center ? 390 : 560,
              maxHeight: "94%",
              backgroundColor: c.card,
              paddingHorizontal: 16,
              paddingTop: center ? 16 : 12,
              paddingBottom: center ? 16 : 20,
              borderRadius: center ? 18 : 0,
              borderTopLeftRadius: 20,
              borderTopRightRadius: 20,
            }}
          >
            {!center && (
              <View
                style={{
                  height: 4,
                  width: 32,
                  borderRadius: 4,
                  backgroundColor: c.muted,
                  marginBottom: 6,
                }}
              />
            )}
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginBottom: 8,
              }}
            >
              <Text
                accessibilityRole="header"
                style={[type.title, { color: c.ink, flex: 1 }]}
              >
                {title}
              </Text>
              {!center && <IconButton label="Đóng" symbol="×" press={close} />}
              {extra}
            </View>
            <FocusScroll
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{ gap: 12, paddingBottom: 12 }}
            >
              {children}
              {typing && footer}
            </FocusScroll>
            {!typing && footer}
          </View>
        </View>
      </ModalFrame>
    </Modal>
  );
}
export type Option = { id: string; name: string };
export function Radios({
  label,
  items,
  value,
  choose,
}: {
  label: string;
  items: readonly Option[];
  value: string | null;
  choose: (v: string) => void;
}) {
  const c = usePalette();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label}>
      {items.map((i) => {
        const checked = i.id === (value ?? "");
        return (
          <Pressable
            accessibilityRole="radio"
            accessibilityLabel={i.name}
            aria-checked={checked}
            accessibilityState={{ checked }}
            key={i.id}
            onPress={() => choose(i.id)}
            style={({ pressed }) => ({
              backgroundColor: pressed ? c.tint : undefined,
              paddingHorizontal: 12,
              minHeight: 48,
              alignItems: "center",
              flexDirection: "row",
              gap: 20,
            })}
          >
            <View
              style={{
                borderRadius: 12,
                width: 22,
                height: 22,
                borderWidth: 2,
                borderColor: c.primary,
                padding: 3,
              }}
            >
              {checked && (
                <View
                  style={{
                    flex: 1,
                    borderRadius: 9,
                    backgroundColor: c.primary,
                  }}
                />
              )}
            </View>
            <Text style={[type.body, { flex: 1, color: c.ink }]}>{i.name}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
