import type { Pose } from '../types'

// One letter is one pixel; two pixel rows make one terminal row.
const COLORS: Record<string, string> = {
  L: '#efe6d6', // cream fluff
  C: '#d3c3a8', // shaded fluff
  E: '#7d746c', // dark ears
  D: '#57504b', // beard
  K: '#1c1a1a', // nose and eyes
  P: '#e58a9b', // tongue
}

const WIDTH = 22

const SIT = [
  '.....L.LLLL.LL......',
  '...LLLLLLLLLLLLLL...',
  '..ELLLCLLLLLLCLLLE..',
  '.EELLCLLLCLLCLLLLEE.',
  '.EELLCLLCLLLCLCLLEE.',
  'EEELCLLLCLLCLLCLLEEE',
  'EEELCLKLCLLCLKLCLEEE',
  'EEELLCLLKKKKLLCLLEEE',
  'EEELCLLCKKKKCLLCLEEE',
  '.EELCLCDDKKDDCLCLEE.',
  '.EELLCDDDDDDDDCLLEE.',
  '..LLCLDDDDDDDDLCLL..',
  '...LCLCDDDDDDCLCL...',
  '....L.LCLDDLCL.L....',
]

const swap = (rows: string[], changes: Record<number, string>) =>
  rows.map((row, i) => changes[i] ?? row)

const EYES_SHUT = 'EEELCLCLCLLCLCLCLEEE'

const POSES: Record<Pose, string[]> = {
  sit: SIT,
  blink: swap(SIT, { 6: EYES_SHUT }),
  pant: swap(SIT, {
    10: '.EELLCDKKKKKKDCLLEE.',
    11: '..LLCLDKPPPPKDLCLL..',
    12: '...LCLCDPPPPDCLCL...',
    13: '....L.LCLPPLCL.L....',
  }),
  // The top of the head leans over, the chin stays put.
  tilt: SIT.map((row, i) => (i < 5 ? `..${row}` : i < 10 ? `.${row}.` : `${row}..`)),
  sleep: swap(SIT, { 6: EYES_SHUT }),
}

export type Run = { text: string; color?: string; backgroundColor?: string }

const cell = (top: string | undefined, bottom: string | undefined): Run => {
  if (top && bottom) {
    return top === bottom
      ? { text: '█', color: top }
      : { text: '▀', color: top, backgroundColor: bottom }
  }
  if (top) return { text: '▀', color: top }
  if (bottom) return { text: '▄', color: bottom }
  return { text: ' ' }
}

/** The pose as terminal rows, each a list of same-styled runs. */
export const draw = (pose: Pose): Run[][] => {
  const pixels = POSES[pose].map(row => row.padEnd(WIDTH, '.'))
  const rows: Run[][] = []
  for (let y = 0; y < pixels.length; y += 2) {
    const runs: Run[] = []
    for (let x = 0; x < WIDTH; x += 1) {
      const next = cell(
        COLORS[pixels[y]?.[x] ?? '.'],
        COLORS[pixels[y + 1]?.[x] ?? '.'],
      )
      const last = runs[runs.length - 1]
      if (
        last &&
        last.text[0] === next.text &&
        last.color === next.color &&
        last.backgroundColor === next.backgroundColor
      ) {
        last.text += next.text
      } else {
        runs.push(next)
      }
    }
    rows.push(runs)
  }
  return rows
}
