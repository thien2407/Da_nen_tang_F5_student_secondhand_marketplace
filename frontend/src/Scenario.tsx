import layerData from "./prototypeLayers.json";
import frameData from "./prototypeFrames.json";
import React, { useContext } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import { assets } from "./layouts";
import { registry, shortcuts } from "./scenarios";
import entries from "./additions.json";

export const { ids: codes, states } = registry(entries);
type Go = (id: number) => void;
type Draft = Record<string, string>;
export const ReviewData = React.createContext<{
  data: Draft;
  update: (patch: Draft) => void;
}>({ data: {}, update: () => {} });
function Button({
  label,
  onPress,
  primary = false,
}: {
  label: string;
  onPress: () => void;
  primary?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [
        s.btn,
        primary && s.primary,
        pressed && { opacity: 0.75 },
      ]}
    >
      <Text style={[s.label, primary && s.light]}>{label}</Text>
    </Pressable>
  );
}
export function Links({ id, go }: { id: number; go: Go }) {
  const list = shortcuts[id];
  if (!list) return null;
  return (
    <View style={s.links}>
      {list.map(([label, target]) => (
        <Button key={target} label={label} onPress={() => go(codes[target])} />
      ))}
    </View>
  );
}

type Rect = [number, number, number, number, number];
type Layer =
  | [...Rect, "t", string, number, string, string, string, number]
  | [...Rect, "b", string, number, string, number, number]
  | [...Rect, "i" | "v", string, number | string];
type Hit = [...Rect, number, string];
type FrameData = [string, Rect[], number[], Hit[]];
const layers = layerData as unknown as Layer[];
const frames = frameData as unknown as Record<number, FrameData>;

