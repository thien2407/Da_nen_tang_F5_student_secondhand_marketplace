const { configuredMail } = require("../dist/infrastructure/gmail");
const config = { MAIL_PROVIDER: "gmail", GMAIL_CLIENT_ID: "client", GMAIL_CLIENT_SECRET: "private",
  GMAIL_REFRESH_TOKEN: "refresh", GMAIL_SENDER: "sender@example.test" };
const make = http => configuredMail(config, "https://market.example.test", http);
const oauth = () => Response.json({ access_token: "access", expires_in: 3600 });
test("Gmail sends UTF-8 MIME, caches token and keeps credentials out of messages", async () => {
  const http = jest.fn().mockResolvedValueOnce(oauth()).mockImplementation(async () => Response.json({ id: "sent" }));
  const mail = make(http);
  for (const purpose of ["EMAIL_VERIFICATION", "PASSWORD_RESET"])
    expect(await mail("receiver@example.test", purpose, "a&b")).toBe("sent");
  expect(http).toHaveBeenCalledTimes(3);
  expect(http.mock.calls[0][0]).toBe("https://oauth2.googleapis.com/token");
  for (const [i, route] of [[1, "verify"], [2, "reset"]]) {
    const [url, options] = http.mock.calls[i];
    expect(url).toBe("https://gmail.googleapis.com/gmail/v1/users/me/messages/send");
    expect(options.headers.Authorization).toBe("Bearer access");
    const mime = Buffer.from(JSON.parse(options.body).raw, "base64url").toString();
    expect(mime).toContain("To: receiver@example.test\r\n");
    const body = Buffer.from(mime.split("\r\n\r\n")[1], "base64").toString();
    expect(body).toContain("Chợ Sinh Viên");
    expect(body).toContain("/account/" + route + "?token=a%26b");
    expect(body).not.toMatch(/private|refresh/);
  }
});
test("reject missing credentials, injected headers and uncertain send without replay", async () => {
  expect(() => configuredMail({ ...config, GMAIL_REFRESH_TOKEN: "" }, "https://example.test")).toThrow();
  const http = jest.fn().mockResolvedValueOnce(oauth()).mockRejectedValue(Error("private"));
  const send = make(http);
  const warn = jest.spyOn(console, "warn").mockImplementation(() => {});
  try {
    await expect(send("a@example.test\r\nBcc: b@example.test", "PASSWORD_RESET", "t")).rejects.toThrow();
    expect(http).not.toHaveBeenCalled();
    await expect(send("a@example.test", "PASSWORD_RESET", "t")).rejects.toThrow("Email delivery failed");
    expect(http).toHaveBeenCalledTimes(2);
    expect(JSON.stringify(warn.mock.calls)).not.toMatch(/private|example/);
  } finally { warn.mockRestore(); }
});
