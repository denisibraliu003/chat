import { If, Switch } from "@commonkit/conditional";
import { ArrowLeft, ArrowRight } from "@gravity-ui/icons";
import { Button } from "@heroui/react";
import { useNavigate } from "@tanstack/react-router";

import { OnboardingStepDoneButton } from "~/modules/onboarding/components/onboarding-step/onboarding-step-done-button/onboarding-step-done-button";
import type { Step } from "~/modules/onboarding/components/onboarding-step/utils";
import { useFinishOnboarding } from "~/modules/onboarding/hooks/use-finish-onboarding";
import { useOnboardingDraft } from "~/modules/onboarding/hooks/use-onboarding-draft";

type OnboardingStepFooterProps = {
  step: keyof Step;
};

export function OnboardingStepFooter({ step }: OnboardingStepFooterProps) {
  const { details, selectedPlatforms } = useOnboardingDraft();
  const navigate = useNavigate();
  const finish = useFinishOnboarding();
  const hasRole = details.role !== null;
  const hasPlatforms = selectedPlatforms.size > 0;

  return (
    <footer className="sticky bottom-0 z-10 flex flex-wrap items-center justify-between gap-2 border-t border-separator bg-background px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6">
      <Switch>
        <Switch.Case condition={step === "work"}>
          <Button
            size="sm"
            type="button"
            variant="outline"
            className="px-3"
            isPending={finish.isPending}
            onPress={() => finish.mutate({ action: "skip" })}
          >
            Exit setup
          </Button>
        </Switch.Case>
        <Switch.Default>
          <Button
            size="sm"
            type="button"
            variant="outline"
            onPress={() => {
              void navigate({
                to: step === "review" ? "/onboarding/platforms" : "/onboarding",
              });
            }}
          >
            <ArrowLeft aria-hidden="true" />
            Back
          </Button>
        </Switch.Default>
      </Switch>

      <If condition={finish.isError}>
        <p role="alert" className="text-sm text-danger">
          Could not save your setup. Try again.
        </p>
      </If>

      <div className="ms-auto flex items-center gap-2">
        <If condition={step === "platforms" && !hasPlatforms}>
          <Button
            size="sm"
            type="button"
            variant="ghost"
            className="px-2"
            onPress={() => {
              void navigate({ to: "/onboarding/review" });
            }}
          >
            Skip for now
          </Button>
        </If>
        <Switch>
          <Switch.Case condition={step === "review"}>
            <OnboardingStepDoneButton
              isPending={finish.isPending}
              onPress={() => {
                if (details.role)
                  finish.mutate({
                    action: "complete",
                    answers: {
                      role: details.role,
                      teamSize: details.teamSize,
                      website: details.website,
                      platforms: [...selectedPlatforms],
                    },
                  });
              }}
            />
          </Switch.Case>
          <Switch.Default>
            <Button
              type="submit"
              size="sm"
              isDisabled={step === "work" ? !hasRole : !hasPlatforms}
            >
              Continue
              <ArrowRight aria-hidden="true" />
            </Button>
          </Switch.Default>
        </Switch>
      </div>
    </footer>
  );
}
