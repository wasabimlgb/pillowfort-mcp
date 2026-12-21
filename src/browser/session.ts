import { chromium, type BrowserContext, type Page, type Browser } from 'playwright'
import { join } from 'node:path'
import { homedir } from 'node:os'
import { allowed } from '../ui.js'

export type Mode = 'persistent' | 'cdp' | 'extension'
export function options(args: string[]) {
  const flags = new Set(args)
  for (const arg of flags)
    if (!['--cdp', '--extension', '--read-only', '--help', '--version'].includes(arg))
      throw Error('Unknown flag: ' + arg)
  if (flags.has('--cdp') && flags.has('--extension')) throw Error('Choose one browser mode')
  const mode: Mode = flags.has('--cdp') ? 'cdp' : flags.has('--extension') ? 'extension' : 'persistent'
  return { mode, readOnly: flags.has('--read-only') }
}
export function connection(mode: Exclude<Mode, 'persistent'>) {
  return mode === 'cdp' ? 'remote-debugging://chrome' : 'extension://chrome'
}
export class Session {
  private context?: BrowserContext
  private browser?: Browser
  private page?: Page
  constructor(
    private mode: Mode,
    private engine: typeof chromium = chromium,
  ) {}
  private async connect() {
    if (this.context) return this.context
    const clear = () => {
      this.context = undefined
      this.page = undefined
      this.browser = undefined
    }
    if (this.mode === 'persistent') {
      this.context = await this.engine.launchPersistentContext(
        join(homedir(), '.pillowfort-mcp', 'chrome'),
        {
          channel: 'chrome',
          headless: false,
          acceptDownloads: true,
        },
      )
      this.context.once('close', clear)
    } else {
      this.browser = await this.engine.connectOverCDP(connection(this.mode), {
        timeout: 45000,
        noDefaults: true,
        headers:
          this.mode === 'extension'
            ? {
                'x-playwright-extension-client-name': 'Pillowfort MCP',
                'x-playwright-extension-close-tabs-on-disconnect': 'false',
              }
            : undefined,
      })
      this.browser.once('disconnected', clear)
      this.context = this.browser.contexts()[0]
      if (!this.context) {
        await this.browser.close()
        throw Error('No Chrome context available')
      }
    }
    return this.context
  }
  async pages() {
    return (await this.connect()).pages().filter((p) => allowed(p.url()))
  }
  async select(name: string, args: { url?: string; index?: number }) {
    const context = await this.connect()
    const pages = await this.pages()
    if (name === 'switch_tab') {
      const choice = pages[args.index!]
      if (!choice || choice.url() !== args.url) throw Error('Tab changed. Refresh tabs.')
      this.page = choice
    } else if (name === 'open') {
      this.page = pages.find((p) => p.url() === args.url) ?? (await context.newPage())
    } else if (!this.page || this.page.isClosed() || !allowed(this.page.url())) {
      if (pages.length !== 1)
        throw Error('Select a Pillowfort tab with tabs + switch_tab, or use open and sign in.')
      this.page = pages[0]
    }
    return this.page
  }
  async close() {
    if (this.mode === 'persistent') await this.context?.close()
    else await this.browser?.close()
  }
}
