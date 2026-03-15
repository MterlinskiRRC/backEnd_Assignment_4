import { Router, Request, Response } from "express";
import { HTTP_STATUS } from "../../../constants/httpStatus";
import { successResponse } from "../models/responseModel";

const router = Router();
const startTime = Date.now();

router.get("/health", (_req: Request, res: Response) => {
  const uptime = (Date.now() - startTime) / 1000;

  res.status(HTTP_STATUS.OK).json({
    status: "OK",
    uptime,
    timestamp: new Date().toISOString(),
    version: "1.0.0"
  });
});

export default router;
