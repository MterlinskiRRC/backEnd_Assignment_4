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
import { UserRole, VALID_USER_ROLES } from "../api/v1/types/auth";

type RawServiceAccount = Partial<ServiceAccount> & {
    project_id?: string;
    client_email?: string;
    private_key?: string;
};

type FirebaseContext = {
    app: App;
    auth: Auth;
    db: Firestore;
};

function parseRole(value: unknown): UserRole | null {
    if (typeof value !== "string") {
        return null;
    }

    return VALID_USER_ROLES.find((role) => role === value) ?? null;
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

function normalizeServiceAccount(parsed: RawServiceAccount): ServiceAccount | null {
    const projectId = parsed.projectId ?? parsed.project_id;
    const clientEmail = parsed.clientEmail ?? parsed.client_email;
    const privateKey = (parsed.privateKey ?? parsed.private_key ?? "").replace(/\\n/g, "\n");

    if (!projectId || !clientEmail || !privateKey) {
        return null;
    }

    return {
        projectId,
        clientEmail,
        privateKey
    };
}

function loadServiceAccount(): ServiceAccount | null {
    const inlineJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;

    if (inlineJson) {
        const parsed = JSON.parse(inlineJson) as RawServiceAccount;
        return normalizeServiceAccount(parsed);
    }

    const serviceAccountPath = resolveServiceAccountPath();
    if (!serviceAccountPath) {
        return null;
    }

    const parsed = JSON.parse(
        fs.readFileSync(serviceAccountPath, "utf8")
    ) as RawServiceAccount;

    return normalizeServiceAccount(parsed);
}

function createFirebaseContext(): FirebaseContext | null {
    const serviceAccount = loadServiceAccount();
    if (!serviceAccount) {
        return null;
    }

    const app = getApps()[0] ?? initializeApp({
        credential: cert(serviceAccount)
    });

    return {
        app,
        auth: getAuth(app),
        db: getFirestore(app)
    };
}

let firebaseContext: FirebaseContext | null | undefined;

function getFirebaseContext(): FirebaseContext | null {
    if (firebaseContext === undefined) {
        firebaseContext = createFirebaseContext();
    }

    return firebaseContext;
}

const context = getFirebaseContext();
const auth = context?.auth ?? null;
const db = context?.db ?? null;

export { auth, db };

export function isFirebaseAdminConfigured(): boolean {
    return getFirebaseContext() !== null;
}

export function getFirebaseAdminAuth(): Auth {
    const currentContext = getFirebaseContext();
    if (!currentContext) {
        throw new Error("Firebase Admin is not configured");
    }

    return currentContext.auth;
}

export function getFirebaseAdminDb(): Firestore {
    const currentContext = getFirebaseContext();
    if (!currentContext) {
        throw new Error("Firebase Admin is not configured");
    }

    return currentContext.db;
}

export function getRoleFromDecodedToken(decodedToken: DecodedIdToken): UserRole | null {
    return (
        parseRole(decodedToken.role) ??
        parseRole(decodedToken["https://hasura.io/jwt/claims"]?.["x-hasura-default-role"]) ??
        (decodedToken.admin === true ? "admin" : null)
    );
}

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