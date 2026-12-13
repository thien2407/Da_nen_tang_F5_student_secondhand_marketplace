import { emailService, resendEmail } from "./email";

const address = /^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

export function configuredMail(env: NodeJS.ProcessEnv, origin: string, http = fetch) {
  if ((env.MAIL_PROVIDER ?? "resend") === "resend")
    return resendEmail(env.RESEND_API_KEY ?? "", env.MAIL_FROM ?? "", origin);
  if (env.MAIL_PROVIDER !== "gmail") throw Error("Unknown MAIL_PROVIDER");
  const { GMAIL_CLIENT_ID, GMAIL_CLIENT_SECRET, GMAIL_REFRESH_TOKEN, GMAIL_SENDER } = env;
  if (!GMAIL_CLIENT_ID || !GMAIL_CLIENT_SECRET || !GMAIL_REFRESH_TOKEN ||
      !GMAIL_SENDER || !address.test(GMAIL_SENDER)) throw Error("Incomplete Gmail configuration");
  const auth = new URLSearchParams({
    grant_type: "refresh_token", client_id: GMAIL_CLIENT_ID,
    client_secret: GMAIL_CLIENT_SECRET, refresh_token: GMAIL_REFRESH_TOKEN,
  });
  let access = "", expires = 0;
  return emailService(GMAIL_SENDER, origin, async (mail, { signal }) => {
    const fail = (statusCode: number) => ({ data: null, error: { statusCode } });
    if (!address.test(mail.to)) return fail(400);
    if (!access || Date.now() >= expires) {
      const response = await http("https://oauth2.googleapis.com/token", {
        method: "POST", body: auth, signal, redirect: "error",
      });
      if (!response.ok) return fail(response.status);
      const token = await response.json() as { access_token?: string; expires_in?: number };
      if (!token.access_token) return fail(401);
      access = token.access_token;
      expires = Date.now() + Math.max(0, (token.expires_in ?? 0) - 60) * 1000;
    }
    const message = [
      "From: " + mail.from, "To: " + mail.to,
      "Subject: =?UTF-8?B?" + Buffer.from(mail.subject).toString("base64") + "?=",
      "MIME-Version: 1.0", "Content-Type: text/plain; charset=UTF-8",
      "Content-Transfer-Encoding: base64", "",
      Buffer.from(mail.text).toString("base64").match(/.{1,76}/g)?.join("\r\n"),
    ].join("\r\n");
    const response = await http("https://gmail.googleapis.com/gmail/v1/users/me/messages/send", {
      method: "POST", signal, redirect: "error",
      headers: { Authorization: "Bearer " + access, "Content-Type": "application/json" },
      body: JSON.stringify({ raw: Buffer.from(message).toString("base64url") }),
    });
    if (response.status === 401) access = "";
    if (!response.ok) return fail(response.status);
    const data = await response.json() as { id: string };
    return { data, error: null };
  }, false);
}
