import { If, Switch } from "@commonkit/conditional";
import { ArrowLeft, ArrowRight, Check } from "@gravity-ui/icons";
import { Button, buttonVariants, Form, Typography } from "@heroui/react";
import { Link, Navigate, useNavigate } from "@tanstack/react-router";
import type { PropsWithChildren } from "react";

import polarMark from "~/assets/polar-mark.svg";
import { useOnboardingDraft } from "~/modules/onboarding/hooks/use-onboarding-draft";
import { companyWebsiteSchema } from "~/modules/onboarding/utils/company-website";

import { focusStepHeading, type Step, STEPS } from "./utils";

type Props = PropsWithChildren<{
  step: keyof Step;
}>;
export function OnboardingStep({ step, children }: Props) {
  const { details, selectedPlatforms } = useOnboardingDraft();
  const navigate = useNavigate();
  const { number, title, description } = STEPS[step];
  const hasRole = Boolean(details.role);
  const hasPlatforms = selectedPlatforms.size > 0;

  if (step !== "work" && !hasRole) {
    return <Navigate to="/onboarding" replace />;
  }

  return (
    <main className="flex min-h-dvh flex-col">
      <Form
        className="flex flex-1 flex-col"
        validationBehavior="aria"
        onSubmit={(event) => {
          event.preventDefault();
          if (
            step === "work" &&
            hasRole &&
            companyWebsiteSchema.safeParse(details.website).success
          )
            void navigate({ to: "/onboarding/platforms" });
          if (step === "platforms" && hasPlatforms)
            void navigate({ to: "/onboarding/review" });
        }}
      >
        <div className="mx-auto flex w-full max-w-lg flex-1 flex-col px-5 pt-7 pb-12 sm:px-6 sm:pt-9">
          <div className="flex items-center gap-1.5 font-semibold tracking-tight">
            <img
              src={polarMark}
              alt=""
              width={32}
              height={32}
              className="size-8 shrink-0 dark:invert"
            />
            Unified Chat
          </div>

          <header className="mt-9 flex flex-col gap-3">
            <div className="mb-1 flex items-center gap-3 text-xs font-medium text-muted">
              <span>Step {number} of 3</span>
              <div aria-hidden="true" className="flex gap-1">
                {[1, 2, 3].map((position) => (
                  <span
                    key={position}
                    className={
                      position <= number
                        ? "h-1 w-4 rounded-full bg-foreground"
                        : "h-1 w-4 rounded-full bg-default"
                    }
                  />
                ))}
              </div>
            </div>
            <Typography.Heading
              key={step}
              level={1}
              ref={focusStepHeading}
              tabIndex={-1}
              className="text-2xl font-medium tracking-tight focus:outline-none sm:text-[1.75rem] sm:leading-9"
            >
              {title}
            </Typography.Heading>
            <If condition={Boolean(description)}>
              <Typography.Paragraph className="text-base leading-6 text-muted">
                {description}
              </Typography.Paragraph>
            </If>
          </header>

          <div className="mt-8">{children}</div>
        </div>

        <footer className="sticky bottom-0 z-10 flex flex-wrap items-center justify-between gap-2 border-t border-separator bg-background px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6">
          <Switch>
            <Switch.Case condition={step === "work"}>
              <Link
                to="/"
                className={buttonVariants({
                  variant: "outline",
                  className: "h-11 rounded-full px-3 md:h-10",
                })}
              >
                Exit setup
              </Link>
            </Switch.Case>
            <Switch.Default>
              <Button
                type="button"
                variant="outline"
                className="h-11 rounded-full px-3 md:h-10"
                onPress={() => {
                  void navigate({
                    to:
                      step === "review"
                        ? "/onboarding/platforms"
                        : "/onboarding",
                  });
                }}
              >
                <ArrowLeft aria-hidden="true" />
                Back
              </Button>
            </Switch.Default>
          </Switch>

          <div className="ms-auto flex items-center gap-2">
            <If condition={step === "platforms" && !hasPlatforms}>
              <Button
                type="button"
                variant="ghost"
                className="h-11 rounded-full px-2 md:h-10"
                onPress={() => {
                  void navigate({ to: "/onboarding/review" });
                }}
              >
                Skip for now
              </Button>
            </If>
            <Switch>
              <Switch.Case condition={step === "review"}>
                <Link
                  to="/"
                  className={buttonVariants({
                    variant: "primary",
                    className: "h-11 rounded-full px-5 md:h-10",
                  })}
                >
                  Done
                  <Check aria-hidden="true" />
                </Link>
              </Switch.Case>
              <Switch.Default>
                <Button
                  type="submit"
                  className="h-11 rounded-full px-5 md:h-10"
                  isDisabled={step === "work" ? !hasRole : !hasPlatforms}
                >
                  Continue
                  <ArrowRight aria-hidden="true" />
                </Button>
              </Switch.Default>
            </Switch>
          </div>
        </footer>
      </Form>
    </main>
  );
}
