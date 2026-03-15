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

type ImportedServiceAccount = Partial<ServiceAccount> & {
  project_id?: string;
  client_email?: string;
  private_key?: string;
};

// Convert unknown role values into known application roles.
function parseRole(value: unknown): UserRole | null {
  if (typeof value !== "string") {
    return null;
  }

  return VALID_USER_ROLES.find((role) => role === value) ?? null;
}

// Normalize incoming service account object keys.
function normalizeServiceAccount(parsed: ImportedServiceAccount): ServiceAccount | null {
    const projectId = parsed.projectId ?? parsed.project_id;
    const clientEmail = parsed.clientEmail ?? parsed.client_email;
    const privateKey = (parsed.privateKey ?? parsed.private_key ?? "").replace(/\n/g, "\n");

    if (!projectId || !clientEmail || !privateKey) {
        return null;
    }

    return { projectId, clientEmail, privateKey };
}

const normalizedServiceAccount = normalizeServiceAccount(
    serviceAccount as ImportedServiceAccount
);

const isConfigured = normalizedServiceAccount !== null;

if (isConfigured && getApps().length === 0) {
    initializeApp({
        credential: cert(normalizedServiceAccount as ServiceAccount)
    });
}

const auth: Auth | null = isConfigured ? getAuth() : null;
const db: Firestore | null = isConfigured ? getFirestore() : null;

export { auth, db };

// Check whether Firebase Admin credentials are available.
export function isFirebaseAdminConfigured(): boolean {
        return isConfigured;
}

// Get Firebase Auth instance.
export function getFirebaseAdminAuth(): Auth {
    if (!auth) {
        throw new Error("Firebase Admin is not configured");
    }

    return auth;
}

// Get Firestore instance.
export function getFirebaseAdminDb(): Firestore {
    if (!db) {
        throw new Error("Firebase Admin is not configured");
    }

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