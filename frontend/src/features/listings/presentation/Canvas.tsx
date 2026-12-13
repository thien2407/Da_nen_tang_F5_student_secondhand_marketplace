import { SafeAreaView } from "react-native-safe-area-context";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  View,
  useWindowDimensions,
} from "react-native";
import { usePalette } from "../../../shared/theme/usePalette";
export function Canvas({
  children,
  page,
  footer,
}: {
  children: React.ReactNode;
  page: string;
  footer?: React.ReactNode;
}) {
  const c = usePalette(),
    { width, height } = useWindowDimensions();
  return (
    <SafeAreaView
      edges={["top", "left", "right"]}
      style={{ flex: 1, backgroundColor: c.paper }}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1, backgroundColor: c.paper }}
      >
        <ScrollView
          key={page}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            alignSelf: "center",
            width: "100%",
            maxWidth: page === "manage" ? 960 : 680,
            padding: width < 360 ? 10 : 18,
            gap: 14,
            paddingBottom: 36,
          }}
        >
          {children}
          {height < 500 && footer}
        </ScrollView>
        {height >= 500 && footer && (
          <View
            style={{
              width: "100%",
              alignSelf: "center",
              maxWidth: 680,
              padding: 12,
              backgroundColor: c.card,
            }}
          >
            {footer}
          </View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
