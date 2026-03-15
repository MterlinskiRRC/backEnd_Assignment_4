import { Request, Response, NextFunction } from "express";
import { UserRecord } from "firebase-admin/auth";
import { getFirebaseAdminAuth } from "../../../config/firebaseAdmin";
import { successResponse } from "../models/responseModel";
import { HTTP_STATUS } from "../../../constants/httpStatus";

// Admin controller to fetch Firebase user details.
export async function getUserDetails(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user: UserRecord = await getFirebaseAdminAuth().getUser(req.params.id);
    res.status(HTTP_STATUS.OK).json(successResponse(user, "User details retrieved"));
  } catch (error) {
    next(error);
  }
}