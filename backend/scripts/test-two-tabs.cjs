// Run from backend with a disposable migrated database, isolated Web build and Playwright.
const assert = require("node:assert/strict");
const { randomUUID, createHash } = require("node:crypto");
const path = require("node:path");
const { chromium } = require("playwright-core");
const { PrismaClient } = require("@prisma/client");
const { createApp } = require("../dist/app");
const { authRouter } = require("../dist/modules/auth/controller");
const { catalogRouter } = require("../dist/modules/catalog/controller");
const { configuredMail } = require("../dist/infrastructure/gmail");
const express = require("express");
const env = process.env, origin = "http://127.0.0.1:3150";
const url = new URL(env.TEST_DATABASE_URL);
assert.equal(url.hostname, "127.0.0.1");
assert.equal(url.pathname, "/marketplace_test");
assert.equal(env.APP_ORIGIN, origin);
const real = env.SEND_TEST_MAIL === "approve-one";
const email = real ? env.TEST_MAILBOX : randomUUID() + "@example.test";
assert.ok(email && (!real || env.MAIL_PROVIDER === "gmail"));
const db = new PrismaClient({ datasourceUrl: url.href });
let link, calls = 0, browser, apiServer, webServer;
const hash = value => createHash("sha256").update(value).digest("hex");
const mail = configuredMail(real ? env : {MAIL_PROVIDER:"gmail",GMAIL_SENDER:"qa@gmail.com",
  GMAIL_CLIENT_ID:"mock",GMAIL_CLIENT_SECRET:"mock",GMAIL_REFRESH_TOKEN:"mock"},
  "https://localhost:3150", async (endpoint, options) => {
    if (endpoint === "https://oauth2.googleapis.com/token")
      return real ? fetch(endpoint, options) : Response.json({access_token:"mock",expires_in:3600});
    assert.equal(endpoint, "https://gmail.googleapis.com/gmail/v1/users/me/messages/send");
    assert.equal(++calls, 1);
    const mime = Buffer.from(JSON.parse(options.body).raw,"base64url").toString();
    assert.ok(mime.includes("\r\nTo: " + email + "\r\n"));
    const body = Buffer.from(mime.split("\r\n\r\n")[1],"base64").toString();
    link = new URL(body.trim().split("\n").at(-1));
    assert.equal(link.origin,"https://localhost:3150");
    assert.equal(link.pathname,"/account/verify");
    return real ? fetch(endpoint, options) : Response.json({id:"mock"});
  });
async function run() {
  assert.equal(await db.account.count({where:{email}}),0);
  const app = createApp({info(){}},{auth:authRouter(db,mail,randomUUID()),catalog:catalogRouter(db)});
  const web = express();
  web.use(express.static(env.UIDIST));
  web.use((req,res)=>res.sendFile(path.join(env.UIDIST,"index.html")));
  apiServer = app.listen(3149,"127.0.0.1");
  webServer = web.listen(3150,"127.0.0.1");
  browser = await chromium.launch({channel:"chrome",headless:true});
  const context = await browser.newContext({viewport:{width:390,height:844}});
  const a = await context.newPage();
  const button = (p,name)=>p.getByRole("button",{name,exact:true}).last().click();
  await a.goto(origin+"/account/register");
  const pw = randomUUID();
  await a.getByLabel("Email",{exact:true}).fill(email);
  await a.getByLabel("Mật khẩu (ít nhất 8 ký tự)",{exact:true}).fill(pw);
  await a.getByLabel("Nhập lại mật khẩu",{exact:true}).fill(pw);
  await a.getByLabel("Tên hiển thị",{exact:true}).fill("QA");
  const registration = a.waitForResponse(r=>r.url().endsWith("/auth/register") && r.request().method()==="POST");
  await button(a,"Tạo tài khoản");
  assert.equal((await registration).status(),200);
  await a.getByLabel("Mã xác minh",{exact:true}).waitFor();
  const token = link.searchParams.get("token");
  assert.equal(token.length,43);
  const row = await db.accountVerification.findUnique({where:{tokenHash:hash(token)},include:{account:true}});
  assert.ok(row && row.account.email===email && !row.usedAt);
  console.log("PASS A registration, Gmail MIME matches committed hash",real?"live":"mock");
  await a.evaluate(() => {
    const bus = new BroadcastChannel("vku:email-verified");
    bus.postMessage("0".repeat(64));
    bus.close();
  });
  const b = await context.newPage();
  await b.setViewportSize({width:320,height:568});
  let submissions=0;
  b.on("request",r=>{if(r.url().endsWith("/auth/verify-email") && r.method()==="POST") submissions++});
  await b.goto(origin+link.pathname+link.search);
  await b.getByRole("button",{name:"Xác minh email",exact:true}).waitFor();
  assert.equal(submissions,0);
  assert.ok(await a.getByLabel("Mã xác minh",{exact:true}).isVisible());
  const response=b.waitForResponse(r=>r.url().endsWith("/auth/verify-email") && r.request().method()==="POST");
  await button(b,"Xác minh email");
  const result=await response;
  assert.ok(hash(result.request().postDataJSON().token)===row.tokenHash);
  assert.equal(result.status(),200);
  await b.getByText("Đã xác minh email.",{exact:true}).waitFor();
  await a.getByText("Đã xác minh email. Hãy đăng nhập.",{exact:true}).waitFor();
  assert.ok(await a.getByLabel("Email",{exact:true}).inputValue()===email);
  assert.equal(submissions,1);
  assert.ok((await db.account.findUnique({where:{email}})).verifiedAt);
  console.log("PASS B exact hash and verification; no auto-submit");
}
run().catch(e=>{
  console.error(e.name,e.stack?.split("\n").filter(l=>l.includes("two-tabs.cjs:")).join(" ").slice(-140));
  process.exitCode=1;
}).finally(async()=>{await browser?.close();apiServer?.close();webServer?.close();await db.$disconnect()});