// Figma coordinates are relative to either the screen or the scroll viewport.
export function Scenario({
  id,
  go,
  width,
}: {
  id: number;
  go: Go;
  width: number;
}) {
  const { code, height, width: designWidth } = states[id];
  const [bg, scroll, indices, actions] = frames[id];
  const { update } = useContext(ReviewData);
  const scale = width / 390;
  const panel = height < 844;
  const overlay = panel || bg === "#000000" || (!scroll.length && !bg);
  const top = overlay ? 0 : code.startsWith("K") ? 47 : 44;
  const usable = overlay ? height : height - top - 34;
  const all = indices.map((i) => layers[i]);
  const back = actions.some((a) => a[5] === -1 || a[6] === "Quay lại");
  const [reason, setReason] = React.useState(false);
  const [warning, setWarning] = React.useState("");
  function display(text: string) {
    if (code !== "K-REASON") return text;
    if (text === "Đăng trùng tin" && !reason) return "Chưa nhập lý do";
    if (text.startsWith("Chưa chọn.") && warning) return warning;
    if (text.startsWith("Chọn hạn") && reason) return "Chọn hạn";
    return text;
  }
  function navigate(to: number, label: string) {
    if (code === "K-REASON") {
      if (label === "Nhập lý do mẫu" || label === "Xóa lý do") {
        setReason(label === "Nhập lý do mẫu");
        setWarning("");
        return;
      }
      if (label === "Ngày đã qua") {
        setWarning("Ngày kết thúc phải sau hôm nay.");
        return;
      }
      if (label === "Chọn hạn" && !reason) {
        setWarning("Cần nhập lý do trước khi chọn hạn.");
        return;
      }
    }
    if (code === "A-STATE" && to === -1) {
      const account: Record<string, number> = {
        "Hoạt động": 1683,
        "Chờ xóa · Còn hạn": codes["I-NEW01"],
        "Đã hết hạn 30 ngày": codes["C-PRIVATE"],
        "Bị vô hiệu hóa": codes["A-BLOCK"],
        "Đang hạn chế": codes["A-LIMIT"],
      };
      to = account[label] ?? to;
    }
    if (code === "G05area" || code === "D-AREA") update({ area: label });
    if (code === "D02plus" && to === 3883) update({ count: "5" });
    if (code === "D-O07d" && to !== -1) update({ count: "4" });
    go(to);
  }
  function position([region, x, y, w, h]: Rect) {
    return {
      position: "absolute" as const,
      left: x * scale,
      top: (y - (region ? 0 : top)) * scale,
      width: w * scale,
      height: h * scale,
    };
  }
  function renderLayer(l: Layer, i: number) {
    const box = position([l[0], l[1], l[2], l[3], l[4]]);
    if (l[5] === "b") {
      return (
        <View
          key={i}
          style={[
            box,
            {
              backgroundColor: l[6] || "transparent",
              borderRadius: l[7] * scale,
              borderColor: l[8] || "transparent",
              borderWidth: l[8] ? l[9] * scale : 0,
              opacity: l[10],
            },
          ]}
        />
      );
    }
    if (l[5] === "t") {
      const fontFamily = /semi/i.test(l[8])
        ? "SemiBold"
        : /bold/i.test(l[8])
          ? "Bold"
          : /medium/i.test(l[8])
            ? "Medium"
            : "Regular";
      const line = l[11] && l[11] <= l[7] * 2 ? l[11] : Math.round(l[7] * 1.4);
      return (
        <Text
          key={i}
          allowFontScaling={false}
          numberOfLines={Math.max(1, Math.round(l[4] / line))}
          style={[
            box,
            {
              height: box.height + 2,
              width: box.width + 2,
              color: l[9] || "#142e35",
              fontFamily,
              fontSize: l[7] * scale,
              lineHeight: line * scale,
              textAlign:
                l[10] === "CENTER"
                  ? "center"
                  : l[10] === "RIGHT"
                    ? "right"
                    : "left",
            },
          ]}
        >
          {display(String(l[6]))}
        </Text>
      );
    }
    return (
      <Image
        key={i}
        source={assets[l[6]]}
        contentFit={l[5] === "i" ? "cover" : "contain"}
        tintColor={typeof l[7] === "string" ? l[7] : undefined}
        style={[
          box,
          { borderRadius: typeof l[7] === "number" ? l[7] * scale : 0 },
        ]}
      />
    );
  }
  function region(num: number) {
    const visible = all.filter((l) => l[0] === num);
    const taps = actions
      .filter((a) => a[0] === num)
      .sort((a, b) => b[3] * b[4] - a[3] * a[4]);
    return (
      <>
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          {visible.map(renderLayer)}
        </View>
        {taps.map(([r, x, y, w, h, to, label], i) => (
          <Pressable
            key={i}
            accessibilityRole="button"
            accessibilityLabel={label}
            onPress={() => navigate(to, label)}
            style={({ pressed }) => [
              position([r, x, y, w, h]),
              pressed && s.pressed,
            ]}
          />
        ))}
      </>
    );
  }
  const content = (
    <View
      style={{
        width: designWidth * scale,
        height: usable * scale,
        backgroundColor: bg === "#000000" ? "#dce4e3" : bg || "#f4f8f7",
        overflow: "hidden",
      }}
    >
      {region(0)}
      {scroll.map((rect, i) => {
        const contentHeight =
          Math.max(
            rect[4],
            ...all.filter((l) => l[0] === i + 1).map((l) => l[2] + l[4]),
          ) + 12;
        return (
          <ScrollView
            key={i}
            style={position(rect)}
            contentContainerStyle={{ height: contentHeight * scale }}
          >
            {region(i + 1)}
          </ScrollView>
        );
      })}
      {!panel &&
        !back &&
        !actions.some(
          (a) => a[0] === 0 && a[2] < top + 50 && a[1] + a[3] > 340,
        ) && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Quay lại"
            style={s.close}
            onPress={() => go(-1)}
          >
            <Text style={s.closeText}>×</Text>
          </Pressable>
        )}
    </View>
  );
  return (
    <ScrollView
      style={s.screen}
      contentContainerStyle={s.container}
      keyboardShouldPersistTaps="handled"
    >
      {content}
    </ScrollView>
  );
}
const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#f4f8f7" },
  container: { flexGrow: 1, alignItems: "center", justifyContent: "center" },
  pressed: { backgroundColor: "rgba(0,117,96,.14)", borderRadius: 12 },
  close: {
    position: "absolute",
    top: 2,
    right: 4,
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
  },
  closeText: { fontFamily: "Medium", fontSize: 22, color: "#48616a" },
  links: { width: "100%", padding: 12, gap: 10 },
  btn: {
    minHeight: 50,
    borderRadius: 15,
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#bddbd3",
    alignItems: "center",
    justifyContent: "center",
    padding: 10,
  },
  primary: { backgroundColor: "#007560", borderColor: "#007560" },
  label: {
    color: "#007560",
    fontFamily: "SemiBold",
    fontSize: 14,
    textAlign: "center",
  },
  light: { color: "white" },
});
