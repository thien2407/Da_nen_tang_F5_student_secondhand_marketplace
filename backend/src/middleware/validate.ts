import type { RequestHandler } from "express";
import { failure } from "../shared/http";

type Parsed<T> = { data: T } | { fields: Record<string, string> };
type Input = { body: unknown; params: unknown; query: unknown };

export function validate<T>(
  parse: (input: Input) => Parsed<T>,
): RequestHandler {
  return (req, res, next) => {
    const result = parse({
      body: req.body,
      params: req.params,
      query: req.query,
    });
    if ("fields" in result)
      return failure(
        res,
        400,
        "VALIDATION_ERROR",
        "Kiểm tra dữ liệu.",
        result.fields,
      );
    res.locals.input = result.data;
    return next();
  };
}
