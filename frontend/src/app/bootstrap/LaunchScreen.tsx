import { appConfig } from "../../core/config/environment";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useState } from "react";
import { usePalette } from "../../shared/theme/usePalette";

export function LaunchScreen({
  onGuest,
  onDrafts,
  onAccount,
}: {
  onDrafts?: () => void;
  onGuest?: () => void;
  onAccount?: () => void;
}) {
  const styles = makeStyles(usePalette());
  const [expanded, toggle] = useState(false);
  return (
    <SafeAreaView style={styles.page}>
      <View style={styles.card}>
        <Text style={styles.tag}>
          VKU / {appConfig.stage.toUpperCase()}
          {appConfig.source === "mock" ? " · DỮ LIỆU MẪU" : ""}
        </Text>
        <Text accessibilityRole="header" style={styles.heading}>
          Chợ Sinh Viên
        </Text>
        <Text style={styles.body}>
          Khám phá sách, đồ dùng và thiết bị do sinh viên đăng bán.
        </Text>
        {onDrafts && (
          <Pressable
            accessibilityRole="button"
            style={styles.button}
            onPress={onDrafts}
          >
            <Text style={styles.label}>Mở nháp ngoại tuyến</Text>
          </Pressable>
        )}
        {onAccount && (
          <Pressable
            accessibilityRole="button"
            style={styles.button}
            onPress={onAccount}
          >
            <Text style={styles.label}>Tài khoản</Text>
          </Pressable>
        )}
        {onGuest && (
          <Pressable
            accessibilityRole="button"
            style={styles.button}
            onPress={onGuest}
          >
            <Text style={styles.label}>
              {onDrafts ? "Duyệt chợ" : "Tiếp tục với tư cách khách"}
            </Text>
          </Pressable>
        )}
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded }}
          onPress={() => toggle(!expanded)}
          style={styles.button}
        >
          <Text style={styles.label}>
            {expanded ? "Ẩn thông tin" : "Xem thông tin bản dựng"}
          </Text>
        </Pressable>
        {expanded && (
          <Text style={styles.body}>
            Expo · React Native · TypeScript{"\n"}Màn hình này chạy độc lập với
            máy chủ.
          </Text>
        )}
      </View>
    </SafeAreaView>
  );
}

const makeStyles = (colors: ReturnType<typeof usePalette>) =>
  StyleSheet.create({
    page: {
      flex: 1,
      backgroundColor: colors.paper,
      justifyContent: "center",
      padding: 20,
    },
    card: {
      width: "100%",
      alignSelf: "center",
      maxWidth: 480,
      backgroundColor: colors.card,
      borderRadius: 24,
      padding: 28,
      gap: 18,
    },
    tag: {
      fontSize: 12,
      letterSpacing: 1.3,
      fontWeight: "700",
      color: colors.primary,
    },
    heading: { fontSize: 32, fontWeight: "700", color: colors.ink },
    body: { fontSize: 16, lineHeight: 25, color: colors.muted },
    button: {
      minHeight: 48,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: colors.primary,
      borderRadius: 14,
      padding: 12,
    },
    label: { color: colors.onPrimary, fontSize: 16, fontWeight: "600" },
  });
