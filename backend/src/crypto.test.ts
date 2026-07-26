import { describe, expect, it } from "vitest";
import { encryptSecret, decryptSecret } from "./lib/crypto.js";

describe("crypto secrets", () => {
  it("encrypts and decrypts api keys", () => {
    process.env.ENCRYPTION_KEY = "0123456789abcdef0123456789abcdef";
    const plain = "sk-test-key-1234567890";
    const enc = encryptSecret(plain);
    expect(decryptSecret(enc)).toBe(plain);
  });
});
