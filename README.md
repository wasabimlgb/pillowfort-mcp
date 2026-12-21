# Google Labs Pillowfort MCP Server

![Codex playtests Neon Nine through Pillowfort MCP, fixes an off-target click that costs an attempt, and repeats the test](assets/neon-nine.gif)

**Live playtest · Neon Nine** — Codex clicked outside the goal, asked Pillowfort to fix the lost attempt, then replayed the same click. The new build warned the player and kept the attempt count at one. [See the before and after checks](docs/verification.md#neon-nine). Captured from a real game with MCP screenshots, with captions added and waits shortened.

[简体中文](README.zh-CN.md) · [Codex](docs/clients.md#codex) · [Claude Code](docs/clients.md#claude-code) · [Google Antigravity](docs/clients.md#google-antigravity) · [Cursor](docs/clients.md#cursor-and-other-stdio-clients-using-mcpservers) · [Tool reference](docs/tools.md)

**Pillowfort MCP** connects Codex, Claude Code, Google Antigravity and other coding agents to [Google Labs Pillowfort](https://labs.google.com/pillowfort/), Google's game creation tool. Ask your agent to inspect a project, playtest a jump, capture a screenshot or draft a change before spending generation credits.

This unofficial [Model Context Protocol server](src/server.ts) runs locally over stdio. It uses Playwright to operate the English Chrome interface. You can try the demo without a Google account. Live projects require Pillowfort access.

## Try a game edit without signing in

Install Git, Node.js 22.14 or newer, npm and desktop Google Chrome. Run these commands in a terminal.

```sh
git clone https://github.com/wasabimlgb/pillowfort-mcp.git
cd pillowfort-mcp
npm ci
npm run demo
```

The [demo](examples/demo.js) builds the server, calls two real MCP tools against a simulated game editor and checks that the draft stayed unsent. It needs no API key or generation credits.

```text
Local fixture · Projects: Moon Hopper
Draft: Give the player one extra jump before landing.
Verified: no message sent.
```

## How do I connect Codex to Pillowfort?

After the demo, run this from the repository root in a POSIX shell. If you skipped the demo, run `npm run build` first.

```sh
codex mcp add pillowfort -- node "$PWD/index.js" --read-only
codex mcp get pillowfort
```

Start a new Codex session and try this prompt.

> Use pillowfort_open. Let me sign in to Google in the Chrome window. Once I am ready, call pillowfort_list_projects and show the visible game titles.

The browser opens on first use. Sign in directly in Chrome. The [client guide](docs/clients.md) includes Claude Code, Google Antigravity, Cursor and Windows setup. This project has no official npm release.

## What can an agent do with a Pillowfort game?

Start with inspection. For editing and playtesting, remove `--read-only` from your client configuration and reconnect. Keep approval enabled for actions that change a project, spend credits or share content.

| Goal | Example prompt | Relevant tools |
| --- | --- | --- |
| Review the current scene | “Take a screenshot and tell me if the controls obscure the score.” | `pillowfort_get_project`, `pillowfort_screenshot` |
| Reproduce a jump bug | “Focus the game, press Space twice, then compare the before and after screenshots.” | `pillowfort_pointer`, `pillowfort_key`, `pillowfort_screenshot` |
| Draft a fix | “Draft a double jump with a cooldown. Stop before sending.” | `pillowfort_edit_game` |
| Check a submitted change | “Wait for generation. Report any error or uncertainty before starting a playtest.” | `pillowfort_wait_for_generation`, `pillowfort_play_game` |

The [tool reference](docs/tools.md) covers project management, chat, assets, versions, gameplay and export. The [stdio test](tests/browser.test.js) checks 41 registered tool names including aliases. The [read-only test](tests/session.test.js) checks the 11 available in inspection mode.

## Do I need a Chrome extension?

No. The [default browser mode](src/browser/session.ts) uses a separate Chrome profile and remembers sign-in locally. To reuse an existing browser session, choose one of the optional connection modes below.

| Flag | Behavior |
| --- | --- |
| default | Persistent, separate Chrome profile under ~/.pillowfort-mcp/chrome. One active process per profile. |
| --extension | Share selected tabs through the [Playwright Extension](https://chromewebstore.google.com/detail/playwright-extension/mmlmfjhmonkocbjadbfplnigmagldckm) in the default Chrome profile. |
| --cdp | Attach to Chrome via built-in remote debugging. Enable it at chrome://inspect/#remote-debugging on supported Chrome versions and approve the prompt. This grants browser-wide access. |
| --read-only | Combine with one browser mode to expose only 11 inspection and navigation tools. |

The browser starts on first tool use. Use pillowfort_tabs and pillowfort_switch_tab when multiple projects are open. Read the [safety notes](SECURITY.md) before enabling write access.

## Does it send my game to a hosted service?

The MCP server runs on your machine. Live actions interact with Google. Your agent and its model may receive project text and screenshots. Read the [privacy and approval guide](SECURITY.md) before connecting a personal browser.

## What has been tested?

The [verification log](docs/verification.md) separates local browser fixtures, isolated Chrome CDP and the public website from authenticated workflows. UI labels can change. A successful click does not prove a generation, export or publication completed. Check the resulting page.

Run `npm test` for the local suite, `npm run test:pack` for an isolated package install or `npm run test:live -- --fresh` for a read-only public site check. See [CI runs](https://github.com/wasabimlgb/pillowfort-mcp/actions/workflows/ci.yml).

## Help improve playtesting

Found a game interaction that fails? [Open an issue](https://github.com/wasabimlgb/pillowfort-mcp/issues/new) with the client, Chrome version, browser mode, tool name and expected behavior. Omit private project links, screenshots and login data. [Contributions](CONTRIBUTING.md) are welcome under the [MIT license](LICENSE).
