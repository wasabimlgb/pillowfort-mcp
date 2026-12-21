import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'
import { createInterface } from 'node:readline'
import { fileURLToPath } from 'node:url'
const client = new Client({ name: 'pillowfort-check', version: '1' })
await client.connect(
  new StdioClientTransport({
    command: process.execPath,
    args: [fileURLToPath(new URL('../index.js', import.meta.url))],
  }),
)
console.log((await client.listTools()).tools.length, 'tools')
async function check(name, args = {}) {
  const r = await client.callTool({ name: 'pillowfort_' + name, arguments: args })
  const item = r.content[0]
  console.log(
    name,
    r.isError ? 'ERROR' : 'OK',
    item.type === 'image' ? item.data.length : item.text.slice(0, 3000),
  )
  return !r.isError
}
const lines = createInterface({ input: process.stdin })
try {
  await check('open')
  for await (const line of lines) {
    if (line === 'quit') break
    try {
      for (const args of JSON.parse(line)) if (!(await check(...args))) break
    } catch (e) {
      console.error(e.message)
    }
  }
} finally {
  lines.close()
  await client.close()
}
