import { beforeAll, describe, expect, test } from "bun:test";

import { createTestApp, testConfig } from "~/testing/testApp";

let app: Awaited<ReturnType<typeof createTestApp>>;
beforeAll(async () => {
  app = await createTestApp();
});

const post = (path: string, body: unknown, cookie?: string) =>
  app.request(path, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Origin: testConfig.clientUrl,
      ...(cookie ? { Cookie: cookie } : {}),
    },
    body: JSON.stringify(body),
  });

const signUp = (email: string, password = "password123", name = "Ada") =>
  post("/api/auth/sign-up/email", { name, email, password });

const cookieOf = (res: Response) =>
  res.headers
    .getSetCookie()
    .map((c) => c.split(";")[0])
    .join("; ");

describe("sign-up", () => {
  test("returns a session cookie and the user", async () => {
    const res = await signUp("new@example.com");
    expect(res.status).toBe(200);
    expect(cookieOf(res)).toContain("session_token=");
    expect((await res.json()).user.email).toBe("new@example.com");
  });

  test("duplicate email fails with USER_ALREADY_EXISTS", async () => {
    await signUp("dup@example.com");
    const res = await signUp("dup@example.com");
    expect(res.status).toBeGreaterThanOrEqual(400);
    expect((await res.json()).code).toContain("USER_ALREADY_EXISTS");
  });

  test("rejects a password under 8 characters", async () => {
    const res = await signUp("short@example.com", "a".repeat(7));
    expect(res.status).toBe(400);
    expect((await res.json()).code).toBe("PASSWORD_TOO_SHORT");
  });

  test("rejects a password over 64 characters", async () => {
    const res = await signUp("long@example.com", "a".repeat(65));
    expect(res.status).toBe(400);
    expect((await res.json()).code).toBe("PASSWORD_TOO_LONG");
  });
});

describe("sign-in", () => {
  test("correct credentials return a session cookie", async () => {
    await signUp("in@example.com");
    const res = await post("/api/auth/sign-in/email", {
      email: "in@example.com",
      password: "password123",
    });
    expect(res.status).toBe(200);
    expect(cookieOf(res)).toContain("session_token=");
  });

  test("wrong password fails with INVALID_EMAIL_OR_PASSWORD", async () => {
    await signUp("wrong@example.com");
    const res = await post("/api/auth/sign-in/email", {
      email: "wrong@example.com",
      password: "not-the-password",
    });
    expect(res.status).toBe(401);
    expect((await res.json()).code).toBe("INVALID_EMAIL_OR_PASSWORD");
  });
});

describe("GET /api/hello", () => {
  test("returns 401 without a session", async () => {
    expect((await app.request("/api/hello")).status).toBe(401);
  });

  test("greets the user by name with the session cookie", async () => {
    const cookie = cookieOf(
      await signUp("hi@example.com", "password123", "Grace"),
    );
    const res = await app.request("/api/hello", {
      headers: { Cookie: cookie },
    });
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.message).toContain("Grace");
    expect(body.success).toBe(true);
  });
});

describe("google sign-in", () => {
  test("returns a Google authorization redirect with callback URLs", async () => {
    const res = await post("/api/auth/sign-in/social", {
      provider: "google",
      callbackURL: `${testConfig.clientUrl}/`,
      errorCallbackURL: `${testConfig.clientUrl}/sign-in`,
    });
    expect(res.status).toBe(200);
    const body = await res.json();
    const url = new URL(body.url);
    expect(url.host).toBe("accounts.google.com");
    expect(url.searchParams.get("client_id")).toBe(testConfig.googleClientId);
    expect(url.searchParams.get("redirect_uri")).toBe(
      `${testConfig.authBaseUrl}/api/auth/callback/google`,
    );
  });
});
