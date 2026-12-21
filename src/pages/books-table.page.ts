import { type Page } from "@playwright/test";

export class BooksTablePage {
  constructor(private readonly page: Page) {}

  async open(): Promise<void> {
    await this.page.goto("https://qaplayground.com/practice/data-table");
  }

  async readVisibleAuthors(): Promise<string[]> {
    const table = this.page.getByRole("table", { name: "Books data table" });
    const headers = await table.locator("thead th").allTextContents();
    let authorColumnIndex = -1;

    for (let index = 0; index < headers.length; index++) {
      if (headers[index].trim().toLowerCase().includes("book author")) {
        authorColumnIndex = index;
        break;
      }
    }

    if (authorColumnIndex === -1) {
      throw new Error("Could not find the Book Author column in the table");
    }

    const rows = await table.locator("tbody tr").all();
    const authors: string[] = [];

    for (const row of rows) {
      const cells = await row.locator("td").allTextContents();
      const author = cells[authorColumnIndex];

      if (author === undefined) {
        throw new Error("A book row does not contain a Book Author cell");
      }

      authors.push(author.trim());
    }

    return authors;
  }
}
