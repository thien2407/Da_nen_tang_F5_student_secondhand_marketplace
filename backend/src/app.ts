import { randomUUID } from "node:crypto";
import { logger } from "./infrastructure/logger";
import { moduleRouter, type Modules } from "./modules";
import { success, failure } from "./shared/http";
import { handleError } from "./middleware/errors";
import express from "express";

export function createApp(log = logger, modules: Modules = {}) {
  const app = express();
  app.disable("x-powered-by");
  app.use((req, res, next) => {
    const origin = req.get("origin");
    if (!origin) return next();
    if (origin !== process.env.APP_ORIGIN)
      return failure(res, 403, "FORBIDDEN", "Nguồn yêu cầu không hợp lệ.");
    res.vary("Origin");
    res.set({
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Credentials": "true",
      "Access-Control-Allow-Headers":
        "Authorization, Content-Type, Idempotency-Key, X-Platform",
      "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
    });
    if (req.method === "OPTIONS") return res.sendStatus(204);
    return next();
  });
  app.use((_req, res, next) => {
    res.locals.requestId = randomUUID();
    res.setHeader("X-Request-Id", res.locals.requestId);
    const start = performance.now();
    res.once("finish", () => {
      log.info(
        {
          module: "http",
          requestId: res.locals.requestId,
          status: res.statusCode,
          code: res.locals.errorCode,
          ...(res.locals.aiTask ? { aiTask: res.locals.aiTask, providerCalls: res.locals.providerCalls, platform: ["android","ios","web"].find(p=>p===_req.get("X-Platform")) ?? "other" } : {}),
          durationMs: Math.round(performance.now() - start),
        },
        "response",
      );
    });
    next();
  });

  app.use("/api/v1", express.json({ limit: "1mb" }), moduleRouter(modules));

  // Process health only. No database or external service is required.
  app.get("/api/health", (_req, res) => {
    success(res, { status: "ok" });
  });
  app.use((_req, res) => {
    failure(res, 404, "NOT_FOUND", "Không tìm thấy đường dẫn.");
  });
  app.use(handleError);
  return app;
}
