import { Request, Response, NextFunction } from "express";
import { BaseError, InternalServerError } from "../errors/BaseError";

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  if (err instanceof BaseError) {
    return res.status(err.statusCode).json(err.toResponse());
  }

  const internal = new InternalServerError();
  return res.status(internal.statusCode).json(internal.toResponse());
}
