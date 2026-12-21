import test from 'node:test'
import assert from 'node:assert/strict'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js'
import { chromium } from 'playwright'
import { createServer } from '../dist/server.js'
import { home } from '../dist/ui.js'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

test('stdio handshake', async (t) => {
  const client = new Client({ name: 'test', version: '1' })
  t.after(() => client.close())
  await client.connect(new StdioClientTransport({ command: process.execPath, args: ['index.js'] }))
  assert.equal((await client.listTools()).tools.length, 41)
})

test('Chrome with simulated Pillowfort', async (t) => {
  const browser = await chromium.launch({ channel: 'chrome' })
  t.after(() => browser.close())
  const page = await browser.newPage()
  await page.route('**/*', (route) =>
    route.fulfill({
      contentType: 'text/html',
      body: '<textarea aria-label="Idea"></textarea><button onclick="this.textContent=123">Build</button>',
    }),
  )
  const [a, b] = InMemoryTransport.createLinkedPair()
  const client = new Client({ name: 'test', version: '1' })
  t.after(() => client.close())
  await createServer({ select: () => page, pages: () => [page] }).connect(a)
  await client.connect(b)
  const call = (name, args = {}) => client.callTool({ name: 'pillowfort_' + name, arguments: args })
  assert.ok((await call('open', { url: home + '../other' })).isError)
  assert.match((await call('open')).content[0].text, /Idea/)
  await call('fill', { prompt: '星际探险' })
  assert.equal(await page.locator('textarea').inputValue(), '星际探险')
  await call('click', { role: 'button', name: 'Build' })
  assert.match((await call('read')).content[0].text, /123/)
  await page.goto('https://accounts.google.com/')
  assert.ok((await call('read')).isError)
})

