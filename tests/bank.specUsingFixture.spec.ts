import { expect } from "@playwright/test";
import { test } from "../src/fixtures/loginFixture";

test(
  "shows the standard-user and admin dashboards side by side",
  async function ({ userLogin, adminLogin }) {
  await expect(userLogin).toHaveURL(/\/bank\/dashboard$/);
  await expect(
    userLogin.getByRole("heading", { name: /welcome back, Alex/i })
  ).toBeVisible();

  await expect(adminLogin).toHaveURL(/\/bank\/dashboard$/);
  await expect(
    adminLogin.getByRole("heading", { name: /Welcome back, Admin/i })
  ).toBeVisible();
}
);
