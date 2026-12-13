import { type AiDatabase, usage, restricted } from "./service";
import { Router } from "express";
import { ZodError } from "zod";
import { actor, Problem, route } from "../auth/service";
import { aiSettings, inspectAiConfig } from "./config";
import { logger } from "../../infrastructure/logger";
import { createProvider } from "./geminiClient";
import { bounded, AiFailure } from "./timeout";
import { metered } from "./quota";
import { readImage } from "./image";
import { vision } from "./vision";
import { describe } from "./describe";
import { store } from "./catalog";
import { consult } from "./context";

const errors: Record<number, string> = {
  400: "AI_INVALID_INPUT",
  401: "UNAUTHORIZED",
  403: "AI_ACCESS_DENIED",
  404: "AI_LISTING_UNAVAILABLE",
  413: "AI_IMAGE_TOO_LARGE",
  422: "AI_IMAGE_INVALID",
  429: "AI_QUOTA_EXCEEDED",
  502: "AI_INVALID_RESPONSE",
  503: "AI_UNAVAILABLE",
  504: "AI_TIMEOUT",
};
export function aiRouter(
  db: AiDatabase,
  secret: string,
  settings = aiSettings(),
  provider = settings && createProvider(settings),
) {
  const router = Router();
  if (!settings || !provider) {
    const config = inspectAiConfig(process.env);
    logger.info({
      module: "ai",
      state: config.state === "ready" ? "provider_missing" : config.state,
      fields: config.fields,
    }, "AI unavailable at startup");
  }
  for (const mode of [
    "search",
    "advice",
    "compare",
    "describe",
    "usage",
  ] as const) {
    const handler = route(async (req, res) => {
      const client = new AbortController();
      const abort = () => client.abort();
      res.locals.aiTask = mode;
      res.locals.providerCalls = 0;
      res.once("close", abort);
      res.set("Cache-Control", "no-store");
      try {
        return await bounded(async (signal) => {
          const { accountId: id } = await actor(db, secret, req);
          if (
            mode === "describe" &&
            (await restricted(db, id))
          )
            throw new AiFailure(403);
          if (!settings || !provider) throw new AiFailure(503);
          if (mode === "usage") return usage(db, id);
          const call = metered(
            db,
            id,
            settings.AI_PROVIDER_DAILY_LIMIT,
            (input, abortSignal) => {
              res.locals.providerCalls++;
              return provider(input, abortSignal);
            },
          );
          const catalog = store(db);
          if (mode === "describe") {
            const image = await readImage(req, res);
            const { categories } = await catalog.refs();
            return describe(
              await vision(
                call,
                signal,
                image,
                categories.map((c) => c.name),
              ),
              categories,
            );
          }
          return consult(mode, req.body, catalog, call, signal);
        // Leave time for a structured 504 before the Web client's 15s deadline.
        }, client.signal, mode === "compare" ? 14000 : 15000);
      } catch (e) {
        const status =
          e instanceof AiFailure || e instanceof Problem
            ? e.status
            : e instanceof ZodError
              ? 400
              : 503;
        throw new Problem(
          status,
          errors[status] ?? "AI_UNAVAILABLE",
          "Không thể xử lý yêu cầu AI. Bạn có thể tiếp tục thủ công.",
        );
      } finally {
        res.off("close", abort);
      }
    });
    if (mode === "usage") router.get("/ai/usage", handler);
    else router.post("/ai/" + mode, handler);
  }
  return router;
}
