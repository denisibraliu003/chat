import { If } from "@commonkit/conditional";
import { Separator, Surface } from "@heroui/react";
import {
  PLATFORM_IDS,
  PLATFORM_NAMES,
  type PlatformId,
  ROLE_LABELS,
  TEAM_SIZE_LABELS,
} from "shared";

import type { WorkDetails } from "~/modules/onboarding/components/work-details-fields/work-details-fields";
import { PLATFORM_LOGOS } from "~/modules/onboarding/utils/platforms";

type OnboardingReviewProps = {
  details: WorkDetails;
  selectedPlatforms: Set<PlatformId>;
};

export function OnboardingReview({
  details,
  selectedPlatforms,
}: OnboardingReviewProps) {
  const platforms = PLATFORM_IDS.filter((id) => selectedPlatforms.has(id));
  const website = details.website.trim();

  return (
    <Surface className="flex flex-col gap-4 rounded-2xl border border-border p-5">
      <dl className="grid grid-cols-2 gap-4">
        <div>
          <dt className="text-xs text-muted">What you do</dt>
          <dd className="mt-1 text-sm font-medium">
            {details.role ? ROLE_LABELS[details.role] : null}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted">Team size</dt>
          <dd className="mt-1 text-sm font-medium">
            {TEAM_SIZE_LABELS[details.teamSize]}
          </dd>
        </div>
        <If condition={Boolean(website)}>
          <div className="col-span-2">
            <dt className="text-xs text-muted">Company website</dt>
            <dd className="mt-1 text-sm font-medium wrap-anywhere">
              {website}
            </dd>
          </div>
        </If>
      </dl>
      <Separator isDecorative />
      <div className="flex flex-col gap-2.5">
        <p className="text-xs text-muted">Selected platforms</p>
        <If condition={platforms.length === 0}>
          <span className="text-sm text-foreground">No platforms selected</span>
        </If>
        <If condition={platforms.length > 0}>
          <ul className="flex flex-wrap gap-2">
            {platforms.map((platform) => (
              <li
                key={platform}
                className="flex items-center gap-2 rounded-full bg-default px-3 py-1.5 text-sm"
              >
                <img
                  src={PLATFORM_LOGOS[platform]}
                  alt=""
                  className="size-4 object-contain"
                />
                {PLATFORM_NAMES[platform]}
              </li>
            ))}
          </ul>
        </If>
      </div>
    </Surface>
  );
}
