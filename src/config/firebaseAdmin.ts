import "dotenv/config";
import {
  initializeApp,
  cert,
  getApps,
  ServiceAccount
} from "firebase-admin/app";
import { getAuth, Auth, DecodedIdToken } from "firebase-admin/auth";
import { getFirestore, Firestore } from "firebase-admin/firestore";
import serviceAccount from "./service_account.json";
import { UserRole, VALID_USER_ROLES } from "../api/v1/types/auth";

// Convert unknown role values into known application roles.
function parseRole(value: unknown): UserRole | null {
  if (typeof value !== "string") {
    return null;
  }

  return VALID_USER_ROLES.find((role) => role === value) ?? null;
}

const app = getApps()[0] ?? initializeApp({
    credential: cert(serviceAccount as ServiceAccount)
});

const auth: Auth = getAuth(app);
const db: Firestore = getFirestore(app);

export { auth, db };

// Check whether Firebase Admin credentials are available.
export function isFirebaseAdminConfigured(): boolean {
    return true;
}

// Get Firebase Auth instance.
export function getFirebaseAdminAuth(): Auth {
    return auth;
}

// Get Firestore instance.
export function getFirebaseAdminDb(): Firestore {
    return db;
}

// Read role from token custom claims.
export function getRoleFromDecodedToken(decodedToken: DecodedIdToken): UserRole | null {
    return (
        parseRole(decodedToken.role) ??
        parseRole(decodedToken["https://hasura.io/jwt/claims"]?.["x-hasura-default-role"]) ??
        (decodedToken.admin === true ? "admin" : null)
    );
}

// Set or update role claim for a user by email.
export async function setFirebaseUserRole(email: string, role: string): Promise<string> {
    const parsedRole = parseRole(role);

    if (!email || !parsedRole) {
        throw new Error(
            `Usage: npm run firebase:set-role -- <email> <${VALID_USER_ROLES.join("|")}>`
        );
    }

    const firebaseAuth = getFirebaseAdminAuth();
    const user = await firebaseAuth.getUserByEmail(email);

    await firebaseAuth.setCustomUserClaims(user.uid, {
        ...(user.customClaims ?? {}),
        role: parsedRole
    });

    return user.uid;
}