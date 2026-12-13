import { Text } from "react-native";
import { usePalette } from "../../../shared/theme/usePalette";
export function Feedback({ message }: { message: string }) {
  const c = usePalette();
  return (
    <Text
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={{
        padding: 14,
        borderRadius: 12,
        color: c.onPrimary,
        backgroundColor: c.primary,
        fontWeight: "600",
      }}
    >
      {message}
    </Text>
  );
}
