import { PGlite } from "@electric-sql/pglite";
import { describe, expect, test } from "vitest";

import { createTestApp, testConfig } from "~/testing/testApp";

const db = new PGlite();
const app = await createTestApp(db);
let userCount = 0;

async function signUp() {
  userCount += 1;
  const res = await app.request("/api/auth/sign-up/email", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Origin: testConfig.clientUrl,
    },
    body: JSON.stringify({
      name: "Ada",
      email: `ada-${userCount}@example.com`,
      password: "password123",
    }),
  });
  const cookie = res.headers
    .getSetCookie()
    .map((c) => c.split(";")[0])
    .join("; ");
  const { user } = (await res.json()) as { user: { id: string } };
  return { cookie, userId: user.id };
}

function request(cookie: string, path: string, body?: unknown) {
  return app.request(`/api/onboarding${path}`, {
    method: body === undefined && path === "" ? "GET" : "POST",
    headers: { Cookie: cookie, "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

async function status(cookie: string) {
  return (await (await request(cookie, "")).json()) as { status: string };
}

async function storedProfile(userId: string) {
  const profile = await db.query(
    "SELECT role, team_size, website FROM user_profile WHERE user_id = $1",
    [userId],
  );
  const interests = await db.query<{ platform: string }>(
    "SELECT platform FROM user_platform_interest WHERE user_id = $1 ORDER BY platform",
    [userId],
  );
  return {
    profile: profile.rows[0],
    platforms: interests.rows.map((row) => row.platform),
  };
}

const answers = {
  role: "engineer",
  teamSize: "2-10",
  website: "  Example.COM/  ",
  platforms: ["slack", "gmail", "slack"],
};

describe("/api/onboarding", () => {
  test("requires a session", async () => {
    expect((await app.request("/api/onboarding")).status).toBe(401);
    expect(
      (await app.request("/api/onboarding/skip", { method: "POST" })).status,
    ).toBe(401);
  });

  test("a new user is pending", async () => {
    const { cookie } = await signUp();
    expect(await status(cookie)).toEqual({ status: "pending" });
  });

  test("completing stores normalized answers and Platform Interests once", async () => {
    const { cookie, userId } = await signUp();

    const res = await request(cookie, "/complete", answers);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ status: "completed" });
    expect(await status(cookie)).toEqual({ status: "completed" });
    expect(await storedProfile(userId)).toEqual({
      profile: {
        role: "engineer",
        team_size: "2-10",
        website: "https://example.com",
      },
      platforms: ["slack", "gmail"],
    });

    expect((await request(cookie, "/complete", answers)).status).toBe(409);
    expect((await request(cookie, "/skip", {})).status).toBe(409);
  });

  test("completing without a website or platforms stores neither", async () => {
    const { cookie, userId } = await signUp();

    const res = await request(cookie, "/complete", {
      role: "other",
      teamSize: "solo",
      platforms: [],
    });
    expect(res.status).toBe(200);
    expect(await storedProfile(userId)).toEqual({
      profile: { role: "other", team_size: "solo", website: null },
      platforms: [],
    });
  });

  test("skipping is final and stores no answers", async () => {
    const { cookie, userId } = await signUp();

    const res = await request(cookie, "/skip", {});
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ status: "skipped" });
    expect(await status(cookie)).toEqual({ status: "skipped" });
    expect(await storedProfile(userId)).toEqual({
      profile: { role: null, team_size: null, website: null },
      platforms: [],
    });

    expect((await request(cookie, "/skip", {})).status).toBe(409);
    expect((await request(cookie, "/complete", answers)).status).toBe(409);
  });

  test.each([
    ["an unknown role", { role: "ceo" }],
    ["an unknown team size", { teamSize: "Just me" }],
    ["an unknown platform", { platforms: ["myspace"] }],
    ["an invalid website", { website: "hello@example.com" }],
    ["a missing role", { role: undefined }],
  ])("rejects %s and stays pending", async (_, override) => {
    const { cookie } = await signUp();

    const res = await request(cookie, "/complete", {
      ...answers,
      ...override,
    });
    expect(res.status).toBe(400);
    expect(await status(cookie)).toEqual({ status: "pending" });
  });

  test("deleting the user deletes the profile and Platform Interests", async () => {
    const { cookie, userId } = await signUp();
    await request(cookie, "/complete", answers);

    await db.query('DELETE FROM "user" WHERE id = $1', [userId]);
    expect(await storedProfile(userId)).toEqual({
      profile: undefined,
      platforms: [],
    });
  });
});
