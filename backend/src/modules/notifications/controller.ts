import { Router } from "express";
import { notificationsService } from "./service";

export function notificationsRouter(
  ...dependencies: Parameters<typeof notificationsService>
) {
  const service = notificationsService(...dependencies);
  const router = Router();
  router.get("/notifications", service.list);
  router.get("/notifications/unread-count", service.unreadCount);
  router.patch("/notifications/:id/read", service.read);
  router.patch("/notifications/read-all", service.readAll);
  if (service.devices) {
    router.post("/devices", service.devices.register);
    router.delete("/devices/:id", service.devices.revoke);
  }
  return router;
}
