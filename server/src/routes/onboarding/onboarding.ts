import { zValidator } from "@hono/zod-validator";
import { eq } from "drizzle-orm";
import { completeOnboardingSchema, type OnboardingStatus } from "shared";

import { createRouter } from "~/auth/requireAuth";
import type { Db } from "~/db/db";
import { userPlatformInterest, userProfile } from "~/db/schema/profile-schema";

const alreadyFinished = { message: "Onboarding is already finished" };

/** Onboarding runs once: complete and skip both answer 409 unless it is still pending. */
export default function onboarding(db: Db) {
  return createRouter()
    .get("/", async (c) => {
      const [profile] = await db
        .select({ completedAt: userProfile.onboardingCompletedAt })
        .from(userProfile)
        .where(eq(userProfile.userId, c.var.user.id));
      let status: OnboardingStatus = "pending";
      if (profile) status = profile.completedAt ? "completed" : "skipped";
      return c.json({ status }, 200);
    })
    .post(
      "/complete",
      zValidator("json", completeOnboardingSchema),
      async (c) => {
        const { platforms, ...answers } = c.req.valid("json");
        const userId = c.var.user.id;
        const completed = await db.transaction(async (tx) => {
          const created = await tx
            .insert(userProfile)
            .values({ userId, ...answers, onboardingCompletedAt: new Date() })
            .onConflictDoNothing()
            .returning({ userId: userProfile.userId });
          if (created.length === 0) return false;
          if (platforms.length > 0)
            await tx
              .insert(userPlatformInterest)
              .values(platforms.map((platform) => ({ userId, platform })));
          return true;
        });
        if (!completed) return c.json(alreadyFinished, 409);
        return c.json({ status: "completed" as const }, 200);
      },
    )
    .post("/skip", async (c) => {
      const created = await db
        .insert(userProfile)
        .values({ userId: c.var.user.id, onboardingSkippedAt: new Date() })
        .onConflictDoNothing()
        .returning({ userId: userProfile.userId });
      if (created.length === 0) return c.json(alreadyFinished, 409);
      return c.json({ status: "skipped" as const }, 200);
    });
}
