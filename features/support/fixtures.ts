import { chromium, type Browser, type BrowserContext, type Page } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { BankPage } from "../../src/pages/bank.page";
import { BooksTablePage } from "../../src/pages/books-table.page";
import { InfiniteScrollPage } from "../../src/pages/infinite-scroll.page";
import { QaPlaygroundPage } from "../../src/pages/qa-playground.page";
import { MaildropInbox } from "../../src/services/maildrop-inbox";

export class PlaywrightFixtures {
  private browser?: Browser;
  private context?: BrowserContext;
  private page?: Page;
  private traceStarted = false;
  private bank?: BankPage;
  private booksTable?: BooksTablePage;
  private app?: QaPlaygroundPage;
  private infiniteScroll?: InfiniteScrollPage;
  private maildrop?: MaildropInbox;

  async setup(reportsDirectory: string): Promise<void> {
    await mkdir(join(reportsDirectory, "videos"), { recursive: true });
    await mkdir(join(reportsDirectory, "traces"), { recursive: true });

    this.browser = await chromium.launch({ headless: process.env.HEADLESS !== "false" });
    this.context = await this.browser.newContext({
      recordVideo: { dir: join(reportsDirectory, "videos") },
    });
    await this.context.tracing.start({ screenshots: true, snapshots: true, sources: true });
    this.traceStarted = true;
    this.page = await this.context.newPage();
    this.bank = new BankPage(this.browser);
    this.booksTable = new BooksTablePage(this.page);
    this.app = new QaPlaygroundPage(this.page);
    this.infiniteScroll = new InfiniteScrollPage(this.page);
    this.maildrop = new MaildropInbox();
  }

  async teardown(tracePath: string): Promise<void> {
    const context = this.context;
    const browser = this.browser;

    try {
      await this.bank?.close();
      if (context && this.traceStarted) {
        await context.tracing.stop({ path: tracePath });
        this.traceStarted = false;
      }
    } finally {
      try {
        await context?.close();
      } finally {
        await browser?.close();
        this.context = undefined;
        this.browser = undefined;
        this.page = undefined;
        this.bank = undefined;
        this.booksTable = undefined;
        this.app = undefined;
        this.infiniteScroll = undefined;
        this.maildrop = undefined;
      }
    }
  }

  get browserContext(): BrowserContext {
    if (!this.context) {
      throw new Error("The browser context fixture has not been initialized");
    }
    return this.context;
  }

  get currentPage(): Page {
    if (!this.page) {
      throw new Error("The page fixture has not been initialized");
    }
    return this.page;
  }

  get bankPage(): BankPage {
    if (!this.bank) {
      throw new Error("The bank page fixture has not been initialized");
    }
    return this.bank;
  }

  get booksTablePage(): BooksTablePage {
    if (!this.booksTable) {
      throw new Error("The books table page fixture has not been initialized");
    }
    return this.booksTable;
  }

  get qaPlayground(): QaPlaygroundPage {
    if (!this.app) {
      throw new Error("The QA Playground page fixture has not been initialized");
    }
    return this.app;
  }

  get infiniteScrollPage(): InfiniteScrollPage {
    if (!this.infiniteScroll) {
      throw new Error("The infinite scroll page fixture has not been initialized");
    }
    return this.infiniteScroll;
  }

  get maildropInbox(): MaildropInbox {
    if (!this.maildrop) {
      throw new Error("The Maildrop inbox fixture has not been initialized");
    }
    return this.maildrop;
  }
}
