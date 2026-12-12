import { MarketProvider, useMarket } from "./MarketStore";
import { MarketScreen } from "./MarketScreen";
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
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import times from "./prototypeTimers.json";
import { useIsFocused, NavigationContainer } from "@react-navigation/native";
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
import { ReviewData, Scenario, states } from "./Scenario";

type Routes = { Prototype: { id: number } & ScreenDetails };
const Stack = createNativeStackNavigator<Routes>();
const dialogSizes: Record<number, number[]> = { ...panels };
for (const [key, entry] of Object.entries(states)) {
  if (entry.height < 844)
    dialogSizes[Number(key)] = [entry.width, entry.height, 18];
}
const delays: Record<number, number[]> = times;
const ids = [...Object.keys(states), ...Object.keys(screens)]
  .map(Number)
  .filter((id) => id !== 2484);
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
const interactive = new Set([
  2172, 2192, 2209, 2927, 16117, 35618928, 4174, 4821, 3717, 4122, 4913, 31334,
  34611, 35518973, 35519014, 11567, 11196, 12260, 12607, 2242, 13720, 13958,
  14196, 14434, 9734, 27746, 29463, 29690, 1790, 1805, 1734, 1757, 17915, 18101,
  18852, 34200, 33641, 31878, 32343, 31008, 32807, 33229, 33267, 33521, 26480,
  26996, 27167, 27879, 28073, 28229, 28500, 35518765, 35518785, 35518805, 75,
  89, 107, 121, 150, 27525, 28460, 5069, 30596, 29725, 35518588, 35518630,
  16771, 16801, 16918, 5502, 1860, 1914,
]);
if (!reviewing) for (const id of interactive) delete dialogSizes[id];
if (!reviewing)
  Object.assign(dialogSizes, {
    4174: [358, 680, 24],
    4821: [358, 346, 24],
    28460: [358, 278, 24],
    5502: [358, 295, 24],
    16771: [358, 332, 24],
    16801: [358, 332, 24],
    16918: [358, 332, 24],
    34611: [390, 680, 24],
  });
