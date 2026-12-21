import { chromium, expect, type Browser } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const authStateDirectory = path.resolve(
  __dirname,
  "../../playwright/.auth"
);

async function saveLoginState(  browser: Browser,  username: string,  password: string,  authStateFile: string
): Promise<void> {
  const context = await browser.newContext();

  try {
    const page = await context.newPage();

    await page.goto("https://qaplayground.com/bank/login");
    await page.getByRole("textbox", { name: "Username" }).fill(username);
    await page.getByRole("textbox", { name: "Password" }).fill(password);
    await page.getByRole("button", { name: "Sign in to SecureBank" }).click();
    await expect(page).toHaveURL(/\/bank\/dashboard$/);

    await context.storageState({ path: authStateFile });
  } finally {
    await context.close();
  }
}

export default async function loginAuthStateSetup(): Promise<void> {
  await mkdir(authStateDirectory, { recursive: true });

  const browser = await chromium.launch();

  try {
    await saveLoginState(
      browser,
      "standard_user",
      "bank_sauce",
      path.join(authStateDirectory, "standard-user.json")
    );
    await saveLoginState(
      browser,
      "admin_user",
      "admin_sauce",
      path.join(authStateDirectory, "admin-user.json")
    );
  } finally {
    await browser.close();
  }
}