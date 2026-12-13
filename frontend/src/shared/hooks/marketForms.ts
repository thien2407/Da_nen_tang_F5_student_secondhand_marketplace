import { z } from "zod";
const required = (label: string) =>
  z
    .string()
    .trim()
    .min(1, "Hãy nhập " + label);
export const profileSchema = z.object({
  publicName: required("tên hiển thị").max(100, "Tên tối đa 100 ký tự"),
});
export const registerSchema = profileSchema.extend({
  email: z.string().trim().email("Email chưa hợp lệ").max(254),
  password: z.string().min(8, "Mật khẩu cần ít nhất 8 ký tự").max(256),
});
export const listingSchema = z
  .object({
    title: required("tên sản phẩm"),
    description: required("mô tả"),
    categoryId: required("danh mục"),
    area: required("khu vực"),
    price: z
      .string()
      .refine(
        (v) => /^\d+$/.test(v) && Number.isSafeInteger(Number(v)),
        "Giá phải là số nguyên không âm.",
      ),
    photoIds: z.array(z.string()).min(1, "Chọn ít nhất một ảnh").max(5),
    coverId: required("ảnh bìa"),
  })
  .refine((v) => v.photoIds.includes(v.coverId), {
    path: ["coverId"],
    message: "Chọn ảnh bìa trong danh sách.",
  });
