import { FocusInput, FocusScroll } from "../../../shared/ui/FocusScroll";
import { MarketIcon, type Glyph } from "../../../shared/components/MarketIcon";
import {
  Text,
  View,
  Pressable,
  Platform,
  useWindowDimensions,
  TextInput,
} from "react-native";
import { type ReactNode, useState } from "react";
import { type, useMarketFonts } from "../../../shared/theme/typography";
import { usePalette } from "../../../shared/theme/usePalette";
export function Frame({
  title,
  children,
  back,
  wide = false,
}: {
  title: string;
  children: ReactNode;
  back?: () => void;
  wide?: boolean;
}) {
  useMarketFonts();
  const c = usePalette(),
    { width, fontScale } = useWindowDimensions(),
    split = width / fontScale >= 900;
  return (
    <FocusScroll
      keyboardShouldPersistTaps="handled"
      style={{ backgroundColor: c.paper }}
      contentContainerStyle={{
        maxWidth: split ? 1040 : 600,
        width: "100%",
        alignSelf: "center",
        padding: 16,
        gap: 20,
        flexDirection: split ? "row" : "column",
        flexGrow: 1,
        alignItems: "stretch",
      }}
    >
      <View style={{ width: split ? (wide ? 260 : "42%") : "100%", gap: 12 }}>
        {back && <Action label="‹  Quay lại" onPress={back} />}
        {wide ? (
          <Text
            accessibilityRole="header"
            style={[type.hero, { color: c.ink }]}
          >
            {title}
          </Text>
        ) : (
          <View
            style={{
              gap: 8,
              padding: 20,
              borderRadius: 22,
              backgroundColor: c.tint,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <Text style={[type.small, { color: c.primary }]}>
                CHỢ SINH VIÊN
              </Text>
              <MarketIcon name="School" tint={c.primary} />
            </View>
            <Text
              accessibilityRole="header"
              style={[type.hero, { color: c.ink }]}
            >
              {title}
            </Text>
            <Text style={[type.body, { color: c.muted }]}>
              {title === "Chào mừng trở lại!"
                ? "Đăng nhập để tiếp tục khám phá Chợ Sinh Viên."
                : "Mua bán đồ cũ cùng cộng đồng sinh viên."}
            </Text>
          </View>
        )}
      </View>
      <View
        style={{
          flex: split ? 1 : undefined,
          minWidth: 0,
          gap: 14,
          paddingBottom: 26,
        }}
      >
        {children}
      </View>
    </FocusScroll>
  );
}
export function Action({
  label,
  onPress,
  disabled,
  primary,
  danger,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  primary?: boolean;
  danger?: boolean;
}) {
  const c = usePalette();
  const icon: Glyph | undefined = (
    {
      "Thông tin cá nhân": "Person",
      "Tin đăng của tôi": "Edit",
      "Yêu thích": "Favorite",
      "Đã xem gần đây": "Book",
      "Khu vực tìm kiếm": "Search",
      "Đổi mật khẩu": "Edit",
      "Cài đặt và trợ giúp": "Category",
    } as Record<string, Glyph>
  )[label];
  const plain = [
    "Đăng ký",
    "Quên mật khẩu?",
    "Tiếp tục với tư cách khách",
    "Khôi phục tài khoản chờ xóa",
    "Bỏ qua",
  ].includes(label);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({
        backgroundColor: danger
          ? c.alert
          : primary
            ? c.primary
            : plain
              ? "transparent"
              : c.card,
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        borderRadius: 14,
        minHeight: 48,
        justifyContent: "center",
        padding: 14,
        opacity: pressed || disabled ? 0.55 : 1,
      })}
    >
      {icon && <MarketIcon name={icon} tint={c.muted} />}
      <Text
        style={[
          type.label,
          {
            flex: 1,
            textAlign: primary || danger || plain ? "center" : "left",
            color: danger
              ? "white"
              : primary
                ? c.onPrimary
                : icon
                  ? c.ink
                  : c.primary,
          },
        ]}
      >
        {label}
      </Text>
      {icon && <Text style={{ color: c.muted, fontSize: 20 }}>›</Text>}
    </Pressable>
  );
}
export function Input({
  inputRef,
  next,
  label,
  secure,
  value,
  onChange,
}: {
  label: string;
  inputRef?: (node: React.ComponentRef<typeof TextInput> | null) => void;
  next?: () => void;
  secure: boolean;
  value: string;
  onChange: (v: string) => void;
}) {
  const c = usePalette(),
    [show, set] = useState(false);
  return (
    <View style={{ gap: 6 }}>
      <Text style={[type.label, { color: c.ink }]}>{label}</Text>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          backgroundColor: c.card,
          borderRadius: 14,
          borderColor: c.line,
          borderWidth: 1,
        }}
      >
        <FocusInput
          inputRef={inputRef}
          {...(Platform.OS === "android" && next
            ? {
                returnKeyType: "next" as const,
                submitBehavior: "submit" as const,
                onSubmitEditing: next,
              }
            : {})}
          accessibilityLabel={label}
          placeholder={
            label === "Email"
              ? "Nhập địa chỉ email"
              : secure
                ? "Nhập " + label.split(" (")[0].toLowerCase()
                : undefined
          }
          placeholderTextColor={c.muted}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType={label.startsWith("Email") ? "email-address" : "default"}
          value={value}
          secureTextEntry={secure && !show}
          onChangeText={onChange}
          style={[
            type.body,
            { color: c.ink, flex: 1, minWidth: 0, padding: 13, minHeight: 50 },
          ]}
        />
        {secure && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={(show ? "Ẩn " : "Hiện ") + label}
            onPress={() => set(!show)}
            style={{ padding: 13 }}
          >
            <Text style={{ color: c.primary }}>{show ? "Ẩn" : "Hiện"}</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

export function Preview({ dark }: { dark: boolean }) {
  return (
    <View
      style={{
        gap: 8,
        backgroundColor: dark ? "#142e35" : "white",
        padding: 16,
        borderRadius: 18,
      }}
    >
      <Text style={[type.label, { color: dark ? "#68dfc2" : "#007560" }]}>
        Chợ Sinh Viên
      </Text>
      <View
        style={{
          height: 32,
          borderRadius: 8,
          backgroundColor: dark ? "#23433f" : "#dff5ef",
        }}
      />
      <Text style={{ color: dark ? "white" : "#142e35" }}>Sản phẩm mới</Text>
    </View>
  );
}
