import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { Session, options } from './browser/session.js'
import { createServer, version } from './server.js'

const args = process.argv.slice(2)
const { mode, readOnly } = options(args)
if (args.includes('--help'))
  console.log(
    'pillowfort-mcp [--read-only] [--cdp | --extension]\nDefault: dedicated local Chrome profile. CDP grants browser-wide access.',
  )
else if (args.includes('--version')) console.log(version)
else {
  const session = new Session(mode)
  const server = createServer(session, readOnly)
  server.server.onclose = () => {
    void session.close().catch((e) => console.error(e.message))
  }
  for (const signal of ['SIGINT', 'SIGTERM'] as const) process.once(signal, () => void server.close())
  await server.connect(new StdioServerTransport())
}
