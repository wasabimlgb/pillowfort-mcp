# Security and privacy

Use the dedicated Chrome profile for least exposure. The profile under ~/.pillowfort-mcp/chrome contains browser login data. Keep it private. Never paste credentials, cookies or tokens into tool arguments. Complete login in the browser.

CDP gives the process access to the entire connected browser session. Only enable it on a trusted device and disable remote debugging afterwards. Extension mode lets you choose tabs. The URL filter limits tool targets, it does not sandbox navigations, browser downloads, third-party frames or page scripts. Screenshots include the whole web viewport.

Use --read-only when inspecting projects. It removes input and editing tools. It still permits opening the homepage, selecting tabs and reading content. Page loads may have side effects. Page text, uploaded files and game output are untrusted. The MCP client and its model may receive project text, URLs and screenshots. The server has no separate analytics endpoint.

In write mode keep client approval enabled. A confirm argument is supplied by the caller and cannot authenticate human consent. Generic input can activate destructive UI. Review the current account, title, recipients, credit costs and action before approval. Use a disposable private project for tests. Do not open downloaded executables. Exported files are saved under ~/Downloads/Pillowfort and browser settings can also create another copy.

Report vulnerabilities privately to the repository maintainer. Do not include project identifiers, login state, private games or unredacted traces in public issues.
