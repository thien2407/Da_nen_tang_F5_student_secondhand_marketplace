import { Image } from "expo-image";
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
const slides = [
  [
    "Mua sắm thông minh",
    "Khám phá sách, thiết bị và đồ dùng giá tốt ngay trong trường.",
  ],
  [
    "Đăng đồ cũ thật dễ dàng",
    "Chụp ảnh, đặt giá và hẹn giao dịch tại khu vực thuận tiện.",
  ],
  [
    "Kết nối cộng đồng sinh viên",
    "Trò chuyện với người bán và chọn nơi gặp an toàn.",
  ],
];
function Art({ page }: { page: number }) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 216"><rect width="320" height="216" rx="26" fill="#dff5ef"/><circle cx="160" cy="105" r="90" fill="#f6fffb"/><g stroke="#143c37" stroke-width="3" stroke-linejoin="round"><path d="M28 191h264" /><g fill="#009775"><path d="M52 189V97q30-54 63 0l10 92Z"/><path d="M205 189V96q30-48 63 0v93Z"/></g><g fill="#ffdaa9"><circle cx="85" cy="59" r="22"/><circle cx="236" cy="59" r="22"/></g><path fill="#163f38" d="M60 62Q56 16 101 40l12 11-33-1-11 18ZM212 54Q230 17 257 45l20 60-25-15-15-40Z"/><path d="m98 102 24 26 30-12M224 103l-24 25-28-11" stroke="#ffdaa9" stroke-width="12" fill="none"/><rect x="90" y="138" width="140" height="12" rx="5" fill="#fff"/><path d="M105 150v40m110-40v40"/><rect x="135" y="82" width="50" height="54" rx="6" fill="${page === 1 ? "#65ddac" : "#ffbd56"}"/><path d="M148 91V73q12-20 24 0v18" fill="none"/>${page === 1 ? '<path d="M128 135h65l-6-52h-52z" fill="#fff"/><circle cx="160" cy="109" r="14" fill="#65ddac"/>' : page === 2 ? '<path d="M128 78h64v43h-24l-10 10v-10h-30Z" fill="#fff"/><path d="M142 94h36m-36 12h22"/>' : ""}</g></svg>`;
  return (
    <Image
      source={{ uri: "data:image/svg+xml;utf8," + encodeURIComponent(svg) }}
      contentFit="contain"
      style={{ width: "100%", aspectRatio: 320 / 216 }}
    />
  );
}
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
  const hasDrafts = !!onDrafts;
  const { width, fontScale } = useWindowDimensions();
  const wide = width / fontScale >= 900;
  const start = useRef(0);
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
        if (signed || (done && !hasDrafts)) next.current();
        else set(done ? 3 : 0);
      });
    return () => {
      live = false;
    };
  }, [signed, hasDrafts]);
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
  function finish(fn: () => void) {
    void AsyncStorage.setItem("ui.intro.v1", "1").catch(() => {});
    fn();
  }
  if (slides[page])
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: c.paper }}>
        <ScrollView
          onTouchStart={(e) => (start.current = e.nativeEvent.pageX)}
          onTouchEnd={(e) => {
            const delta = e.nativeEvent.pageX - start.current;
            if (Math.abs(delta) > 65)
              set(
                Math.max(
                  0,
                  Math.min(slides.length - 1, page + (delta < 0 ? 1 : -1)),
                ),
              );
          }}
          contentContainerStyle={{
            flexGrow: 1,
            width: "100%",
            maxWidth: wide ? 1020 : 560,
            flexDirection: wide ? "row" : "column",
            alignItems: wide ? "center" : "stretch",
            alignSelf: "center",
            padding: 22,
            gap: 18,
            justifyContent: "center",
          }}
        >
          <View style={wide ? { flex: 1 } : undefined}>
            <Art page={page} />
          </View>
          <View style={{ flex: wide ? 1 : undefined, gap: 14 }}>
            <Action label="Bỏ qua" onPress={() => finish(onGuest)} />
            {page > 0 && (
              <Action label="Quay lại" onPress={() => set(page - 1)} />
            )}
            <Text style={[type.hero, { textAlign: "center", color: c.ink }]}>
              {slides[page][0]}
            </Text>
            <Text style={[type.body, { textAlign: "center", color: c.muted }]}>
              {slides[page][1]}
            </Text>
            <View
              style={{ flexDirection: "row", gap: 6, justifyContent: "center" }}
            >
              {slides.map(([title], n) => (
                <View
                  key={title}
                  style={{
                    height: 7,
                    width: n === page ? 22 : 7,
                    borderRadius: 5,
                    backgroundColor: n === page ? c.primary : c.line,
                  }}
                />
              ))}
            </View>
            {page === slides.length - 1 ? (
              <>
                <Action
                  primary
                  label="Bắt đầu ngay"
                  onPress={() => finish(onAccount)}
                />
                <Action
                  label="Tiếp tục với tư cách khách"
                  onPress={() => finish(onGuest)}
                />
              </>
            ) : (
              <Action primary label="Tiếp tục" onPress={() => set(page + 1)} />
            )}
            {onDrafts && (
              <Action label="Mở nháp ngoại tuyến" onPress={onDrafts} />
            )}
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  return (
    <LaunchScreen onGuest={onGuest} onAccount={onAccount} onDrafts={onDrafts} />
  );
}
