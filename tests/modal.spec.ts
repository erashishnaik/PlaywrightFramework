import { expect, test } from "@playwright/test";

test("opens and closes the simple modal", async ({ page }) => {
  await page.goto("https://qaplayground.com/practice/modals");
  await page.getByTestId("btn-open-simple-modal").click();

  const modal = page.getByRole("dialog");
  await expect(modal).toBeVisible();
  await expect(modal.getByRole("heading", { name: "Simple Modal" })).toBeVisible();

  await modal.getByRole("button", { name: "Close modal" }).click();
  await expect(modal).toBeHidden();
});
