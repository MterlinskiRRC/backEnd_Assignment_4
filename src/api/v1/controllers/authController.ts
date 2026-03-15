import { Request, Response, NextFunction } from "express";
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

export function signIn(req: Request, res: Response, next: NextFunction) {
  const { email, password } = req.body;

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
