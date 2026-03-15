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

export function getLoans(_req: Request, res: Response, _next: NextFunction) {
  const data = getAllLoans();
  res.status(HTTP_STATUS.OK).json({
    message: "Loan applications retrieved",
    count: data.length,
    data
  });
}

export function getLoan(req: Request, res: Response, next: NextFunction) {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) {
    return next(new BadRequestError("Invalid loan id", "INVALID_LOAN_ID"));
  }

  const loan = getLoanById(id);
  if (!loan) {
    return next(
      new NotFoundError("Loan application not found", "LOAN_NOT_FOUND")
    );
  }

  res.status(HTTP_STATUS.OK).json({
    message: "Loan application retrieved",
    data: loan
  });
}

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
  res.status(HTTP_STATUS.CREATED).json({
    message: "Loan application created",
    data: loan
  });
}

export function updateLoanHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) {
    return next(new BadRequestError("Invalid loan id", "INVALID_LOAN_ID"));
  }

  const loan = updateLoan(id, req.body);
  if (!loan) {
    return next(
      new NotFoundError("Loan application not found", "LOAN_NOT_FOUND")
    );
  }

  res.status(HTTP_STATUS.OK).json({
    message: "Loan application updated",
    data: loan
  });
}

export function deleteLoanHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) {
    return next(new BadRequestError("Invalid loan id", "INVALID_LOAN_ID"));
  }

  const deleted = deleteLoan(id);
  if (!deleted) {
    return next(
      new NotFoundError("Loan application not found", "LOAN_NOT_FOUND")
    );
  }


  res.status(HTTP_STATUS.NO_CONTENT).send();
}
