import { Request, Response, NextFunction } from "express";
import { HTTP_STATUS } from "../../../constants/httpStatus";
import {
  getAllLoans,
  getLoanById,
  createLoan,
  updateLoan,
  deleteLoan
} from "../models/loan";
import { NotFoundError, BadRequestError } from "../errors/BaseError";
import { successResponse } from "../models/responseModel";

// Parse and validate loan ID from route params.
function parseLoanId(idParam: string): number {
  const id = Number(idParam);

  if (Number.isNaN(id)) {
    throw new BadRequestError("Invalid loan id", "INVALID_LOAN_ID");
  }

  return id;
}

// Ensure the requested loan exists.
function requireLoan(id: number) {
  const loan = getLoanById(id);

  if (!loan) {
    throw new NotFoundError("Loan application not found", "LOAN_NOT_FOUND");
  }

  return loan;
}

// Return all loans.
export function getLoans(_req: Request, res: Response, _next: NextFunction) {
  const data = getAllLoans();
  res
    .status(HTTP_STATUS.OK)
    .json(successResponse(data, "Loan applications retrieved", { count: data.length }));
}

// Return one loan by ID.
export function getLoan(req: Request, res: Response, next: NextFunction) {
  try {
    const loan = requireLoan(parseLoanId(req.params.id));
    res.status(HTTP_STATUS.OK).json(successResponse(loan, "Loan application retrieved"));
  } catch (error) {
    next(error);
  }
}

// Create a new loan.
export function createLoanHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const { applicant, amount } = req.body;

  if (!applicant || typeof amount !== "number") {
    return next(
      new BadRequestError("Invalid loan payload", "INVALID_LOAN_PAYLOAD")
    );
  }

  const loan = createLoan(applicant, amount);
  res.status(HTTP_STATUS.CREATED).json(successResponse(loan, "Loan application created"));
}

// Update an existing loan.
export function updateLoanHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const id = parseLoanId(req.params.id);
    const loan = updateLoan(id, req.body);

    if (!loan) {
      throw new NotFoundError("Loan application not found", "LOAN_NOT_FOUND");
    }

    res.status(HTTP_STATUS.OK).json(successResponse(loan, "Loan application updated"));
  } catch (error) {
    next(error);
  }
}

// Delete a loan by ID.
export function deleteLoanHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const deleted = deleteLoan(parseLoanId(req.params.id));

    if (!deleted) {
      throw new NotFoundError("Loan application not found", "LOAN_NOT_FOUND");
    }

    res.status(HTTP_STATUS.NO_CONTENT).send();
  } catch (error) {
    next(error);
  }
}
