import { randomUUID } from "node:crypto";
import express from "express";

export function createApp() {
  const app = express();
  app.disable("x-powered-by");
  app.use((_req, res, next) => {
    res.locals.requestId = randomUUID();
    res.setHeader("X-Request-Id", res.locals.requestId);
    next();
  });

  // Process health only. No database or external service is required.
  app.get("/api/health", (_req, res) => {
    res.json({ data: { status: "ok" }, requestId: res.locals.requestId });
  });
  app.use((_req, res) => {
    res.status(404).json({
      code: "NOT_FOUND",
      message: "Không tìm thấy đường dẫn.",
      requestId: res.locals.requestId,
    });
  });
  return app;
}
