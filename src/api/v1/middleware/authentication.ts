import { Request, Response, NextFunction } from "express";
import { DecodedIdToken } from "firebase-admin/auth";
import { UnauthorizedError } from "../errors/BaseError";
import { AuthUser, UserRole } from "../types/auth";
import {
  getFirebaseAdminAuth,
  getRoleFromDecodedToken,
  isFirebaseAdminConfigured
} from "../../../config/firebaseAdmin";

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

  if (isFirebaseAdminConfigured()) {
    getFirebaseAdminAuth()
      .verifyIdToken(token)
      .then((decodedToken: DecodedIdToken) => {
        const role = getRoleFromDecodedToken(decodedToken);

        if (!role) {
          return next(
            new UnauthorizedError(
              "Unauthorized: Missing or invalid user role",
              "ROLE_INVALID"
            )
          );
        }

        req.user = {
          uid: decodedToken.uid,
          email: decodedToken.email ?? "",
          role
        };

        next();
      })
      .catch(() => {
        next(
          new UnauthorizedError("Unauthorized: Invalid token", "TOKEN_INVALID")
        );
      });

    return;
  }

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
