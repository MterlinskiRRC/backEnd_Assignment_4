import { UserRole } from "../types/auth";

export interface AuthorizationOptions {
  hasRole?: UserRole[];
  roles?: UserRole[];
  allowSameUser?: boolean;
}