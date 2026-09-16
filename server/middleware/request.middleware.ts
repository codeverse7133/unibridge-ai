import type { ErrorRequestHandler, RequestHandler } from "express";
import { z } from "zod";
import { failure } from "../views";

export const asyncHandler = (handler: RequestHandler): RequestHandler => (request, response, next) => Promise.resolve(handler(request, response, next)).catch(next);

export const validateBody = (schema: z.ZodTypeAny): RequestHandler => (request, response, next) => {
  const parsed = schema.safeParse(request.body);
  if (!parsed.success) return failure(response, 400, parsed.error, "VALIDATION_ERROR");
  request.body = parsed.data;
  next();
};

export const errorMiddleware: ErrorRequestHandler = (error, _request, response, _next) => {
  console.error(error);
  return failure(response, 500, "Internal server error", "INTERNAL_ERROR");
};
