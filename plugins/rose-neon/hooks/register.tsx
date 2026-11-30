import type { Register } from 'claude-code'

import { CHARS, FG, PALETTE } from './rose-data'
import { WORDMARK } from './wordmark-data'

const KEYS = '0123456789abcdefghijklmnopqrstuvwxyz'

type Run = { text: string; color?: string }
type Rgb = readonly [number, number, number]

const hex = (value: string): Rgb => [
  parseInt(value.slice(1, 3), 16),
  parseInt(value.slice(3, 5), 16),
  parseInt(value.slice(5, 7), 16),
]
const toHex = (c: Rgb): string => `#${c.map(n => Math.round(n).toString(16).padStart(2, '0')).join('')}`
const mix = (a: Rgb, b: Rgb, t: number): Rgb => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]

// The neon tube: pink, magenta, violet.
const PINK = hex('#FF6B9A')
const MAGENTA = hex('#FF3DB4')
const VIOLET = hex('#9D6BFF')
const neonAt = (t: number): string => toHex(t < 0.5 ? mix(PINK, MAGENTA, t * 2) : mix(MAGENTA, VIOLET, (t - 0.5) * 2))

// Merge neighbouring cells of the same color so each row is a few runs.
const toRuns = (chars: string, colorAt: (x: number) => string | undefined): Run[] => {
  const runs: Run[] = []
  ;[...chars].forEach((char, x) => {
    const color = char === ' ' ? undefined : colorAt(x)
    const last = runs[runs.length - 1]
    if (last !== undefined && (last.color === color || char === ' ')) {
      last.text += char
    } else {
      runs.push({ text: char, color })
    }
  })

  return runs
}

const ROSE_ROWS: Run[][] = CHARS.map((chars, y) =>
  toRuns(chars, x => {
    const key = FG[y]?.[x] ?? '.'
    return key === '.' ? undefined : PALETTE[KEYS.indexOf(key)]
  }),
)

const WIDTH = [...(WORDMARK[0] ?? '')].length
// Gradient in steps of three columns: smooth to the eye, few runs.
const columnColor = (x: number): string => neonAt(Math.floor(x / 3) / Math.floor((WIDTH - 1) / 3))
const WORDMARK_ROWS: Run[][] = WORDMARK.map(chars => toRuns(chars, columnColor))

// A neon rail with three beads, as wide as the wordmark.
const half = Math.floor((WIDTH - 3) / 2)
const RAIL = `●${'─'.repeat(half)}●${'─'.repeat(WIDTH - 3 - half)}●`
const RAIL_ROW: Run[] = toRuns(RAIL, columnColor)

// The header only takes over while this mod's own theme is the active one, so
// several header mods can be installed side by side and `/theme` picks between them.
const THEME = 'rose-neon'
const isOurs = (value: unknown): boolean => typeof value === 'string' && value.includes(THEME)

export const register: Register = on => {
  let active: Promise<boolean> | undefined

  on('config.set', { key: 'theme' }, async ($, e, next) => {
    const result = await next(e)
    active = Promise.resolve(isOurs(e.value))
    return result
  })

  on('ui.render', { component: 'Welcome' }, async ($, e, next) => {
    active ??= $.config
      .list()
      .then(rows => isOurs(rows.find(row => row.key === 'theme')?.value))
      .catch(() => false)
    if (!(await active)) return next(e)

    const { Box, Text } = $.ui.resolve(e)
    const { version, model, plan, cwd, agent } = e.props

    const drawRow = (runs: readonly Run[], key: string) => (
      <Text key={key} wrap="clip">
        {runs.map((run, x) => (
          <Text key={`${key}-${x}`} color={run.color}>
            {run.text}
          </Text>
        ))}
      </Text>
    )
    const facts = [`v${version}`, model, plan].filter(fact => fact !== '')

    return (
      <Box flexDirection="row" alignItems="center">
        <Box flexDirection="column" flexShrink={0}>
          {ROSE_ROWS.map((runs, y) => drawRow(runs, `rose-${y}`))}
        </Box>
        <Box flexDirection="column" alignItems="center" marginLeft={4} flexShrink={1}>
          {WORDMARK_ROWS.map((runs, y) => drawRow(runs, `mark-${y}`))}
          <Box marginTop={1}>{drawRow(RAIL_ROW, 'rail')}</Box>
          <Text wrap="truncate-end">
            {facts.map((fact, i) => (
              <Text key={`fact-${i}`}>
                {i === 0 ? '' : <Text color="#9D6BFF">{'  •  '}</Text>}
                <Text color="#FF8FB5">{fact}</Text>
              </Text>
            ))}
          </Text>
          {cwd === '' ? null : (
            <Text dimColor wrap="truncate-middle">
              {cwd}
            </Text>
          )}
          {agent === null ? null : (
            <Text color="#9D6BFF" wrap="truncate-end">
              @{agent}
            </Text>
          )}
        </Box>
      </Box>
    )
  })
}
