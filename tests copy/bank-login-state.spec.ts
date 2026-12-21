import { expect, test } from "@playwright/test";
import path from "node:path";

const authStateDirectory = path.resolve(
  __dirname,
  "../playwright/.auth"
);

test("keeps standard and admin login states separate", async function ({  browser, page}) {
  const standardContext = await browser.newContext({
    storageState: path.join(authStateDirectory, "standard-user.json"),
  });
  const adminContext = await browser.newContext({
    storageState: path.join(authStateDirectory, "admin-user.json"),
  });

  try {
    const standardPage = await standardContext.newPage();
    const adminPage = await adminContext.newPage();

    await standardPage.goto("https://qaplayground.com/bank/dashboard");
    await adminPage.goto("https://qaplayground.com/bank/dashboard");

    await expect(standardPage).toHaveURL(/\/bank\/dashboard$/);
    await expect(adminPage).toHaveURL(/\/bank\/dashboard$/);
    await expect(
      standardPage.getByText("standard_user", { exact: true })
    ).toBeVisible();
    await expect(
      adminPage.getByText("admin_user", { exact: true })
    ).toBeVisible();
  } finally {
    await standardContext.close();
    await adminContext.close();
  }
});
