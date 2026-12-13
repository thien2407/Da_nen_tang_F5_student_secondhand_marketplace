import type { ErrorRequestHandler } from "express";
import { failure } from "../shared/http";

export const handleError: ErrorRequestHandler = (err, _req, res, next) => {
  if (err?.name === "MulterError")
    return failure(
      res,
      400,
      "VALIDATION_ERROR",
      "Ảnh không hợp lệ hoặc vượt 5 MB.",
    );
  if (res.headersSent) return next(err);
  if (err?.type === "entity.parse.failed")
    return failure(res, 400, "VALIDATION_ERROR", "JSON không hợp lệ.");
  if (err?.type === "entity.too.large")
    return failure(res, 413, "PAYLOAD_TOO_LARGE", "Dữ liệu quá lớn.");
  return failure(res, 500, "INTERNAL_ERROR", "Máy chủ gặp lỗi.");
};
