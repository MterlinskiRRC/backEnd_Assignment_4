import { Request, Response, NextFunction } from "express";
import { ForbiddenError } from "../errors/BaseError";
import { UserRole } from "../types/auth";

interface AuthorizationOptions {
  roles: UserRole[];
}

export function authorize(options: AuthorizationOptions) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const user = req.user;

    if (!user || !options.roles.includes(user.role)) {
      return next(
        new ForbiddenError("Forbidden: Insufficient role", "INSUFFICIENT_ROLE")
      );
    }

    next();
  };
}
