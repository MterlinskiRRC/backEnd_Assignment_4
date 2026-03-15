export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  return String(error);
}

export function getFirebaseErrorCode(error: unknown): string | null {
  if (
    typeof error === "object" &&
    error !== null &&
    "error" in error &&
    typeof error.error === "object" &&
    error.error !== null &&
    "message" in error.error &&
    typeof error.error.message === "string"
  ) {
    return error.error.message;
  }

  return null;
}

export function getErrorCode(error: unknown): string {
  if (error instanceof Error) {
    const errorWithCode = error as Error & { code?: string };
    return errorWithCode.code ?? "UNKNOWN_ERROR";
  }

  return "UNKNOWN_ERROR";
}
