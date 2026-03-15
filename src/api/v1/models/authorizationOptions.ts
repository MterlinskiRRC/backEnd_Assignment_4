import { UserRole } from "../types/auth";

export interface AuthorizationOptions {
  hasRole: UserRole[];
  allowSameUser?: boolean;
}