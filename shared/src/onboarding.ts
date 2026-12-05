import { z } from "zod";

import {
  companyWebsiteSchema,
  normalizeCompanyWebsite,
} from "./company-website";

/** Pending until the User completes or skips onboarding; both are final. */
export type OnboardingStatus = "pending" | "skipped" | "completed";

export const ROLE_IDS = [
  "founder",
  "operator",
  "engineer",
  "designer",
  "support",
  "sales",
  "other",
] as const;
export type Role = (typeof ROLE_IDS)[number];
export const ROLE_LABELS: Record<Role, string> = {
  founder: "Founder or CEO",
  operator: "Operator",
  engineer: "Engineer",
  designer: "Designer",
  support: "Customer support",
  sales: "Sales",
  other: "Other",
};

export const TEAM_SIZE_IDS = ["solo", "2-10", "11-50", "51-plus"] as const;
export type TeamSize = (typeof TEAM_SIZE_IDS)[number];
export const TEAM_SIZE_LABELS: Record<TeamSize, string> = {
  solo: "Just me",
  "2-10": "2 to 10",
  "11-50": "11 to 50",
  "51-plus": "51+",
};

export const PLATFORM_IDS = [
  "slack",
  "teams",
  "discord",
  "gchat",
  "telegram",
  "whatsapp",
  "messenger",
  "instagram",
  "gmail",
] as const;
export type PlatformId = (typeof PLATFORM_IDS)[number];
export const PLATFORM_NAMES: Record<PlatformId, string> = {
  slack: "Slack",
  teams: "Microsoft Teams",
  discord: "Discord",
  gchat: "Google Chat",
  telegram: "Telegram",
  whatsapp: "WhatsApp Business",
  messenger: "Messenger",
  instagram: "Instagram",
  gmail: "Gmail",
};
export const PLATFORM_GROUPS: readonly {
  name: string;
  platforms: readonly PlatformId[];
}[] = [
  { name: "Team chat", platforms: ["slack", "teams", "discord", "gchat"] },
  {
    name: "Messaging",
    platforms: ["telegram", "whatsapp", "messenger", "instagram"],
  },
  { name: "Email", platforms: ["gmail"] },
];

/** Body of `POST /api/onboarding/complete`; the output carries the stored values. */
export const completeOnboardingSchema = z.object({
  role: z.enum(ROLE_IDS),
  teamSize: z.enum(TEAM_SIZE_IDS),
  website: companyWebsiteSchema.default("").transform(normalizeCompanyWebsite),
  platforms: z
    .array(z.enum(PLATFORM_IDS))
    .transform((platforms) => [...new Set(platforms)]),
});
export type CompleteOnboardingInput = z.input<typeof completeOnboardingSchema>;
