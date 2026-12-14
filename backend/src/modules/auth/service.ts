import { withActor } from "../../db/withActor";
import { currentRestriction } from "../moderation/access";
import { serviceQuery } from "../../db/service";
import { type Request, type Response } from "express";
import {
  PrismaClient,
  type Prisma,
  type Account,
  type VerificationPurpose,
} from "@prisma/client";
import { createHmac, createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import jwt from "jsonwebtoken";
import { success, failure } from "../../shared/http";

export type Mail = (
  email: string,
  purpose: VerificationPurpose,
  token: string,
) => Promise<string>;
export type Tx = Prisma.TransactionClient;
const digest = (token: string) =>
  createHash("sha256").update(token).digest("hex");
const random = () => randomBytes(32).toString("base64url");
const day = 86400000;
const email = z.string().trim().email().max(254).toLowerCase();
const password = z.string().min(8).max(256);
const name = z.string().trim().min(1).max(100);
const accepted = { accepted: true };
export class Problem extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
  ) {
    super(message);
  }
}
export function check(
  condition: unknown,
  status = 400,
  code = "VALIDATION_ERROR",
  message = "Dữ liệu không hợp lệ.",
): asserts condition {
  if (!condition) throw new Problem(status, code, message);
}
export function route(
  fn: (req: Request, res: Response) => Promise<unknown>,
  status = 200,
): import("express").RequestHandler {
  return (req, res, next) => {
    fn(req, res)
      .then((data) => {
        if (!res.headersSent) success(res, data, status);
      })
      .catch((err) => {
        if (err instanceof Problem)
          return failure(res, err.status, err.code, err.message);
        if (err instanceof z.ZodError)
          return failure(
            res,
            400,
            "VALIDATION_ERROR",
            "Kiểm tra dữ liệu.",
            Object.fromEntries(
              err.issues.map((i) => [
                i.path.join("."),
                "Giá trị không hợp lệ.",
              ]),
            ),
          );
        if (err.code === "P2002" || err.code === "P2034")
          return failure(res, 409, "CONFLICT", "Dữ liệu đã thay đổi.");
        return next(err);
      });
  };
}
async function hash(value: string, salt = random()) {
  const bytes = await new Promise<Buffer>((resolve, reject) =>
    scrypt(
      value,
      salt,
      64,
      { N: 131072, maxmem: 160 * 1024 * 1024 },
      (err, b) => (err ? reject(err) : resolve(b)),
    ),
  );
  return salt + "." + bytes.toString("hex");
}
async function matches(a: Account | null, value: string) {
  const candidate = await hash(value, a?.passwordHash.split(".")[0]);
  return (
    !!a &&
    candidate.length === a.passwordHash.length &&
    timingSafeEqual(Buffer.from(candidate), Buffer.from(a.passwordHash))
  );
}
const invalid = () =>
  new Problem(
    401,
    "UNAUTHENTICATED",
    "Thông tin đăng nhập hoặc phiên không hợp lệ.",
  );
