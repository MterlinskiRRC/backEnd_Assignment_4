import { Request, Response, NextFunction } from "express";
import { UserRecord } from "firebase-admin/auth";
import { getFirebaseAdminAuth } from "../../../config/firebaseAdmin";
import { successResponse } from "../models/responseModel";
import { HTTP_STATUS } from "../../../constants/httpStatus";

export async function getUserDetails(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const { id } = req.params;

  try {
    const user: UserRecord = await getFirebaseAdminAuth().getUser(id);
    res.status(HTTP_STATUS.OK).json(successResponse(user));
  } catch (error) {
    next(error);
  }
}