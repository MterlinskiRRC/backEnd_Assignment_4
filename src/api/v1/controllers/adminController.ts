import { Request, Response, NextFunction } from "express";
import { HTTP_STATUS } from "../../../constants/httpStatus";
import { BadRequestError } from "../errors/BaseError";
import { successResponse } from "../models/responseModel";
import { isUserRole } from "../types/auth";
import { getFirebaseAdminAuth } from "../../../config/firebaseAdmin";

// Admin controller to update Firebase custom claims.
export async function setCustomClaims(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const { uid, claims } = req.body as {
    uid?: string;
    claims?: { role?: string } & Record<string, unknown>;
  };

  if (!uid || !claims || !claims.role) {
    return next(
      new BadRequestError(
        "uid and claims.role are required",
        "INVALID_CUSTOM_CLAIMS_PAYLOAD"
      )
    );
  }

  if (!isUserRole(claims.role)) {
    return next(new BadRequestError("Invalid role", "INVALID_ROLE"));
  }

  try {
    await getFirebaseAdminAuth().setCustomUserClaims(uid, claims);

    res.status(HTTP_STATUS.OK).json(
      successResponse(
        {},
        `Custom claims set for user: ${uid}. User must obtain a new token for changes to take effect.`
      )
    );
  } catch (error) {
    next(error);
  }
}