const { initial, teamReview } = prototypeMode(
  params?.get("screen") ?? null,
  params?.get("demo") ?? null,
  reviewing,
);
function Prototype({
  navigation,
  route,
}: NativeStackScreenProps<Routes, "Prototype">) {
  const focused = useIsFocused();
  const [query, setQuery] = React.useState("");
  const matches = React.useMemo(
    () =>
      query.trim()
        ? ids.filter((i) =>
            [i, states[i]?.name ?? names[i], states[i]?.node]
              .join(" ")
              .toLowerCase()
              .includes(query.trim().toLowerCase()),
          )
        : ids,
    [query],
  );
  const { s: market } = useMarket();
  const requested =
    !reviewing &&
    market.deletedAt &&
    !market.guest &&
    [1683, 26480, 11567, 11196, 9734, 2927, 13720].includes(route.params.id)
      ? 35518765
      : route.params.id;
  const id = dialogSizes[requested]
    ? (!reviewing &&
        (
          {
            4174: 2927,
            4821: 2927,
            28460: 27879,
            5502: 4913,
            16771: 13720,
            16801: 13720,
            16918: 13720,
            34611: 31334,
          } as Record<number, number>
        )[requested]) ||
      entry[requested] ||
      1683
    : requested;
  const [stack, setStack] = React.useState<number[]>(
    dialogSizes[requested] ? [requested] : [],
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
      if (
        !reviewing &&
        market.guest &&
        [2927, 11567, 2242, 11196, 9734, 26480, 13720].includes(next)
      )
        next = 75;
      if (
        !reviewing &&
        market.deletedAt &&
        !market.guest &&
        [1683, 2927, 26480, 13720, 11567].includes(next) &&
        id !== 35518805 &&
        id !== 75
      )
        next = 35518765;
      if (dialogSizes[next]) {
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
      if (next === id && id !== 2172) return;
      if (next === -1) {
        if (navigation.canGoBack()) navigation.goBack();
        else navigation.replace("Prototype", { id: 1683 });
      } else if (
        next === 1683 ||
        next === 75 ||
        next === 4950 ||
        next === 35518765 ||
        next === 35518805
      ) {
        navigation.reset({
          index: 0,
          routes: [{ name: "Prototype", params: { id: next } }],
        });
      } else if (
        timers[id] ||
        delays[id] ||
        (tabs.includes(id) && tabs.includes(next) && id !== 1683)
      ) {
        navigation.replace("Prototype", { id: next, ...details });
      } else navigation.push("Prototype", { id: next, ...details });
    },
    [id, navigation, panel, market.guest, market.deletedAt],
  );
  useEffect(() => {
    if (!focused || !panel || reviewing) return;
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
    const target = after[panel] ?? delays[panel]?.[1];
    if (!target) return;
    const handle = setTimeout(() => go(target), delays[panel]?.[0] ?? 1200);
    return () => clearTimeout(handle);
  }, [panel, go, focused]);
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
    const next = timers[id] ?? delays[id]?.[1];
    if (
      !focused ||
      !next ||
      (next !== -1 && !screens[next] && !states[next]) ||
      reviewing ||
      panel
    )
      return;
    const timer = setTimeout(() => go(next), delays[id]?.[0] ?? 1500);
    return () => clearTimeout(timer);
  }, [id, go, panel, focused]);
  const row = useCallback(
    ({ item }: { item: number }) => (
      <Pressable
        style={styles.row}
        onPress={() => go(item)}
        accessibilityRole="button"
      >
        <Text style={styles.label}>
          {states[item] ? states[item].name : names[item]}
        </Text>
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
              <>
                <TextInput
                  style={[styles.row, styles.label]}
                  value={query}
                  onChangeText={setQuery}
                  placeholder="Tìm theo tên, mã màn hình hoặc ID"
                  accessibilityLabel="Tìm màn hình"
                />
                <FlatList
                  keyboardShouldPersistTaps="handled"
                  data={matches}
                  keyExtractor={String}
                  renderItem={row}
                  ListHeaderComponent={
                    <Text style={[styles.row, styles.title]}>
                      Chợ Sinh Viên · {matches.length} màn hình và trạng thái
                    </Text>
                  }
                />
              </>
            ) : !reviewing && interactive.has(id) ? (
              <MarketScreen key={id} id={id} go={go} />
            ) : states[id] ? (
              <Scenario id={id} go={go} width={width} />
            ) : (
              <Frame
                id={id}
                width={width}
                go={go}
                teamReview={teamReview}
                reference={reviewing}
                report={route.params.report}
                notification={route.params.notification}
              />
            )}
          </KeyboardAvoidingView>
          {preview && !isolate ? (
            <PreviewBar id={id} width={width} bottom />
          ) : null}
          {stack.map((current) => {
            const [w, h, r] = dialogSizes[current];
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
                      maxHeight: "94%",
                      borderRadius: r * scale,
                    },
                  ]}
                >
                  {!reviewing && interactive.has(current) ? (
                    <MarketScreen key={current} id={current} go={go} />
                  ) : states[current] ? (
                    <Scenario id={current} width={width} go={go} />
                  ) : (
                    <Frame
                      id={current}
                      width={width}
                      go={go}
                      teamReview={teamReview}
                      reference={reviewing}
                    />
                  )}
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
  const [data, setData] = React.useState<Record<string, string>>({});
  const reviewData = React.useMemo(
    () => ({
      data,
      update: (patch: Record<string, string>) =>
        setData((old) => ({ ...old, ...patch })),
    }),
    [data],
  );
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
          {" "}
          <ReviewData.Provider value={reviewData}>
            <MarketProvider
              preview={reviewing || params?.get("fixture") === "1"}
              initial={initial}
            >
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
            </MarketProvider>
          </ReviewData.Provider>
        </Moderation.Provider>{" "}
      </Favorites.Provider>
    </SafeAreaProvider>
  );
}
