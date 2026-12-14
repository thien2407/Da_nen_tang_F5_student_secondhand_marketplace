import { useAndroidKeyboard } from "../../shared/ui/mobileLayout";
import { useRef, useState, type ReactNode } from "react";
import { KeyboardAvoidingView, Platform, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export function MobileFrame({
  children,
  tabs = false,
  editListing = false,
}: {
  children: ReactNode;
  tabs?: boolean;
  editListing?: boolean;
}) {
  const typing = useAndroidKeyboard() !== null;
  const frame = useRef<React.ComponentRef<typeof View>>(null);
  const [offset, setOffset] = useState(0);
  if (Platform.OS === "web") return <>{children}</>;
  // Canvas owns the top/side insets and keyboard for listing edits.
  if (editListing)
    return (
      <SafeAreaView edges={["bottom"]} style={{ flex: 1 }}>
        {children}
      </SafeAreaView>
    );
  return (
    <View
      ref={frame}
      collapsable={false}
      style={{ flex: 1 }}
      onLayout={() => {
        // Keyboard coordinates are window-relative, including the stack header.
        frame.current?.measureInWindow((_, top) =>
          setOffset(Number.isFinite(top) ? Math.max(0, top) : 0),
        );
      }}
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior="padding"
        keyboardVerticalOffset={offset}
      >
        {tabs ? (
          children
        ) : (
          <SafeAreaView
            edges={typing ? ["left", "right"] : ["left", "right", "bottom"]}
            style={{ flex: 1 }}
          >
            {children}
          </SafeAreaView>
        )}
      </KeyboardAvoidingView>
    </View>
  );
}
