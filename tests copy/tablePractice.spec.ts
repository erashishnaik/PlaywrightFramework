import { expect, test } from "@playwright/test";

test("testing table values", async ({ page }) => {
  await page.goto("https://qaplayground.com/practice/data-table");
  const table = page.getByRole("table", { name: "Books data table" });
  const headers = table.locator("thead th");
  const rows = table.locator("tbody tr");

  const headerNames = await headers.allTextContents();

  let AuthorIndex = -1;
  for (let i = 0; i < headerNames.length; i++) {
    if (headerNames[i].toLowerCase().trim().includes("book author")) {
      AuthorIndex = i;
    }
  }
  expect(AuthorIndex).toBeGreaterThanOrEqual(0);
  const allRows = await rows.all();
  console.log(allRows);
  const Authors: string[] = [];
  for (let i = 0; i < allRows.length; i++) {
    const rowBy = allRows[i].locator("td");
    const cellTexts = await rowBy.allTextContents();
    const AuthorName = cellTexts[AuthorIndex];
    Authors.push(AuthorName);
  }
  console.log(Authors);
}
)