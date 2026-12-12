import type { Response } from "express";

export function success<T>(res: Response, data: T, status = 200) {
  return res.status(status).json({ data, requestId: res.locals.requestId });
}

export function failure(
  res: Response,
  status: number,
  code: string,
  message: string,
  fields?: Record<string, string>,
) {
  res.locals.errorCode = code;
  return res
    .status(status)
    .json({ code, message, fields, requestId: res.locals.requestId });
}
