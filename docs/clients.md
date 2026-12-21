# Local client setup

Build once with npm ci and npm run build. Run these examples in a POSIX shell from the repository root. On Windows use an absolute path instead of $PWD/index.js. Use absolute paths to node and the script if a desktop app has a different PATH.

## Codex

```sh
codex mcp add pillowfort -- node "$PWD/index.js" --read-only
codex mcp get pillowfort
```

## Claude Code

```sh
claude mcp add --transport stdio pillowfort -- node "$PWD/index.js" --read-only
```

## Cursor and other stdio clients using mcpServers

Merge this entry into the existing MCP settings. Replace the script path. Some clients use a different top-level configuration key.

```json
{
  "mcpServers": {
    "pillowfort": {
      "command": "node",
      "args": ["/absolute/path/to/pillowfort-mcp/index.js", "--read-only"]
    }
  }
}
```

Remove --read-only for editing. Append either --cdp or --extension to attach to Chrome. Restart the client connection after changes. Do not point two persistent clients at one profile concurrently. The CLI writes protocol messages to stdout. Running the server manually will wait for MCP input.
