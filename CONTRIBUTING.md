# Contributing

Use Node.js 22.14+ and Chrome. Run npm ci, npm run build, npm run check, npm test and npm run test:pack. Format with npx prettier --write src tests. TypeScript sources are authoritative. Keep stdio stdout reserved for MCP. Never commit generated dist, browser profiles, recordings or live test output.

Add a fixture and assertions for every new command, including failure states. Keep UI selectors scoped to the intended frame. Test consent and ambiguous controls. Review the read-only allowlist separately. npm run test:live is opt-in. Close other clients using the same profile first.

For a local release rehearsal run npm pack and inspect the file list. CI only builds and tests. No publish job or registry credentials are needed. Before distribution verify the package name, site usage terms, license, client compatibility and real-account flows on a disposable project.
