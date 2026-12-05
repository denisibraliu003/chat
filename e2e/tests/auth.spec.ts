import { expect, test, type Page } from "@playwright/test";

import { exitSetup, newUser, PASSWORD, signUp } from "./helpers";

async function signOut(page: Page) {
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/sign-in$/);
}

test("signing up lands on onboarding, and exiting it greets by name", async ({
  page,
}) => {
  const user = newUser();
  await signUp(page, user);
  await exitSetup(page, user);
});

test("signing out returns to /sign-in and the same credentials sign back in", async ({
  page,
}) => {
  const user = newUser();
  await signUp(page, user);
  await exitSetup(page, user);
  await signOut(page);

  await page.getByRole("textbox", { name: "Email" }).fill(user.email);
  await page.getByRole("textbox", { name: "Password" }).fill(PASSWORD);
  await page.getByRole("button", { name: "Sign in with email" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByText(`Hello ${user.name}!`)).toBeVisible();
});

test("a wrong password stays on /sign-in and shows an error", async ({
  page,
}) => {
  const user = newUser();
  await signUp(page, user);
  await exitSetup(page, user);
  await signOut(page);

  await page.getByRole("textbox", { name: "Email" }).fill(user.email);
  await page
    .getByRole("textbox", { name: "Password" })
    .fill("not-the-password");
  await page.getByRole("button", { name: "Sign in with email" }).click();
  await expect(page.getByText("Incorrect email or password.")).toBeVisible();
  await expect(page).toHaveURL(/\/sign-in$/);
});
