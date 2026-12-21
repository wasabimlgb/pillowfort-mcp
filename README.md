<p align="center"><img src="assets/banner.jpg" width="100%" alt="Pillowfort MCP · a pixel-art gamepad jumping across a mountain pass"></p>

<h1 align="center">Google Labs Pillowfort MCP Server</h1>
<p align="center"><strong>Let your coding agent play the game, find a bug and replay the fix.</strong></p>

<p align="center">
  <a href="https://github.com/wasabimlgb/pillowfort-mcp/actions/workflows/ci.yml"><img src="https://github.com/wasabimlgb/pillowfort-mcp/actions/workflows/ci.yml/badge.svg?branch=main" alt="CI on main"></a>
  <a href="package.json"><img src="https://img.shields.io/badge/Node.js-22.14%2B-BCFA70?labelColor=17254B" alt="Node.js 22.14 or newer"></a>
  <a href="https://www.npmjs.com/package/pillowfort-mcp"><img src="https://img.shields.io/npm/v/pillowfort-mcp?labelColor=17254B&amp;color=BCFA70" alt="npm version"></a>
  <a href="https://registry.modelcontextprotocol.io/v0.1/servers/io.github.wasabimlgb%2Fpillowfort-mcp/versions/2.0.0"><img src="https://img.shields.io/badge/MCP%20Registry-listed-73EBD0?labelColor=17254B" alt="MCP Registry"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-B7A9FF?labelColor=17254B" alt="MIT license"></a>
</p>

<p align="center"><b>English</b> · <a href="README.zh-CN.md">简体中文</a>　 |　 <a href="#quick-start">Quick start</a> · <a href="docs/clients.md">Client setup</a> · <a href="docs/tools.md">Tools</a> · <a href="#faq">FAQ</a></p>

