import { expect, test } from "@playwright/test";

test("testing date picker", async ({ page }) => {
  await page.goto("https://qaplayground.com/practice/date-picker");

  const dateInput = page.getByTestId("dp-basic-input");
  await dateInput.fill("2025-06-15");

  await expect(dateInput).toHaveValue("2025-06-15");
  await page.waitForTimeout(5000);

});