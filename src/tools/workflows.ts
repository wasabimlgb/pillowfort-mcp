import type { Page } from 'playwright'
import type { Tool } from '../server.js'
import { button, click, target } from '../ui.js'
import { z } from 'zod'
import { label, text, timeout, snapshot, nth, index, frames } from '../ui.js'
import { generation } from './generation.js'
export async function projectMenu(p: Page, title: string) {
  const h = target(p).getByRole('heading', { name: title, exact: true })
  const card = h.locator(
    'xpath=ancestor::*[.//*[@aria-label="More options" or @title="More options" or normalize-space(text())="More options"]][1]',
  )
  await click(button(card, 'More options'))
}
const approval = { confirm: z.literal(true).describe('Only after explicit user approval') }
const dialogs = (p: Page) =>
  target(p).locator('[role="dialog"]:visible,[role="alertdialog"]:visible,dialog[open]:visible')
async function verifyDialog(p: Page, title: string) {
  const dialog = dialogs(p)
  await dialog.waitFor({ state: 'visible', ...timeout })
  const identified = await dialog.evaluate((node, expected) => {
    const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT)
    while (walker.nextNode()) {
      const item = walker.currentNode
      if (!item.parentElement?.checkVisibility() || item.parentElement.closest('button,[role=button]'))
        continue
      const value = item.textContent?.trim()
      if (
        value === expected ||
        value?.includes('“' + expected + '”') ||
        value?.includes('"' + expected + '"')
      )
        return true
    }
    return false
  }, title)
  if (!identified)
    throw Error('Dialog does not identify the requested target. Inspect it before continuing.')
  return dialog
}
async function versions(p: Page) {
  const f = target(p)
  const b = button(f, 'Previous versions')
  if ((await b.getAttribute('aria-expanded', timeout)) !== 'true') await click(b)
  return f
}
export function registerWorkflows(tool: Tool) {
  generation(tool)
  tool(
    'get_project',
    'Inspect current project URL, title, player and visible Studio details.',
    {},
    async (p) => {
      const f = target(p)
      return JSON.stringify({
        url: p.url(),
        headings: await f.getByRole('heading').allInnerTexts(),
        player: !!frames(p).game,
        details: await snapshot(p, { frame: frames(p).studio ? 'studio' : 'main' }),
      })
    },
  )
  tool(
    'open_project',
    'Open a uniquely titled project from the current list.',
    { title: label },
    async (p, a) => {
      await click(target(p).getByRole('heading', { name: a.title, exact: true }))
      return snapshot(p)
    },
  )
  tool(
    'rename_project',
    'Open Rename and submit the new title in the rename dialog.',
    { title: label, newTitle: label, ...approval },
    async (p, a) => {
      await projectMenu(p, a.title)
      await click(text(target(p), 'Rename'))
      const d = dialogs(p)
      const field = d.getByRole('textbox')
      if ((await field.inputValue(timeout)) !== a.title)
        throw Error('Unexpected original title. Rename cancelled.')
      await field.fill(a.newTitle, timeout)
      await click(button(d, /^(Rename|Save)$/i))
      await target(p).getByRole('heading', { name: a.newTitle, exact: true }).waitFor(timeout)
      return 'New title visible: ' + a.newTitle
    },
  )
  tool(
    'duplicate_project',
    'Choose Make a copy. Inspect the returned UI for any further prompt.',
    { title: label, ...approval },
    async (p, a) => {
      await projectMenu(p, a.title)
      await click(text(target(p), 'Make a copy'))
      return snapshot(p)
    },
  )
  tool(
    'delete_project',
    'Delete an explicitly named project. Refuses to confirm an unidentifiable dialog.',
    { title: label, ...approval },
    async (p, a) => {
      await projectMenu(p, a.title)
      await click(text(target(p), 'Delete'))
      const d = await verifyDialog(p, a.title)
      await click(button(d, 'Delete'))
      await target(p)
        .getByRole('heading', { name: a.title, exact: true })
        .waitFor({ ...timeout, state: 'hidden' })
      return 'Project no longer visible in this list'
    },
  )
  tool(
    'remix_game',
    'Choose Remix game on a showcase card. May consume credits.',
    { index: index.optional(), ...approval },
    (p, a) => click(nth(button(target(p), 'Remix game'), a.index)),
  )
  tool(
    'configure_game',
    'Open game settings or select a visible engine, mobile support or Guide me setting.',
    {
      setting: z.enum(['Engine', 'Mobile support', 'Guide me']).optional(),
      value: label.optional(),
    },
    async (p, a) => {
      const f = target(p)
      if (!(await text(f, 'Guide me').isVisible())) await click(button(f, 'Game settings'))
      if (a.setting) {
        if (!a.value) throw Error('Provide a visible option or On/Off for Guide me')
        if (a.setting === 'Guide me') {
          if (!/^(on|off)$/i.test(a.value)) throw Error('Choose On or Off')
          const toggle = f.getByRole('switch')
          if ((await toggle.isChecked(timeout)) !== (a.value.toLowerCase() === 'on')) await click(toggle)
        } else {
          await click(text(f, a.setting))
          await click(text(f, a.value))
        }
      }
      return snapshot(p)
    },
  )
  tool(
    'get_chat_history',
    'Open the chat thread and read the currently loaded messages. Use offset for long threads.',
    { offset: index.optional() },
    async (p, a) => {
      const f = target(p)
      if (await button(f, 'Open chat').isVisible()) await click(button(f, 'Open chat'))
      if (await button(f, 'Open chat thread').isVisible()) await click(button(f, 'Open chat thread'))
      const log = f.getByRole('log')
      if ((await log.count()) === 1)
        return (await log.innerText(timeout)).slice(a.offset ?? 0, (a.offset ?? 0) + 24000)
      return snapshot(p, { offset: a.offset, frame: frames(p).studio ? 'studio' : 'main' })
    },
  )
  tool('list_versions', 'Open Previous versions and inspect the visible history.', {}, async (p) => {
    await versions(p)
    return snapshot(p)
  })
  tool(
    'restore_version',
    'Select an exact version label, then confirm a matching restore dialog.',
    { version: label, ...approval },
    async (p, a) => {
      const f = await versions(p)
      await click(text(f, a.version))
      await click(button(f, /^Restore( version)?$/i))
      const d = await verifyDialog(p, a.version)
      await click(button(d, /^Restore( version)?$/i))
      return snapshot(p)
    },
  )
  tool(
    'publish_game',
    'Open publishing options. Only submit after the user approves the displayed project and audience.',
    {
      submit: z.boolean().default(false),
      title: label.optional(),
      audience: label.optional(),
      confirm: z.boolean().default(false),
    },
    async (p, a) => {
      if (!a.submit) {
        if (await dialogs(p).count()) return snapshot(p)
        const opener = button(target(p), /^Publish( game)?$/i)
        if ((await opener.getAttribute('aria-haspopup', timeout)) !== 'dialog')
          throw Error('Cannot verify this opens a dialog. Inspect the publishing UI manually.')
        await click(opener)
        return snapshot(p)
      }
      if (!a.confirm || !a.title || !a.audience)
        throw Error('Approval, title and audience are required.')
      const d = await verifyDialog(p, a.title)
      const audience = text(d, a.audience)
      await audience.waitFor(timeout)
      const selected = await audience.evaluate((el) => {
        const choice = el.closest('[role=option],[role=radio],option,label')
        if (!choice) return !el.closest('button,[role=button]')
        return (
          choice.matches(':checked,[aria-selected=true],[aria-checked=true]') ||
          !!choice.querySelector('input:checked')
        )
      })
      if (!selected) throw Error('Audience selection could not be confirmed.')
      await click(button(d, /^Publish( game)?$/i))
      return snapshot(p)
    },
  )
  for (const [name, match] of Object.entries({
    play_game: /^(Play game|Resume game|Play)$/i,
    pause_game: /^Pause and return to editing$/i,
    restart_game: /^Restart game$/i,
  })) {
    tool(name, 'Activate the unique matching player control: ' + name, {}, async (p) => {
      const f = target(p)
      if (name === 'play_game' && (await button(f, 'Resume game').isVisible()))
        return click(button(f, 'Resume game'))
      return click(button(f, match))
    })
  }
}
