import { Given, Then, When, type DataTable } from "@cucumber/cucumber";
import { expect } from "@playwright/test";
import { PlaywrightWorld } from "../support/world";

Given(
  "I open the books data table",
  async function (this: PlaywrightWorld) {
    await this.booksTablePage.open();
  }
);

When(
  "I read the authors on the current page",
  async function (this: PlaywrightWorld) {
    this.bookAuthors = await this.booksTablePage.readVisibleAuthors();
  }
);

Then(
  "I see these book authors:",
  async function (this: PlaywrightWorld, expectedAuthors: DataTable) {
    const authors = expectedAuthors.raw().map((row) => row[0]);
    expect(this.bookAuthors).toEqual(authors);
  }
);
