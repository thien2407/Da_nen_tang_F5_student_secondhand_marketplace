// One-time local authorization. Never run this on a public server.
const fs = require("node:fs");
const path = require("node:path");
const { randomBytes, createHash } = require("node:crypto");
const http = require("node:http");
const { execFileSync } = require("node:child_process");
const base = path.resolve(__dirname, "..");
const output = path.join(base, ".env.gmail");
const [file, sender] = process.argv.slice(2);
if (!file || !/^[a-z0-9.+_-]+@gmail\.com$/i.test(sender || ""))
  throw Error("Supply the downloaded Desktop JSON path and personal Gmail address");
if (fs.existsSync(output)) throw Error("Existing .env.gmail preserved");
execFileSync("git", ["check-ignore", "--quiet", ".env.gmail"], { cwd: base });
const client = JSON.parse(fs.readFileSync(file, "utf8")).installed;
if (!client?.client_id?.endsWith(".apps.googleusercontent.com") || !client.client_secret)
  throw Error("Expected Google Desktop app JSON");
const nonce = () => randomBytes(32).toString("base64url");
const state = nonce(), verifier = nonce();
const scope = "https://www.googleapis.com/auth/gmail.send";
let redirect, busy = false;
const server = http.createServer(async (req, res) => {
  const q = new URL(req.url, redirect);
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Referrer-Policy", "no-referrer");
  if (busy || req.method !== "GET" || q.origin !== redirect || req.headers.host !== q.host ||
      q.pathname !== "/" || q.searchParams.get("state") !== state) {
    res.writeHead(400).end("Invalid callback"); return;
  }
  busy = true;
  try {
    const code = q.searchParams.get("code");
    if (!code) throw Error();
    const r = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST", redirect: "error", signal: AbortSignal.timeout(15000),
      body: new URLSearchParams({ code, code_verifier: verifier, redirect_uri: redirect + "/",
        client_id: client.client_id, client_secret: client.client_secret, grant_type: "authorization_code" }),
    });
    const token = await r.json();
    if (!r.ok || token.scope !== scope || !token.refresh_token) throw Error();
    const env = { MAIL_PROVIDER: "gmail", GMAIL_SENDER: sender, GMAIL_CLIENT_ID: client.client_id,
      GMAIL_CLIENT_SECRET: client.client_secret, GMAIL_REFRESH_TOKEN: token.refresh_token };
    if (!Object.values(env).every(v => /^[a-zA-Z0-9_.@+\/=-]+$/.test(v))) throw Error();
    fs.writeFileSync(output, Object.entries(env).map(([k,v]) => k+"="+v).join("\n")+"\n",
      { flag: "wx", mode: 0o600 });
    console.log("Gmail credentials saved locally");
    res.end("Authorization complete. Close this tab.");
  } catch {
    process.exitCode = 1;
    res.end("Authorization failed. Check the account and send-only permission.");
  } finally { server.close(); }
});
server.setTimeout(15000);
server.listen(0, "127.0.0.1", () => {
  redirect = "http://127.0.0.1:" + server.address().port;
  const params = new URLSearchParams({ client_id: client.client_id, redirect_uri: redirect + "/",
    scope, state, response_type: "code", access_type: "offline", prompt: "consent",
    login_hint: sender, code_challenge_method: "S256",
    code_challenge: createHash("sha256").update(verifier).digest("base64url") });
  console.log("https://accounts.google.com/o/oauth2/v2/auth?" + params);
});
setTimeout(() => { if (!busy) { process.exitCode = 1; server.close(); } }, 300000).unref();
