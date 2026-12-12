import React, { useEffect, useCallback } from "react";
import {
  ActivityIndicator,
  BackHandler,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import {
  createNativeStackNavigator,
  type NativeStackScreenProps,
} from "@react-navigation/native-stack";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { useFonts } from "expo-font";
import { StatusBar } from "expo-status-bar";
import { Frame, type ScreenDetails } from "./Frame";
import { names, screens } from "./layouts";
import { colors, designWidth } from "./theme";
import { PreviewBar } from "./Preview";
import { panels, entry } from "./dialogs";
import offsets from "./overlayOffsets.json";
import { Favorites, Moderation, Selection, type Choices } from "./selection";

import { prototypeMode } from "./prototypeMode";

type Routes = { Prototype: { id: number } & ScreenDetails };
const Stack = createNativeStackNavigator<Routes>();
const ids = Object.keys(screens).map(Number);
const tabs = [1683, 9734, 2927, 11196, 26480];
const timers: Record<number, number> = {
  4: 19,
  4020: 4122,
  4950: 5069,
  30023: 30078,
};
const styles = StyleSheet.create({
  app: {
    flex: 1,
    backgroundColor: "#e2e8f0",
    alignItems: "center",
    justifyContent: "center",
  },
  preview: { maxHeight: 844, overflow: "hidden" },
  dark: { backgroundColor: colors.ink },
  filterReferenceBackdrop: { backgroundColor: "#000" },
  filterReferenceIndicator: {
    position: "absolute",
    alignSelf: "center",
    backgroundColor: colors.ink,
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(0,0,0,0.24)",
    alignItems: "center",
    justifyContent: "center",
  },
  sheet: { justifyContent: "flex-end" },
  dialog: {
    overflow: "hidden",
    maxHeight: "100%",
    backgroundColor: colors.white,
  },
  phone: { flex: 1, backgroundColor: colors.white },
  fill: { flex: 1 },
  row: { padding: 16, borderBottomWidth: 1, borderColor: "#e2e8f0" },
  title: { fontFamily: "SemiBold", color: colors.primary, fontSize: 18 },
  label: { fontFamily: "Medium", color: colors.ink },
});
const params =
  Platform.OS === "web" && typeof window !== "undefined"
    ? new URLSearchParams(window.location.search)
    : null;
const reviewing = params?.has("review") ?? false;
const { initial, teamReview } = prototypeMode(
  params?.get("screen") ?? null,
  params?.get("demo") ?? null,
  reviewing,
);
function Prototype({
  navigation,
  route,
}: NativeStackScreenProps<Routes, "Prototype">) {
  const requested = route.params.id;
  const id = panels[requested] ? (entry[requested] ?? 1683) : requested;
  const [stack, setStack] = React.useState<number[]>(
    panels[requested] ? [requested] : [],
  );
  const panel = stack[stack.length - 1];
  const [values, setValues] = React.useState<Choices>({});
  const selection = React.useMemo(
    () => ({
      values,
      change: (k: string, v: string) =>
        setValues((old) => ({ ...old, [k]: v })),
      commit: (data: Choices) => setValues((old) => ({ ...old, ...data })),
    }),
    [values],
  );
  const web = Platform.OS === "web";
  const width = Math.min(useWindowDimensions().width, web ? designWidth : 480);
  const preview = web && id !== 0;
  const isolate = reviewing && requested === panel;
  const scale = width / designWidth;
  const go = useCallback(
    (next: number, details?: ScreenDetails) => {
      if (panels[next]) {
        setStack((old) =>
          old.includes(next)
            ? old.slice(0, old.indexOf(next) + 1)
            : [...old, next],
        );
        return;
      }
      if (next === -2) {
        setStack([]);
        return;
      }
      if (panel && next === -1) {
        setStack((old) => old.slice(0, -1));
        return;
      }
      setStack([]);
      if (next === id) return;
      if (next === -1) {
        if (navigation.canGoBack()) navigation.goBack();
        else navigation.replace("Prototype", { id: 1683 });
      } else if (next === 1683 || next === 75) {
        navigation.reset({
          index: 0,
          routes: [{ name: "Prototype", params: { id: next } }],
        });
      } else if (
        timers[id] ||
        (tabs.includes(id) && tabs.includes(next) && id !== 1683)
      ) {
        navigation.replace("Prototype", { id: next, ...details });
      } else navigation.push("Prototype", { id: next, ...details });
    },
    [id, navigation, panel],
  );
  useEffect(() => {
    if (!panel || reviewing) return;
    const after: Record<number, number> = {
      2478: 2403,
      5530: -1,
      11045: -1,
      11047: -1,
      11050: 9734,
      13658: -2,
      13660: -2,
      13662: -2,
      17752: 13720,
      17754: 14196,
      17756: 14434,
      17762: 13720,
    };
    if (!after[panel]) return;
    const handle = setTimeout(() => go(after[panel]), 1200);
    return () => clearTimeout(handle);
  }, [panel, go]);
  useEffect(() => {
    if (!panel) return;
    const back = BackHandler.addEventListener("hardwareBackPress", () => {
      if (!navigation.isFocused()) return false;
      go(-1);
      return true;
    });
    return () => back.remove();
  }, [panel, navigation, go]);
  useEffect(() => {
    const next = timers[id];
    if (!next || !screens[next] || reviewing || panel) return;
    const timer = setTimeout(() => go(next), 1500);
    return () => clearTimeout(timer);
  }, [id, go, panel]);
  const row = useCallback(
    ({ item }: { item: number }) => (
      <Pressable
        style={styles.row}
        onPress={() => go(item)}
        accessibilityRole="button"
      >
        <Text style={styles.label}>{names[item]}</Text>
      </Pressable>
    ),
    [go],
  );
  return (
    <View style={styles.app}>
      <SafeAreaView
        style={[
          styles.phone,
          web && styles.preview,
          id === 2192 && styles.dark,
          { width },
        ]}
      >
        <StatusBar style={id === 2192 ? "light" : "dark"} />
        {preview && !isolate ? <PreviewBar id={id} width={width} /> : null}
        <Selection.Provider value={selection}>
          <KeyboardAvoidingView
            style={styles.fill}
            behavior={Platform.OS === "ios" ? "padding" : undefined}
          >
            {isolate ? (
              <View style={styles.fill} />
            ) : id === 0 ? (
              <FlatList
                data={ids}
                keyExtractor={String}
                renderItem={row}
                ListHeaderComponent={
                  <Text style={[styles.row, styles.title]}>
                    Chợ Sinh Viên · {ids.length} màn hình
                  </Text>
                }
              />
            ) : (
              <Frame
                id={id}
                width={width}
                go={go}
                teamReview={teamReview}
                report={route.params.report}
                notification={route.params.notification}
              />
            )}
          </KeyboardAvoidingView>
          {preview && !isolate ? (
            <PreviewBar id={id} width={width} bottom />
          ) : null}
          {stack.map((current) => {
            const [w, h, r] = panels[current];
            const y = (offsets as Record<number, number>)[current];
            const toast = h <= 80;
            const filterReference = isolate && current === 1860;
            const hasCancel = [5477, 5483, 5496, 5502].includes(current);
            return (
              <View
                key={current}
                accessibilityViewIsModal
                style={[
                  styles.backdrop,
                  filterReference && styles.filterReferenceBackdrop,
                  !isolate && w === 390 && styles.sheet,
                  isolate &&
                    y !== undefined && {
                      justifyContent: "flex-start",
                      paddingTop: y * scale,
                    },
                  (toast || (isolate && y === undefined)) && {
                    backgroundColor: "transparent",
                  },
                  !isolate &&
                    toast && {
                      justifyContent: "flex-end",
                      paddingBottom: 100 * scale,
                    },
                ]}
              >
                <Pressable
                  accessible={!hasCancel}
                  accessibilityLabel={hasCancel ? undefined : "Đóng"}
                  accessibilityRole={hasCancel ? undefined : "button"}
                  onPress={() => go(-1)}
                  style={StyleSheet.absoluteFill}
                />
                <View
                  style={[
                    styles.dialog,
                    {
                      width: w * scale,
                      height: h * scale,
                      borderRadius: r * scale,
                    },
                  ]}
                >
                  <Frame
                    id={current}
                    width={width}
                    go={go}
                    teamReview={teamReview}
                  />
                  {filterReference && (
                    <View
                      aria-hidden
                      pointerEvents="none"
                      style={[
                        styles.filterReferenceIndicator,
                        {
                          bottom: 30 * scale,
                          width: 134 * scale,
                          height: 4 * scale,
                          borderRadius: 2 * scale,
                        },
                      ]}
                    />
                  )}
                </View>
              </View>
            );
          })}
        </Selection.Provider>
      </SafeAreaView>
    </View>
  );
}
export default function App() {
  const [changes, setChanges] = React.useState<Record<string, boolean>>({});
  const favorites = React.useMemo(
    () => ({
      changes,
      update: (data: Record<string, boolean>) =>
        setChanges((old) => ({ ...old, ...data })),
    }),
    [changes],
  );
  const [reviewingReports, setReviewingReports] = React.useState<
    Record<string, boolean>
  >({});
  const moderation = React.useMemo(
    () => ({
      reviewing: reviewingReports,
      startReview: (reportId: string) =>
        setReviewingReports((current) => ({ ...current, [reportId]: true })),
    }),
    [reviewingReports],
  );
  const [loaded, error] = useFonts({
    Regular: require("@expo-google-fonts/be-vietnam-pro/400Regular/BeVietnamPro_400Regular.ttf"),
    Medium: require("@expo-google-fonts/be-vietnam-pro/500Medium/BeVietnamPro_500Medium.ttf"),
    SemiBold: require("@expo-google-fonts/be-vietnam-pro/600SemiBold/BeVietnamPro_600SemiBold.ttf"),
    Bold: require("@expo-google-fonts/be-vietnam-pro/700Bold/BeVietnamPro_700Bold.ttf"),
  });
  if (error)
    return <Text>Không thể tải phông chữ. Vui lòng mở lại ứng dụng.</Text>;
  if (!loaded)
    return <ActivityIndicator style={styles.fill} color={colors.primary} />;
  return (
    <SafeAreaProvider>
      <Favorites.Provider value={favorites}>
        <Moderation.Provider value={moderation}>
          <NavigationContainer>
            <Stack.Navigator
              screenOptions={{
                headerShown: false,
                animation: "slide_from_right",
              }}
            >
              <Stack.Screen
                name="Prototype"
                component={Prototype}
                initialParams={{ id: initial }}
              />
            </Stack.Navigator>
          </NavigationContainer>
        </Moderation.Provider>
      </Favorites.Provider>
    </SafeAreaProvider>
  );
}
