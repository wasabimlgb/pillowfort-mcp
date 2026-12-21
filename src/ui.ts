import { z } from 'zod'
import type { Page, Frame, Locator } from 'playwright'
type FrameKey = 'main' | 'studio' | 'game'
export const home = 'https://labs.google.com/pillowfort/'
export const studioOrigin = 'https://labs-playground-927343.ue.r.appspot.com'
export function allowed(url: string) {
  if (!URL.canParse(url)) return false
  const u = new URL(url)
  return (
    u.protocol === 'https:' &&
    u.origin === 'https://labs.google.com' &&
    /^\/pillowfort(\/|$)/.test(u.pathname) &&
    !u.username &&
    !u.password
  )
}
export const timeout = { timeout: 5000 }
export const index = z.number().int().nonnegative()
export const label = z.string().min(1)
export const frame = z.enum(['main', 'studio', 'game']).optional()
export const url = z.string().url().refine(allowed)
export const confirm = z.boolean().default(false)
export function check(ok: boolean) {
  if (!ok) throw Error('请先取得用户授权，再传 confirm=true')
}
export function frames(p: Page) {
  if (!allowed(p.url())) throw Error('请先打开 Pillowfort 或手动完成登录')
  const main = p.mainFrame()
  const studio = main.childFrames().find((f) => f.url().startsWith(studioOrigin + '/'))
  const game = studio?.childFrames().find((f) => f.url().startsWith('blob:' + studioOrigin + '/'))
  return { main, studio, game }
}
export function target(p: Page, key?: FrameKey) {
  const all = frames(p)
  const f = key ? all[key] : (all.studio ?? all.main)
  if (!f) throw Error('目标框架未加载，请重新读取')
  return f
}
export const button = (f: Frame | Locator, name: string | RegExp) =>
  f.getByRole('button', { name, exact: true })
export const text = (f: Frame | Locator, name: string) =>
  f.getByText(name, { exact: true }).filter({ visible: true })
export const nth = (loc: Locator, i?: number) => (i === undefined ? loc : loc.nth(i))
export const click = async (loc: Locator) => {
  await loc.click(timeout)
  return '已点击，请读取页面核实结果'
}
export const role = z.enum([
  'button',
  'link',
  'tab',
  'menuitem',
  'option',
  'checkbox',
  'switch',
  'radio',
  'combobox',
  'slider',
  'textbox',
  'heading',
  'text',
])
export function locate(p: Page, a: z.output<z.ZodObject<typeof selector>>) {
  const f = target(p, a.frame)
  return nth(
    a.role === 'text' ? text(f, a.name) : f.getByRole(a.role, { name: a.name, exact: true }),
    a.index,
  )
}
export const selector = { role, name: label, index: index.optional(), frame }
export const controls = {
  restart: 'Restart game',
  pause: 'Pause and return to editing',
  resume: 'Resume game',
  stop: 'Stop and reset game',
  mute: 'Mute audio',
  unmute: 'Unmute audio',
  fullscreen: 'Enter full screen',
  exit_fullscreen: 'Exit full screen',
  chat: 'Open chat',
  thread: 'Open chat thread',
  versions: 'Previous versions',
  edit: 'Editing mode',
  annotate: 'Annotation mode',
  reset_camera: 'Reset camera',
  home: 'Go to Home',
  settings: 'Game settings',
  random: 'Random game idea',
  shake: 'Shake things up',
  attachment: 'Add attachment',
  media: 'Add media attachment',
}
export async function snapshot(
  p: Page,
  { frame, offset = 0 }: { frame?: FrameKey; offset?: number } = {},
) {
  const chunks = []
  for (const [key, f] of Object.entries(frames(p))) {
    if (!f || (frame && frame !== key)) continue
    const original = f.url()
    const tree = await f
      .locator('body')
      .ariaSnapshot({ timeout: 10000 })
      .catch(async (error) => {
        if (error.name !== 'TimeoutError') throw error
        const visible = await f.evaluate(() => document.body?.innerText?.slice(0, 100000))
        if (!visible) throw error
        return '[Text only. Accessibility snapshot timed out.]\n' + visible
      })
    if (f.url() !== original || frames(p)[key as FrameKey] !== f)
      throw Error('Page changed. Read again.')
    chunks.push('[' + key + ']\n' + tree)
  }
  if (!chunks.length) throw Error('目标框架未加载')
  frames(p)
  const tree = chunks.join('\n')
  return (
    p.url() +
    '\n' +
    tree.slice(offset, offset + 24000) +
    (tree.length > offset + 24000 ? '\nnext offset ' + (offset + 24000) : '')
  )
}
