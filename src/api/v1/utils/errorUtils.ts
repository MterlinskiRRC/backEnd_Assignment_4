// Safely return a message from unknown error values.
export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  return String(error);
}

// Read Firebase REST error codes from API responses.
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

// Return error code when available, otherwise fallback value.
export function getErrorCode(error: unknown): string {
  if (error instanceof Error) {
    const errorWithCode = error as Error & { code?: string };
    return errorWithCode.code ?? "UNKNOWN_ERROR";
  }

  return "UNKNOWN_ERROR";
}
