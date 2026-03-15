import { Router } from "express";
import {
  getLoans,
  getLoan,
  createLoanHandler,
  updateLoanHandler,
  deleteLoanHandler
} from "../controllers/loanController";
import { authenticate } from "../middleware/authentication";
import { authorize } from "../middleware/authorization";

const router = Router();

// GET /loans - any authenticated role
router.get("/", authenticate, getLoans);

// GET /loans/:id - any authenticated role
router.get("/:id", authenticate, getLoan);

// POST /loans - manager, admin
router.post(
  "/",
  authenticate,
  authorize({ roles: ["manager", "admin"] }),
  createLoanHandler
);

// PUT /loans/:id - manager, admin
router.put(
  "/:id",
  authenticate,
  authorize({ roles: ["manager", "admin"] }),
  updateLoanHandler
);

// DELETE /loans/:id - admin only
router.delete(
  "/:id",
  authenticate,
  authorize({ roles: ["admin"] }),
  deleteLoanHandler
);

export default router;
