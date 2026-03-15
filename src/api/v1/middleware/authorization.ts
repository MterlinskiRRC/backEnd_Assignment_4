import { Request, Response, NextFunction } from "express";
import { AuthorizationError } from "../errors/BaseError";
import { AuthorizationOptions } from "../models/authorizationOptions";

export function authorize(options: AuthorizationOptions) {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      const role = req.user?.role ?? res.locals.role;
      const uid = req.user?.uid ?? res.locals.uid;
      const { id } = req.params;
      const allowedRoles = options.hasRole ?? options.roles ?? [];

      if (options.allowSameUser && id && uid === id) {
        return next();
      }

      if (!role) {
        throw new AuthorizationError("Forbidden: No role found", "ROLE_NOT_FOUND");
      }

      if (allowedRoles.includes(role)) {
        return next();
      }

      throw new AuthorizationError(
        "Forbidden: Insufficient role",
        "INSUFFICIENT_ROLE"
      );
    } catch (error) {
      next(error);
    }
  };
}

export default authorize;
