import { Form } from "@heroui/react";
import { Navigate, useNavigate } from "@tanstack/react-router";
import type { PropsWithChildren } from "react";
import { companyWebsiteSchema } from "shared";

import { OnboardingStepBrand } from "~/modules/onboarding/components/onboarding-step/onboarding-step-brand/onboarding-step-brand";
import { OnboardingStepFooter } from "~/modules/onboarding/components/onboarding-step/onboarding-step-footer/onboarding-step-footer";
import { OnboardingStepHeader } from "~/modules/onboarding/components/onboarding-step/onboarding-step-header/onboarding-step-header";
import { useOnboardingDraft } from "~/modules/onboarding/hooks/use-onboarding-draft";

import type { Step } from "./utils";

type Props = PropsWithChildren<{
  step: keyof Step;
}>;
export function OnboardingStep({ step, children }: Props) {
  const { details, selectedPlatforms } = useOnboardingDraft();
  const navigate = useNavigate();
  const hasRole = details.role !== null;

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
          if (step === "platforms" && selectedPlatforms.size > 0)
            void navigate({ to: "/onboarding/review" });
        }}
      >
        <div className="mx-auto flex w-full max-w-lg flex-1 flex-col px-5 pt-7 pb-12 sm:px-6 sm:pt-9">
          <OnboardingStepBrand />
          <OnboardingStepHeader step={step} />
          <div className="mt-8">{children}</div>
        </div>

        <OnboardingStepFooter step={step} />
      </Form>
    </main>
  );
}
