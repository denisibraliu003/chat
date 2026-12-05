type StepData = { number: number; title: string; description: string };

export type Step = { work: StepData; platforms: StepData; review: StepData };

export const STEPS: Step = {
  work: {
    number: 1,
    title: "Tell us about your work",
    description: "",
  },
  platforms: {
    number: 2,
    title: "Choose your platforms",
    description: "Pick the platforms you’d like to bring into your inbox.",
  },
  review: {
    number: 3,
    title: "Review your setup",
    description: "Preview only. Your choices reset when you leave.",
  },
};

export function focusStepHeading(heading: HTMLElement | null) {
  heading?.focus();
}
