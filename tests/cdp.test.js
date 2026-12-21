import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { chromium } from 'playwright'
import { Session } from '../dist/browser/session.js'
import { home } from '../dist/ui.js'

test('CDP attaches to a disposable Chrome and leaves it running on detach', async (t) => {
  const profile = await mkdtemp(join(tmpdir(), 'pillowfort-cdp-'))
  let context
  // Windows locks files in the profile until the browser process exits.
  t.after(async () => {
    await context?.close()
    await rm(profile, { recursive: true, force: true, maxRetries: 5 })
  })
  context = await chromium.launchPersistentContext(profile, {
    channel: 'chrome',
    headless: true,
    args: ['--remote-debugging-port=0'],
  })
  const page = context.pages()[0]
  await page.route('**/*', (r) => r.fulfill({ contentType: 'text/html', body: '<h1>fixture</h1>' }))
  await page.goto(home)
  const session = new Session('cdp', {
    connectOverCDP: (endpoint, options) =>
      chromium.connectOverCDP(endpoint + '?userDataDir=' + encodeURIComponent(profile), {
        ...options,
        timeout: 10000,
      }),
  })
  try {
    assert.equal((await session.pages()).length, 1)
    const selected = await session.select('read', {})
    assert.equal(await selected.locator('h1').innerText(), 'fixture')
  } finally {
    await session.close()
  }
  assert.equal(page.isClosed(), false)
})
