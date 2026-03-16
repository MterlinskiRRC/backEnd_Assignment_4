import { Router } from "express";
import { signIn } from "../controllers/authController";

const router = Router();

// Public sign-in endpoint.
router.post("/signIn", signIn);

export default router;
