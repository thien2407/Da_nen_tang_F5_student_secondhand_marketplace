const messages: Record<number, string> = {
  401: "Vui lòng đăng nhập lại.",
  403: "Tài khoản chưa có quyền này.",
  404: "Tin không còn bán. Hãy chọn lại.",
  429: "Đã hết lượt AI. Vui lòng thử lại sau.",
  503: "Dịch vụ AI tạm thời chưa sẵn sàng. Vui lòng thử lại sau.",
  504: "AI phản hồi quá chậm.",
};

export function aiErrorMessage(error: unknown) {
  const e = error as { status?: number; code?: string; timedOut?: boolean } | null;
  if (e?.status && messages[e.status]) return messages[e.status];
  if (e?.timedOut) return messages[504];
  if (e?.code === "NETWORK") return "Không thể kết nối. Hãy kiểm tra mạng.";
  return "Không thể xử lý yêu cầu AI. Vui lòng thử lại sau.";
}
