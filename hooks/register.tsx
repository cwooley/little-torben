import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Look } from '../types'
import { draw } from './art'

const TICK_MS = 600
const SLEEP_AFTER_MS = 5 * 60_000

const look = atom({ plugin: 'little-torben', key: 'look' } as const, {
  pose: 'sit',
  line: '*sits*',
})
const isHidden = atom({ plugin: 'little-torben', key: 'isHidden' } as const, false)

const PETS = ['*leans on you*', '*happy boof*', '*wiggles whole body*', '*flops over*']
const TOOL_LINES: Record<string, string> = {
  Bash: '*watches the terminal*',
  Read: '*sniffs a file*',
  Edit: '*paws at the code*',
  Write: '*digs a new hole*',
  WebFetch: '*fetches!*',
  WebSearch: '*fetches!*',
  Agent: '*herds the agents*',
}

let frame = 0
let isWorking = false
let workLine = '*pants*'
let lastActive = 0
let pets = 0
// A short reaction that wins over the resting mood until it runs out.
let reaction: (Look & { until: number }) | null = null

const pick = (now: number): Look => {
  if (reaction && now < reaction.until) {
    return { pose: reaction.pose, line: reaction.line }
  }
  if (isWorking) {
    return { pose: frame % 2 === 0 ? 'pant' : 'sit', line: workLine }
  }
  if (now - lastActive > SLEEP_AFTER_MS) {
    return { pose: 'sleep', line: 'z'.repeat(1 + (Math.floor(frame / 4) % 3)) }
  }
  return { pose: frame % 8 === 0 ? 'blink' : 'sit', line: '*watches you code*' }
}

const refresh = async ($: EngineInterface) => {
  const next = pick(await $.clock.now())
  const shown = await read($, look)
  // Write only on a change, so a resting dog costs no redraws.
  if (shown.pose !== next.pose || shown.line !== next.line) {
    await update($, look, () => next)
  }
}

const react = async ($: EngineInterface, what: Look, ms: number) => {
  const now = await $.clock.now()
  lastActive = now
  reaction = { ...what, until: now + ms }
  await refresh($)
}

const pet = async ($: EngineInterface) => {
  const line = PETS[pets % PETS.length] ?? '*boof*'
  pets += 1
  await react($, { pose: 'pant', line }, 3000)
  return line
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    lastActive = await $.clock.now()
    await $.command.register({
      name: 'torben',
      description: 'Pet Torben, or: /torben treat, hide, show',
    })
    $.clock.every(TICK_MS, () => {
      frame += 1
      void refresh($)
    })

    return next(e)
  })

  on('command.run', { command: 'torben' }, async ($, e) => {
    const what = e.args.trim().toLowerCase()
    if (what === 'hide' || what === 'show') {
      await update($, isHidden, () => what === 'hide')
      return { text: what === 'hide' ? 'Torben wanders off. /torben show calls him back.' : 'Torben is back!' }
    }
    await update($, isHidden, () => false)
    if (what === 'treat') {
      await react($, { pose: 'pant', line: '*CRUNCH CRUNCH*' }, 4000)
      return { text: 'Torben gets a treat.' }
    }
    return { text: `You pet Torben. ${await pet($)}` }
  })

  on('turn.start', async ($, e, next) => {
    if (e.agentId === undefined) {
      isWorking = true
      workLine = '*pants*'
      lastActive = await $.clock.now()
    }
    return next(e)
  })

  on('tool.call', async ($, e, next) => {
    workLine = TOOL_LINES[e.tool] ?? '*tail wags*'
    const ran = await next(e)
    if (ran.deny !== undefined || ran.isError === true) {
      await react($, { pose: 'tilt', line: '*tilts head*' }, 3000)
    }
    return ran
  })

  on('turn.complete', async ($, e, next) => {
    if (e.agentId === undefined) {
      isWorking = false
      await react(
        $,
        e.reason === 'answer'
          ? { pose: 'pant', line: 'BOOF! (done)' }
          : { pose: 'tilt', line: '*confused boof*' },
        4000,
      )
    }
    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey || (await read($, isHidden))) {
      return next(e)
    }
    const { pose, line } = await read($, look)
    const { Box, Button, Text } = $.ui.resolve(e)
    const petButton = <Button key="pet" label="Pet" onPress={() => pet($)} />

    // A short or narrow window gets the words without the portrait.
    if (e.props.maxRows < 9 || e.props.bodyColumns < 50) {
      return (
        <Box gap="sm">
          <Text dimColor>Torben {line}</Text>
          {petButton}
        </Box>
      )
    }

    return (
      <Box gap="sm">
        <Box mono flexDirection="column">
          {draw(pose).map(runs => (
            <Box>
              {runs.map(({ text, ...style }) => (
                <Text {...style}>{text}</Text>
              ))}
            </Box>
          ))}
        </Box>
        <Box flexDirection="column" justifyContent="center">
          <Text weight="bold">Torben</Text>
          <Text dimColor>{line}</Text>
          {petButton}
        </Box>
      </Box>
    )
  })
}
