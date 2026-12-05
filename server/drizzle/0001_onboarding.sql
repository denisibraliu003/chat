CREATE TYPE "public"."platform" AS ENUM('slack', 'teams', 'discord', 'gchat', 'telegram', 'whatsapp', 'messenger', 'instagram', 'gmail');--> statement-breakpoint
CREATE TYPE "public"."profile_role" AS ENUM('founder', 'operator', 'engineer', 'designer', 'support', 'sales', 'other');--> statement-breakpoint
CREATE TYPE "public"."profile_team_size" AS ENUM('solo', '2-10', '11-50', '51-plus');--> statement-breakpoint
CREATE TABLE "user_platform_interest" (
	"user_id" text NOT NULL,
	"platform" "platform" NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "user_platform_interest_user_id_platform_pk" PRIMARY KEY("user_id","platform")
);
--> statement-breakpoint
CREATE TABLE "user_profile" (
	"user_id" text PRIMARY KEY NOT NULL,
	"role" "profile_role",
	"team_size" "profile_team_size",
	"website" text,
	"onboarding_completed_at" timestamp,
	"onboarding_skipped_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "user_profile_onboarding_finished_once" CHECK (("user_profile"."onboarding_completed_at" IS NULL) <> ("user_profile"."onboarding_skipped_at" IS NULL)),
	CONSTRAINT "user_profile_completed_has_answers" CHECK ("user_profile"."onboarding_completed_at" IS NULL OR ("user_profile"."role" IS NOT NULL AND "user_profile"."team_size" IS NOT NULL))
);
--> statement-breakpoint
ALTER TABLE "user_platform_interest" ADD CONSTRAINT "user_platform_interest_user_id_user_profile_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user_profile"("user_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_profile" ADD CONSTRAINT "user_profile_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;