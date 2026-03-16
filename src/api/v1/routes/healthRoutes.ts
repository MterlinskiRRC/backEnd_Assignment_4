import { Router, Request, Response } from "express";
import { HTTP_STATUS } from "../../../constants/httpStatus";
import { successResponse } from "../models/responseModel";

const router = Router();
// Capture app start time to calculate uptime.
const startTime = Date.now();

// Simple health check endpoint.
router.get("/health", (_req: Request, res: Response) => {
  const uptime = (Date.now() - startTime) / 1000;

  res.status(HTTP_STATUS.OK).json(
    successResponse(
      {
        status: "OK",
        uptime,
        version: "1.0.0"
      },
      "Health check successful"
    )
  );
});

export default router;
