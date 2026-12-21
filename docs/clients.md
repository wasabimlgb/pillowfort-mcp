# Local client setup

Use Node.js 22.14+, npm and desktop Chrome. Pick one client. These examples pin [the npm release](https://www.npmjs.com/package/pillowfort-mcp) and start in read-only mode. Check the [MCP Registry entry](https://registry.modelcontextprotocol.io/v0.1/servers/io.github.wasabimlgb%2Fpillowfort-mcp/versions/2.0.0) for the package identity.

## Codex

```sh
codex mcp add pillowfort -- npx -y pillowfort-mcp@2.0.0 --read-only
codex mcp get pillowfort
```

## Claude Code

```sh
claude mcp add --transport stdio pillowfort -- npx -y pillowfort-mcp@2.0.0 --read-only
```

## Google Antigravity

Register a local stdio server in the Antigravity CLI.

```sh
agy mcp add pillowfort -- npx -y pillowfort-mcp@2.0.0 --read-only
```

Open `/mcp` in Antigravity CLI to check the connection. For the desktop app, merge the [JSON example below](#cursor-and-other-stdio-clients-using-mcpservers) into `~/.gemini/config/mcp_config.json`. Choose one setup method to avoid duplicate entries.

See [Google’s Antigravity MCP documentation](https://antigravity.google/docs/mcp/) for the global and workspace settings. This example follows the documented stdio interface and has not been tested in Antigravity.

## Cursor and other stdio clients using mcpServers

Merge this entry into the existing MCP settings. Some clients use a different top-level configuration key.

```json
{
  "mcpServers": {
    "pillowfort": {
      "command": "npx",
      "args": ["-y", "pillowfort-mcp@2.0.0", "--read-only"]
    }
  }
}
```

Remove --read-only for editing. Append either --cdp or --extension to attach to Chrome. Restart the client connection after changes. Do not point two persistent clients at one profile concurrently. The CLI writes protocol messages to stdout. Running the server manually will wait for MCP input.

## VS Code

Merge the following into your user-profile `mcp.json` or workspace `.vscode/mcp.json`. VS Code uses the [`servers` configuration format](https://code.visualstudio.com/docs/agents/reference/mcp-configuration).

```json
{
  "servers": {
    "pillowfort": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "pillowfort-mcp@2.0.0", "--read-only"]
    }
  }
}
```

## Windows paths

If your client cannot launch npx directly on Windows, use `cmd.exe` as the command and prepend `"/d", "/c", "npx"` to the args array. Keep the package and version fixed.

## Run from source

For local development, run `npm ci` and `npm run build` from the repository root. Replace `npx -y pillowfort-mcp@2.0.0` with `node "/absolute/path/to/index.js"` and keep the desired server flags. Use `(Resolve-Path .\index.js).Path` to find the script in PowerShell.
