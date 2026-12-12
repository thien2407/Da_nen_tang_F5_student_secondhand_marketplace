import { randomUUID } from "node:crypto";
import { logger } from "./infrastructure/logger";
import { moduleRouter, type Modules } from "./modules";
import express from "express";

export function createApp(log = logger, modules: Modules = {}) {
  const app = express();
  app.disable("x-powered-by");
  app.use((_req, res, next) => {
    res.locals.requestId = randomUUID();
    res.setHeader("X-Request-Id", res.locals.requestId);
    const start = performance.now();
    res.once("finish", () => {
      log.info({
        module: "http",
        requestId: res.locals.requestId,
        status: res.statusCode,
        code: res.locals.errorCode,
        durationMs: Math.round(performance.now() - start),
      }, "response");
    });
    next();
  });

  app.use("/api/v1", moduleRouter(modules));

  // Process health only. No database or external service is required.
  app.get("/api/health", (_req, res) => {
    res.json({ data: { status: "ok" }, requestId: res.locals.requestId });
  });
  app.use((_req, res) => {
    res.locals.errorCode = "NOT_FOUND";
    res.status(404).json({
      code: "NOT_FOUND",
      message: "Không tìm thấy đường dẫn.",
      requestId: res.locals.requestId,
    });
  });
  return app;
}
