import { Router } from "express";
import { favoritesService } from "./service";

export function favoritesRouter(
  ...dependencies: Parameters<typeof favoritesService>
) {
  const service = favoritesService(...dependencies);
  const router = Router();
  router.get("/favorites", service.list);
  router.get("/favorites/changes", service.changes);
  router.put("/listings/:id/favorite", service.setFavorite);
  return router;
}
