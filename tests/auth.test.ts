import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { forgotPasswordSchema, passwordFitsBcrypt, resetPasswordSchema, signInSchema, signUpSchema } from "../lib/auth-validation";
import { getPostSignInDestination } from "../lib/auth-redirect";
import { hashPassword, verifyPassword } from "../lib/password";
import { createPasswordResetToken, hashPasswordResetToken } from "../lib/password-reset";

describe("post sign-in destination", () => {
  it("sends admins to the dashboard and customers to the storefront by default", () => {
    assert.equal(getPostSignInDestination(null, true), "/admin");
    assert.equal(getPostSignInDestination(null, false), "/");
  });

  it("preserves safe callbacks and prevents customers from entering admin routes", () => {
    assert.equal(getPostSignInDestination("/cart", false), "/cart");
    assert.equal(getPostSignInDestination("/admin/products", true), "/admin/products");
    assert.equal(getPostSignInDestination("/admin?tab=products", false), "/");
    assert.equal(getPostSignInDestination("//example.com", true), "/admin");
  });
});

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

  it("validates reset requests and reset credentials", () => {
    assert.equal(forgotPasswordSchema.parse({ email: " USER@example.com " }).email, "user@example.com");
    assert.equal(resetPasswordSchema.safeParse({ token: "bad-token", password: "long-enough" }).success, false);
    assert.equal(resetPasswordSchema.safeParse({ token: "a".repeat(43), password: "short" }).success, false);
    assert.equal(resetPasswordSchema.safeParse({ token: "a".repeat(43), password: "new-passphrase" }).success, true);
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

  it("creates random URL-safe reset tokens and a deterministic hash", () => {
    const first = createPasswordResetToken();
    const second = createPasswordResetToken();

    assert.match(first.token, /^[A-Za-z0-9_-]{43}$/);
    assert.notEqual(first.token, second.token);
    assert.notEqual(first.token, first.tokenHash);
    assert.equal(hashPasswordResetToken(first.token), first.tokenHash);
  });
});