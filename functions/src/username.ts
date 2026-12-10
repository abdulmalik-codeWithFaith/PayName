// Username rules. Keep app/_lib/account.ts (the browser copy of the format check) in step with this file.

export const MIN_LENGTH = 3;
export const MAX_LENGTH = 20;

// Lowercase letters and digits, with single underscores allowed only between them.
const FORMAT = /^[a-z0-9]+(?:_[a-z0-9]+)*$/;

const RESERVED_WORDS = [
  "admin", "administrator", "support", "help", "official", "staff", "team", "security", "moderator", "root", "system",
  "payname", "paynameapp", "wallet", "wallets", "payment", "payments", "api", "app", "dashboard", "signin", "signup",
  "login", "logout", "register", "pay", "profile", "settings", "verify", "null", "undefined",
  "tether", "usdt", "usdc", "bitcoin", "btc", "ethereum", "eth", "binance", "bnb", "bybit", "ton", "tonkeeper",
  "trustwallet", "metamask", "coinbase", "tron", "solana",
];

/** Collapses look-alike characters so "adm1n", "admln" and "ad_min" all map to the same key. */
export function skeleton(name: string): string {
  return name
    .replace(/_/g, "")
    .replace(/rn/g, "m")
    .replace(/vv/g, "w")
    .replace(/0/g, "o")
    .replace(/[1il]/g, "l")
    .replace(/5/g, "s")
    .replace(/8/g, "b");
}

const RESERVED_SKELETONS = new Set(RESERVED_WORDS.map(skeleton));

export function normalize(raw: unknown): string {
  return typeof raw === "string" ? raw.trim().toLowerCase() : "";
}

export type Validation = { ok: true } | { ok: false; code: "format" | "reserved"; message: string };

export function validateUsername(name: string): Validation {
  if (name.length < MIN_LENGTH || name.length > MAX_LENGTH || !FORMAT.test(name)) {
    return {
      ok: false,
      code: "format",
      message: "Use 3 to 20 letters or numbers. Single underscores are allowed in the middle.",
    };
  }
  if (RESERVED_SKELETONS.has(skeleton(name))) {
    return { ok: false, code: "reserved", message: "That name is reserved. Try another one." };
  }
  return { ok: true };
}