**Pillowfort MCP** is an unofficial Model Context Protocol server for [Google Labs Pillowfort](https://labs.google.com/pillowfort/). Use it with [Codex, Claude Code, Google Antigravity, Cursor or VS Code](docs/clients.md) to create and edit games, playtest them in Chrome and compare screenshots and scores. It runs locally with Playwright and uses the English Pillowfort interface.

## Watch Codex catch a lost attempt

![Codex scores, clicks outside the goal, requests a fix and verifies that the same click no longer costs an attempt](assets/neon-nine.gif)

In **Neon Nine**, clicking outside the left post cost a shot. Codex asked Pillowfort to warn the player instead, restarted the game and replayed the same clicks.

| Test input | Before the edit | After the edit |
| --- | --- | --- |
| Shoot into the top left corner | 1 goal in 1 attempt | 1 goal in 1 attempt |
| Click outside the goal | 1 goal in **2 attempts** | **1 attempt** and an “AIM INSIDE” warning |
| Shoot into the top right corner | Not tested | 2 goals in 2 attempts |

[See the exact inputs and results](docs/verification.md#neon-nine). The GIF uses real MCP screenshots with captions and shortened waits. The agent read the scoreboard after each action, so it could tell a successful fix from a successful button click.

## Quick start

### Connect Codex with one command

Install [Node.js 22.14+](package.json), npm and desktop Chrome. Run this command from any directory. On first use, npx downloads the pinned version from npm. No checkout or build is required.

```sh
codex mcp add pillowfort -- npx -y pillowfort-mcp@2.0.0 --read-only
```

This example starts in read-only mode. For another client, choose its setup below.

| Client | Setup |
| --- | --- |
| [Codex](docs/clients.md#codex) | Used for the live playtest above |
| [Claude Code](docs/clients.md#claude-code) | Register a local server with `claude mcp add` |
| [Google Antigravity](docs/clients.md#google-antigravity) | Use `agy mcp add` or the desktop JSON configuration |
| [Cursor](docs/clients.md#cursor-and-other-stdio-clients-using-mcpservers) | Add a JSON entry under `mcpServers` |
| [VS Code](docs/clients.md#vs-code) | Add a local stdio entry under `servers` |

Only Codex has been tested in a live game. See [Windows setup](docs/clients.md#windows-paths).

### Send your first prompt

Start a new agent session. Sign in directly in the Chrome window when it opens.

> Call `pillowfort_open` and wait for me to sign in. Then use `pillowfort_list_projects` to list the visible game titles. Leave my projects unchanged.

Seeing your game titles confirms the connection. If you see the public introduction instead, finish signing in to that Chrome profile and retry. **To play or edit**, remove `--read-only` from the client configuration and reconnect. Keep client approval enabled for writes.

### Try a draft without a Google account

Install Git, [Node.js 22.14+](package.json), npm and desktop Google Chrome. Run the following in a terminal.

```sh
git clone https://github.com/wasabimlgb/pillowfort-mcp.git
cd pillowfort-mcp
npm ci
npm run demo
```

The [local demo](examples/demo.js) builds the server, lists a simulated project and drafts a double jump. Look for `Verified: no message sent.` It uses no Google account or generation credits. To skip the demo, replace the last command with `npm run build`.

## What can I ask my agent to do?

| Task | Try this prompt | Tools |
| --- | --- | --- |
| Inspect a scene | “Capture the current screen. Do any buttons cover the score?” | `pillowfort_screenshot` |
| Create a game | “Draft a one-button lunar lander with three fuel cells. Show me the prompt before submitting.” | `pillowfort_create_game` |
| Reproduce a bug | “Focus the game. Press Space twice before landing. Capture the player position after each press.” | `pillowfort_pointer`, `pillowfort_key` |
| Fix and retest | “Draft a fix for the extra jump. After I approve, wait for the build, repeat the inputs and compare the results.” | `pillowfort_edit_game`, `pillowfort_wait_for_generation`, `pillowfort_restart_game` |

[Browse the tool reference](docs/tools.md) for project management, chat, assets, versions and exports. The server exposes [41 tool names including aliases](tests/browser.test.js) or [11 in read-only mode](tests/session.test.js).

## FAQ

### How does Pillowfort MCP differ from Playwright MCP?

[Playwright MCP](https://github.com/microsoft/playwright-mcp) gives agents general browser controls. Pillowfort MCP uses [Playwright under the hood](src/browser/session.ts) and adds [game-specific operations](src/tools/workflows.ts). For example, one call can open a project by title. An agent can then read the game frame, replay inputs and compare the score without having to rediscover the editor controls each time.

### Do I need a Chrome extension or an API key?

No. The server needs no API key. The default mode launches a separate Chrome profile at `~/.pillowfort-mcp/chrome`. Use one active server per profile. Live projects require a Google account with Pillowfort access, and generation may consume credits.

| To use… | Choose | Access |
| --- | --- | --- |
| A dedicated Chrome window | No extra flag | Sign in once in the separate profile |
| Selected existing tabs | `--extension` | Choose tabs through the [Playwright Extension](https://chromewebstore.google.com/detail/playwright-extension/mmlmfjhmonkocbjadbfplnigmagldckm) |
| Your running Chrome session | `--cdp` | Enable remote debugging at `chrome://inspect/#remote-debugging` and approve the connection. This grants browser-wide access. |

Use `pillowfort_tabs` and `pillowfort_switch_tab` to select the right project. Disable remote debugging when finished.

### Can the agent change or publish my game?

With write access, yes. [Create and edit tools](src/server.ts) draft by default. Submitting through those tools requires both `submit=true` and `confirm=true`. Generic mouse and keyboard actions can still trigger changes. Review the target, visibility and credit cost in your client. Live actions reach Google and your model may receive game text and screenshots. [Security and privacy](SECURITY.md)

### Is this an official Google integration? Can I install it from npm?

This is an independent [MIT-licensed](LICENSE) project. The [npm package](https://www.npmjs.com/package/pillowfort-mcp) is `pillowfort-mcp`. The [official MCP Registry entry](https://registry.modelcontextprotocol.io/v0.1/servers/io.github.wasabimlgb%2Fpillowfort-mcp/versions/2.0.0) is `io.github.wasabimlgb/pillowfort-mcp`. Run `npx -y pillowfort-mcp@2.0.0 --version` to verify the installation. Expected output is `2.0.0`.

### How do I verify a build?

Run `npm test` for simulated browser tests and protocol checks, `npm run test:pack` for a local package install or `npm run test:live -- --fresh` for a public-site smoke test. The [verification log](docs/verification.md) explains what each check covers. If a request times out, inspect the page before resubmitting. A build indicator alone can be misleading.

---

<img align="left" src="assets/logo.png" width="64" alt="Pillowfort MCP mascot">

**Found a playtest that fails?** [Report it](https://github.com/wasabimlgb/pillowfort-mcp/issues/new) with the client, Chrome version, browser mode and steps to reproduce. Leave out account details and private project links. [Contributing guide](CONTRIBUTING.md)
