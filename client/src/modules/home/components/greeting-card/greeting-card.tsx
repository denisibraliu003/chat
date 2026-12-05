import { Switch } from "@commonkit/conditional";
import { Card, Typography } from "@heroui/react";

import { useGreeting } from "~/modules/home/hooks/use-greeting";

export function GreetingCard() {
  const greeting = useGreeting();

  return (
    <Card>
      <Card.Content>
        <Typography.Paragraph>
          <Switch>
            <Switch.Case condition={greeting.isPending}>Loading…</Switch.Case>
            <Switch.Case condition={greeting.isError}>
              Could not load your greeting.
            </Switch.Case>
            <Switch.Default>{greeting.data?.message}</Switch.Default>
          </Switch>
        </Typography.Paragraph>
      </Card.Content>
    </Card>
  );
}
