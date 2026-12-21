import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  globalSetup: "./src/fixtures/loginAuthStateSetup.ts",
  reporter: [["html", { outputFolder: "playwright-report", open: "never" }]],
});
