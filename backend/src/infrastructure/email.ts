import { randomUUID } from "node:crypto";
import { Resend } from "resend";
import type { VerificationPurpose } from "@prisma/client";

type Mail = { from: string; to: string; subject: string; text: string };
type Send = (
  mail: Mail,
  options: { idempotencyKey: string; signal: AbortSignal },
) => Promise<{ error: unknown; data: { id: string } | null }>;

export function emailService(from: string, origin: string, send: Send, idempotent = true) {
  const base = new URL(origin);
  if (base.protocol !== "https:" || base.username || base.password)
    throw new Error("Invalid link origin");
  return async (to: string, purpose: VerificationPurpose, token: string) => {
    if (!token) throw new Error("Missing link token");
    const reset = purpose === "PASSWORD_RESET";
    const link = new URL(reset ? "/account/reset" : "/account/verify", base);
    link.searchParams.set("token", token);
    const action = reset ? "Đặt lại mật khẩu" : "Xác minh email";
    // Separate local rehearsals and repeat sends in conversation views.
    const stamp = new Date().toISOString().slice(11, 19);
    const local = ["localhost", "127.0.0.1", "[::1]"].includes(base.hostname);
    const subject = action + (local ? " (local)" : "") + " · " + stamp + " UTC";
    const message = {
      from,
      to,
      subject,
      text:
        action +
        " tại Chợ Sinh Viên. Liên kết dùng một lần trong " +
        (reset ? "15 phút" : "24 giờ") +
        ".\nTrang: " + base.host + ". Dùng thư mới nhất.\n" +
        link.href,
    };
    const idempotencyKey = randomUUID();
    for (let attempt = 1; attempt <= 2; attempt++) {
      const result = await send(message, {
        idempotencyKey, signal: AbortSignal.timeout(idempotent ? 1700 : 3600),
      }).catch(() => ({ error: null, data: null }));
      if (!result.error && result.data?.id) return result.data.id;
      const code = (result.error as { statusCode?: number } | null)?.statusCode;
      const status = typeof code === "number" && Number.isInteger(code) && code >= 400 && code <= 599 ? code : 0;
      console.warn("mail_submission_failed", { purpose, status, attempt });
      if (!idempotent || attempt === 2 || (status && status < 500)) break;
      await new Promise(resolve => setTimeout(resolve, 150));
    }
    throw new Error("Email delivery failed");
  };
}

export function resendEmail(apiKey: string, from: string, origin: string) {
  const sender = from.trim();
  if (!/^[^<>\s@]+@[^<>\s@]+\.[^<>\s@]+$/.test(sender) ||
      /@(?:.+\.)?resend\.dev$/i.test(sender) && process.env.APP_ENV === "production")
    throw new Error("Configure MAIL_FROM on a verified domain");
  const provider = new Resend(apiKey);
  return emailService(sender, origin, (mail, options) => provider.emails.send(mail, options));
}
