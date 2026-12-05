import polarMark from "~/assets/polar-mark.svg";

export function OnboardingStepBrand() {
  return (
    <div className="flex items-center gap-1.5 font-semibold tracking-tight">
      <img
        src={polarMark}
        alt=""
        width={32}
        height={32}
        className="size-8 shrink-0 dark:invert"
      />
      Unified Chat
    </div>
  );
}
