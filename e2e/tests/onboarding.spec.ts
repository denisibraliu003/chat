import { expect, test } from "@playwright/test";

import { exitSetup, newUser, signUp } from "./helpers";

test("completing onboarding goes home and never shows it again", async ({
  page,
}) => {
  const user = newUser();
  await signUp(page, user);

  await page.getByRole("radio", { name: "Engineer" }).click();
  await page
    .getByRole("textbox", { name: /Company website/ })
    .fill("Example.com");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page).toHaveURL(/\/onboarding\/platforms$/);

  await page.getByRole("button", { name: "Slack" }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page).toHaveURL(/\/onboarding\/review$/);
  await expect(page.getByText("Engineer")).toBeVisible();
  await expect(page.getByText("Slack")).toBeVisible();

  await page.getByRole("button", { name: "Done" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByText(`Hello ${user.name}!`)).toBeVisible();

  await page.goto("/onboarding");
  await expect(page).toHaveURL(/\/$/);
  await page.reload();
  await expect(page).toHaveURL(/\/$/);
});

test("exiting onboarding is final", async ({ page }) => {
  const user = newUser();
  await signUp(page, user);
  await exitSetup(page, user);

  await page.goto("/onboarding");
  await expect(page).toHaveURL(/\/$/);
});

test("a refresh mid-flow restarts onboarding, which stays required", async ({
  page,
}) => {
  await signUp(page, newUser());

  await page.getByRole("radio", { name: "Engineer" }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page).toHaveURL(/\/onboarding\/platforms$/);

  await page.reload();
  await expect(page).toHaveURL(/\/onboarding$/);
  await expect(page.getByRole("radio", { name: "Engineer" })).not.toBeChecked();

  await page.goto("/");
  await expect(page).toHaveURL(/\/onboarding$/);
});
