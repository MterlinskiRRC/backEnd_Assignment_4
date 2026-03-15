import { HTTP_STATUS } from "../../../constants/httpStatus";
import { errorResponse } from "../models/responseModel";

export class AppError extends Error {
  constructor(
    public message: string,
    public code: string,
    public statusCode: number
  ) {
    super(message);
    this.name = this.constructor.name;
    Object.setPrototypeOf(this, new.target.prototype);
    Error.captureStackTrace?.(this, this.constructor);
  }

  toResponse() {
    return errorResponse(this.message, this.code);
  }
}

export class BaseError extends AppError {}

export class RepositoryError extends AppError {
  constructor(
    message: string,
    code: string,
    statusCode: number = HTTP_STATUS.INTERNAL_SERVER_ERROR
  ) {
    super(message, code, statusCode);
  }
}

export class ServiceError extends AppError {
  constructor(
    message: string,
    code = "SERVICE_ERROR",
    statusCode: number = HTTP_STATUS.INTERNAL_SERVER_ERROR
  ) {
    super(message, code, statusCode);
  }
}

export class AuthenticationError extends AppError {
  constructor(
    message: string,
    code = "AUTHENTICATION_ERROR",
    statusCode: number = HTTP_STATUS.UNAUTHORIZED
  ) {
    super(message, code, statusCode);
  }
}

export class AuthorizationError extends AppError {
  constructor(
    message: string,
    code = "AUTHORIZATION_ERROR",
    statusCode: number = HTTP_STATUS.FORBIDDEN
  ) {
    super(message, code, statusCode);
  }
}

export class UnauthorizedError extends AuthenticationError {
  constructor(message: string, code: string) {
    super(message, code);
  }
}

export class ForbiddenError extends AuthorizationError {
  constructor(message: string, code: string) {
    super(message, code);
  }
}

export class NotFoundError extends AppError {
  constructor(message: string, code: string) {
    super(message, code, HTTP_STATUS.NOT_FOUND);
  }
}

export class BadRequestError extends AppError {
  constructor(message: string, code: string) {
    super(message, code, HTTP_STATUS.BAD_REQUEST);
  }
}

export class InternalServerError extends AppError {
  constructor(message = "Internal server error") {
    super(message, "INTERNAL_SERVER_ERROR", HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
}
