import { ApiError } from "@fitflix/api-client";

export function getAuthErrorMessage(error: unknown): string {
  if (!(error instanceof ApiError)) {
    return "An unexpected error occurred. Please try again.";
  }

  switch (error.code) {
    case "INVALID_CREDENTIALS":
      return "Invalid email or password.";
    case "EMAIL_ALREADY_EXISTS":
      return "This email is already registered. Try logging in instead.";
    case "ACCOUNT_SUSPENDED":
      return "Your account has been suspended. Please contact support.";
    case "INVALID_TOKEN":
      return "This link is invalid or has expired. Please request a new one.";
    case "RATE_LIMIT_EXCEEDED":
      return "Too many attempts. Please try again later.";
    case "NETWORK_ERROR":
      return "Network error. Please check your connection and try again.";
    default:
      return error.message || "An error occurred. Please try again.";
  }
}
