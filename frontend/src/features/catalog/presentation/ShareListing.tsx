import { appConfig } from "../../../core/config/environment";
import { Image } from "expo-image";
import { useState } from "react";
import { Share, Text, Platform } from "react-native";
import { Action } from "./BrowseUI";
import { Sheet } from "./Sheet";
import { type } from "../../../shared/theme/typography";
import { usePalette } from "../../../shared/theme/usePalette";
import type { Product } from "../domain/Browse";
export function ShareListing({
  product,
  close,
}: {
  product: Product;
  close: () => void;
}) {
  const c = usePalette(),
    origin =
      Platform.OS === "web"
        ? window.location.origin
        : appConfig.stage === "staging"
          ? "https://vku-market-web-staging.vercel.app"
          : process.env.EXPO_PUBLIC_WEB_ORIGIN,
    link = origin + "/listings/" + encodeURIComponent(product.id);
  const unavailable = () => {
    if (!origin || (!origin.startsWith("https://") && Platform.OS !== "web"))
      return (
        <Sheet title="Chia sẻ sản phẩm" close={close}>
          <Text style={{ color: c.ink }}>
            Chưa cấu hình địa chỉ Web cho môi trường này.
          </Text>
        </Sheet>
      );
    return null;
  };
  async function publish(copy: boolean) {
    if (copy) return navigator.clipboard.writeText(link);
    if (Platform.OS === "web")
      return navigator.share({ title: product.title, url: link });
    return Share.share({ message: product.title + " " + link });
  }
  const [message, notify] = useState(
    "Bạn cũng có thể chọn liên kết để sao chép.",
  );
  async function send(copy: boolean) {
    try {
      notify("");
      const result = await publish(copy);
      if (copy) notify("Đã sao chép liên kết");
      else if (result?.action === Share.dismissedAction)
        notify("Đã hủy chia sẻ");
    } catch (e) {
      notify(
        (e as Error).name === "AbortError"
          ? "Đã hủy chia sẻ"
          : "Không thể thực hiện. Thử lại hoặc sao chép thủ công.",
      );
    }
  }
  const missing = unavailable();
  if (missing) return missing;
  return (
    <Sheet title="Chia sẻ sản phẩm" close={close}>
      {product.coverId && (
        <Image
          source={
            appConfig.apiOrigin +
            "/api/v1/media/images/" +
            encodeURIComponent(product.coverId)
          }
          style={{ width: 80, height: 80, borderRadius: 12 }}
        />
      )}
      <Text style={[type.title, { color: c.ink }]}>{product.title}</Text>
      <Text style={[type.price, { color: c.primary }]}>
        {product.priceVnd.toLocaleString("vi-VN")} ₫
      </Text>
      <Text selectable style={[type.body, { color: c.ink }]}>
        {link}
      </Text>
      {Platform.OS === "web" &&
        typeof navigator.clipboard?.writeText === "function" && (
          <Action label="Sao chép liên kết" press={() => void send(true)} />
        )}
      {(Platform.OS !== "web" || typeof navigator.share === "function") && (
        <Action label="Chia sẻ" press={() => void send(false)} />
      )}
      <Text
        accessibilityLiveRegion="polite"
        style={[type.body, { color: c.muted }]}
      >
        {message}
      </Text>
    </Sheet>
  );
}
