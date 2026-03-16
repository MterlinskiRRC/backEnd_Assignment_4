import { Request, Response, NextFunction } from "express";
import {
  getLoans,
  getLoan,
  createLoanHandler,
  updateLoanHandler,
  deleteLoanHandler
} from "../src/api/v1/controllers/loanController";
import * as loanModel from "../src/api/v1/models/loan";
import { NotFoundError, BadRequestError } from "../src/api/v1/errors/BaseError";

// Isolate controller logic from the in-memory data store.
jest.mock("../src/api/v1/models/loan");

const mockGetAll = loanModel.getAllLoans as jest.MockedFunction<typeof loanModel.getAllLoans>;
const mockGetById = loanModel.getLoanById as jest.MockedFunction<typeof loanModel.getLoanById>;
const mockCreate = loanModel.createLoan as jest.MockedFunction<typeof loanModel.createLoan>;
const mockUpdate = loanModel.updateLoan as jest.MockedFunction<typeof loanModel.updateLoan>;
const mockDelete = loanModel.deleteLoan as jest.MockedFunction<typeof loanModel.deleteLoan>;

// Helpers to build lightweight mock Express objects.
function buildRes(): Partial<Response> {
  const res: Partial<Response> = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  res.send = jest.fn().mockReturnValue(res);
  return res;
}

function buildReq(overrides: Partial<Request> = {}): Partial<Request> {
  return { params: {}, body: {}, ...overrides };
}

const next = jest.fn() as jest.MockedFunction<NextFunction>;

const sampleLoan: loanModel.Loan = {
  id: 1,
  applicant: "Jane Doe",
  amount: 25000,
  status: "pending",
  createdAt: "2025-01-01T00:00:00.000Z"
};

beforeEach(() => {
  jest.clearAllMocks();
});

// ---------------------------------------------------------------------------
describe("getLoans", () => {
  it("returns 200 with all loans and a count", () => {
    mockGetAll.mockReturnValue([sampleLoan]);
    const req = buildReq();
    const res = buildRes();

    getLoans(req as Request, res as Response, next);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ success: true, data: [sampleLoan], count: 1 })
    );
  });

  it("returns an empty array when no loans exist", () => {
    mockGetAll.mockReturnValue([]);
    const req = buildReq();
    const res = buildRes();

    getLoans(req as Request, res as Response, next);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ data: [], count: 0 })
    );
  });
});

// ---------------------------------------------------------------------------
describe("getLoan", () => {
  it("returns 200 with the matching loan", () => {
    mockGetById.mockReturnValue(sampleLoan);
    const req = buildReq({ params: { id: "1" } });
    const res = buildRes();

    getLoan(req as Request, res as Response, next);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ success: true, data: sampleLoan })
    );
    expect(next).not.toHaveBeenCalled();
  });

  it("calls next with NotFoundError when loan does not exist", () => {
    mockGetById.mockReturnValue(undefined);
    const req = buildReq({ params: { id: "999" } });
    const res = buildRes();

    getLoan(req as Request, res as Response, next);

    expect(next).toHaveBeenCalledWith(expect.any(NotFoundError));
    expect(res.json).not.toHaveBeenCalled();
  });

  it("calls next with BadRequestError for a non-numeric ID", () => {
    const req = buildReq({ params: { id: "abc" } });
    const res = buildRes();

    getLoan(req as Request, res as Response, next);

    expect(next).toHaveBeenCalledWith(expect.any(BadRequestError));
    expect(res.json).not.toHaveBeenCalled();
  });
});

// ---------------------------------------------------------------------------
describe("createLoanHandler", () => {
  it("returns 201 with the created loan", () => {
    mockCreate.mockReturnValue(sampleLoan);
    const req = buildReq({ body: { applicant: "Jane Doe", amount: 25000 } });
    const res = buildRes();

    createLoanHandler(req as Request, res as Response, next);

    expect(mockCreate).toHaveBeenCalledWith("Jane Doe", 25000);
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ success: true, data: sampleLoan })
    );
  });

  it("calls next with BadRequestError when applicant is missing", () => {
    const req = buildReq({ body: { amount: 25000 } });
    const res = buildRes();

    createLoanHandler(req as Request, res as Response, next);

    expect(next).toHaveBeenCalledWith(expect.any(BadRequestError));
    expect(res.status).not.toHaveBeenCalled();
  });

  it("calls next with BadRequestError when amount is not a number", () => {
    const req = buildReq({ body: { applicant: "Jane Doe", amount: "lots" } });
    const res = buildRes();

    createLoanHandler(req as Request, res as Response, next);

    expect(next).toHaveBeenCalledWith(expect.any(BadRequestError));
    expect(res.status).not.toHaveBeenCalled();
  });
});

// ---------------------------------------------------------------------------
describe("updateLoanHandler", () => {
  it("returns 200 with the updated loan", () => {
    const updated = { ...sampleLoan, amount: 30000 };
    mockUpdate.mockReturnValue(updated);
    const req = buildReq({ params: { id: "1" }, body: { amount: 30000 } });
    const res = buildRes();

    updateLoanHandler(req as Request, res as Response, next);

    expect(mockUpdate).toHaveBeenCalledWith(1, { amount: 30000 });
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ success: true, data: updated })
    );
  });

  it("calls next with NotFoundError when loan does not exist", () => {
    mockUpdate.mockReturnValue(undefined);
    const req = buildReq({ params: { id: "999" }, body: { amount: 1000 } });
    const res = buildRes();

    updateLoanHandler(req as Request, res as Response, next);

    expect(next).toHaveBeenCalledWith(expect.any(NotFoundError));
    expect(res.json).not.toHaveBeenCalled();
  });

  it("calls next with BadRequestError for non-numeric ID", () => {
    const req = buildReq({ params: { id: "xyz" }, body: {} });
    const res = buildRes();

    updateLoanHandler(req as Request, res as Response, next);

    expect(next).toHaveBeenCalledWith(expect.any(BadRequestError));
  });
});

// ---------------------------------------------------------------------------
describe("deleteLoanHandler", () => {
  it("returns 204 with no body on successful deletion", () => {
    mockDelete.mockReturnValue(true);
    const req = buildReq({ params: { id: "1" } });
    const res = buildRes();

    deleteLoanHandler(req as Request, res as Response, next);

    expect(mockDelete).toHaveBeenCalledWith(1);
    expect(res.status).toHaveBeenCalledWith(204);
    expect(res.send).toHaveBeenCalled();
    expect(next).not.toHaveBeenCalled();
  });

  it("calls next with NotFoundError when loan does not exist", () => {
    mockDelete.mockReturnValue(false);
    const req = buildReq({ params: { id: "999" } });
    const res = buildRes();

    deleteLoanHandler(req as Request, res as Response, next);

    expect(next).toHaveBeenCalledWith(expect.any(NotFoundError));
    expect(res.status).not.toHaveBeenCalled();
  });

  it("calls next with BadRequestError for non-numeric ID", () => {
    const req = buildReq({ params: { id: "bad" } });
    const res = buildRes();

    deleteLoanHandler(req as Request, res as Response, next);

    expect(next).toHaveBeenCalledWith(expect.any(BadRequestError));
  });
});
