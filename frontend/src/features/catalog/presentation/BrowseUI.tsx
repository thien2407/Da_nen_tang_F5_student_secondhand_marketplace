import { Pressable, Text, View } from "react-native";
import { type ReactNode } from "react";
import { useNavigation } from "@react-navigation/native";
import { usePalette } from "../../../shared/theme/usePalette";
import { type } from "../../../shared/theme/typography";
import { MarketIcon, type Glyph } from "../../../shared/components/MarketIcon";
export function IconButton({
  label,
  press,
  icon,
  symbol,
}: {
  label: string;
  press: () => void;
  icon?: Glyph;
  symbol?: string;
}) {
  const c = usePalette();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={press}
      style={({ pressed }) => ({
        width: 48,
        height: 48,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 24,
        backgroundColor: pressed ? c.tint : undefined,
      })}
    >
      {icon ? (
        <MarketIcon name={icon} tint={c.ink} />
      ) : (
        <Text style={{ color: c.ink, fontSize: 24 }}>{symbol}</Text>
      )}
    </Pressable>
  );
}
export function BrowseTitle({
  title,
  children,
  fallback,
}: {
  title: string;
  fallback?: () => void;
  children?: ReactNode;
}) {
  const c = usePalette(),
    nav = useNavigation();
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: c.card,
        minHeight: 56,
        paddingHorizontal: 4,
        gap: 6,
      }}
    >
      <IconButton
        label="Quay lại"
        symbol="←"
        press={() => (nav.canGoBack() ? nav.goBack() : fallback?.())}
      />
      <Text
        accessibilityRole="header"
        style={[type.title, { flex: 1, color: c.ink }]}
      >
        {title}
      </Text>
      {children}
    </View>
  );
}
export function Action({
  label,
  press,
  kind = "primary",
  disabled = false,
}: {
  label: string;
  press: () => void;
  kind?: "primary" | "soft" | "plain" | "danger";
  disabled?: boolean;
}) {
  const c = usePalette();
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      accessibilityState={{ disabled }}
      onPress={press}
      style={({ pressed }) => ({
        justifyContent: "center",
        alignItems: "center",
        minHeight: 50,
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderRadius: 16,
        backgroundColor:
          kind === "primary"
            ? c.primary
            : kind === "danger"
              ? c.alert
              : kind === "soft"
                ? c.tint
                : undefined,
        opacity: disabled ? 0.45 : pressed ? 0.76 : 1,
      })}
    >
      <Text
        style={[
          type.label,
          {
            textAlign: "center",
            color:
              kind === "primary"
                ? c.onPrimary
                : kind === "danger"
                  ? "white"
                  : c.primary,
          },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}
