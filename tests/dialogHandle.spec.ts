import { Dialog, expect, test } from "@playwright/test";

const waitForDialogObservation = () =>
  new Promise<void>((resolve) => setTimeout(resolve, 2000));

test("handles JavaScript alert, confirm, and prompt", async ({ page }) => {
  await page.goto("https://the-internet.herokuapp.com/javascript_alerts");

  // Alert: accept it
  page.once("dialog", async function (dialog)  {
    expect(dialog.type()).toBe("alert");
    expect(dialog.message()).toBe("I am a JS Alert");
    await waitForDialogObservation();
    await dialog.accept();
  });
  await page.getByRole("button", { name: "Click for JS Alert" }).click();
  await expect(page.locator("#result")).toHaveText("You successfully clicked an alert");

  // Confirm: accept it (use dialog.dismiss() to choose Cancel)
  page.once("dialog", async (dialog : Dialog) => {
    expect(dialog.type()).toBe("confirm");
    await waitForDialogObservation();
    await dialog.accept();
  });

  await page.getByRole("button", { name: "Click for JS Confirm" }).click();
  await expect(page.locator("#result")).toHaveText("You clicked: Ok");

  // Prompt: enter text and accept
  page.once("dialog", async (dialog) => {
    expect(dialog.type()).toBe("prompt");
    await waitForDialogObservation();
    await dialog.accept("Playwright demo");
  });
  await page.getByRole("button", { name: "Click for JS Prompt" }).click();
  await expect(page.locator("#result")).toHaveText("You entered: Playwright demo");
});