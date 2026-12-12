import { randomUUID } from "node:crypto";
import { logger } from "./infrastructure/logger";
import { moduleRouter, type Modules } from "./modules";
import { success, failure } from "./shared/http";
import { handleError } from "./middleware/errors";
import express from "express";

export function createApp(log = logger, modules: Modules = {}) {
  const app = express();
  app.disable("x-powered-by");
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
