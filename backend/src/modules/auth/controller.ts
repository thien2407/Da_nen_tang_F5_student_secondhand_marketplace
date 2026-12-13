import { Router } from "express";
import { authService } from "./service";
export function authRouter(...dependencies: Parameters<typeof authService>) {
  const router = Router();
  const service = authService(...dependencies);
  router.post("/auth/register", service.postAuthRegister);
  router.post("/auth/verify-email", service.postAuthVerifyEmail);
  router.post("/auth/resend-verification", service.postAuthResendVerification);
  router.post("/auth/login", service.postAuthLogin);
  router.post("/auth/logout", service.postAuthLogout);
  router.post("/auth/refresh", service.postAuthRefresh);
  router.post("/auth/forgot-password", service.postAuthForgotPassword);
  router.post("/auth/reset-password", service.postAuthResetPassword);
  router.put("/me/password", service.putMePassword);
  router.get("/me", service.getMe);
  router.get("/schools", service.getSchools);
  router.patch("/me", service.patchMe);
  router.put("/me/avatar", service.avatar).delete("/me/avatar", service.avatar);
  router.post("/me/deletion", service.postMeDeletion);
  router.post("/auth/restore-account", service.postAuthRestoreAccount);
  return router;
}
