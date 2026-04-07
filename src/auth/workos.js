import dotenv from "dotenv";
import path from "path";
import crypto from "node:crypto";
import { shell } from "electron";
import { WorkOS } from "@workos-inc/node";
import { setSession, setCodeVerifier, getCodeVerifier } from "./store.js";

dotenv.config({ path: path.join(__dirname, "../../.env") });

let workosClient = null;
const redirectUri = "nexthire://callback";

function getWorkOSClient() {
  if (!workosClient) {
    const apiKey = process.env.WORKOS_API_KEY;
    if (!apiKey) throw new Error("WORKOS_API_KEY is missing in the .env file");
    workosClient = new WorkOS(apiKey);
  }
  return workosClient;
}

function getClientId() {
  const clientId = process.env.WORKOS_CLIENT_ID;
  if (!clientId)
    throw new Error("WORKOS_CLIENT_ID is missing in the .env file");
  return clientId;
}

// BULLETPROOF FIX: Strict RFC 7636 compliant Base64URL encoder
function base64URLEncode(buffer) {
  return buffer
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=/g, ""); // Explicitly strip all padding
}

export async function initiateLogin() {
  const clientId = getClientId();
  const workos = getWorkOSClient();

  // 1. Generate strictly compliant PKCE Verifier
  const verifierBuffer = crypto.randomBytes(32);
  const verifier = base64URLEncode(verifierBuffer);

  setCodeVerifier(verifier);

  // 2. Generate strictly compliant PKCE Challenge
  const challengeBuffer = crypto.createHash("sha256").update(verifier).digest();
  const codeChallenge = base64URLEncode(challengeBuffer);

  // 3. Generate AuthKit URL (CRITICAL FIX: Use camelCase for SDK)
  const authorizationUrl = workos.userManagement.getAuthorizationUrl({
    provider: "authkit",
    clientId,
    redirectUri,
    codeChallenge: codeChallenge, // CHANGED from code_challenge
    codeChallengeMethod: "S256", // CHANGED from code_challenge_method
  });

  // 4. Open in system's default browser
  await shell.openExternal(authorizationUrl);
}

export async function handleAuthCallback(url) {
  const clientId = getClientId();
  const workos = getWorkOSClient();

  const urlObj = new URL(url);
  const code = urlObj.searchParams.get("code");
  const error = urlObj.searchParams.get("error");

  if (error)
    throw new Error(
      urlObj.searchParams.get("error_description") || "Auth failed",
    );
  if (!code) throw new Error("No authorization code found");

  const savedVerifier = getCodeVerifier();
  if (!savedVerifier)
    throw new Error("Security verifier lost. Please try logging in again.");

  // 5. Exchange code for token securely using the stored verifier
  const response = await workos.userManagement.authenticateWithCode({
    clientId,
    code,
    codeVerifier: savedVerifier,
  });

  // 6. Save to secure storage
  setSession({
    accessToken: response.access_token,
    refreshToken: response.refresh_token,
    user: response.user,
  });

  return response.user;
}
