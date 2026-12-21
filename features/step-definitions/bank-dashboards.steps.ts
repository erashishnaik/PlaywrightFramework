import { Given, Then, When } from "@cucumber/cucumber";
import { PlaywrightWorld } from "../support/world";

Given(
  "I log in as the standard user and the admin in separate sessions",
  async function (this: PlaywrightWorld) {
    await this.bankPage.loginAs("standard user");
    await this.bankPage.loginAs("admin");
  }
);

When(
  "both users open their dashboards",
  async function (this: PlaywrightWorld) {
    await this.bankPage.openDashboard("standard user");
    await this.bankPage.openDashboard("admin");
  }
);

Then(
  "the standard user sees the Alex dashboard",
  async function (this: PlaywrightWorld) {
    await this.bankPage.expectDashboard("standard user", /welcome back, Alex/i);
  }
);

Then(
  "the admin sees the Admin dashboard",
  async function (this: PlaywrightWorld) {
    await this.bankPage.expectDashboard("admin", /welcome back, Admin/i);
  }
);
