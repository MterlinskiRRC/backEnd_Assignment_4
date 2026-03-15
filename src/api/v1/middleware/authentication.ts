import { Request, Response, NextFunction } from "express";
import { DecodedIdToken } from "firebase-admin/auth";
import { AuthenticationError } from "../errors/BaseError";
import { getErrorCode, getErrorMessage } from "../utils/errorUtils";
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

export async function authenticate(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith("Bearer ")
      ? authHeader.split(" ")[1]
      : undefined;

    if (!token) {
      throw new AuthenticationError(
        "Unauthorized: No token provided",
        "TOKEN_NOT_FOUND"
      );
    }

    let user: AuthUser;

    if (isFirebaseAdminConfigured()) {
      const decodedToken: DecodedIdToken = await getFirebaseAdminAuth().verifyIdToken(token);
      const role = getRoleFromDecodedToken(decodedToken);

      if (!role) {
        throw new AuthenticationError(
          "Unauthorized: Missing or invalid user role",
          "ROLE_INVALID"
        );
      }

      user = {
        uid: decodedToken.uid,
        email: decodedToken.email ?? "",
        role
      };
    } else {
      const role = tokenRoleMap[token];

      if (!role) {
        throw new AuthenticationError(
          "Unauthorized: Invalid token",
          "TOKEN_INVALID"
        );
      }

      user = {
        uid: `${role}-uid-mock`,
        email: `${role}@pixell-river.com`,
        role
      };
    }

    req.user = user;
    res.locals.uid = user.uid;
    res.locals.role = user.role;
    next();
  } catch (error: unknown) {
    if (error instanceof AuthenticationError) {
      return next(error);
    }

    if (error instanceof Error) {
      return next(
        new AuthenticationError(
          `Unauthorized: ${getErrorMessage(error)}`,
          getErrorCode(error)
        )
      );
    }

    return next(
      new AuthenticationError("Unauthorized: Invalid token", "TOKEN_INVALID")
    );
  }
}
