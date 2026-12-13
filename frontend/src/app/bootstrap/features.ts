export const features = {
  catalog: "Khám phá",
  auth: "Tài khoản",
  listings: "Đăng tin",
  availability: "Trạng thái tin",
  drafts: "Bản nháp",
  ai: "Nhận diện",
  favorites: "Đã lưu",
  chat: "Tin nhắn",
  notifications: "Thông báo",
  moderation: "Kiểm duyệt",
} as const;
export type Feature = keyof typeof features;
