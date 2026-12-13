import { Share } from "react-native";
import { Action } from "./BrowseUI";
import { Text, Platform } from "react-native";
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
        : "https://vku-market-web-staging.vercel.app",
    link = origin + "/listings/" + encodeURIComponent(product.id);
  async function publish(copy: boolean) {
    if (copy) return navigator.clipboard.writeText(link);
    if (Platform.OS === "web")
      return navigator.share({ title: product.title, url: link });
    return Share.share({ message: product.title + " " + link });
  }
  return (
    <Sheet title="Chia sẻ sản phẩm" close={close}>
      <Text style={[type.title, { color: c.ink }]}>{product.title}</Text>
      <Text style={[type.price, { color: c.primary }]}>
        {product.priceVnd.toLocaleString("vi-VN")} ₫
      </Text>
      <Text selectable style={[type.body, { color: c.ink }]}>
        {link}
      </Text>
      {Platform.OS === "web" &&
        typeof navigator.clipboard?.writeText === "function" && (
          <Action
            label="Sao chép liên kết"
            press={() => void publish(true).catch(() => {})}
          />
        )}
      {(Platform.OS !== "web" || typeof navigator.share === "function") && (
        <Action
          label="Chia sẻ"
          press={() => void publish(false).catch(() => {})}
        />
      )}
    </Sheet>
  );
}
