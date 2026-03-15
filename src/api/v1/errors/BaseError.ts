import { HTTP_STATUS } from "../../../constants/httpStatus";

export class BaseError extends Error {
  public statusCode: number;
  public code: string;

  constructor(message: string, code: string, statusCode: number) {
    super(message);
    this.code = code;
    this.statusCode = statusCode;
    Object.setPrototypeOf(this, new.target.prototype);
  }

  toResponse() {
    return {
      success: false,
      error: {
        message: this.message,
        code: this.code
      },
      timestamp: new Date().toISOString()
    };
  }
}

export class UnauthorizedError extends BaseError {
  constructor(message: string, code: string) {
    super(message, code, HTTP_STATUS.UNAUTHORIZED);
  }
}

export class ForbiddenError extends BaseError {
  constructor(message: string, code: string) {
    super(message, code, HTTP_STATUS.FORBIDDEN);
  }
}

export class NotFoundError extends BaseError {
  constructor(message: string, code: string) {
    super(message, code, HTTP_STATUS.NOT_FOUND);
  }
}

export class BadRequestError extends BaseError {
  constructor(message: string, code: string) {
    super(message, code, HTTP_STATUS.BAD_REQUEST);
  }
}

export class InternalServerError extends BaseError {
  constructor(message = "Internal server error") {
    super(message, "INTERNAL_SERVER_ERROR", HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
}
