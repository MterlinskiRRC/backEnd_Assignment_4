import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import {
    initializeApp,
    cert,
    getApps,
    App,
    ServiceAccount
} from "firebase-admin/app";
import { getAuth, Auth, DecodedIdToken } from "firebase-admin/auth";
import { getFirestore, Firestore } from "firebase-admin/firestore";
import { UserRole } from "../api/v1/types/auth";

type RawServiceAccount = Partial<ServiceAccount> & {
    project_id?: string;
    client_email?: string;
    private_key?: string;
};

const validRoles: UserRole[] = ["officer", "manager", "admin"];

function parseRole(value: unknown): UserRole | null {
    if (typeof value !== "string") {
        return null;
    }

    return validRoles.find((role) => role === value) ?? null;
}

function resolveServiceAccountPath(): string | null {
    const envPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;
    if (envPath && fs.existsSync(envPath)) {
        return envPath;
    }

    const localPath = path.resolve(process.cwd(), "src/config/service_account.json");
    if (fs.existsSync(localPath)) {
        return localPath;
    }

    return null;
}

function loadServiceAccount(): ServiceAccount | null {
    const inlineJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;

    if (inlineJson) {
        const parsed = JSON.parse(inlineJson) as RawServiceAccount;

        return {
            projectId: parsed.projectId ?? parsed.project_id,
            clientEmail: parsed.clientEmail ?? parsed.client_email,
            privateKey: (parsed.privateKey ?? parsed.private_key ?? "").replace(/\\n/g, "\n")
        };
    }

    const serviceAccountPath = resolveServiceAccountPath();
    if (!serviceAccountPath) {
        return null;
    }

    const parsed = JSON.parse(
        fs.readFileSync(serviceAccountPath, "utf8")
    ) as RawServiceAccount;

    return {
        projectId: parsed.projectId ?? parsed.project_id,
        clientEmail: parsed.clientEmail ?? parsed.client_email,
        privateKey: (parsed.privateKey ?? parsed.private_key ?? "").replace(/\\n/g, "\n")
    };
}

const serviceAccount = loadServiceAccount();
const firebaseConfigured = Boolean(
    serviceAccount?.projectId &&
        serviceAccount.clientEmail &&
        serviceAccount.privateKey
);

let firebaseApp: App | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;

if (firebaseConfigured) {
    firebaseApp =
        getApps()[0] ??
        initializeApp({
            credential: cert(serviceAccount as ServiceAccount)
        });

    auth = getAuth(firebaseApp);
    db = getFirestore(firebaseApp);
}

export { auth, db };

export function isFirebaseAdminConfigured(): boolean {
    return firebaseConfigured;
}

export function getFirebaseAdminAuth(): Auth {
    if (!auth) {
        throw new Error("Firebase Admin is not configured");
    }

    return auth;
}

export function getFirebaseAdminDb(): Firestore {
    if (!db) {
        throw new Error("Firebase Admin is not configured");
    }

    return db;
}

export function getRoleFromDecodedToken(decodedToken: DecodedIdToken): UserRole | null {
    return (
        parseRole(decodedToken.role) ??
        parseRole(decodedToken["https://hasura.io/jwt/claims"]?.["x-hasura-default-role"]) ??
        (decodedToken.admin === true ? "admin" : null)
    );
}