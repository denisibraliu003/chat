import { describe, expect, test } from "bun:test";

import { parseEnv } from "./env";

const valid = {
  CLIENT_URL: "http://localhost:5173",
  DATABASE_URL: "postgres://pooled.example/db",
  DATABASE_URL_UNPOOLED: "postgres://direct.example/db",
  BETTER_AUTH_SECRET: "x".repeat(32),
  BETTER_AUTH_URL: "http://localhost:3000",
  GOOGLE_CLIENT_ID: "google-id",
  GOOGLE_CLIENT_SECRET: "google-secret",
};

describe("parseEnv", () => {
  test("parses valid env with default port", () => {
    expect(parseEnv(valid)).toEqual({ ...valid, PORT: 3000 });
  });

  test("fails with a clear message on missing key", () => {
    expect(() => parseEnv({})).toThrow(/CLIENT_URL/);
  });

  test("fails on invalid key", () => {
    expect(() => parseEnv({ ...valid, CLIENT_URL: "nope" })).toThrow(
      /CLIENT_URL/,
    );
  });

  test.each([
    "DATABASE_URL",
    "DATABASE_URL_UNPOOLED",
    "BETTER_AUTH_SECRET",
    "BETTER_AUTH_URL",
    "GOOGLE_CLIENT_ID",
    "GOOGLE_CLIENT_SECRET",
  ])("requires %s", (key) => {
    const { [key as keyof typeof valid]: _, ...rest } = valid;
    expect(() => parseEnv(rest)).toThrow(new RegExp(key));
  });

  test("rejects a short auth secret", () => {
    expect(() => parseEnv({ ...valid, BETTER_AUTH_SECRET: "short" })).toThrow(
      /BETTER_AUTH_SECRET/,
    );
  });
});
