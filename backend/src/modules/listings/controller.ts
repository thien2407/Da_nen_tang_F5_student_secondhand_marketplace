import { Router } from "express";
import { listingsService } from "./service";
export function listingRouter(
  ...dependencies: Parameters<typeof listingsService>
) {
  const router = Router();
  const service = listingsService(...dependencies);
  router.post("/listings", service.postListings);
  router.patch("/listings/:id", service.patchListingsId);
  router.get("/me/listings", service.getMeListings);
  router.get("/me/listings/:id", service.getMeListingsId);
  router.get("/categories", service.getCategories);
  router.get("/areas", service.getAreas);
  router.delete("/listings/:id", service.deleteListingsId);
  router.patch("/listings/:id/status", service.patchListingsIdStatus);
  return router;
}
