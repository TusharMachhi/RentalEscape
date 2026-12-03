import test from "node:test";
import assert from "node:assert/strict";
import { registerSchema } from "../utils/validations/schemas/user/userSchema.js";
import { changePasswordSchema, resetPasswordSchema } from "../utils/validations/schemas/authSchema.js";

test("public registration cannot set an account role", () => {
  const parsed = registerSchema.parse({ body: {
    userName: "Escape Guest",
    email: "guest@example.com",
    password: "SafePass123!",
    role: "admin",
  } });
  assert.equal(parsed.body.role, undefined);
});

test("password endpoints enforce password length and confirmation inputs", () => {
  assert.equal(changePasswordSchema.safeParse({ body: { currentPassword: "current-pass", newPassword: "short" } }).success, false);
  assert.equal(resetPasswordSchema.safeParse({ body: { email: "person@example.com", token: "short", newPassword: "valid-password" } }).success, false);
});
