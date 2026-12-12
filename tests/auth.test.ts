import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { passwordFitsBcrypt, signInSchema, signUpSchema } from "../lib/auth-validation";
import { hashPassword, verifyPassword } from "../lib/password";

describe("account input validation", () => {
  it("normalizes email addresses before account lookup", () => {
    const parsed = signInSchema.parse({ email: "  LUNA@example.com ", password: "secure-passphrase" });
    assert.equal(parsed.email, "luna@example.com");
  });

  it("rejects malformed email and short registration passwords", () => {
    assert.equal(signUpSchema.safeParse({ name: "Luna", email: "not-an-email", password: "long-enough" }).success, false);
    assert.equal(signUpSchema.safeParse({ name: "Luna", email: "luna@example.com", password: "short" }).success, false);
  });

  it("enforces bcrypt's 72-byte input limit", () => {
    assert.equal(passwordFitsBcrypt("a".repeat(72)), true);
    assert.equal(passwordFitsBcrypt("💍".repeat(19)), false);
  });
});

describe("password hashing", () => {
  it("stores a one-way hash and rejects an incorrect password", async () => {
    const password = "LunaSecurePassphrase!";
    const passwordHash = await hashPassword(password);

    assert.notEqual(passwordHash, password);
    assert.equal(await verifyPassword(password, passwordHash), true);
    assert.equal(await verifyPassword("incorrect-password", passwordHash), false);
  });

  it("fails closed for malformed stored hashes", async () => {
    assert.equal(await verifyPassword("password", "not-a-bcrypt-hash"), false);
  });
});