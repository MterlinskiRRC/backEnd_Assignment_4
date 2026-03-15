export const VALID_USER_ROLES = ["officer", "manager", "admin"] as const;

export type UserRole = (typeof VALID_USER_ROLES)[number];

export interface AuthUser {
  uid: string;
  email: string;
  role: UserRole;
}

export const MOCK_USERS = {
  officer: {
    email: "officer@pixell-river.com",
    password: "password123",
    idToken: "officer-token-abc123",
    localId: "officer-uid-001"
  },
  manager: {
    email: "manager@pixell-river.com",
    password: "password123",
    idToken: "manager-token-def456",
    localId: "manager-uid-002"
  },
  admin: {
    email: "admin@pixell-river.com",
    password: "password123",
    idToken: "admin-token-ghi789",
    localId: "admin-uid-003"
  }
} as const;
