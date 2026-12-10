import assert from "node:assert/strict";
import { test } from "node:test";
import { checkUsernameLogic, claimUsernameLogic, getMyAccountLogic } from "./logic";
import { FakeDb } from "./fakeDb";
import { skeleton } from "./username";

const user = (uid: string, verified = true) => ({ uid, token: { email_verified: verified, email: `${uid}@example.com` } });
const code = (e: unknown) => (e as { code?: string }).code;
const rejectsWith = (p: Promise<unknown>, c: string) =>
  assert.rejects(p, (e) => { assert.equal(code(e), c); return true; });

test("claim: needs sign-in and a verified email", async () => {
  const db = new FakeDb();
  await rejectsWith(claimUsernameLogic(db.asFirestore(), undefined, { username: "abdul" }), "unauthenticated");
  await rejectsWith(claimUsernameLogic(db.asFirestore(), user("u1", false), { username: "abdul" }), "failed-precondition");
  assert.equal(db.docs.size, 0);
});

test("claim: rejects invalid, reserved and missing names", async () => {
  const db = new FakeDb();
  for (const n of ["ab", "Bad Name", "admin", "adm1n", undefined, 42]) {
    await rejectsWith(claimUsernameLogic(db.asFirestore(), user("u1"), { username: n }), "invalid-argument");
  }
  await rejectsWith(claimUsernameLogic(db.asFirestore(), user("u1"), null), "invalid-argument");
  assert.equal(db.docs.size, 0);
});

test("claim: success writes the name, the skeleton and the account", async () => {
  const db = new FakeDb();
  const r = await claimUsernameLogic(db.asFirestore(), user("u1"), { username: "  AbdulMalik " });
  assert.deepEqual(r, { username: "abdulmalik" });
  assert.equal(db.docs.get("usernames/abdulmalik")?.d.uid, "u1");
  assert.equal(db.docs.get(`skeletons/${skeleton("abdulmalik")}`)?.d.username, "abdulmalik");
  assert.equal(db.docs.get("accounts/u1")?.d.username, "abdulmalik");
  assert.equal(db.docs.get("accounts/u1")?.d.email, "u1@example.com");
});

test("claim: retrying the same name is safe, a second different name is refused", async () => {
  const db = new FakeDb();
  await claimUsernameLogic(db.asFirestore(), user("u1"), { username: "abdul" });
  const commits = db.commits;
  assert.deepEqual(await claimUsernameLogic(db.asFirestore(), user("u1"), { username: "abdul" }), { username: "abdul" });
  assert.equal(db.commits, commits);
  await rejectsWith(claimUsernameLogic(db.asFirestore(), user("u1"), { username: "other" }), "already-exists");
  assert.ok(!db.docs.has("usernames/other"));
});

test("claim: another user cannot take the same name or a look-alike", async () => {
  const db = new FakeDb();
  await claimUsernameLogic(db.asFirestore(), user("u1"), { username: "abdulmalik" });
  for (const n of ["abdulmalik", "abdu1malik", "abdul_malik", "abduImalik".toLowerCase()]) {
    await rejectsWith(claimUsernameLogic(db.asFirestore(), user("u2"), { username: n }), "already-exists");
  }
  assert.ok(!db.docs.has("accounts/u2"));
});

test("claim: two people racing for one name, exactly one wins", async () => {
  const db = new FakeDb();
  const results = await Promise.allSettled(
    ["u1", "u2", "u3", "u4"].map((u) => claimUsernameLogic(db.asFirestore(), user(u), { username: "racer" })),
  );
  assert.equal(results.filter((r) => r.status === "fulfilled").length, 1);
  for (const r of results) if (r.status === "rejected") assert.equal(code(r.reason), "already-exists");
  const owner = db.docs.get("usernames/racer")?.d.uid;
  assert.equal(db.docs.get(`accounts/${owner}`)?.d.username, "racer");
  assert.equal([...db.docs.keys()].filter((k) => k.startsWith("accounts/")).length, 1);
});

test("claim: two look-alike names racing, exactly one wins", async () => {
  const db = new FakeDb();
  const results = await Promise.allSettled([
    claimUsernameLogic(db.asFirestore(), user("u1"), { username: "j0hn" }),
    claimUsernameLogic(db.asFirestore(), user("u2"), { username: "john" }),
  ]);
  assert.equal(results.filter((r) => r.status === "fulfilled").length, 1);
});

test("check: reports available, taken, similar, reserved and bad format", async () => {
  const db = new FakeDb();
  await claimUsernameLogic(db.asFirestore(), user("u1"), { username: "abdulmalik" });
  const c = (username: unknown) => checkUsernameLogic(db.asFirestore(), { username });
  assert.deepEqual(await c("freshname"), { available: true });
  assert.equal((await c("abdulmalik")).reason, "taken");
  assert.equal((await c("abdu1malik")).reason, "similar");
  assert.equal((await c("admin")).reason, "reserved");
  assert.equal((await c("a")).reason, "format");
  assert.equal((await checkUsernameLogic(db.asFirestore(), undefined)).reason, "format");
  assert.equal(db.docs.size, 3); // checking reserves nothing
});

test("getMyAccount: own username or null, and needs sign-in", async () => {
  const db = new FakeDb();
  assert.deepEqual(await getMyAccountLogic(db.asFirestore(), user("u1")), { username: null });
  await claimUsernameLogic(db.asFirestore(), user("u1"), { username: "abdul" });
  assert.deepEqual(await getMyAccountLogic(db.asFirestore(), user("u1")), { username: "abdul" });
  assert.deepEqual(await getMyAccountLogic(db.asFirestore(), user("u2")), { username: null });
  await rejectsWith(getMyAccountLogic(db.asFirestore(), undefined), "unauthenticated");
});