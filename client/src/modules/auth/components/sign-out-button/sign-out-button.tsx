import { Button } from "@heroui/react";

import { useSignOut } from "~/modules/auth/hooks/use-sign-out";

export function SignOutButton() {
  const signOut = useSignOut();

  return (
    <Button
      variant="secondary"
      isPending={signOut.isPending}
      onPress={() => signOut.mutate()}
    >
      Sign out
    </Button>
  );
}
