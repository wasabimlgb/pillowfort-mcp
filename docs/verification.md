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

The installed Chrome extension, real account workflows, Linux and Windows execution, and other agent clients remain unverified. The CI matrix is configured for future runs.
