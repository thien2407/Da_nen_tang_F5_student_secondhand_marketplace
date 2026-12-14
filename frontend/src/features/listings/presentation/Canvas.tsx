import { FocusScroll } from "../../../shared/ui/FocusScroll";
import { useAndroidKeyboard } from "../../../shared/ui/mobileLayout";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  KeyboardAvoidingView,
  Platform,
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
  const inline = useAndroidKeyboard() !== null || height < 500;
  return (
    <SafeAreaView
      edges={["top", "left", "right"]}
      style={{ flex: 1, backgroundColor: c.paper }}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "web" ? undefined : "padding"}
        style={{ flex: 1, backgroundColor: c.paper }}
      >
        <FocusScroll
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
          {inline && footer}
        </FocusScroll>
        {!inline && footer && (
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
