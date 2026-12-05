import { describe, expect, test } from "bun:test";

import { signUpSchema } from "./schemas";

const valid = { name: "Ada", email: "a@example.com", password: "password123" };

describe("signUpSchema", () => {
  test("accepts valid input", () => {
    expect(signUpSchema.safeParse(valid).success).toBe(true);
  });
  test("rejects bad email", () => {
    expect(signUpSchema.safeParse({ ...valid, email: "nope" }).success).toBe(
      false,
    );
  });
  test("enforces 8-64 password length", () => {
    expect(
      signUpSchema.safeParse({ ...valid, password: "a".repeat(7) }).success,
    ).toBe(false);
    expect(
      signUpSchema.safeParse({ ...valid, password: "a".repeat(8) }).success,
    ).toBe(true);
    expect(
      signUpSchema.safeParse({ ...valid, password: "a".repeat(64) }).success,
    ).toBe(true);
    expect(
      signUpSchema.safeParse({ ...valid, password: "a".repeat(65) }).success,
    ).toBe(false);
  });
  test("requires a name", () => {
    expect(signUpSchema.safeParse({ ...valid, name: " " }).success).toBe(false);
  });
});
