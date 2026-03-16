import { Request, Response, NextFunction } from "express";
import { HTTP_STATUS } from "../../../constants/httpStatus";
import { BadRequestError } from "../errors/BaseError";
import { successResponse } from "../models/responseModel";
import { getFirebaseErrorCode } from "../utils/errorUtils";

// Subset of Firebase sign-in response fields used by this API.
interface FirebaseSignInResponse {
  idToken: string;
  email: string;
  localId: string;
  expiresIn: string;
  refreshToken: string;
}

const INVALID_CREDENTIAL_CODES = new Set([
  "INVALID_LOGIN_CREDENTIALS",
  "INVALID_PASSWORD",
  "EMAIL_NOT_FOUND",
  "INVALID_EMAIL"
]);

function firebaseNotConfiguredError() {
  return new BadRequestError(
    "Firebase Authentication is not configured for this project or API key",
    "FIREBASE_AUTH_NOT_CONFIGURED"
  );
}

// Send normalized sign-in success payload.
function sendSignInResponse(
  res: Response,
  user: FirebaseSignInResponse
): void {
  res.status(HTTP_STATUS.OK).json(
    successResponse(
      {
        idToken: user.idToken,
        email: user.email,
        localId: user.localId,
        expiresIn: user.expiresIn,
        refreshToken: user.refreshToken
      },
      "Sign in successful"
    )
  );
}

async function signInWithFirebase(
  apiKey: string,
  email: string,
  password: string
): Promise<FirebaseSignInResponse> {
  const response = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${apiKey}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        email,
        password,
        returnSecureToken: true
      })
    }
  );

  const parsed = await response.json();

  if (response.ok) {
    return parsed as FirebaseSignInResponse;
  }

  throw parsed;
}

// Public auth controller for email/password sign-in.
export async function signIn(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const { email, password } = req.body;

  if (typeof email !== "string" || typeof password !== "string") {
    return next(
      new BadRequestError("Email and password are required", "INVALID_AUTH_PAYLOAD")
    );
  }

  const firebaseApiKey = process.env.FIREBASE_WEB_API_KEY;

  if (!firebaseApiKey) {
    return next(firebaseNotConfiguredError());
  }

  try {
    const user = await signInWithFirebase(firebaseApiKey, email, password);

    sendSignInResponse(res, user);
    return;
  } catch (error) {
    const code = getFirebaseErrorCode(error);

    if (code && INVALID_CREDENTIAL_CODES.has(code)) {
      return next(
        new BadRequestError("Invalid credentials", "INVALID_CREDENTIALS")
      );
    }

    if (code === "CONFIGURATION_NOT_FOUND") {
      return next(firebaseNotConfiguredError());
    }

    return next(error);
  }
}
