import { expect, test, type Page } from "@playwright/test";

const PASSWORD = "correct-horse-battery";

function newUser() {
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  return { name: "Ada Tester", email: `ada-${id}@example.com` };
}

async function signUp(page: Page, user: { name: string; email: string }) {
  await page.goto("/sign-up");
  await page.getByRole("textbox", { name: "Name" }).fill(user.name);
  await page.getByRole("textbox", { name: "Email" }).fill(user.email);
  await page.getByRole("textbox", { name: "Password" }).fill(PASSWORD);
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByText(`Hello ${user.name}!`)).toBeVisible();
}

async function signOut(page: Page) {
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/sign-in$/);
}

test("signing up lands on / greeted by name", async ({ page }) => {
  await signUp(page, newUser());
});

test("signing out returns to /sign-in and the same credentials sign back in", async ({
  page,
}) => {
  const user = newUser();
  await signUp(page, user);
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
  await signOut(page);

  await page.getByRole("textbox", { name: "Email" }).fill(user.email);
  await page
    .getByRole("textbox", { name: "Password" })
    .fill("not-the-password");
  await page.getByRole("button", { name: "Sign in with email" }).click();
  await expect(page.getByText("Incorrect email or password.")).toBeVisible();
  await expect(page).toHaveURL(/\/sign-in$/);
});
