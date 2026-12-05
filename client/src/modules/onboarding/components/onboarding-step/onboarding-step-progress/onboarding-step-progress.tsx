import { STEPS } from "~/modules/onboarding/components/onboarding-step/utils";

const positions = Object.values(STEPS).map(({ number }) => number);

type OnboardingStepProgressProps = {
  current: number;
};

export function OnboardingStepProgress({
  current,
}: OnboardingStepProgressProps) {
  return (
    <div className="mb-1 flex items-center gap-3 text-xs font-medium text-muted">
      <span>
        Step {current} of {positions.length}
      </span>
      <div aria-hidden="true" className="flex gap-1">
        {positions.map((position) => (
          <span
            key={position}
            className={
              position <= current
                ? "h-1 w-4 rounded-full bg-foreground"
                : "h-1 w-4 rounded-full bg-default"
            }
          />
        ))}
      </div>
    </div>
  );
}
