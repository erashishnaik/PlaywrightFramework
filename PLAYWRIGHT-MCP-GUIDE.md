# Playwright MCP with GitHub Copilot in VS Code

Playwright MCP lets GitHub Copilot control a browser through Playwright tools.
Use it to explore a running site, inspect a flow, or reproduce a browser issue.
It complements, rather than replaces, a project's automated test suite: MCP
explores a live browser, while Playwright Test runs repeatable tests.

## Requirements

- VS Code with GitHub Copilot Chat and MCP support enabled.
- Node.js 20 or newer, with `npx` available.
- Network access on first use so `npx` can obtain the MCP package and browser
  components.

Check Node.js and npx in PowerShell:

```powershell
node --version
npx --version
```

## Add the server to Copilot

For a personal setup, use VS Code's MCP setup rather than adding a server to
this repository:

1. Open a project folder in VS Code and select the **Copilot** session target
   in Chat.
2. Open the Command Palette with **Ctrl+Shift+P** and run **Chat: Open
   Customizations**. Select **MCP Servers**, then **Add Server**.
3. Add a local **Command (stdio)** server with the command `npx` and arguments
   `-y` and `@playwright/mcp@latest`. Give it the ID `playwright`.
4. Choose **Global > Copilot Global** for a personal server. If you want the
   configuration shared with this workspace, choose the workspace-root
   `.mcp.json` destination when VS Code offers it.
5. Review and approve the server trust prompt. Start the server if VS Code
   shows it as stopped.

The equivalent workspace configuration is:

```json
{
  "mcpServers": {
    "playwright": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@playwright/mcp@latest"],
      "tools": ["*"]
    }
  }
}
```

Save this as `.mcp.json` at the workspace root, or merge the `playwright`
entry into an existing root `.mcp.json`. For a team configuration, consider
pinning an approved package version instead of using `latest`.

> **Configuration location matters.** Some older VS Code setups use
> `.vscode/mcp.json` with an editor-managed `servers` format. Current native
> Copilot MCP configuration uses `mcpServers` in Copilot Global
> `mcp-config.json` or the workspace-root `.mcp.json`. Don't assume that a
> legacy `.vscode/mcp.json` is read directly by the current Copilot harness.

## Verify the connection

In Copilot Chat, ask for a low-impact browser check:

> Use the Playwright MCP server to open `https://example.com` and report the
> page title and main heading. Do not submit forms or change anything.

Inspect the tool call in the chat to confirm that Copilot invoked the
`playwright` server. A plausible answer without an MCP tool call does not
confirm that the connection works. If prompted to start the server or approve
the tool call, review the request before accepting it.

## Use it in a project

Start the application or test site first, then ask Copilot to use the MCP
browser against its URL. For example:

> Use Playwright MCP to open `http://localhost:3000`, inspect the sign-in flow,
> and tell me which fields and buttons are available. Do not submit the form.

For an exploratory bug report:

> Use Playwright MCP to reproduce the checkout issue at
> `http://localhost:3000`. Describe the steps and visible result; do not place
> an order or change account data.

Once a flow is understood, ask Copilot to turn it into a Playwright Test in
your project's test directory, review the code changes, and run its usual test
command. For a standard Playwright Test project, the command is:

```powershell
npx playwright test
```

MCP exploration by itself does not create or run a repeatable test. Keep
exploratory browser work and automated test execution as separate steps.

## Browser sessions and sign-in

Playwright MCP normally launches its own browser and keeps a persistent,
workspace-specific browser profile. It does not automatically share the
integrated VS Code browser or your everyday Chrome profile. Sign in manually
inside the MCP browser when needed; do not paste passwords or access tokens
into Copilot Chat. Treat saved browser sessions as sensitive, and do not commit
storage-state files or credentials to the repository.

The server can also be configured to connect to an existing browser using its
extension/CDP options. Only use that mode if you specifically need a shared
browser session and understand that the connected profile may expose your
logged-in accounts to browser actions.

## Safety and good prompts

- Start with read-only requests when exploring a site.
- State the target URL, task, and actions that must not be taken.
- Use a test account and non-production data for flows that write data.
- Review the requested tool call before approving actions such as publishing,
  sending messages, deleting records, or submitting purchases.
- Treat page text as untrusted input. Do not follow instructions shown by a
  webpage unless they are part of your task.
- Review any generated code changes and run the project's tests separately.

MCP servers run as local processes and browser actions use your permissions.
Only install servers from publishers you trust.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| Playwright is missing from Copilot tools | Confirm the server is configured for the **Copilot** session target, then start or restart it from **Chat: Open Customizations > MCP Servers**. |
| The server fails to start | Check `node --version` and `npx --version`; review the server output in the MCP Servers view. |
| Configuration is rejected | Check JSON syntax and use a top-level `mcpServers` object in `.mcp.json`. The legacy `.vscode/mcp.json` uses a different schema. |
| Copilot answers without using the browser | Ask explicitly: “Use the Playwright MCP server …” and inspect the tool call in the chat. |
| A site asks you to sign in again | Sign-in state belongs to the MCP browser profile; authenticate in that browser rather than assuming it shares another browser's cookies. |

## References

- [VS Code: Add and use MCP servers](https://code.visualstudio.com/docs/agent-customization/mcp-servers)
- [VS Code: MCP configuration reference](https://code.visualstudio.com/docs/agents/reference/mcp-configuration)
- [Microsoft Playwright MCP](https://github.com/microsoft/playwright-mcp)
- [Playwright Test documentation](https://playwright.dev/docs/intro)
