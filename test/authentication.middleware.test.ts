import { Request, Response } from "express";
import { Auth } from "firebase-admin/auth";
import { AuthenticationError } from "../src/api/v1/errors/BaseError";
import { authenticate } from "../src/api/v1/middleware/authentication";
import {
  getFirebaseAdminAuth,
  getRoleFromDecodedToken
} from "../src/config/firebaseAdmin";

jest.mock("../src/config/firebaseAdmin", () => ({
  getFirebaseAdminAuth: jest.fn(),
  getRoleFromDecodedToken: jest.fn()
}));

const mockedGetFirebaseAdminAuth = getFirebaseAdminAuth as jest.MockedFunction<
  typeof getFirebaseAdminAuth
>;
const mockedGetRoleFromDecodedToken = getRoleFromDecodedToken as jest.MockedFunction<
  typeof getRoleFromDecodedToken
>;

function createMockContext(authorization?: string) {
  const req = {
    headers: { authorization },
    params: {}
  } as unknown as Request;

  const res = {
    locals: {}
  } as unknown as Response;

  const next = jest.fn();

  return { req, res, next };
}

describe("authenticate middleware", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("returns TOKEN_NOT_FOUND when bearer token is missing", async () => {
    const { req, res, next } = createMockContext();

    await authenticate(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    const error = next.mock.calls[0][0] as AuthenticationError;
    expect(error).toBeInstanceOf(AuthenticationError);
    expect(error.code).toBe("TOKEN_NOT_FOUND");
  });

  test("returns TOKEN_NOT_FOUND when auth scheme is not Bearer", async () => {
    const { req, res, next } = createMockContext("Token abc123");

    await authenticate(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    const error = next.mock.calls[0][0] as AuthenticationError;
    expect(error).toBeInstanceOf(AuthenticationError);
    expect(error.code).toBe("TOKEN_NOT_FOUND");
  });

  test("returns TOKEN_INVALID when Firebase token verification fails", async () => {
    const verifyIdToken = jest.fn().mockRejectedValue(
      Object.assign(new Error("invalid id token"), {
        code: "TOKEN_INVALID"
      })
    );

    mockedGetFirebaseAdminAuth.mockReturnValue(
      { verifyIdToken } as unknown as Auth
    );

    const { req, res, next } = createMockContext("Bearer bad-token");

    await authenticate(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    const error = next.mock.calls[0][0] as AuthenticationError;
    expect(error).toBeInstanceOf(AuthenticationError);
    expect(error.code).toBe("TOKEN_INVALID");
    expect(error.message).toBe("Unauthorized: Token verification failed");
  });

  test("returns ROLE_INVALID when decoded token has no valid role", async () => {
    const verifyIdToken = jest.fn().mockResolvedValue({
      uid: "uid-1",
      email: "user@example.com"
    });

    mockedGetFirebaseAdminAuth.mockReturnValue(
      { verifyIdToken } as unknown as Auth
    );
    mockedGetRoleFromDecodedToken.mockReturnValue(null);

    const { req, res, next } = createMockContext("Bearer token-without-role");

    await authenticate(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    const error = next.mock.calls[0][0] as AuthenticationError;
    expect(error).toBeInstanceOf(AuthenticationError);
    expect(error.code).toBe("ROLE_INVALID");
  });

  test("returns TOKEN_INVALID when non-Error value is thrown", async () => {
    const verifyIdToken = jest.fn().mockRejectedValue("boom");

    mockedGetFirebaseAdminAuth.mockReturnValue(
      { verifyIdToken } as unknown as Auth
    );

    const { req, res, next } = createMockContext("Bearer broken-token");

    await authenticate(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    const error = next.mock.calls[0][0] as AuthenticationError;
    expect(error).toBeInstanceOf(AuthenticationError);
    expect(error.code).toBe("TOKEN_INVALID");
    expect(error.message).toBe("Unauthorized: Token verification failed");
  });

  test("attaches user + locals and calls next with valid token and role", async () => {
    const verifyIdToken = jest.fn().mockResolvedValue({
      uid: "uid-123",
      email: "admin@example.com"
    });

    mockedGetFirebaseAdminAuth.mockReturnValue(
      { verifyIdToken } as unknown as Auth
    );
    mockedGetRoleFromDecodedToken.mockReturnValue("admin");

    const { req, res, next } = createMockContext("Bearer good-token");

    await authenticate(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(next).toHaveBeenCalledWith();
    expect(req.user).toEqual({
      uid: "uid-123",
      email: "admin@example.com",
      role: "admin"
    });
    expect(res.locals.uid).toBe("uid-123");
    expect(res.locals.role).toBe("admin");
  });

  test("defaults email to empty string when token email is missing", async () => {
    const verifyIdToken = jest.fn().mockResolvedValue({
      uid: "uid-456"
    });

    mockedGetFirebaseAdminAuth.mockReturnValue(
      { verifyIdToken } as unknown as Auth
    );
    mockedGetRoleFromDecodedToken.mockReturnValue("manager");

    const { req, res, next } = createMockContext("Bearer token-no-email");

    await authenticate(req, res, next);

    expect(next).toHaveBeenCalledWith();
    expect(req.user).toEqual({
      uid: "uid-456",
      email: "",
      role: "manager"
    });
    expect(res.locals.role).toBe("manager");
  });
});
