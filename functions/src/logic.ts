import { FieldValue, Firestore } from "firebase-admin/firestore";
import { HttpsError } from "firebase-functions/v2/https";
import { normalize, skeleton, validateUsername } from "./username";

export type CallerAuth = { uid: string; token: { email_verified?: boolean; email?: string } } | undefined;
export type Check = { available: boolean; reason?: "format" | "reserved" | "taken" | "similar"; message?: string };

const TAKEN = "That name is already taken.";
const SIMILAR = "That name is too close to an existing name. Try another one.";

/** Public: tells the sign-up page whether a name can be claimed. Nothing is reserved here. */
export async function checkUsernameLogic(db: Firestore, data: unknown): Promise<Check> {
  const name = normalize((data as { username?: unknown } | null)?.username);
  const v = validateUsername(name);
  if (!v.ok) return { available: false, reason: v.code, message: v.message };

  const [owner, similar] = await Promise.all([
    db.doc(`usernames/${name}`).get(),
    db.doc(`skeletons/${skeleton(name)}`).get(),
  ]);
  if (owner.exists) return { available: false, reason: "taken", message: TAKEN };
  if (similar.exists) return { available: false, reason: "similar", message: SIMILAR };
  return { available: true };
}

/** Signed-in, email-verified users only. Reserves a name for the caller inside one transaction. */
export async function claimUsernameLogic(db: Firestore, auth: CallerAuth, data: unknown): Promise<{ username: string }> {
  if (!auth) throw new HttpsError("unauthenticated", "Sign in first.");
  if (auth.token.email_verified !== true) throw new HttpsError("failed-precondition", "Verify your email before claiming a name.");

  const name = normalize((data as { username?: unknown } | null)?.username);
  const v = validateUsername(name);
  if (!v.ok) throw new HttpsError("invalid-argument", v.message);

  const accountRef = db.doc(`accounts/${auth.uid}`);
  const nameRef = db.doc(`usernames/${name}`);
  const skeletonRef = db.doc(`skeletons/${skeleton(name)}`);

  await db.runTransaction(async (tx) => {
    const [account, owner, similar] = await Promise.all([tx.get(accountRef), tx.get(nameRef), tx.get(skeletonRef)]);

    const current = account.get("username");
    if (current === name) return; // Safe to retry: the caller already owns this name.
    if (typeof current === "string") throw new HttpsError("already-exists", "This account already has a username.");
    if (owner.exists) throw new HttpsError("already-exists", TAKEN);
    if (similar.exists) throw new HttpsError("already-exists", SIMILAR);

    tx.create(nameRef, { uid: auth.uid, createdAt: FieldValue.serverTimestamp() });
    tx.create(skeletonRef, { username: name, uid: auth.uid });
    tx.set(accountRef, { username: name, email: auth.token.email ?? null, createdAt: FieldValue.serverTimestamp() }, { merge: true });
  });

  return { username: name };
}

/** Returns the caller's own username, or null if they have not claimed one yet. */
export async function getMyAccountLogic(db: Firestore, auth: CallerAuth): Promise<{ username: string | null }> {
  if (!auth) throw new HttpsError("unauthenticated", "Sign in first.");
  const snap = await db.doc(`accounts/${auth.uid}`).get();
  const username = snap.get("username");
  return { username: typeof username === "string" ? username : null };
}