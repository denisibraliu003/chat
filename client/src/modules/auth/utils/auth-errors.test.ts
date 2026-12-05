import { describe, expect, test } from "bun:test";

import { authErrorMessage } from "./auth-errors";

describe("authErrorMessage", () => {
  test("maps invalid credentials", () => {
    expect(authErrorMessage({ code: "INVALID_EMAIL_OR_PASSWORD" })).toBe(
      "Incorrect email or password.",
    );
  });

  test("maps known codes for sign-up and linking", () => {
    expect(authErrorMessage({ code: "USER_ALREADY_EXISTS" })).toBe(
      "An account with this email already exists.",
    );
    expect(authErrorMessage("account_not_linked")).toContain("password");
  });

  test("maps other Google callback errors to the generic message", () => {
    expect(authErrorMessage("access_denied")).toBe(
      "Something went wrong. Please try again.",
    );
  });

  test("never leaks raw server messages", () => {
    const message = authErrorMessage({
      code: "SOMETHING_NEW",
      message: "secret internal detail",
    } as { code: string });
    expect(message).not.toContain("secret");
    expect(message).toBe("Something went wrong. Please try again.");
  });

  test("falls back without a code", () => {
    expect(authErrorMessage(null)).toBe(
      "Something went wrong. Please try again.",
    );
  });
});
