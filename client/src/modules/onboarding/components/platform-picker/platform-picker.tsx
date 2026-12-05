import { ToggleButton, ToggleButtonGroup } from "@heroui/react";
import {
  PLATFORM_GROUPS,
  PLATFORM_IDS,
  PLATFORM_NAMES,
  type PlatformId,
} from "shared";

import { PLATFORM_LOGOS } from "~/modules/onboarding/utils/platforms";

type PlatformPickerProps = {
  selectedPlatforms: Set<PlatformId>;
  onSelectionChange: (platforms: Set<PlatformId>) => void;
};

export function PlatformPicker({
  selectedPlatforms,
  onSelectionChange,
}: PlatformPickerProps) {
  return (
    <ToggleButtonGroup
      aria-label="Messaging platforms"
      selectionMode="multiple"
      selectedKeys={selectedPlatforms}
      onSelectionChange={(keys) =>
        onSelectionChange(new Set(PLATFORM_IDS.filter((id) => keys.has(id))))
      }
      className="flex w-full flex-col items-stretch gap-5"
    >
      {PLATFORM_GROUPS.map(({ name, platforms }) => (
        <div key={name} className="grid gap-2 sm:grid-cols-[5.5rem_1fr]">
          <span className="text-sm text-muted sm:pt-2.5">{name}</span>
          <div className="flex flex-wrap gap-2">
            {platforms.map((platform) => (
              <ToggleButton
                key={platform}
                id={platform}
                variant="ghost"
                className="h-10 gap-2 rounded-full border border-border bg-surface px-3.5 text-foreground hover:bg-default md:h-10 data-[selected=true]:border-accent data-[selected=true]:bg-accent-soft data-[selected=true]:text-foreground"
              >
                <img
                  src={PLATFORM_LOGOS[platform]}
                  alt=""
                  className="size-4 object-contain"
                />
                {PLATFORM_NAMES[platform]}
              </ToggleButton>
            ))}
          </div>
        </div>
      ))}
    </ToggleButtonGroup>
  );
}
