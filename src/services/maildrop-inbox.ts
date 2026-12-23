import { setTimeout as delay } from "node:timers/promises";
import type { BrowserContext, Page } from "@playwright/test";

interface MaildropMessage {
  id: string;
  subject: string;
}

interface MaildropMessageDetails {
  html?: string | null;
  data?: string | null;
}

interface MaildropResponse<T> {
  data?: T;
  errors?: Array<{ message: string }>;
}

const apiUrl = "https://api.maildrop.cc/graphql";
const inboxQuery = "query Inbox($mailbox: String!) { inbox(mailbox: $mailbox) { id subject } }";
const messageQuery =
  "query Message($mailbox: String!, $id: String!) { message(mailbox: $mailbox, id: $id) { html data } }";
const mailWaitTimeoutMs = 45_000;
const pollIntervalMs = 2_000;

export class MaildropInbox {
  async verifyAddress(context: BrowserContext, email: string): Promise<Page> {
    const mailbox = this.getMailboxName(email);
    const deadline = Date.now() + mailWaitTimeoutMs;

    while (Date.now() < deadline) {
      const result = await this.request<{ inbox: MaildropMessage[] }>(inboxQuery, { mailbox });
      if (!Array.isArray(result.inbox)) {
        throw new Error("Maildrop API response did not contain an inbox.");
      }

      for (const message of result.inbox) {
        if (!/verify/i.test(message.subject)) {
          continue;
        }

        const details = await this.request<{ message: MaildropMessageDetails | null }>(
          messageQuery,
          { mailbox, id: message.id },
        );
        const verificationUrl = details.message
          ? this.findVerificationUrl(details.message)
          : undefined;
        if (verificationUrl) {
          const verificationPage = await context.newPage();
          await verificationPage.goto(verificationUrl, { waitUntil: "domcontentloaded" });
          return verificationPage;
        }
      }

      await delay(Math.min(pollIntervalMs, Math.max(0, deadline - Date.now())));
    }

    throw new Error(
      `No QA Playground verification email arrived in the Maildrop inbox for ${email} within ${mailWaitTimeoutMs / 1_000} seconds.`,
    );
  }

  private async request<T>(query: string, variables: Record<string, string>): Promise<T> {
    const response = await fetch(apiUrl, {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/json",
      },
      body: JSON.stringify({ query, variables }),
      signal: AbortSignal.timeout(10_000),
    });

    if (!response.ok) {
      const details = (await response.text()).slice(0, 300);
      throw new Error(`Maildrop API request failed (${response.status}): ${details}`);
    }

    const result: MaildropResponse<T> = await response.json();
    if (result.errors?.length) {
      throw new Error(
        `Maildrop API returned an error: ${result.errors.map(({ message }) => message).join("; ")}`,
      );
    }
    if (!result.data) {
      throw new Error("Maildrop API response did not contain data.");
    }

    return result.data;
  }

  private getMailboxName(email: string): string {
    const [mailbox, domain, ...extra] = email.split("@");
    if (!mailbox || domain?.toLowerCase() !== "maildrop.cc" || extra.length > 0) {
      throw new Error("The test email must be a Maildrop address ending in @maildrop.cc.");
    }
    return mailbox;
  }

  private findVerificationUrl(message: MaildropMessageDetails): string | undefined {
    const body = `${message.html ?? ""}\n${message.data ?? ""}`;
    const candidates = [
      ...Array.from(body.matchAll(/href\s*=\s*["']([^"']+)["']/gi), (match) => match[1]),
      ...(body.match(/https?:\/\/[^\s"'<>]+/g) ?? []),
    ].filter((candidate): candidate is string => Boolean(candidate));

    for (const candidate of candidates) {
      const normalized = candidate.replace(/&amp;/g, "&").replace(/&#x3d;/gi, "=");
      let url: URL;
      try {
        url = new URL(normalized, "https://qaplayground.com");
      } catch {
        continue;
      }

      const isQaPlayground =
        url.hostname === "qaplayground.com" || url.hostname.endsWith(".qaplayground.com");
      if (isQaPlayground && /verify/i.test(`${url.pathname}${url.search}`)) {
        return url.toString();
      }
    }

    return undefined;
  }
}
