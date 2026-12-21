import { mkdtempSync, rmSync, writeFileSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'

const dir = mkdtempSync(join(tmpdir(), 'pillowfort-pack-'))
function npm(args, cwd) {
  return execFileSync(process.execPath, [process.env.npm_execpath, ...args], { cwd, encoding: 'utf8' })
}
const c = new Client({ name: 'package-check', version: '1' })
try {
  const [archive] = JSON.parse(
    npm(['pack', '--silent', '--json', '--pack-destination', dir], process.cwd()),
  )
  for (const { path } of archive.files)
    assert.match(
      path,
      /^(dist\/.*\.js|docs\/.*\.md|index\.js|server\.json|package\.json|LICENSE|README(\.zh-CN)?\.md|SECURITY\.md)$/,
    )
  writeFileSync(join(dir, 'package.json'), '{"private":true}')
  npm(
    ['install', '--ignore-scripts', '--no-audit', '--no-fund', '--no-save', join(dir, archive.filename)],
    dir,
  )
  const root = join(dir, 'node_modules', 'pillowfort-mcp')
  const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
  const server = JSON.parse(readFileSync(join(root, 'server.json'), 'utf8'))
  assert.equal(pkg.mcpName, server.name)
  assert.equal(pkg.version, server.version)
  assert.equal(server.packages.length, 1)
  assert.deepEqual(server.packages[0], {
    registryType: 'npm',
    identifier: pkg.name,
    version: pkg.version,
    transport: { type: 'stdio' },
  })
  const bin = join(root, 'index.js')
  assert.equal(
    npm(['exec', '--offline', '--', 'pillowfort-mcp', '--version'], dir).trim(),
    archive.version,
  )
  await c.connect(new StdioClientTransport({ command: process.execPath, args: [bin], cwd: dir }))
  assert.equal((await c.listTools()).tools.length, 41)
  console.log('Package contents, installed binary and stdio verified:', archive.filename)
} finally {
  await c.close()
  rmSync(dir, { recursive: true, force: true })
}
