# Verification scope

| Check | What it can establish |
| --- | --- |
| npm run check | Strict TypeScript and source/test formatting. |
| npm test | Stdio registration, tool visibility, session selection, URL filtering, simulated project and editor flows in headless Chrome. Page requests are routed to fixtures. CDP also connects to a disposable local Chrome instance. The extension transport is simulated. |
| npm run test:pack | Builds a tarball, checks its contents, installs in a temporary directory, starts the installed binary and lists MCP tools. It may fetch dependencies. Nothing is published. |
| npm run test:live -- --fresh | Opens a separate test profile, reads the public site and takes a screenshot. No project writes. |
| npm run test:live | Uses the dedicated profile, never the everyday Chrome profile. Tries Studio reads if already signed in. |

Use a private disposable project and an explicit budget for further manual validation. First verify the correct account, then try the following.

1. Launch each supported mode independently, list tabs, select a project, read Studio and capture a screenshot. Disconnect without closing unrelated tabs.
2. Read the home and all-projects views. Compare counts and titles with the UI. Check search, sort, duplicate names and empty results.
3. Draft a game. After approval submit, check progress, inspect errors and confirm the game actually runs. Record account or credit restrictions.
4. Pause and resume. Verify keyboard and pointer interactions, chat, settings, annotation, version list and attachments. Test a single approved edit and compare before and after.
5. Download an export. Inspect its contents without executing untrusted files. Verify the browser save path.
6. With explicit approval only, test rename, copy, remix, restore and deletion on disposable targets. Validate the destination and visibility of any publication separately.

A fixture pass does not verify a production selector, account authorization, usage rights, billing, distribution or compatibility on a different platform. Never publish a game merely to verify a build.

## Local run for 2.0.0

On macOS with Node 24.2 and Chrome, the strict build, formatting, ten automated tests and local package install passed. A fresh profile and the existing dedicated profile both reached the public about page and passed the read and screenshot smoke checks. Neither exposed authenticated Studio. No credits were consumed, no account project was changed and no publication was made.

That run did not test authenticated workflows. The [cross-platform CI run](https://github.com/wasabimlgb/pillowfort-mcp/actions/runs/50725586534) subsequently passed on Ubuntu, macOS and Windows with Node.js 22 and 24. See the separate authenticated playtest below.

## Neon Nine

[Watch the playtest](../assets/neon-nine.gif) · Codex used the local stdio server in CDP mode to create a new penalty shootout in Google Labs Pillowfort. The GIF uses selected MCP screenshots. Captions identify the tools and preserve the observed counts. Timing is condensed. The account, project URL and browser profile are private.

The following checks used a 1470 × 746 CSS pixel viewport. Coordinates apply only to this game at this size. Each run started from zero. Counts below come from `pillowfort_read` in the game frame.

| Action | Original goals / attempts | After edit |
| --- | --- | --- |
| Shoot top left at (495, 284) | 1 / 1 | 1 / 1 |
| Click outside the left post at (376, 319) | 1 / 2 | 1 / 1, amber frame and “AIM INSIDE” |
| Shoot top right at (965, 281) | Not attempted | 2 / 2 |

Codex paused the game, drafted the change with `pillowfort_edit_game` and submitted it with `pillowfort_click`. After generation, it restarted the game and repeated the input sequence with `pillowfort_pointer`. The warning cleared without changing the score. The final shot checked that the fix still allowed valid kicks.

The initial Play action timed out even though the player opened. The generation status also reported a playable control while the Play button was disabled. Check screenshots and game state before retrying an action. This run covers one game and one edit. It does not verify publishing, deletion, every MCP client or the extension connection.
