import { If } from "@commonkit/conditional";
import { Typography } from "@heroui/react";

import { OnboardingStepProgress } from "~/modules/onboarding/components/onboarding-step/onboarding-step-progress/onboarding-step-progress";
import {
  focusStepHeading,
  type Step,
  STEPS,
} from "~/modules/onboarding/components/onboarding-step/utils";

type OnboardingStepHeaderProps = {
  step: keyof Step;
};

export function OnboardingStepHeader({ step }: OnboardingStepHeaderProps) {
  const { number, title, description } = STEPS[step];

  return (
    <header className="mt-9 flex flex-col gap-3">
      <OnboardingStepProgress current={number} />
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
  );
}
