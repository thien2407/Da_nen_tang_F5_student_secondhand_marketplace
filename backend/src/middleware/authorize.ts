import type { RequestHandler, Request } from "express";
import type { Principal } from "./authenticate";
import { failure } from "../shared/http";

export function authorize(
  allowed: (actor: Principal, req: Request) => boolean | Promise<boolean>,
): RequestHandler {
  return async (req, res, next) => {
    try {
      const actor: Principal | undefined = res.locals.actor;
      if (!actor)
        return failure(res, 401, "UNAUTHENTICATED", "Vui lòng đăng nhập.");
      if (actor.status !== "ACTIVE" || !(await allowed(actor, req)))
        return failure(res, 403, "FORBIDDEN", "Bạn không có quyền thực hiện.");
      return next();
    } catch (err) {
      return next(err);
    }
  };
}
