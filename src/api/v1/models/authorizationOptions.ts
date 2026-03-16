import { UserRole } from "../types/auth";

// Input options for the authorize middleware.
export interface AuthorizationOptions {
  hasRole: UserRole[];
  allowSameUser?: boolean;
}