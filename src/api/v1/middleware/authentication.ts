import { Request, Response, NextFunction } from "express";
import { UnauthorizedError } from "../errors/BaseError";
import { AuthUser, UserRole } from "../types/auth";

const tokenRoleMap: Record<string, UserRole> = {
  "officer-token-abc123": "officer",
  "manager-token-def456": "manager",
  "admin-token-ghi789": "admin"
};

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export function authenticate(
  req: Request,
  _res: Response,
  next: NextFunction
) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return next(
      new UnauthorizedError("Unauthorized: No token provided", "TOKEN_NOT_FOUND")
    );
  }

  const token = authHeader.substring("Bearer ".length).trim();
  const role = tokenRoleMap[token];

  if (!role) {
    return next(
      new UnauthorizedError("Unauthorized: Invalid token", "TOKEN_INVALID")
    );
  }

  req.user = {
    uid: `${role}-uid-mock`,
    email: `${role}@pixell-river.com`,
    role
  };

  next();
}