async function issue(tx: Tx, accountId: string, purpose: VerificationPurpose) {
  const count = await tx.accountVerification.count({
    where: { accountId, purpose, createdAt: { gt: new Date(Date.now() - 900000) } },
  });
  if (count >= 3) return null;
  const token = random(),
    createdAt = new Date();
  await tx.accountVerification.updateMany({
    where: { accountId, purpose, usedAt: null, revokedAt: null },
    data: { revokedAt: createdAt },
  });
  await tx.accountVerification.create({
    data: {
      accountId,
      purpose,
      tokenHash: digest(token),
      createdAt,
      expiresAt: new Date(
        +createdAt + (purpose === "EMAIL_VERIFICATION" ? day : 900000),
      ),
    },
  });
  return token;
}
export async function actor(db: PrismaClient, secret: string, req: Request) {
  let payload;
  try {
    payload = jwt.verify(
      req.get("authorization")?.match(/^Bearer (\S+)$/i)?.[1] ?? "",
      secret,
      { algorithms: ["HS256"] },
    );
  } catch {
    throw invalid();
  }
  if (
    typeof payload === "string" ||
    typeof payload.sid !== "string" ||
    !payload.sub
  )
    throw invalid();
  const s = await serviceQuery(db, "auth", (tx) =>
    tx.session.findFirst({
      where: {
        id: payload.sid,
        accountId: payload.sub,
        revokedAt: null,
        expiresAt: { gt: new Date() },
        account: { status: "ACTIVE", verifiedAt: { not: null } },
      },
      include: { account: true },
    }),
  );
  if (!s) throw invalid();
  return s;
}
export function authService(db: PrismaClient, mail: Mail, secret: string) {
  const attempts = new Map<string, number[]>();
  function limitRegistration(key: string, max: number, windowMs: number, res: Response) {
    const now = Date.now();
    const recent = (attempts.get(key) ?? []).filter(time => time > now - windowMs);
    if (recent.length >= max) {
      res.setHeader("Retry-After", Math.ceil(((recent[0] ?? now) + windowMs - now) / 1000));
      throw new Problem(429, "RATE_LIMITED", "Quá nhiều lần đăng ký. Vui lòng thử lại sau.");
    }
    recent.push(now);
    attempts.set(key, recent);
    if (recent.length === 1) {
      const expire = () => {
        const last = attempts.get(key)?.at(-1);
        if (last === undefined || last + windowMs <= Date.now()) attempts.delete(key);
        else setTimeout(expire, last + windowMs - Date.now()).unref();
      };
      setTimeout(expire, windowMs).unref();
    }
  }
  // Opaque per-issuance receipt for same-origin tabs. It cannot redeem a link.
  const receipt = (token?: string | null) => ({
    accepted: true,
    verificationRef: createHmac("sha256", secret)
      .update("verification-ref:" + (token || random())).digest("hex"),
  });
  const recoveryReceipt = (token?: string | null) => ({
    accepted: true,
    recoveryRef: digest("recovery-ref:" + (token || random())),
  });
  async function consume(tx: Tx, token: string, purpose: VerificationPurpose) {
    const tokenHash = digest(token),
      now = new Date();
    const { count } = await tx.accountVerification.updateMany({
      where: {
        tokenHash,
        purpose,
        expiresAt: { gt: now },
        revokedAt: null,
        usedAt: null,
      },
      data: { usedAt: now },
    });
    if (!count) {
      const prefix = purpose === "PASSWORD_RESET" ? "RESET" : "VERIFICATION";
      const record = await tx.accountVerification.findFirst({
        where: {tokenHash, purpose},
        select: {usedAt:true, revokedAt:true, expiresAt:true},
      });
      if (record?.usedAt)
        throw new Problem(400, prefix + "_USED", "Liên kết đã được sử dụng.");
      if (record?.revokedAt)
        throw new Problem(400, prefix + "_REPLACED", "Liên kết đã được thay thế.");
      if (record && record.expiresAt <= now)
        throw new Problem(400, prefix + "_EXPIRED", "Liên kết đã hết hạn.");
      throw new Problem(400, prefix + "_INVALID", "Liên kết không hợp lệ.");
    }
    check(count === 1);
    return (
      await tx.accountVerification.findUniqueOrThrow({ where: { tokenHash } })
    ).accountId;
  }
  function resend(purpose: VerificationPurpose) {
    return route(async (req) => {
      const address = email.parse(req.body?.email);
      let issued: string | null = null;
      const a = await serviceQuery(db, "auth", (tx) =>
        tx.account.findUnique({ where: { email: address } }),
      );
      if (
        a?.status === "ACTIVE" &&
        Boolean(a.verifiedAt) === (purpose === "PASSWORD_RESET")
      ) {
        // Roll back a failed rotation before returning the same public response
        // as an unknown address. Never hide database failures.
        const deliveryFailed = new Error("Mail submission rejected");
        try {
          issued = await serviceQuery(db, "auth", async (tx) => {
            const token = await issue(tx, a.id, purpose);
            if (token) {
              try { await mail(address, purpose, token); }
              catch { throw deliveryFailed; }
            }
            return token;
          });
        } catch (error) {
          if (error !== deliveryFailed) throw error;
        }
      }
      return purpose === "EMAIL_VERIFICATION" ? receipt(issued) : recoveryReceipt(issued);
    });
  }
  function sessionResponse(
    req: Request,
    res: Response,
    accountId: string,
    sessionId: string,
    refreshToken: string,
  ) {
    const accessToken = jwt.sign({ sid: sessionId }, secret, {
      algorithm: "HS256",
      subject: accountId,
      expiresIn: 900,
    });
    const result = {
      accountId,
      sessionId,
      accessToken,
      expiresAt: new Date(Date.now() + 900000),
    };
    if (
      req.get("x-platform") === "web" ||
      req.get("origin") ||
      req.get("cookie")?.includes("vku_refresh=")
    ) {
      res.cookie("vku_refresh", refreshToken, {
        httpOnly: true,
        secure: true,
        sameSite: "strict",
        path: "/api/v1/auth",
        maxAge: 30 * day,
      });
      return result;
    }
    return { ...result, refreshToken };
  }
  async function replacePassword(tx: Tx, id: string, passwordHash: string) {
    await tx.account.update({
      where: { id, status: "ACTIVE" },
      data: { passwordHash },
    });
    await tx.session.updateMany({
      where: { accountId: id, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    await tx.accountVerification.updateMany({
      where: {
        accountId: id,
        purpose: "PASSWORD_RESET",
        usedAt: null,
        revokedAt: null,
      },
      data: { revokedAt: new Date() },
    });
  }
  const profile = {
    id: true,
    email: true,
    publicName: true,
    schoolId: true,
    avatarAssetId: true,
    role: true,
    status: true,
  } as const;
  const avatar = route(async (req) => {
    const { accountId } = await actor(db, secret, req);
    const avatarAssetId =
      req.method === "DELETE" ? null : z.uuid().parse(req.body?.assetId);
    if (avatarAssetId)
      check(
        await serviceQuery(db, "auth", (tx) =>
          tx.mediaAsset.findFirst({
            where: {
              id: avatarAssetId,
              ownerId: accountId,
              purpose: "AVATAR",
              deletedAt: null,
              status: "READY",
            },
          }),
        ),
      );
    return serviceQuery(db, "auth", (tx) =>
      tx.account.update({
        where: { id: accountId },
        data: { avatarAssetId },
        select: profile,
      }),
    );
  });
  return {
    postAuthRegister: route(async (req, res) => {
      limitRegistration("ip:" + (req.ip ?? req.socket.remoteAddress), 30, 60000, res);
      const input = z
        .strictObject({ email, password, publicName: name })
        .parse(req.body);
      limitRegistration("email:" + digest(input.email), 6, 900000, res);
      const passwordHash = await hash(input.password);
      const issued = await serviceQuery(db, "auth", async (tx) => {
        const existing = await tx.account.findUnique({ where: { email: input.email } });
        if (existing) {
          if (existing.status !== "ACTIVE") return receipt();
          if (existing.verifiedAt) return { accepted: true, alreadyVerified: true };
          if (!(await matches(existing, input.password)))
            return { ...receipt(), pendingVerification: true };
        }
        const a = existing ?? await tx.account.create({
          data: {
            email: input.email,
            publicName: input.publicName,
            passwordHash,
          },
        });
        const token = await issue(tx, a.id, "EMAIL_VERIFICATION");
        if (token) await mail(input.email, "EMAIL_VERIFICATION", token);
        return existing ? { ...receipt(token), pendingVerification: true } : receipt(token);
      });
      return issued;
    }),
    postAuthVerifyEmail: route(async (req) => {
      const { token, email: target } = z.object({
        token: z.string().min(1), email: email.optional(),
      }).parse(req.body);
      await serviceQuery(db, "auth", async (tx) => {
        const id = await consume(tx, token, "EMAIL_VERIFICATION");
        // Roll back token consumption as well if this form belongs to another user.
        const changed = await tx.account.updateMany({
          where: { id, status: "ACTIVE", ...(target ? { email: target } : {}) },
          data: { verifiedAt: new Date() },
        });
        if (!changed.count)
          throw new Problem(400, "VERIFICATION_INVALID", "Liên kết không hợp lệ.");
      });
      return receipt(token);
    }),
    postAuthResendVerification: resend("EMAIL_VERIFICATION"),
    postAuthLogin: route(async (req, res) => {
      const input = z.object({ email, password }).parse(req.body);
      const a = await serviceQuery(db, "auth", (tx) =>
        tx.account.findUnique({ where: { email: input.email } }),
      );
      if (!(await matches(a, input.password)) || !a) throw invalid();
      check(
        a.status === "ACTIVE" && a.verifiedAt,
        403,
        "FORBIDDEN",
        "Hãy kiểm tra trạng thái và xác minh email.",
      );
      const refresh = random();
      const s = await serviceQuery(db, "auth", (tx) =>
        tx.session.create({
          data: {
            accountId: a.id,
            refreshHash: digest(refresh),
            expiresAt: new Date(Date.now() + 30 * day),
          },
        }),
      );
      return sessionResponse(req, res, a.id, s.id, refresh);
    }),
    postAuthLogout: route(async (req, res) => {
      const s = await actor(db, secret, req);
      await serviceQuery(db, "auth", (tx) =>
        tx.session.update({
          where: { id: s.id },
          data: { revokedAt: new Date() },
        }),
      );
      res.clearCookie("vku_refresh", {
        path: "/api/v1/auth",
        httpOnly: true,
        secure: true,
        sameSite: "strict",
      });
      return accepted;
    }),
    postAuthRefresh: route(async (req, res) => {
      const token =
        req.get("cookie")?.match(/(?:^|;\s*)vku_refresh=([^;]+)/)?.[1] ??
        req.body?.refreshToken;
      if (typeof token !== "string") throw invalid();
      const refreshHash = digest(token),
        refresh = random();
      const s = await serviceQuery(db, "auth", (tx) =>
        tx.session.findUnique({ where: { refreshHash } }),
      );
      if (!s) throw invalid();
      const updated = await serviceQuery(db, "auth", (tx) =>
        tx.session.updateMany({
          where: {
            id: s.id,
            refreshHash,
            revokedAt: null,
            expiresAt: { gt: new Date() },
            account: { status: "ACTIVE" },
          },
          data: { refreshHash: digest(refresh) },
        }),
      );
      if (!updated.count) throw invalid();
      return sessionResponse(req, res, s.accountId, s.id, refresh);
    }),
    postAuthForgotPassword: resend("PASSWORD_RESET"),
    postAuthResetPassword: route(async (req) => {
      const input = z
        .object({ token: z.string(), newPassword: password })
        .parse(req.body);
      const hashed = await hash(input.newPassword);
      await serviceQuery(db, "auth", async (tx) =>
        replacePassword(
          tx,
          await consume(tx, input.token, "PASSWORD_RESET"),
          hashed,
        ),
      );
      return recoveryReceipt(input.token);
    }),
    putMePassword: route(async (req) => {
      const { account } = await actor(db, secret, req);
      const input = z
        .object({ currentPassword: password, newPassword: password })
        .parse(req.body);
      if (!(await matches(account, input.currentPassword))) throw invalid();
      const hashed = await hash(input.newPassword);
      await serviceQuery(db, "auth", (tx) =>
        replacePassword(tx, account.id, hashed),
      );
      return { changed: true };
    }),
    getMe: route(async (req) => {
      const { accountId } = await actor(db, secret, req);
      const me = await serviceQuery(db, "auth", (tx) =>
        tx.account.findUniqueOrThrow({
          where: { id: accountId },
          select: profile,
        }),
      );
      const restriction = await withActor(db, accountId, (tx) =>
        currentRestriction(tx, accountId),
      );
      return { ...me, restriction };
    }),
    getSchools: route(async () => ({
      items: await serviceQuery(db, "auth", (tx) =>
        tx.school.findMany({
          where: { active: true },
          select: { id: true, name: true },
          orderBy: { name: "asc" },
        }),
      ),
    })),
    patchMe: route(async (req) => {
      const { accountId } = await actor(db, secret, req);
      const data = z
        .strictObject({
          publicName: name.optional(),
          schoolId: z.uuid().nullable().optional(),
        })
        .parse(req.body);
      check(Object.keys(data).length);
      const { schoolId } = data;
      if (schoolId)
        check(
          await serviceQuery(db, "auth", (tx) =>
            tx.school.findFirst({
              where: { id: schoolId, active: true },
            }),
          ),
        );
      return serviceQuery(db, "auth", (tx) =>
        tx.account.update({
          where: { id: accountId },
          data,
          select: profile,
        }),
      );
    }),
    avatar,
    postMeDeletion: route(async (req, res) => {
      const { account } = await actor(db, secret, req);
      if (!(await matches(account, password.parse(req.body?.password))))
        throw invalid();
      const deleteAt = new Date(Date.now() + 30 * day);
      await serviceQuery(db, "auth", async (tx) => {
        await tx.account.update({
          where: {
            id: account.id,
            status: "ACTIVE",
            passwordHash: account.passwordHash,
          },
          data: { status: "PENDING_DELETE", deleteAt },
        });
        await tx.session.updateMany({
          where: { accountId: account.id, revokedAt: null },
          data: { revokedAt: new Date() },
        });
        await tx.accountVerification.updateMany({
          where: { accountId: account.id, usedAt: null, revokedAt: null },
          data: { revokedAt: new Date() },
        });
      });
      res.clearCookie("vku_refresh", { path: "/api/v1/auth" });
      return { status: "PENDING_DELETE", deleteAt };
    }),
    postAuthRestoreAccount: route(async (req) => {
      const input = z.object({ email, password }).parse(req.body);
      const a = await serviceQuery(db, "auth", (tx) =>
        tx.account.findUnique({ where: { email: input.email } }),
      );
      if (!a || !(await matches(a, input.password))) throw invalid();
      const changed = await serviceQuery(db, "auth", (tx) =>
        tx.account.updateMany({
          where: {
            id: a.id,
            status: "PENDING_DELETE",
            deleteAt: { gt: new Date() },
          },
          data: { status: "ACTIVE", deleteAt: null },
        }),
      );
      check(changed.count, 403, "FORBIDDEN", "Không thể khôi phục tài khoản.");
      return { status: "ACTIVE" };
    }),
  };
}
