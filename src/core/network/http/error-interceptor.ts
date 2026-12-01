import axios, { type AxiosError, type AxiosInstance } from "axios";
import {
  AppError,
  type ApiError,
  type ApiResponseUnknown,
} from "@/core/types/types";

export function normalizeError(instance: AxiosInstance): void {
  instance.interceptors.response.use(
    (response) => response,
    (error: unknown) => {
      if (axios.isCancel(error)) {
        return Promise.reject(error);
      }

      if (error instanceof AppError) {
        return Promise.reject(error);
      }

      if (axios.isAxiosError(error)) {
        const axErr = error as AxiosError<ApiResponseUnknown>;

        if (!axErr.response) {
          return Promise.reject(AppError.network(axErr.message, axErr));
        }

        const body = axErr.response.data;
        const apiError: ApiError | undefined =
          body && typeof body === "object" && "error" in body
            ? body.error
            : undefined;

        if (apiError) {
          return Promise.reject(
            AppError.fromApiError(apiError, axErr, axErr.response.status),
          );
        }

        return Promise.reject(
          new AppError(
            `HTTP_${axErr.response.status}`,
            axErr.response.status,
            axErr.message || "HTTP error",
            undefined,
            undefined,
            false,
            axErr,
          ),
        );
      }

      return Promise.reject(AppError.unknown(error));
    },
  );
}
