import { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  ActivityIndicator,
  ScrollView,
  useWindowDimensions,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { SafeAreaView } from "react-native-safe-area-context";
import { usePalette } from "../../shared/theme/usePalette";
import { type, useMarketFonts } from "../../shared/theme/typography";
import { Action } from "../../features/auth/presentation/AccountUI";
import { LaunchScreen } from "./LaunchScreen";
export function Intro({
  signed,
  onGuest,
  onAccount,
  onDrafts,
}: {
  signed: boolean;
  onGuest: () => void;
  onAccount: () => void;
  onDrafts?: () => void;
}) {
  useMarketFonts();
  const c = usePalette(),
    [page, set] = useState(-1),
    next = useRef(onGuest);
  useEffect(() => {
    next.current = onGuest;
  }, [onGuest]);
  useEffect(() => {
    let live = true;
    void AsyncStorage.getItem("ui.intro.v1")
      .catch(() => null)
      .then((done) => {
        if (!live) return;
        if (signed || (done && !onDrafts)) next.current();
        else set(done ? 3 : 0);
      });
    return () => {
      live = false;
    };
  }, [signed, !!onDrafts]);
  if (page === -1)
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          gap: 18,
          backgroundColor: c.paper,
        }}
      >
        <Text style={[type.hero, { color: c.primary }]}>CHỢ SINH VIÊN</Text>
        <ActivityIndicator color={c.primary} />
      </View>
    );
  return (
    <LaunchScreen onGuest={onGuest} onAccount={onAccount} onDrafts={onDrafts} />
  );
}
