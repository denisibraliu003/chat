import {
  FieldError,
  Input,
  Label,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
} from "@heroui/react";
import {
  companyWebsiteError,
  companyWebsiteSchema,
  type Role,
  ROLE_IDS,
  ROLE_LABELS,
  TEAM_SIZE_IDS,
  TEAM_SIZE_LABELS,
  type TeamSize,
} from "shared";

export type WorkDetails = {
  role: Role | null;
  website: string;
  teamSize: TeamSize;
};

type WorkDetailsFieldsProps = {
  details: WorkDetails;
  onChange: (details: WorkDetails) => void;
};

export function WorkDetailsFields({
  details,
  onChange,
}: WorkDetailsFieldsProps) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <p id="onboarding-role-label" className="text-sm font-medium">
          What you do
        </p>
        <ToggleButtonGroup
          aria-labelledby="onboarding-role-label"
          selectionMode="single"
          disallowEmptySelection
          selectedKeys={details.role ? [details.role] : []}
          onSelectionChange={(keys) => {
            const role = ROLE_IDS.find((id) => keys.has(id));
            if (role) onChange({ ...details, role });
          }}
          className="w-full flex-wrap justify-start gap-2"
        >
          {ROLE_IDS.map((role) => (
            <ToggleButton
              key={role}
              id={role}
              className="h-10 rounded-full px-2.5 text-sm md:h-9"
            >
              {ROLE_LABELS[role]}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      </div>

      <div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_16rem]">
        <TextField
          name="companyWebsite"
          type="url"
          value={details.website}
          onChange={(website) => onChange({ ...details, website })}
          validate={(website) =>
            companyWebsiteSchema.safeParse(website).success
              ? null
              : companyWebsiteError
          }
          fullWidth
        >
          <Label>
            Company website{" "}
            <span className="font-normal text-muted">Optional</span>
          </Label>
          <Input
            inputMode="url"
            autoComplete="url"
            placeholder="example.com"
            className="h-11 rounded-xl shadow-none [--border-width-field:1px] [--field-border:var(--border)]"
          />
          <FieldError />
        </TextField>

        <div className="flex min-w-0 flex-col gap-1">
          <p id="onboarding-team-size-label" className="text-sm font-medium">
            Team size
          </p>
          <ToggleButtonGroup
            aria-labelledby="onboarding-team-size-label"
            selectionMode="single"
            disallowEmptySelection
            selectedKeys={[details.teamSize]}
            onSelectionChange={(keys) => {
              const teamSize = TEAM_SIZE_IDS.find((id) => keys.has(id));
              if (teamSize) onChange({ ...details, teamSize });
            }}
            fullWidth
            size="sm"
            className="h-11 rounded-xl bg-surface-secondary p-1 dark:bg-field"
          >
            {TEAM_SIZE_IDS.map((teamSize) => (
              <ToggleButton
                key={teamSize}
                id={teamSize}
                variant="ghost"
                className="h-full min-w-0 rounded-lg px-2 text-[13px] leading-[18px] text-muted md:h-full data-[selected=true]:bg-surface data-[selected=true]:text-foreground dark:data-[selected=true]:bg-default-hover"
              >
                {TEAM_SIZE_LABELS[teamSize]}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        </div>
      </div>
    </div>
  );
}
