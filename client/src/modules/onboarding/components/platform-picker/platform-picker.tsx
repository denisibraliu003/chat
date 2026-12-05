import { ToggleButton, ToggleButtonGroup } from "@heroui/react";

import { platformGroups } from "~/modules/onboarding/utils/platforms";

type PlatformPickerProps = {
  selectedKeys: Set<string | number>;
  onSelectionChange: (keys: Set<string | number>) => void;
};

export function PlatformPicker({
  selectedKeys,
  onSelectionChange,
}: PlatformPickerProps) {
  return (
    <ToggleButtonGroup
      aria-label="Messaging platforms"
      selectionMode="multiple"
      selectedKeys={selectedKeys}
      onSelectionChange={onSelectionChange}
      className="flex w-full flex-col items-stretch gap-5"
    >
      {platformGroups.map(({ name, platforms }) => (
        <div key={name} className="grid gap-2 sm:grid-cols-[5.5rem_1fr]">
          <span className="text-sm text-muted sm:pt-2.5">{name}</span>
          <div className="flex flex-wrap gap-2">
            {platforms.map((platform) => (
              <ToggleButton
                key={platform.id}
                id={platform.id}
                variant="ghost"
                className="h-10 gap-2 rounded-full border border-border bg-surface px-3.5 text-foreground hover:bg-default md:h-10 data-[selected=true]:border-accent data-[selected=true]:bg-accent-soft data-[selected=true]:text-foreground"
              >
                <img
                  src={platform.logo}
                  alt=""
                  className="size-4 object-contain"
                />
                {platform.name}
              </ToggleButton>
            ))}
          </div>
        </div>
      ))}
    </ToggleButtonGroup>
  );
}
