import { Request, Response, NextFunction } from "express";
import { AppError } from "../errors/BaseError";
import { HTTP_STATUS } from "../../../constants/httpStatus";
import { errorResponse } from "../models/responseModel";
import { getErrorMessage } from "../utils/errorUtils";

// Centralized Express error handler.
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  if (!err) {
    console.error("Error: null or undefined error received");
    return res
      .status(HTTP_STATUS.INTERNAL_SERVER_ERROR)
      .json(errorResponse("An unexpected error occurred", "UNKNOWN_ERROR"));
  }

  console.error(`Error: ${getErrorMessage(err)}`);

  if (process.env.NODE_ENV !== "production" && err instanceof Error) {
    console.error(`Stack: ${err.stack}`);
  }

  if (err instanceof AppError) {
    return res.status(err.statusCode).json(err.toResponse());
  }

  return res
    .status(HTTP_STATUS.INTERNAL_SERVER_ERROR)
    .json(errorResponse("An unexpected error occurred", "UNKNOWN_ERROR"));
}
