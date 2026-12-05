import { expect, type Page } from "@playwright/test";

export const PASSWORD = "correct-horse-battery";

export function newUser() {
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  return { name: "Ada Tester", email: `ada-${id}@example.com` };
}

/** Creates an account; a new User starts on the onboarding flow. */
export async function signUp(
  page: Page,
  user: { name: string; email: string },
) {
  await page.goto("/sign-up");
  await page.getByRole("textbox", { name: "Name" }).fill(user.name);
  await page.getByRole("textbox", { name: "Email" }).fill(user.email);
  await page.getByRole("textbox", { name: "Password" }).fill(PASSWORD);
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/onboarding$/);
}

/** Leaves onboarding for good and lands on home. */
export async function exitSetup(page: Page, user: { name: string }) {
  await page.getByRole("button", { name: "Exit setup" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByText(`Hello ${user.name}!`)).toBeVisible();
}
