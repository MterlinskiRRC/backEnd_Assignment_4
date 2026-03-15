export const VALID_USER_ROLES = ["officer", "manager", "admin"] as const;

export type UserRole = (typeof VALID_USER_ROLES)[number];

export interface AuthUser {
  uid: string;
  email: string;
  role: UserRole;
}

export function isUserRole(role: unknown): role is UserRole {
  return typeof role === "string" && VALID_USER_ROLES.includes(role as UserRole);
}

export function hasRequiredRole(
  role: unknown,
  allowedRoles: readonly UserRole[]
): role is UserRole {
  return isUserRole(role) && allowedRoles.includes(role);
}
