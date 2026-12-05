import { sql } from "drizzle-orm";
import {
  check,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import { PLATFORM_IDS, ROLE_IDS, TEAM_SIZE_IDS } from "shared";

import { user } from "./auth-schema";

export const profileRole = pgEnum("profile_role", ROLE_IDS);
export const profileTeamSize = pgEnum("profile_team_size", TEAM_SIZE_IDS);
export const platform = pgEnum("platform", PLATFORM_IDS);

/**
 * Created when the User finishes onboarding: exactly one of the two
 * onboarding timestamps is set, and a completed onboarding has its answers.
 */
export const userProfile = pgTable(
  "user_profile",
  {
    userId: text("user_id")
      .primaryKey()
      .references(() => user.id, { onDelete: "cascade" }),
    role: profileRole("role"),
    teamSize: profileTeamSize("team_size"),
    website: text("website"),
    onboardingCompletedAt: timestamp("onboarding_completed_at"),
    onboardingSkippedAt: timestamp("onboarding_skipped_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    check(
      "user_profile_onboarding_finished_once",
      sql`(${table.onboardingCompletedAt} IS NULL) <> (${table.onboardingSkippedAt} IS NULL)`,
    ),
    check(
      "user_profile_completed_has_answers",
      sql`${table.onboardingCompletedAt} IS NULL OR (${table.role} IS NOT NULL AND ${table.teamSize} IS NOT NULL)`,
    ),
  ],
);

/** A Platform the User wants in their Unified Inbox; not a Platform Connection. */
export const userPlatformInterest = pgTable(
  "user_platform_interest",
  {
    userId: text("user_id")
      .notNull()
      .references(() => userProfile.userId, { onDelete: "cascade" }),
    platform: platform("platform").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.platform] })],
);
