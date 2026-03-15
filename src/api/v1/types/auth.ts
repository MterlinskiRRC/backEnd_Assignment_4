// Allowed roles in this API.
export const VALID_USER_ROLES = ["officer", "manager", "admin"] as const;

export type UserRole = (typeof VALID_USER_ROLES)[number];

export interface AuthUser {
  uid: string;
  email: string;
  role: UserRole;
}

// Type guard for unknown role input.
export function isUserRole(role: unknown): role is UserRole {
  return typeof role === "string" && VALID_USER_ROLES.includes(role as UserRole);
}

// Check whether the user's role is accepted for a route.
export function hasRequiredRole(
  role: unknown,
  allowedRoles: readonly UserRole[]
): role is UserRole {
  return isUserRole(role) && allowedRoles.includes(role);
}
