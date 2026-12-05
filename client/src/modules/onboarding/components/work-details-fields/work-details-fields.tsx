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
} from "~/modules/onboarding/utils/company-website";

const roles = [
  "Founder or CEO",
  "Operator",
  "Engineer",
  "Designer",
  "Customer support",
  "Sales",
  "Other",
];
const teamSizes = ["Just me", "2 to 10", "11 to 50", "51+"];

export type WorkDetails = {
  role: string;
  website: string;
  teamSize: string;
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
            const [role] = keys;
            if (typeof role === "string") onChange({ ...details, role });
          }}
          className="w-full flex-wrap justify-start gap-2"
        >
          {roles.map((role) => (
            <ToggleButton
              key={role}
              id={role}
              className="h-10 rounded-full px-2.5 text-sm md:h-9"
            >
              {role}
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
              const [teamSize] = keys;
              if (typeof teamSize === "string")
                onChange({ ...details, teamSize });
            }}
            fullWidth
            size="sm"
            className="h-11 rounded-xl bg-surface-secondary p-1 dark:bg-field"
          >
            {teamSizes.map((teamSize) => (
              <ToggleButton
                key={teamSize}
                id={teamSize}
                variant="ghost"
                className="h-full min-w-0 rounded-lg px-2 text-[13px] leading-[18px] text-muted md:h-full data-[selected=true]:bg-surface data-[selected=true]:text-foreground dark:data-[selected=true]:bg-default-hover"
              >
                {teamSize}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        </div>
      </div>
    </div>
  );
}
