import { expect, test } from "@playwright/test";

test("count items after scrolling", async function ({ page }) {
  await page.goto("https://qaplayground.com/practice/infinite-scroll");

  const scrollContainer = page.getByTestId("scroll-container-simple");
  const items = scrollContainer.locator('[data-testid^="item-"]');
  const itemCountBeforeScrolling = await items.count();

  console.log("Items before scrolling:", itemCountBeforeScrolling);

  const endMarker = scrollContainer.getByTestId("end-of-list-simple");
  let scrollAttempts = 0;

  while ((await endMarker.count()) === 0 && scrollAttempts < 10) {
    await scrollContainer.evaluate(function (element) {
      const container = element as HTMLElement;
      container.scrollTop = container.scrollHeight;
    });

    await page.waitForTimeout(500);
    scrollAttempts++;
  }

  await expect(endMarker).toBeAttached();
  await endMarker.scrollIntoViewIfNeeded();

  const itemCountAfterScrolling = await items.count();
  expect(itemCountAfterScrolling).toBeGreaterThan(itemCountBeforeScrolling);
  console.log("Items after scrolling:", itemCountAfterScrolling);

  const scrollContainerDynamic = page.getByTestId("scroll-container-dynamic");
  const totalElemets =scrollContainerDynamic.locator("[data-invoice-id^='INV-']");
  const scrollActionElement = scrollContainerDynamic.getByRole("button", {name: "Action"});

  while ( (await scrollActionElement.count()) ===0){
    scrollContainerDynamic.evaluate(function(element){
      const scrollDynamic = element as HTMLElement;
      scrollDynamic.scrollTop = scrollDynamic.scrollHeight     
    })
     await page.waitForTimeout(1000);
  }
  scrollActionElement.click();
  expect(page.getByTestId("result-s02")).toBeVisible();
  await page.waitForTimeout(1000);
});