import type { RequestHandler } from "express";
import { failure } from "../shared/http";

export interface Principal {
  accountId: string;
  role: "ADMIN" | "USER";
  status: "ACTIVE" | "PENDING_DELETE" | "DISABLED" | "DELETED";
}

// The auth module verifies expiry, signature and revocation before returning a principal.
export function authenticate(
  resolve: (bearer: string) => Promise<Principal | null>,
): RequestHandler {
  return async (req, res, next) => {
    try {
      const token = /^Bearer ([^\s,]+)$/i.exec(
        req.get("authorization") ?? "",
      )?.[1];
      const actor = token ? await resolve(token) : null;
      if (!actor)
        return failure(res, 401, "UNAUTHENTICATED", "Vui lòng đăng nhập.");
      if (actor.status !== "ACTIVE")
        return failure(res, 403, "FORBIDDEN", "Tài khoản không khả dụng.");
      res.locals.actor = actor;
      return next();
    } catch (err) {
      return next(err);
    }
  };
}
