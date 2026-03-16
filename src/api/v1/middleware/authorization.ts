import { Request, Response, NextFunction } from "express";
import { AuthorizationError } from "../errors/BaseError";
import { AuthorizationOptions } from "../models/authorizationOptions";
import { hasRequiredRole, isUserRole } from "../types/auth";

// Role/ownership authorization middleware.
export function authorize(options: AuthorizationOptions) {
  return (req: Request, res: Response, next: NextFunction) => {
    const role = req.user?.role ?? res.locals.role;
    const uid = req.user?.uid ?? res.locals.uid;
    const { id } = req.params;

    if (options.allowSameUser && id && uid === id) {
      return next();
    }

    if (!isUserRole(role)) {
      return next(
        new AuthorizationError("Forbidden: No role found", "ROLE_NOT_FOUND")
      );
    }

    if (!hasRequiredRole(role, options.hasRole)) {
      return next(
        new AuthorizationError("Forbidden: Insufficient role", "INSUFFICIENT_ROLE")
      );
    }

    next();
  };
}

export default authorize;
