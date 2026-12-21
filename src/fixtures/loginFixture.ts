import { expect, test as base, type Page } from "@playwright/test";

type MyFixtures = {
  userLogin: Page;
  adminLogin: Page;
};

async function signIn(  page: Page,  username: string,  password: string): Promise<void> {
  await page.goto("https://qaplayground.com/bank/login");
  await page.getByRole("textbox", { name: "Username" }).fill(username);
  await page.getByRole("textbox", { name: "Password" }).fill(password);
  await page.getByRole("button", { name: "Sign in to SecureBank" }).click();
  await expect(page).toHaveURL(/\/bank\/dashboard$/);
}

export const test = base.extend<MyFixtures>({
  userLogin: async function ({ browser }, use) {
    const context = await browser.newContext();

    try {
      const page = await context.newPage();
      await signIn(page, "standard_user", "bank_sauce");
      await use(page);
    } finally {
      await context.close();
    }
  },
  adminLogin: async function ({ browser }, use) {
    const context = await browser.newContext();

    try {
      const page = await context.newPage();
      await signIn(page, "admin_user", "admin_sauce");
      await use(page);
    } finally {
      await context.close();
    }
  },
});

export  const myFixtures = { loginFixture: test };
