import { Router } from "express";
import type { PrismaClient } from "@prisma/client";
import { deviceHandlers, type DeviceIntegration } from "./devices";
import { notificationsService } from "./service";

export function notificationsRouter(
  db: PrismaClient,
  secret: string,
  deviceIntegration?: DeviceIntegration,
) {
  const service = notificationsService(db, secret);
  const router = Router();
  router.get("/notifications", service.list);
  router.get("/notifications/unread-count", service.unreadCount);
  router.patch("/notifications/:id/read", service.read);
  router.patch("/notifications/read-all", service.readAll);
  if (deviceIntegration) {
    const devices = deviceHandlers(db, secret, deviceIntegration);
    router.post("/devices", devices.register);
    router.delete("/devices/:id", devices.revoke);
  }
  return router;
}
