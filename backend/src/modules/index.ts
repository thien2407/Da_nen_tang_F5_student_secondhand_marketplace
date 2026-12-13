import { Router, type RequestHandler } from "express";

export type Modules = Partial<
  Record<
    | "ai"
    | "auth"
    | "catalog"
    | "listings"
    | "availability"
    | "favorites"
    | "chat"
    | "notifications"
    | "moderation"
    | "media",
    RequestHandler
  >
>;

// Controllers declare their own contract paths, including nested resources.
export function moduleRouter(modules: Modules) {
  const router = Router();
  for (const controller of Object.values(modules)) {
    if (controller) router.use(controller);
  }
  return router;
}
