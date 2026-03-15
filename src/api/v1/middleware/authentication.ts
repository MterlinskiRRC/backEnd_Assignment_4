import { Request, Response, NextFunction } from "express";
import { DecodedIdToken } from "firebase-admin/auth";
import { AuthenticationError } from "../errors/BaseError";
import { getErrorCode, getErrorMessage } from "../utils/errorUtils";
import { AuthUser } from "../types/auth";
import {
  getFirebaseAdminAuth,
  getRoleFromDecodedToken
} from "../../../config/firebaseAdmin";

// Parse Bearer token from Authorization header.
function getBearerToken(authHeader?: string): string | undefined {
  return authHeader?.startsWith("Bearer ") ? authHeader.split(" ")[1] : undefined;
}

// Validate token with Firebase and map to app user shape.
async function resolveFirebaseUser(token: string): Promise<AuthUser> {
  const decodedToken: DecodedIdToken = await getFirebaseAdminAuth().verifyIdToken(token);
  const role = getRoleFromDecodedToken(decodedToken);

  if (!role) {
    throw new AuthenticationError(
      "Unauthorized: Missing or invalid user role",
      "ROLE_INVALID"
    );
  }

  return {
    uid: decodedToken.uid,
    email: decodedToken.email ?? "",
    role
  };
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

// Express authentication middleware for protected routes.
export async function authenticate(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const token = getBearerToken(req.headers.authorization);

    if (!token) {
      throw new AuthenticationError(
        "Unauthorized: No token provided",
        "TOKEN_NOT_FOUND"
      );
    }

    const user = await resolveFirebaseUser(token);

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
