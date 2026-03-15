export type LoanStatus = "pending" | "under_review" | "flagged";

export interface Loan {
  id: number;
  applicant: string;
  amount: number;
  status: LoanStatus;
  createdAt: string;
}

// In-memory sample loan data.
let loans: Loan[] = [
  {
    id: 1,
    applicant: "John Smith",
    amount: 50000,
    status: "under_review",
    createdAt: "2025-01-10T10:00:00.000Z"
  },
  {
    id: 2,
    applicant: "Sarah Johnson",
    amount: 150000,
    status: "under_review",
    createdAt: "2025-01-08T10:00:00.000Z"
  },
  {
    id: 3,
    applicant: "Michael Chen",
    amount: 500000,
    status: "pending",
    createdAt: "2025-01-05T10:00:00.000Z"
  },
  {
    id: 4,
    applicant: "Emily Williams",
    amount: 1000000,
    status: "flagged",
    createdAt: "2025-01-03T10:00:00.000Z"
  }
];

// Return all loans.
export function getAllLoans(): Loan[] {
  return loans;
}

// Find one loan by ID.
export function getLoanById(id: number): Loan | undefined {
  return loans.find((l) => l.id === id);
}

// Create and store a new loan record.
export function createLoan(applicant: string, amount: number): Loan {
  const id = loans.length ? Math.max(...loans.map((l) => l.id)) + 1 : 1;
  const loan: Loan = {
    id,
    applicant: applicant.replace("_", " "),
    amount,
    status: "pending",
    createdAt: new Date().toISOString()
  };
  loans.push(loan);
  return loan;
}

// Update selected fields on an existing loan.
export function updateLoan(
  id: number,
  updates: Partial<Pick<Loan, "applicant" | "amount" | "status">>
): Loan | undefined {
  const loan = loans.find((l) => l.id === id);
  if (!loan) return undefined;

  if (updates.applicant) {
    loan.applicant = updates.applicant;
  }
  if (typeof updates.amount === "number") {
    loan.amount = updates.amount;
  }
  if (updates.status) {
    loan.status = updates.status;
  }

  return loan;
}

// Remove a loan by ID.
export function deleteLoan(id: number): boolean {
  const before = loans.length;
  loans = loans.filter((l) => l.id !== id);
  return loans.length < before;
}
