import test from 'node:test'
import assert from 'node:assert/strict'
import { EventEmitter } from 'node:events'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'
import { Session, options } from '../dist/browser/session.js'
import { allowed, home } from '../dist/ui.js'

test('reject conflicting modes and unknown flags', () => {
  assert.throws(() => options(['--cdp', '--extension']))
  assert.throws(() => options(['--readonly']))
  assert.equal(options([]).mode, 'persistent')
  assert.equal(options(['--cdp', '--read-only']).readOnly, true)
})
test('exact web origin and path boundary', () => {
  assert.ok(allowed(home))
  for (const s of [
    'not a url',
    'http://labs.google.com/pillowfort/',
    'https://user@labs.google.com/pillowfort/',
    'https://labs.google.com.evil.test/pillowfort/',
    home + '%2e%2e/private',
    home.replace('fort/', 'fortress/'),
    'blob:' + home,
  ])
    assert.equal(allowed(s), false)
})
for (const mode of ['extension', 'cdp', 'persistent'])
  test(mode + ' session contract with fake Playwright transport', async () => {
    const a = { url: () => home, isClosed: () => false },
      b = { url: () => home + 'game/2', isClosed: () => false }
    const ctx = Object.assign(new EventEmitter(), {
      pages: () => [a, b, { url: () => 'https://example.org' }],
      close: () => ctx.emit('close'),
    })
    const browser = Object.assign(new EventEmitter(), {
      contexts: () => [ctx],
      close: () => browser.emit('disconnected'),
    })
    const session = new Session(mode, {
      launchPersistentContext: async (dir, o) => {
        assert.match(dir, /pillowfort-mcp/)
        assert.equal(o.headless, false)
        return ctx
      },
      connectOverCDP: async (url, o) => {
        assert.equal(url, mode === 'cdp' ? 'remote-debugging://chrome' : 'extension://chrome')
        assert.equal(o.noDefaults, true)
        return browser
      },
    })
    assert.deepEqual(await session.pages(), [a, b])
    await assert.rejects(session.select('read', {}))
    await assert.rejects(session.select('switch_tab', { url: home, index: 1 }))
    assert.equal(await session.select('switch_tab', { url: b.url(), index: 1 }), b)
    assert.equal(await session.select('read', {}), b)
    assert.equal(await session.select('open', { url: home }), a)
    await session.close()
  })
test('read-only mode omits mutating tools entirely', async (t) => {
  const c = new Client({ name: 'check', version: '1' })
  t.after(() => c.close())
  await c.connect(
    new StdioClientTransport({ command: process.execPath, args: ['index.js', '--read-only'] }),
  )
  const names = (await c.listTools()).tools.map((x) => x.name.replace(/^pillowfort_/, '')).sort()
  assert.deepEqual(
    names,
    [
      'tabs',
      'switch_tab',
      'open',
      'read',
      'list_projects',
      'wait',
      'screenshot',
      'take_screenshot',
      'get_project',
      'get_generation_status',
      'wait_for_generation',
    ].sort(),
  )
  assert.ok(
    (await c.callTool({ name: 'pillowfort_click', arguments: { role: 'button', name: 'Delete' } }))
      .isError,
  )
})
