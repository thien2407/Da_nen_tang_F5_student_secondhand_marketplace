import { useState, type ReactNode } from "react";
import {
  Text,
  View,
  Pressable,
  ScrollView,
  useWindowDimensions,
  Modal,
} from "react-native";
import { Image } from "expo-image";
import { appConfig } from "../../../core/config/environment";
import { galleryFor, type Product } from "../domain/Browse";
import { detailLayout } from "../domain/detailLayout";
import { usePalette } from "../../../shared/theme/usePalette";
const url = (id: string) =>
  appConfig.apiOrigin + "/api/v1/media/images/" + encodeURIComponent(id);
export function Gallery({
  product,
  overlay,
}: {
  product: Product;
  overlay?: ReactNode;
}) {
  const c = usePalette(),
    { width, height, fontScale } = useWindowDimensions(),
    [chosen, choose] = useState(""),
    [zoom, setZoom] = useState(false),
    [failed, fail] = useState<string[]>([]);
  const photos = Array.from(new Set(galleryFor(product))),
    active = photos.includes(chosen) ? chosen : photos[0],
    index = photos.indexOf(active);
  function step(n: number) {
    choose(photos[(index + n + photos.length) % photos.length]);
  }
  const controls = photos.length > 1 && (
    <View
      style={{
        flexDirection: "row",
        alignSelf: "center",
        alignItems: "center",
        backgroundColor: "#13231fde",
        borderRadius: 26,
      }}
    >
      {[-1, 0, 1].map((n) =>
        n === 0 ? (
          <Text key={n} style={{ color: "white" }}>
            {index + 1}/{photos.length}
          </Text>
        ) : (
          <Pressable
            key={n}
            accessibilityRole="button"
            accessibilityLabel={n < 0 ? "Ảnh trước" : "Ảnh tiếp theo"}
            onPress={() => step(n)}
            style={{
              paddingHorizontal: 16,
              minHeight: 46,
              justifyContent: "center",
            }}
          >
            <Text style={{ color: "white", fontSize: 22 }}>
              {n < 0 ? "‹" : "›"}
            </Text>
          </Pressable>
        ),
      )}
    </View>
  );
  return (
    <View style={{ gap: 10 }}>
      <View
        style={{
          height: detailLayout(width, height, fontScale).photoHeight,
          borderRadius: 20,
          overflow: "hidden",
          backgroundColor: c.line,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        {active && !failed.includes(active) ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Xem ảnh lớn"
            style={{ width: "100%", height: "100%" }}
            onPress={() => setZoom(true)}
          >
            <Image
              source={url(active)}
              contentFit="cover"
              onError={() => fail((old) => old.concat(active))}
              style={{ flex: 1 }}
            />
          </Pressable>
        ) : (
          <Text style={{ color: c.ink }}>Ảnh không khả dụng</Text>
        )}
        <View style={{ position: "absolute", bottom: 10 }}>{controls}</View>
        <View style={{ position: "absolute", right: 12, top: 12 }}>
          {overlay}
        </View>
      </View>
      {photos.length > 1 && (
        <ScrollView horizontal contentContainerStyle={{ gap: 8 }}>
          {photos.map((p, i) => (
            <Pressable
              key={p}
              accessibilityRole="button"
              accessibilityLabel={"Ảnh " + (i + 1)}
              accessibilityState={{ selected: p === active }}
              style={{
                borderWidth: 2,
                borderColor: p === active ? c.primary : c.line,
                padding: 2,
                borderRadius: 14,
              }}
              onPress={() => choose(p)}
            >
              <Image
                source={url(p)}
                style={{ width: 62, height: 62, borderRadius: 10 }}
              />
            </Pressable>
          ))}
        </ScrollView>
      )}
      {zoom && (
        <Modal onRequestClose={() => setZoom(false)}>
          <Image source={url(active)} style={{ flex: 1 }} />
          <Text onPress={() => setZoom(false)}>Đóng ảnh</Text>
        </Modal>
      )}
    </View>
  );
}
