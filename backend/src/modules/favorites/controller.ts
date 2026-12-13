import { Router } from "express";
import { favoritesService } from "./service";

export function favoritesRouter(
  ...dependencies: Parameters<typeof favoritesService>
) {
  const service = favoritesService(...dependencies);
  const router = Router();
  router.get("/favorites", service.list);
  return router;
}
