// Standard successful API response format.
export function successResponse<T>(
  data: T,
  message = "Success",
  extra: Record<string, unknown> = {}
) {
  return {
    success: true,
    message,
    data,
    ...extra,
    timestamp: new Date().toISOString()
  };
}

// Standard failed API response format.
export function errorResponse(message: string, code: string) {
  return {
    success: false,
    error: {
      message,
      code
    },
    timestamp: new Date().toISOString()
  };
}