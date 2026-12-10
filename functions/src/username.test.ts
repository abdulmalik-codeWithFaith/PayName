import assert from "node:assert/strict";
import { test } from "node:test";
import { normalize, skeleton, validateUsername } from "./username";

const ok = (n: string) => validateUsername(n).ok;

test("accepts normal names", () => {
  for (const n of ["abdulmalik", "ab1", "a_b", "user_123", "a".repeat(20)]) assert.ok(ok(n), n);
});

test("rejects bad formats", () => {
  for (const n of ["", "ab", "a".repeat(21), "_ab", "ab_", "a__b", "ab-c", "Ab", "ab c", "ab.c", "أحمد"]) assert.ok(!ok(n), n);
});

test("rejects reserved names and look-alikes", () => {
  for (const n of ["admin", "adm1n", "adm_in", "support", "supp0rt", "tether", "teth3r".replace("3", "e"), "b1nance", "binance", "payname", "paynarne"]) {
    assert.ok(!ok(n), n);
  }
});

test("does not block ordinary names that merely contain reserved words", () => {
  for (const n of ["adminfan", "tonyx", "mybybit"]) assert.ok(ok(n), n);
});

test("look-alike names share a skeleton", () => {
  assert.equal(skeleton("abdulmalik"), skeleton("abdu1malik"));
  assert.equal(skeleton("abdulmalik"), skeleton("abdul_malik"));
  assert.equal(skeleton("john"), skeleton("j0hn"));
  assert.notEqual(skeleton("john"), skeleton("jon"));
});

test("normalize trims, lowercases and handles non-strings", () => {
  assert.equal(normalize("  AbDul "), "abdul");
  assert.equal(normalize(undefined), "");
  assert.equal(normalize(42), "");
});