test('Studio and nested game workflows in an isolated profile', async (t) => {
  const browser = await chromium.launch({ channel: 'chrome' })
  t.after(() => browser.close())
  const p = await browser.newPage()
  const origin = 'https://labs-playground-927343.ue.r.appspot.com'
  const studio = `<h2>My Projects</h2><button>View all</button>
    <div><h3>Orbit</h3><button aria-label="More options" onclick="document.querySelector('aside').hidden=false">...</button></div>
    <aside hidden><span onclick="this.textContent='Naming'">Rename</span></aside>
    <h2>SHOWCASE</h2><h3>Demo</h3><button>View all</button><button>Play game</button>
    <input placeholder="Search"><button>filter_list Last Edited arrow_drop_down</button><span>Alphabetical</span>
    <textarea placeholder="What's your game idea?"></textarea>
    <textarea placeholder="What would you like to do next?"></textarea>
    <button onclick="this.textContent='Sent'">Send</button><button>Send message</button>
    <button onclick="this.textContent='Resume game'">Pause and return to editing</button>
    <button>Restart game</button><button>Remix game</button>
    <button>Game settings</button><span>Guide me</span><input type=checkbox role=switch>
    <button>Open chat thread</button><div role=log>First message</div>
    <button aria-expanded=true>Previous versions</button><span>Version 1</span>
    <button onclick="document.querySelector('#restore').showModal()">Restore version</button>
    <dialog id=restore>Version 1<button onclick="this.parentNode.close()">Restore</button></dialog>
    <button aria-haspopup="dialog" onclick="document.querySelector('#publish').showModal()">Publish game</button>
    <dialog id=publish>Orbit<span>Public</span><button onclick="this.parentNode.close()">Publish</button></dialog>
    <div role=status>Generating</div>
    <input type=file><a download="demo.txt" href="data:text/plain,hello">Export</a>
    <iframe></iframe><script>document.querySelector('iframe').src=URL.createObjectURL(new Blob(['<button>Jump</button>'],{type:'text/html'}))</script>`
  await p.route('**/*', (r) =>
    r.fulfill({
      contentType: 'text/html',
      body: r.request().url().startsWith(origin)
        ? studio
        : '<iframe style="width:950px;height:650px" src="' + origin + '/"></iframe>',
    }),
  )
  await p.goto(home)
  const [a, b] = InMemoryTransport.createLinkedPair()
  const client = new Client({ name: 'test', version: '1' })
  t.after(() => client.close())
  const temp = await mkdtemp(join(tmpdir(), 'pillowfort-test-'))
  t.after(() => rm(temp, { force: true, recursive: true }))
  await createServer({ select: () => p, pages: () => [p] }, false, temp).connect(a)
  await client.connect(b)
  const call = (name, args = {}) => client.callTool({ name: 'pillowfort_' + name, arguments: args })
  async function ok(name, args) {
    const r = await call(name, args)
    assert.ok(!r.isError, name + ' ' + r.content[0].text)
    return r.content[0].text
  }
  assert.match(await ok('tabs'), /pillowfort/)
  assert.match(await ok('switch_tab', { index: 0, url: home }), /Jump/)
  assert.match(await ok('read', { frame: 'game' }), /Jump/)
  await ok('click', { role: 'button', name: 'Jump', frame: 'game' })
  await ok('gallery', { section: 'projects' })
  assert.equal(await ok('list_projects', { search: 'Orb', sort: 'Alphabetical' }), '["Orbit"]')
  assert.ok((await call('project', { title: 'Orbit', action: 'Delete' })).isError)
  await ok('project', { title: 'Orbit', action: 'Rename' })
  await ok('wait', { text: 'Naming', seconds: 2 })
  await ok('showcase', { action: 'play' })
  assert.ok((await call('showcase', { action: 'remix' })).isError)
  await ok('control', { action: 'pause' })
  await ok('hover', { role: 'button', name: 'Resume game' })
  await ok('create_game', { prompt: '火星' })
  await ok('edit_game', { prompt: '添加星星' })
  assert.ok((await call('create_game', { prompt: 'test', submit: true })).isError)
  const f = p.frames()[1]
  assert.deepEqual(await f.locator('textarea').evaluateAll((nodes) => nodes.map((n) => n.value)), [
    '火星',
    '添加星星',
  ])
  await ok('create_game', { prompt: '测试', submit: true, confirm: true })
  await ok('wait', { text: 'Sent', seconds: 2 })
  await ok('upload', { filename: 'demo.png', data: 'YWJj', confirm: true })
  assert.equal(await f.locator('input[type=file]').evaluate((el) => el.files[0].name), 'demo.png')
  await ok('pointer', { action: 'drag', x: 50, y: 50, points: [{ x: 55, y: 55 }] })
  await ok('key', { key: 'Escape' })
  assert.equal((await call('screenshot')).content[0].mimeType, 'image/jpeg')
  await ok('get_project')
  await ok('open_project', { title: 'Orbit' })
  await f
    .getByRole('button', { name: 'Resume game' })
    .evaluate((e) => (e.textContent = 'Pause and return to editing'))
  await ok('pause_game')
  await ok('play_game')
  await ok('restart_game')
  await ok('remix_game', { confirm: true })
  await ok('configure_game', { setting: 'Guide me', value: 'On' })
  assert.equal(await f.getByRole('switch').isChecked(), true)
  assert.match(await ok('get_chat_history'), /First message/)
  assert.match(await ok('list_versions'), /Version 1/)
  await ok('restore_version', { version: 'Version 1', confirm: true })
  await ok('publish_game')
  await ok('publish_game')
  assert.equal(await f.locator('#publish').isVisible(), true)
  assert.ok(
    (await call('publish_game', { submit: true, confirm: true, title: 'Orb', audience: 'Public' }))
      .isError,
  )
  await ok('publish_game', { submit: true, confirm: true, title: 'Orbit', audience: 'Public' })
  assert.equal(JSON.parse(await ok('get_generation_status')).state, 'running')
  assert.equal(JSON.parse(await ok('wait_for_generation', { seconds: 1 })).timedOut, true)
  for (const [message, expected] of [
    ['Generation failed', 'failed'],
    ['Your game is ready', 'complete'],
    ['', 'unknown'],
  ]) {
    await f.getByRole('status').evaluate((e, m) => (e.innerText = m), message)
    assert.equal(JSON.parse(await ok('get_generation_status')).state, expected)
    if (message) assert.equal(JSON.parse(await ok('wait_for_generation')).state, expected)
  }
  await ok('keyboard_input', { key: 'ArrowUp' })
  await ok('mouse_input', { action: 'move', x: 5, y: 5 })
  await ok('drag', { x: 10, y: 10, points: [{ x: 40, y: 50 }] })
  await ok('upload_asset', { filename: 'asset.png', data: 'YWJj', confirm: true })
  assert.equal((await call('take_screenshot')).content[0].mimeType, 'image/jpeg')
  const file = await ok('export_game', { role: 'link', name: 'Export', confirm: true })
  const { readFile, unlink } = await import('node:fs/promises')
  assert.equal(await readFile(file, 'utf8'), 'hello')
  await unlink(file)
  await f.locator('aside').evaluate((el) => {
    const card = document.querySelector('h3').parentNode
    el.innerHTML =
      '<span>Rename</span><span>Make a copy</span><span>Delete</span><dialog><input value="Orbit"><button>Save</button></dialog><dialog>Nova<button>Delete</button></dialog>'
    const [rename, copy, del] = el.querySelectorAll('span')
    const [r, d] = el.querySelectorAll('dialog')
    rename.onclick = () => r.showModal()
    r.querySelector('button').onclick = () => {
      card.querySelector('h3').textContent = r.querySelector('input').value
      r.close()
    }
    copy.onclick = () => el.append('Copied')
    del.onclick = () => d.showModal()
    d.querySelector('button').onclick = () => {
      card.remove()
      d.close()
    }
  })
  assert.match(await ok('duplicate_project', { title: 'Orbit', confirm: true }), /Copied/)
  await ok('rename_project', { title: 'Orbit', newTitle: 'Nova', confirm: true })
  await ok('delete_project', { title: 'Nova', confirm: true })
  assert.equal(await f.getByText('Nova', { exact: true }).filter({ visible: true }).count(), 0)
})
