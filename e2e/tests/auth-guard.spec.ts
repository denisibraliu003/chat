import { expect, test } from "@playwright/test";

test("a signed-out visit to / redirects to /sign-in", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/sign-in$/);
});
