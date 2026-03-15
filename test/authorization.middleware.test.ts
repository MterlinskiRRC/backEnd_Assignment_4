import { Request, Response } from "express";
import { AuthorizationError } from "../src/api/v1/errors/BaseError";
import { authorize } from "../src/api/v1/middleware/authorization";
import { UserRole } from "../src/api/v1/types/auth";

type MockContext = {
  req: Request;
  res: Response;
  next: jest.Mock;
};

function createMockContext(args: {
  role?: UserRole;
  uid?: string;
  routeId?: string;
  roleFromLocals?: string;
  uidFromLocals?: string;
}): MockContext {
  const req = {
    params: args.routeId ? { id: args.routeId } : {},
    user: args.role && args.uid ? { role: args.role, uid: args.uid, email: "u@x.com" } : undefined
  } as unknown as Request;

  const res = {
    locals: {
      role: args.roleFromLocals,
      uid: args.uidFromLocals
    }
  } as unknown as Response;

  const next = jest.fn();

  return { req, res, next };
}

describe("authorize middleware", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("returns ROLE_NOT_FOUND when no role is available", () => {
    const middleware = authorize({ hasRole: ["admin"] });
    const { req, res, next } = createMockContext({});

    middleware(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    const error = next.mock.calls[0][0] as AuthorizationError;
    expect(error).toBeInstanceOf(AuthorizationError);
    expect(error.code).toBe("ROLE_NOT_FOUND");
  });

  test("returns INSUFFICIENT_ROLE when user has wrong role", () => {
    const middleware = authorize({ hasRole: ["admin"] });
    const { req, res, next } = createMockContext({
      role: "officer",
      uid: "user-1"
    });

    middleware(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    const error = next.mock.calls[0][0] as AuthorizationError;
    expect(error).toBeInstanceOf(AuthorizationError);
    expect(error.code).toBe("INSUFFICIENT_ROLE");
  });

  test("allows request when req.user role is in allowed roles", () => {
    const middleware = authorize({ hasRole: ["manager", "admin"] });
    const { req, res, next } = createMockContext({
      role: "manager",
      uid: "manager-1"
    });

    middleware(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(next).toHaveBeenCalledWith();
  });

  test("uses req.user role before res.locals role", () => {
    const middleware = authorize({ hasRole: ["admin"] });
    const { req, res, next } = createMockContext({
      role: "officer",
      uid: "user-1",
      roleFromLocals: "admin",
      uidFromLocals: "admin-1"
    });

    middleware(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    const error = next.mock.calls[0][0] as AuthorizationError;
    expect(error).toBeInstanceOf(AuthorizationError);
    expect(error.code).toBe("INSUFFICIENT_ROLE");
  });

  test("allows same-user access when allowSameUser is enabled", () => {
    const middleware = authorize({ hasRole: ["admin"], allowSameUser: true });
    const { req, res, next } = createMockContext({
      role: "officer",
      uid: "user-1",
      routeId: "user-1"
    });

    middleware(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(next).toHaveBeenCalledWith();
  });

  test("allows request when role from res.locals is permitted", () => {
    const middleware = authorize({ hasRole: ["admin"] });
    const { req, res, next } = createMockContext({
      roleFromLocals: "admin",
      uidFromLocals: "admin-1"
    });

    middleware(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(next).toHaveBeenCalledWith();
  });

  test("does not allow same-user bypass when allowSameUser is disabled", () => {
    const middleware = authorize({ hasRole: ["admin"], allowSameUser: false });
    const { req, res, next } = createMockContext({
      role: "officer",
      uid: "user-1",
      routeId: "user-1"
    });

    middleware(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    const error = next.mock.calls[0][0] as AuthorizationError;
    expect(error).toBeInstanceOf(AuthorizationError);
    expect(error.code).toBe("INSUFFICIENT_ROLE");
  });
});
