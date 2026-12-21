import { expect, type Browser, type BrowserContext, type Page } from "@playwright/test";

type BankRole = "standard user" | "admin";

type BankSession = {
  context: BrowserContext;
  page: Page;
};

const bankUsers: Record<BankRole, { username: string; password: string }> = {
  "standard user": { username: "standard_user", password: "bank_sauce" },
  admin: { username: "admin_user", password: "admin_sauce" },
};

export class BankPage {
  private readonly sessions = new Map<BankRole, BankSession>();

  constructor(private readonly browser: Browser) {}

  async loginAs(role: BankRole): Promise<void> {
    if (this.sessions.has(role)) {
      throw new Error(`A ${role} bank session is already open`);
    }

    const context = await this.browser.newContext();

    try {
      const page = await context.newPage();
      const credentials = bankUsers[role];

      await page.goto("https://qaplayground.com/bank/login");
      await page.getByRole("textbox", { name: "Username" }).fill(credentials.username);
      await page.getByRole("textbox", { name: "Password" }).fill(credentials.password);
      await page.getByRole("button", { name: "Sign in to SecureBank" }).click();
      await expect(page).toHaveURL(/\/bank\/dashboard$/);

      this.sessions.set(role, { context, page });
    } catch (error) {
      await context.close();
      throw error;
    }
  }

  async openDashboard(role: BankRole): Promise<void> {
    const session = this.getSession(role);
    await session.page.goto("https://qaplayground.com/bank/dashboard");
  }

  async expectDashboard(role: BankRole, greeting: RegExp): Promise<void> {
    const page = this.getSession(role).page;
    await expect(page).toHaveURL(/\/bank\/dashboard$/);
    await expect(page.getByRole("heading", { name: greeting })).toBeVisible();
  }

  async close(): Promise<void> {
    const sessions = Array.from(this.sessions.values());
    this.sessions.clear();

    for (const session of sessions) {
      await session.context.close();
    }
  }

  private getSession(role: BankRole): BankSession {
    const session = this.sessions.get(role);

    if (!session) {
      throw new Error(`The ${role} bank session has not been opened`);
    }

    return session;
  }
}
