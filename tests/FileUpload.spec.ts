import { expect, test } from "@playwright/test";
import path from "node:path";

test("upload test", async ({ page }) => {
  const userProfile = process.env.USERPROFILE;

  if (!userProfile) {
    throw new Error("USERPROFILE environment variable is not set");
  }

  const filePath = path.join(
    userProfile,
    "Downloads",
    "transcript_1797151096935.pdf"
  );

  await page.goto("https://qaplayground.com/practice/file-upload");
  const fileUpload = page.getByTestId("fu-single-input");
  await fileUpload.setInputFiles(filePath);

  const uploadResult = page.getByTestId("result-s01");
  await expect(uploadResult).toContainText(path.basename(filePath));
  await expect(uploadResult).toContainText("selected");
  const filePath1 = path.join(
    userProfile,
    "Downloads",
    "transcript_1797151096935.pdf"
  );
  const dropZone = page.getByTestId("fu-drop-zone");
  await dropZone.drop(
    { files: filePath1 },
    { position: { x: 1, y: 1 } }
  );
  const uploadResult1 = page.getByTestId("result-s04");
  await expect(uploadResult1).toContainText(path.basename(filePath1));
  await expect(uploadResult1).toContainText("Dropped");
  await expect(uploadResult1).toContainText("Dropped");
  await page.waitForTimeout(5000);
});
