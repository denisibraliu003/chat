import { describe, expect, test } from "bun:test";

import { PGlite } from "@electric-sql/pglite";

import { createTestApp, testConfig } from "~/testing/testApp";

const clientUrl = testConfig.clientUrl;
const app = await createTestApp();

describe("createApp", () => {
  test("/hello no longer exists", async () => {
    expect((await app.request("/hello")).status).toBe(404);
  });

  test("preflight from the client URL is allowed with credentials", async () => {
    const res = await app.request("/api/hello", {
      method: "OPTIONS",
      headers: { Origin: clientUrl, "Access-Control-Request-Method": "GET" },
    });
    expect(res.headers.get("Access-Control-Allow-Origin")).toBe(clientUrl);
    expect(res.headers.get("Access-Control-Allow-Credentials")).toBe("true");
  });

  test("preflight from another origin is not allowed", async () => {
    const res = await app.request("/api/hello", {
      method: "OPTIONS",
      headers: {
        Origin: "http://evil.example",
        "Access-Control-Request-Method": "GET",
      },
    });
    expect(res.headers.get("Access-Control-Allow-Origin")).not.toBe(
      "http://evil.example",
    );
  });

  test("Better Auth routes are reachable without a session", async () => {
    expect((await app.request("/api/auth/ok")).status).toBe(200);
  });

  test("every other /api path requires a session", async () => {
    expect((await app.request("/api/not-a-route")).status).toBe(401);
  });
});

describe("onError", () => {
  test("a failing session lookup returns JSON 500 with CORS headers", async () => {
    const client = new PGlite();
    const failingApp = await createTestApp(client);
    const signUp = await failingApp.request("/api/auth/sign-up/email", {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: clientUrl },
      body: JSON.stringify({
        name: "Ada",
        email: "ada@example.com",
        password: "password123",
      }),
    });
    const cookie = signUp.headers
      .getSetCookie()
      .map((c) => c.split(";")[0])
      .join("; ");
    await client.close();

    const res = await failingApp.request("/api/hello", {
      headers: { Cookie: cookie, Origin: clientUrl },
    });
    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({ message: "Internal Server Error" });
    expect(res.headers.get("Access-Control-Allow-Origin")).toBe(clientUrl);
  });
});
