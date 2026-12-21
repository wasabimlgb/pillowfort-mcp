import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'
import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
const temp = process.argv.includes('--fresh')
  ? await mkdtemp(join(tmpdir(), 'pillowfort-live-'))
  : undefined
const c = new Client({ name: 'live-smoke', version: '1' })
async function call(name, args = {}) {
  const r = await c.callTool({ name: 'pillowfort_' + name, arguments: args })
  if (r.isError) throw Error(name + ' failed: ' + r.content[0].text.slice(0, 150))
  return r.content[0]
}
try {
  await c.connect(
    new StdioClientTransport({
      command: process.execPath,
      args: ['index.js', '--read-only'],
      env: { ...process.env, HOME: temp ?? process.env.HOME },
    }),
  )
  const opened = await call('open')
  console.log('Opened:', new URL(opened.text.split(/\s/)[0]).pathname.split('/').slice(0, 3).join('/'))
  const tabs = JSON.parse((await call('tabs')).text)
  assert.ok(tabs.length > 0, 'No Pillowfort tab. Sign in manually.')
  const main = (await call('read', { frame: 'main' })).text
  assert.match(main, /Pillowfort|iframe|Showcase/i)
  assert.equal((await call('screenshot')).mimeType, 'image/jpeg')
  if (main.includes('Sign in with Google'))
    console.log('Public page verified. Authenticated checks skipped.')
  else {
    const studio = await call('read', { frame: 'studio' })
    assert.match(studio.text, /My projects|Game settings|Game controls/i)
    await call('get_project')
    await call('get_generation_status')
    console.log('Studio readable. No write operations attempted.')
  }
} finally {
  await c.close()
  if (temp) await rm(temp, { force: true, recursive: true, maxRetries: 5 })
}
