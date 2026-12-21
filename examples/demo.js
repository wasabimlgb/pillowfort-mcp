// Exercise the real MCP tool handlers against a tiny local Studio fixture.
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js'
import { createServer } from '../dist/server.js'
import { home, studioOrigin } from '../dist/ui.js'

const client = new Client({ name: 'local-demo', version: '1' })
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage()
  await page.route('**/*', (route) => {
    const url = route.request().url()
    if (url === home)
      return route.fulfill({
        contentType: 'text/html',
        body: '<iframe src="' + studioOrigin + '/"></iframe>',
      })
    if (url === studioOrigin + '/')
      return route.fulfill({
        contentType: 'text/html',
        body: `
      <h2>My Projects</h2><h3>Moon Hopper</h3>
      <textarea placeholder="What would you like to do next?"></textarea>
      <button>Send message</button><output>Not sent</output>
      <script>document.querySelector('button').onclick=()=>document.querySelector('output').textContent='Sent'</script>`,
      })
    return route.abort()
  })
  await page.goto(home)
  const [serverSide, clientSide] = InMemoryTransport.createLinkedPair()
  await createServer({ pages: () => [page], select: () => page }).connect(serverSide)
  await client.connect(clientSide)
  async function run(name, args = {}) {
    const result = await client.callTool({ name, arguments: args })
    assert.ok(!result.isError, result.content[0].text)
    return result.content[0].text
  }
  const projects = JSON.parse(await run('pillowfort_list_projects'))
  assert.deepEqual(projects, ['Moon Hopper'])
  console.log('Local fixture · Projects:', projects.join(', '))
  const prompt = 'Give the player one extra jump before landing.'
  await run('pillowfort_edit_game', { prompt })
  const frame = page.frame({ url: studioOrigin + '/' })
  assert.equal(await frame.locator('textarea').inputValue(), prompt)
  assert.equal(await frame.locator('output').innerText(), 'Not sent')
  console.log('Draft:', prompt)
  console.log('Verified: no message sent.')
} finally {
  await client.close()
  await browser.close()
}
