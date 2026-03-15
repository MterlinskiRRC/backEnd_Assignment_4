import { Request, Response, NextFunction } from "express";
import { HTTP_STATUS } from "../../../constants/httpStatus";
import { BadRequestError } from "../errors/BaseError";
import { getFirebaseErrorCode } from "../utils/errorUtils";
import { MOCK_USERS } from "../types/auth";

const users = Object.values(MOCK_USERS);

interface FirebaseSignInResponse {
  idToken: string;
  email: string;
  localId: string;
  expiresIn: string;
  refreshToken: string;
}

function sendSignInResponse(
  res: Response,
  user: FirebaseSignInResponse
): void {
  res.status(HTTP_STATUS.OK).json({
    idToken: user.idToken,
    email: user.email,
    localId: user.localId,
    expiresIn: user.expiresIn,
    refreshToken: user.refreshToken
  });
}

function findMockUser(email: string, password: string) {
  return users.find((user) => user.email === email && user.password === password);
}

function signInWithFirebase(
  apiKey: string,
  email: string,
  password: string
): Promise<FirebaseSignInResponse> {
  return fetch(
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
  ).then(async (response) => {
    const parsed = await response.json();

    if (response.ok) {
      return parsed as FirebaseSignInResponse;
    }

    throw parsed;
  });
}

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

  if (firebaseApiKey) {
    try {
      const user = await signInWithFirebase(firebaseApiKey, email, password);

      sendSignInResponse(res, user);
      return;
    } catch (error) {
      const code = getFirebaseErrorCode(error);

      if (
        code === "INVALID_LOGIN_CREDENTIALS" ||
        code === "INVALID_PASSWORD" ||
        code === "EMAIL_NOT_FOUND" ||
        code === "INVALID_EMAIL"
      ) {
        return next(
          new BadRequestError("Invalid credentials", "INVALID_CREDENTIALS")
        );
      }

      if (code === "CONFIGURATION_NOT_FOUND") {
        return next(
          new BadRequestError(
            "Firebase Authentication is not configured for this project or API key",
            "FIREBASE_AUTH_NOT_CONFIGURED"
          )
        );
      }

      return next(error);
    }
  }

  const user = findMockUser(email, password);
  if (!user) {
    return next(
      new BadRequestError("Invalid credentials", "INVALID_CREDENTIALS")
    );
  }

  sendSignInResponse(res, {
    idToken: user.idToken,
    email: user.email,
    localId: user.localId,
    expiresIn: "3600",
    refreshToken: "mock-refresh-token"
  });
}
