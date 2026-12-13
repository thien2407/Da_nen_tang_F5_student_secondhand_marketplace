import { resolve } from "./filters";
import { redact } from "./prompts";
import { AiFailure } from "./timeout";
export function describe(
  {
    title,
    description,
    category,
  }: { title: string; description: string; category?: string },
  categories: { id: string; name: string }[],
) {
  const content = title + " " + description;
  if (
    redact(content) !== content ||
    /giá\s*(?:bán|hời|rẻ|chỉ|khoảng|:|\d)|mới tinh|như mới|chưa sử dụng|tình trạng|còn tốt|hoạt động tốt|\d\s*(?:%|đ|k|tr|vnd|gb|tb|mhz|₫)/i.test(
      content,
    )
  )
    throw new AiFailure(502);
  return {
    title,
    description,
    categoryId: resolve(categories, category),
    warnings: ["Kiểm tra lại thông tin trước khi áp dụng."],
  };
}
