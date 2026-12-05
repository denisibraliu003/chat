import { Button, Popover } from "@heroui/react";

import polarMark from "~/assets/polar-mark.svg";
import { ThemeToggle } from "~/shared/components/theme-toggle/theme-toggle";

/** Brand mark; opens the appearance (theme) picker. */
export function AuthLayoutLogo() {
  return (
    <Popover>
      <Button
        aria-label="Appearance"
        variant="ghost"
        isIconOnly
        className="size-12 rounded-xl md:size-12"
      >
        <img
          src={polarMark}
          alt=""
          width={48}
          height={48}
          className="dark:invert"
        />
      </Button>
      <Popover.Content placement="bottom start">
        <Popover.Dialog aria-label="Appearance">
          <ThemeToggle />
        </Popover.Dialog>
      </Popover.Content>
    </Popover>
  );
}
