import { Request, Response, NextFunction } from "express";
import https from "node:https";
import { HTTP_STATUS } from "../../../constants/httpStatus";
import { BadRequestError } from "../errors/BaseError";

const users = [
  {
    email: "officer@pixell-river.com",
    password: "password123",
    idToken: "officer-token-abc123",
    localId: "officer-uid-001"
  },
  {
    email: "manager@pixell-river.com",
    password: "password123",
    idToken: "manager-token-def456",
    localId: "manager-uid-002"
  },
  {
    email: "admin@pixell-river.com",
    password: "password123",
    idToken: "admin-token-ghi789",
    localId: "admin-uid-003"
  }
];

interface FirebaseSignInResponse {
  idToken: string;
  email: string;
  localId: string;
  expiresIn: string;
  refreshToken: string;
}

function firebaseErrorCode(error: unknown): string | null {
  if (
    typeof error === "object" &&
    error !== null &&
    "error" in error &&
    typeof error.error === "object" &&
    error.error !== null &&
    "message" in error.error &&
    typeof error.error.message === "string"
  ) {
    return error.error.message;
  }

  return null;
}

function signInWithFirebase(
  apiKey: string,
  email: string,
  password: string
): Promise<FirebaseSignInResponse> {
  return new Promise((resolve, reject) => {
    const payload = JSON.stringify({
      email,
      password,
      returnSecureToken: true
    });

    const request = https.request(
      `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${apiKey}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Content-Length": Buffer.byteLength(payload)
        }
      },
      (response) => {
        let body = "";

        response.setEncoding("utf8");
        response.on("data", (chunk) => {
          body += chunk;
        });
        response.on("end", () => {
          try {
            const parsed = JSON.parse(body || "{}");

            if (
              response.statusCode !== undefined &&
              response.statusCode >= 200 &&
              response.statusCode < 300
            ) {
              resolve(parsed as FirebaseSignInResponse);
              return;
            }

            reject(parsed);
          } catch (error) {
            reject(error);
          }
        });
      }
    );

    request.on("error", reject);
    request.write(payload);
    request.end();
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

      res.status(HTTP_STATUS.OK).json({
        idToken: user.idToken,
        email: user.email,
        localId: user.localId,
        expiresIn: user.expiresIn,
        refreshToken: user.refreshToken
      });
      return;
    } catch (error) {
      const code = firebaseErrorCode(error);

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

  const user = users.find((u) => u.email === email && u.password === password);
  if (!user) {
    return next(
      new BadRequestError("Invalid credentials", "INVALID_CREDENTIALS")
    );
  }

  res.status(HTTP_STATUS.OK).json({
    idToken: user.idToken,
    email: user.email,
    localId: user.localId,
    expiresIn: "3600",
    refreshToken: "mock-refresh-token"
  });
}
