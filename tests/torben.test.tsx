import { expect, mock, test } from 'claude-code/testing'

const BAND = {
  plugin: 'little-torben',
  component: 'AbovePrompt',
  requestId: 'band',
  surface: 'terminal',
  props: {
    hasSurvey: false, isCollapsed: false, isWorking: false,
    maxRows: 20, bodyColumns: 100, scroll: { offset: 0, bodyRows: 20 }, view: {},
  },
} as const

test('Torben sits, works, tilts, sleeps and gets pets', async ($, on) => {
  const clock = mock.clock(on)
  let fails = false
  on('command.register', () => ({ value: { command: 'torben' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('turn.start', (_, e) => ({ text: e.text }) as never)
  on('turn.complete', (_, e) => ({ text: e.answer }))
  on('tool.call', () => ({ result: {}, isError: fails }) as never)

  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  const ui = await $.ui.mount(BAND)
  const sees = async (text: RegExp) =>
    expect((await ui.find({ type: 'Text', text })) !== undefined).toBe(true)

  await sees(/█/)
  await clock.advance(1200)
  await sees(/watches you code/)

  await ui.press({ key: 'pet' })
  await sees(/leans on you/)

  fails = true
  await $.tool.call({ tool: 'Bash', command: 'false' })
  await sees(/tilts head/)

  await clock.advance(6 * 60_000)
  await sees(/^z+$/)
  await ui.unmount()
})
