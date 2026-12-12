export function validatePhoto(
  mime: string | undefined,
  size: number | undefined,
) {
  if (!mime || !["image/jpeg", "image/png", "image/webp"].includes(mime))
    throw Error("Chỉ nhận JPEG, PNG, WebP.");
  if (!size || size < 0 || size > 5 * 1024 * 1024)
    throw Error("Ảnh phải có dung lượng tối đa 5 MB.");
}
