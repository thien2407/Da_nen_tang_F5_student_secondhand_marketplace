import { Router } from "express";
import { chatService } from "./service";

export function chatRouter(...dependencies: Parameters<typeof chatService>) {
  const service = chatService(...dependencies);
  const router = Router();
  router.get("/conversations", service.list);
  router.post("/conversations", service.open);
  router.get("/conversations/:id/messages", service.history);
  router.post("/conversations/:id/messages", service.send);
  router.patch("/conversations/:id/read", service.read);
  router.patch("/conversations/:id/hide", service.hide);
  return router;
}
