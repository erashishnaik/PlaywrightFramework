import { mkdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { expect } from "@playwright/test";
import { test } from "../src/fixtures/loginFixture";
import { existsSync } from "node:fs";
import { context } from "@cucumber/cucumber";

test("downloads the transaction CSV", async ({ userLogin, page }) => {
  await userLogin.goto("https://qaplayground.com/bank/transactions");

  const [download] = await Promise.all([
    userLogin.waitForEvent("download"),
    userLogin.getByRole("button", { name: "Download CSV" }).click(),
  ]);


  expect(download.suggestedFilename()).toMatch(/\.csv$/i);

  const downloadDirectory = join(__dirname, "downloads");
  await mkdir(downloadDirectory, { recursive: true });

  const savedFilePath = join(downloadDirectory, download.suggestedFilename());
  await download.saveAs(savedFilePath);

  const csvContent = await readFile(savedFilePath, "utf8");
  expect(csvContent).toContain("ID,Date,Account,Description,Category,Amount");
  expect(csvContent).toContain("Direct Deposit");

  const[download1] = await Promise.all([userLogin.waitForEvent('download'),
userLogin.getByRole("button", {name: "Download CSV"}).click()]);
    const directoryPath = join(__dirname, "downloads", download1.suggestedFilename())
    await download1.saveAs(directoryPath);
    const path1 = existsSync(directoryPath);
    expect(path1).toBe(true);
});

test("checking New Tab Code", async ({ page }) => {
  await page.goto("https://qaplayground.com/practice/tabs-windows");

  const [newTab] = await Promise.all([
    page.context().waitForEvent("page"),
    page.getByRole("link", { name: "Open in New Tab" }).click(),
  ]);

  await newTab.waitForLoadState();
  await expect(page.getByRole("link", { name: "Open in New Tab" })).toBeEnabled();

  const allPages = page.context().pages();
  const firstTab = allPages[0];
  await firstTab.bringToFront();


  const [popup] = await Promise.all([
    page.waitForEvent("popup"),
    page.getByRole("button", { name: "Open Popup Window" }).click(),
  ]);
  await popup.waitForLoadState();

  await expect(page.getByRole("link", { name: "Open in New Tab" })).toBeEnabled();

  await popup.close();
  await page.screenshot({
    path: join(__dirname, "..", "screenshots", "tabs-windows.png"),
  });
  await page.waitForTimeout(5000);
});