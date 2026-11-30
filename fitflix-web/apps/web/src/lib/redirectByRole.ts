import { UserRole } from "@fitflix/api-client";

export function getRedirectUrlByRole(role: UserRole): string {
  switch (role) {
    case UserRole.CONSUMER:
      return "/dashboard";
    case UserRole.STUDIO_STAFF:
      return "/studio/dashboard";
    case UserRole.ADMIN:
      return "/dashboard";
    default:
      return "/login";
  }
}
