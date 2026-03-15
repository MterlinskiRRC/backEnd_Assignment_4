import express, { Router } from "express";
import { getUserDetails } from "../controllers/userController";
import { authenticate } from "../middleware/authentication";
import authorize from "../middleware/authorization";

const router: Router = express.Router();

router.get("/:id", authenticate, authorize({ hasRole: ["admin"] }), getUserDetails);

export default router;