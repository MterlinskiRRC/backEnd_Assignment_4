export const VALID_USER_ROLES = ["officer", "manager", "admin"] as const;

export type UserRole = (typeof VALID_USER_ROLES)[number];

export interface AuthUser {
  uid: string;
  email: string;
  role: UserRole;
}

export type RoleLike = UserRole | "user";
