import { Resend } from "resend";
import type { VerificationPurpose } from "@prisma/client";

type Mail = { from: string; to: string; subject: string; text: string };
type Send = (
  mail: Mail,
) => Promise<{ error: unknown; data: { id: string } | null }>;

export function emailService(from: string, origin: string, send: Send) {
  const base = new URL(origin);
  if (base.protocol !== "https:" || base.username || base.password)
    throw new Error("Invalid link origin");
  return async (to: string, purpose: VerificationPurpose, token: string) => {
    if (!token) throw new Error("Missing link token");
    const reset = purpose === "PASSWORD_RESET";
    const link = new URL(reset ? "/account/reset" : "/account/verify", base);
    link.searchParams.set("token", token);
    const subject = reset ? "Đặt lại mật khẩu" : "Xác minh email";
    const { data, error } = await send({
      from,
      to,
      subject,
      text:
        subject +
        " tại Chợ Sinh Viên. Liên kết dùng một lần trong " +
        (reset ? "15 phút" : "24 giờ") +
        ".\n" +
        link.href,
    });
    if (error || !data) throw new Error("Email delivery failed");
    return data.id;
  };
}

export function resendEmail(apiKey: string, from: string, origin: string) {
  const provider = new Resend(apiKey);
  return emailService(from, origin, (mail) => provider.emails.send(mail));
}
