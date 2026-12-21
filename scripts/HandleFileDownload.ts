import { test, expect } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

test('verify file download completes and is not empty', async ({ page }) => {
  await page.goto('https://example.com');

  // 1. Trigger and wait for the download
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Download CSV' }).click(),
  ]);

  // 2. Ensure the download did not fail mid-transfer (returns null if successful)
  expect(await download.failure()).toBeNull();

  // 3. Save the file to a known path (this waits until the download completes)
  const filePath = path.join(__dirname, 'downloads', download.suggestedFilename());
  await download.saveAs(filePath);

  // 4. Verify the file exists on disk and is not empty (0 bytes)
  expect(fs.existsSync(filePath)).toBeTruthy();
  const stats = fs.statSync(filePath);
  expect(stats.size).toBeGreaterThan(0);

  // 5. (Optional) Read and verify the file content
  const fileContent = fs.readFileSync(filePath, 'utf-8');
  expect(fileContent).toContain('Order ID,Customer,Total');
});
