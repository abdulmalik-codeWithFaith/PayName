import { httpsCallable } from "firebase/functions";
import { functions } from "./firebase";

export type NameCheck = { available: boolean; reason?: string; message?: string };

// Quick check before calling the server. The server repeats this and also checks reserved and look-alike names.
const FORMAT = /^[a-z0-9]+(?:_[a-z0-9]+)*$/;
export function usernameProblem(name: string): string {
  if (name.length < 3 || name.length > 20 || !FORMAT.test(name)) {
    return "Use 3 to 20 letters or numbers. Single underscores are allowed in the middle.";
  }
  return "";
}

const call = <In, Out>(name: string, data?: In) => httpsCallable<In, Out>(functions(), name)(data).then((r) => r.data);

export const checkUsername = (username: string) => call<{ username: string }, NameCheck>("checkUsername", { username });
export const claimUsername = (username: string) => call<{ username: string }, { username: string }>("claimUsername", { username });
export const getMyUsername = () => call<undefined, { username: string | null }>("getMyAccount").then((r) => r.username);

/** Turns a Firebase error into a message a person can act on. */
export function friendlyError(err: unknown): string {
  const e = err as { code?: string; message?: string };
  switch (e?.code) {
    case "auth/email-already-in-use": return "That email already has an account. Try signing in instead.";
    case "auth/invalid-email": return "Enter a valid email address.";
    case "auth/weak-password": return "Choose a stronger password with at least 8 characters.";
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found": return "The email or password is incorrect.";
    case "auth/too-many-requests": return "Too many attempts. Wait a few minutes and try again.";
    case "auth/network-request-failed":
    case "functions/unavailable": return "Could not reach the server. Check your connection and try again.";
    case "functions/invalid-argument":
    case "functions/already-exists":
    case "functions/failed-precondition":
    case "functions/unauthenticated": return e.message || "That did not work. Please try again.";
    default: return "Something went wrong. Please try again.";
  }
}

// Remembers the chosen name if the person leaves to open the verification email.
const KEY = "payname.pendingUsername";
export const readPending = () => { try { return sessionStorage.getItem(KEY) ?? ""; } catch { return ""; } };
export const savePending = (name: string) => { try { sessionStorage.setItem(KEY, name); } catch { /* storage blocked */ } };
export const clearPending = () => { try { sessionStorage.removeItem(KEY); } catch { /* storage blocked */ } };