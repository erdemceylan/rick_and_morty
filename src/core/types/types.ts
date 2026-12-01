export type ApiError =
  | string
  | {
      code?: string;
      message?: string;
      status?: number;
      [key: string]: unknown;
    };

export interface ApiResponseUnknown {
  error?: ApiError;
  [key: string]: unknown;
}

export class AppError extends Error {
  constructor(
    readonly code: string,
    readonly status: number | undefined,
    message: string,
    readonly details?: unknown,
    readonly userMessage?: string,
    readonly isOperational = false,
    readonly cause?: unknown,
  ) {
    super(message);
    this.name = "AppError";
  }

  static network(message: string, cause?: unknown): AppError {
    return new AppError(
      "NETWORK_ERROR",
      undefined,
      message,
      undefined,
      undefined,
      true,
      cause,
    );
  }

  static fromApiError(
    apiError: ApiError,
    cause?: unknown,
    status?: number,
  ): AppError {
    if (typeof apiError === "string") {
      return new AppError(
        "API_ERROR",
        status,
        apiError,
        apiError,
        undefined,
        true,
        cause,
      );
    }

    return new AppError(
      apiError.code ?? "API_ERROR",
      apiError.status ?? status,
      apiError.message ?? "The API returned an error.",
      apiError,
      undefined,
      true,
      cause,
    );
  }

  static unknown(error: unknown): AppError {
    const message =
      error instanceof Error
        ? error.message
        : typeof error === "string"
          ? error
          : "An unexpected error occurred.";

    return new AppError(
      "UNKNOWN_ERROR",
      undefined,
      message,
      undefined,
      undefined,
      false,
      error,
    );
  }
}
