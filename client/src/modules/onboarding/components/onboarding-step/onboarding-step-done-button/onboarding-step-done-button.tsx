import { Switch } from "@commonkit/conditional";
import { Check } from "@gravity-ui/icons";
import { Button, Spinner } from "@heroui/react";

type OnboardingStepDoneButtonProps = {
  isPending: boolean;
  onPress: () => void;
};

export function OnboardingStepDoneButton({
  isPending,
  onPress,
}: OnboardingStepDoneButtonProps) {
  return (
    <Button size="sm" type="button" isPending={isPending} onPress={onPress}>
      <Switch>
        <Switch.Case condition={isPending}>
          <Spinner color="current" size="sm" />
        </Switch.Case>
        <Switch.Default>
          <Check aria-hidden="true" />
        </Switch.Default>
      </Switch>
      Done
    </Button>
  );
}
