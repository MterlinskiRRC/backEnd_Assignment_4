import "dotenv/config";
import {
  App,
  applicationDefault,
  cert,
  getApps,
  initializeApp
} from "firebase-admin/app";
import { Auth, DecodedIdToken, getAuth } from "firebase-admin/auth";
import { UserRole } from "../api/v1/types/auth";

type ServiceAccountConfig = {
  projectId: string;
  clientEmail: string;
  privateKey: string;
};

type RawServiceAccountConfig = Partial<ServiceAccountConfig> & {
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

function getServiceAccountFromEnv(): ServiceAccountConfig | null {
  const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;

  if (serviceAccountJson) {
    const parsed = JSON.parse(serviceAccountJson) as RawServiceAccountConfig;

    const projectId = parsed.projectId ?? parsed.project_id;
    const clientEmail = parsed.clientEmail ?? parsed.client_email;
    const privateKey = parsed.privateKey ?? parsed.private_key;

    if (projectId && clientEmail && privateKey) {
      return {
        projectId,
        clientEmail,
        privateKey: privateKey.replace(/\\n/g, "\n")
      };
    }
  }

  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");

  if (projectId && clientEmail && privateKey) {
    return { projectId, clientEmail, privateKey };
  }

  return null;
}

export function isFirebaseAdminConfigured(): boolean {
  return Boolean(
    getServiceAccountFromEnv() || process.env.GOOGLE_APPLICATION_CREDENTIALS
  );
}

function getFirebaseApp(): App {
  const existingApp = getApps()[0];
  if (existingApp) {
    return existingApp;
  }

  const serviceAccount = getServiceAccountFromEnv();

  if (serviceAccount) {
    return initializeApp({
      credential: cert(serviceAccount)
    });
  }

  if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    return initializeApp({
      credential: applicationDefault()
    });
  }

  throw new Error("Firebase Admin is not configured");
}

export function getFirebaseAdminAuth(): Auth {
  return getAuth(getFirebaseApp());
}

export function getRoleFromDecodedToken(decodedToken: DecodedIdToken): UserRole | null {
  return (
    parseRole(decodedToken.role) ??
    parseRole(decodedToken["https://hasura.io/jwt/claims"]?.["x-hasura-default-role"]) ??
    (decodedToken.admin === true ? "admin" : null)
  );
}