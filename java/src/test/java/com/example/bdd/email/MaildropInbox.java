package com.example.bdd.email;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.microsoft.playwright.BrowserContext;
import com.microsoft.playwright.Page;
import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public class MaildropInbox {
    private static final String API_URL = "https://api.maildrop.cc/graphql";
    private static final String INBOX_QUERY =
            "query Inbox($mailbox: String!) { inbox(mailbox: $mailbox) { id subject } }";
    private static final String MESSAGE_QUERY =
            "query Message($mailbox: String!, $id: String!) { message(mailbox: $mailbox, id: $id) { html data } }";
    private static final long MAIL_WAIT_TIMEOUT_MILLIS = 45_000;
    private static final long POLL_INTERVAL_MILLIS = 2_000;
    private static final Pattern HREF_PATTERN =
            Pattern.compile("href\\s*=\\s*[\"']([^\"']+)[\"']", Pattern.CASE_INSENSITIVE);
    private static final Pattern URL_PATTERN =
            Pattern.compile("https?://[^\\s\"'<>]+", Pattern.CASE_INSENSITIVE);
    private static final ObjectMapper JSON = new ObjectMapper();
    private static final HttpClient HTTP = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(10))
            .build();

    public Page verifyAddress(BrowserContext context, String email) throws IOException, InterruptedException {
        String mailbox = getMailboxName(email);
        long deadline = System.nanoTime() + Duration.ofMillis(MAIL_WAIT_TIMEOUT_MILLIS).toNanos();

        while (System.nanoTime() < deadline) {
            ObjectNode inboxVariables = JSON.createObjectNode().put("mailbox", mailbox);
            JsonNode messages = request(INBOX_QUERY, inboxVariables).path("inbox");
            if (!messages.isArray()) {
                throw new IllegalStateException("Maildrop API response did not contain an inbox.");
            }

            for (JsonNode summary : messages) {
                if (!summary.path("subject").asText("").toLowerCase(Locale.ROOT).contains("verify")) {
                    continue;
                }

                ObjectNode messageVariables = JSON.createObjectNode()
                        .put("mailbox", mailbox)
                        .put("id", summary.path("id").asText());
                JsonNode message = request(MESSAGE_QUERY, messageVariables).path("message");
                String verificationUrl = findVerificationUrl(
                        message.path("html").asText(""),
                        message.path("data").asText(""));
                if (verificationUrl != null) {
                    Page verificationPage = context.newPage();
                    verificationPage.navigate(verificationUrl, new Page.NavigateOptions().setWaitUntil(
                            com.microsoft.playwright.options.WaitUntilState.DOMCONTENTLOADED));
                    return verificationPage;
                }
            }

            long remainingMillis = Duration.ofNanos(deadline - System.nanoTime()).toMillis();
            if (remainingMillis > 0) {
                Thread.sleep(Math.min(POLL_INTERVAL_MILLIS, remainingMillis));
            }
        }

        throw new IllegalStateException(
                "No QA Playground verification email arrived in the Maildrop inbox for "
                        + email + " within " + MAIL_WAIT_TIMEOUT_MILLIS / 1_000 + " seconds.");
    }

    private static String getMailboxName(String email) {
        String[] parts = email.split("@", -1);
        if (parts.length != 2 || parts[0].isBlank() || !"maildrop.cc".equalsIgnoreCase(parts[1])) {
            throw new IllegalArgumentException(
                    "The test email must be a Maildrop address ending in @maildrop.cc.");
        }
        return parts[0];
    }

    private static JsonNode request(String query, ObjectNode variables) throws IOException, InterruptedException {
        ObjectNode requestBody = JSON.createObjectNode()
                .put("query", query)
                .set("variables", variables);
        HttpRequest request = HttpRequest.newBuilder(URI.create(API_URL))
                .timeout(Duration.ofSeconds(10))
                .header("Accept", "application/json")
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(JSON.writeValueAsString(requestBody)))
                .build();
        HttpResponse<String> response = HTTP.send(request, HttpResponse.BodyHandlers.ofString());

        if (response.statusCode() < 200 || response.statusCode() >= 300) {
            String details = response.body().substring(0, Math.min(300, response.body().length()));
            throw new IllegalStateException(
                    "Maildrop API request failed (" + response.statusCode() + "): " + details);
        }

        JsonNode result = JSON.readTree(response.body());
        JsonNode errors = result.path("errors");
        if (errors.isArray() && !errors.isEmpty()) {
            List<String> messages = new ArrayList<>();
            errors.forEach(error -> messages.add(error.path("message").asText("Unknown GraphQL error")));
            throw new IllegalStateException("Maildrop API returned an error: " + String.join("; ", messages));
        }

        JsonNode data = result.path("data");
        if (data.isMissingNode() || data.isNull()) {
            throw new IllegalStateException("Maildrop API response did not contain data.");
        }
        return data;
    }

    private static String findVerificationUrl(String html, String data) {
        String body = html + "\n" + data;
        List<String> candidates = new ArrayList<>();
        Matcher hrefMatcher = HREF_PATTERN.matcher(body);
        while (hrefMatcher.find()) {
            candidates.add(hrefMatcher.group(1));
        }
        Matcher urlMatcher = URL_PATTERN.matcher(body);
        while (urlMatcher.find()) {
            candidates.add(urlMatcher.group());
        }

        for (String candidate : candidates) {
            String normalized = candidate.replace("&amp;", "&").replaceAll("(?i)&#x3d;", "=");
            URI url;
            try {
                url = URI.create("https://qaplayground.com").resolve(normalized);
            } catch (IllegalArgumentException ignored) {
                continue;
            }

            String host = url.getHost();
            boolean isQaPlayground = host != null
                    && (host.equalsIgnoreCase("qaplayground.com")
                    || host.toLowerCase(Locale.ROOT).endsWith(".qaplayground.com"));
            String pathAndQuery = url.getRawPath() + "?" + url.getRawQuery();
            if (isQaPlayground && pathAndQuery.toLowerCase(Locale.ROOT).contains("verify")) {
                return url.toString();
            }
        }

        return null;
    }
}
