import { Router } from "express";
import { catalog } from "./service";
export function catalogRouter(...args: Parameters<typeof catalog>) {
  const router = Router(),
    service = catalog(...args);
  router.get("/listings", service.feed);
  router.get("/categories", service.categories);
  router.get("/areas", service.areas);
  router.get("/listings/:id", service.detail);
  router.get("/users/:id", service.profile);
  // routes
  return router;
}
