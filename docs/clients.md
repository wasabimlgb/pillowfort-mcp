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

## Google Antigravity

From the built repository root, register a local stdio server in the Antigravity CLI.

```sh
agy mcp add pillowfort -- node "$PWD/index.js" --read-only
```

Open `/mcp` in Antigravity CLI to check the connection. For the desktop app, merge the [JSON example below](#cursor-and-other-stdio-clients-using-mcpservers) into `~/.gemini/config/mcp_config.json` with the absolute path to this checkout. Choose one setup method to avoid duplicate entries.

See [Google’s Antigravity MCP documentation](https://antigravity.google/docs/mcp/) for the global and workspace settings. This example follows the documented stdio interface and has not been tested in Antigravity.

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

## VS Code

Merge the following into your user-profile `mcp.json` or workspace `.vscode/mcp.json`. VS Code uses the [`servers` configuration format](https://code.visualstudio.com/docs/agents/reference/mcp-configuration). Replace the script path with the full path to your built checkout.

```json
{
  "servers": {
    "pillowfort": {
      "type": "stdio",
      "command": "node",
      "args": ["/absolute/path/to/pillowfort-mcp/index.js", "--read-only"]
    }
  }
}
```

## Windows paths

In PowerShell, run `(Resolve-Path .\index.js).Path` in the built repository. For CLI examples replace `"$PWD/index.js"` with the quoted path. In JSON, use forward slashes such as `"C:/Projects/pillowfort-mcp/index.js"` or escape each backslash.
