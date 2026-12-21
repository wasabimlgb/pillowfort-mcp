import type { Page } from 'playwright'
import { setTimeout as delay } from 'node:timers/promises'
import { z } from 'zod'
import { target, button } from '../ui.js'
import type { Tool } from '../server.js'

// Only report completion from an explicit status signal or a running -> playable transition.
async function inspect(p: Page) {
  const f = target(p)
  const messages = await f
    .locator('[role="status"]:visible,[role="alert"]:visible,[aria-live="polite"]:visible')
    .allInnerTexts()
  const evidence = messages.join('\n').slice(-2000)
  const failed =
    /generation failed|unable to generate|out of credits|quota exceeded|something went wrong/i.test(
      evidence,
    )
  const running =
    (await button(f, /^(stop generating|cancel generation|stop generation)$/i).count()) > 0 ||
    (await f.locator('[role="progressbar"]:visible').count()) > 0 ||
    /generating|building your game|creating your game/i.test(evidence)
  const done = /generation complete|your game is ready|finished generating/i.test(evidence)
  const playable =
    (await button(f, /^(play game|resume game|restart game|pause and return to editing)$/i).count()) > 0
  return {
    state: failed ? 'failed' : running ? 'running' : done ? 'complete' : 'unknown',
    playable,
    evidence,
  }
}
export function generation(tool: Tool) {
  tool(
    'get_generation_status',
    'Inspect visible generation indicators. Unknown means no reliable signal.',
    {},
    async (p) => JSON.stringify(await inspect(p)),
  )
  tool(
    'wait_for_generation',
    'Poll for explicit completion, failure or a running-to-playable transition. A timeout is inconclusive.',
    {
      seconds: z.number().int().min(1).max(45).default(30),
    },
    async (p, a) => {
      const end = Date.now() + a.seconds * 1000
      let observed = false,
        stable = 0
      do {
        const status = await inspect(p)
        if (['complete', 'failed'].includes(status.state)) return JSON.stringify(status)
        if (status.state === 'running') observed = true
        stable = observed && status.state === 'unknown' && status.playable ? stable + 1 : 0
        if (stable >= 2) return JSON.stringify({ ...status, state: 'playable_after_generation' })
        if (Date.now() >= end) return JSON.stringify({ ...status, timedOut: true })
        await delay(Math.min(750, Math.max(0, end - Date.now())))
      } while (true)
    },
  )
}
