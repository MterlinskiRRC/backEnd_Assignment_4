import express from "express";
import { setCustomClaims } from "../controllers/adminController";
import { authenticate } from "../middleware/authentication";
import authorize from "../middleware/authorization";

const router: express.Router = express.Router();

// Admin-only route for custom claims updates.
router.post(
  "/setCustomClaims",
  authenticate,
  authorize({ hasRole: ["admin"] }),
  setCustomClaims
);

export default router;