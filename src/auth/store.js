import Store from "electron-store";

const store = new Store({
  name: "nexthire-session",
  encryptionKey: "nexthire-secure-key-2026",
});

export function setSession(sessionData) {
  store.set("session", sessionData);
}

export function getSession() {
  return store.get("session");
}

export function getUserProfile() {
  return store.get("session.user") || null;
}

export function clearSession() {
  store.delete("session");
}

// --- NEW: Add these to persist the PKCE verifier ---
export function setCodeVerifier(verifier) {
  store.set("pkce_verifier", verifier);
}

export function getCodeVerifier() {
  return store.get("pkce_verifier");
}
