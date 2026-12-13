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
  return (
    <Sheet title="Chia sẻ sản phẩm" close={close}>
      <Text style={[type.title, { color: c.ink }]}>{product.title}</Text>
      <Text style={[type.price, { color: c.primary }]}>
        {product.priceVnd.toLocaleString("vi-VN")} ₫
      </Text>
      <Text selectable style={[type.body, { color: c.ink }]}>
        {link}
      </Text>
    </Sheet>
  );
}
