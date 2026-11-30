import type { Register } from 'claude-code'

import { STYLES } from './sword-data'
import { WORDMARK } from './wordmark-data'

const KEYS = '0123456789abcdefghijklmnopqrstuvwxyz'
// The header only takes over while this mod's own theme is the active one, so
// several header mods can be installed side by side and `/theme` picks between them.
const THEME = 'legend-blade'

type Run = { text: string; color?: string }
type Rgb = readonly [number, number, number]

const hex = (value: string): Rgb => [
  parseInt(value.slice(1, 3), 16),
  parseInt(value.slice(3, 5), 16),
  parseInt(value.slice(5, 7), 16),
]
const toHex = (c: Rgb): string => `#${c.map(n => Math.round(n).toString(16).padStart(2, '0')).join('')}`
const mix = (a: Rgb, b: Rgb, t: number): Rgb => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]

const SILVER = '#F4F8F6'
const GOLD = '#E9C46A'
const EMBLEM = '#F6E7A6'
const MOSS = '#8DB33A'
const STEEL = '#B7C0B4'
const HILT_BLUE = '#7C8FD0'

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

const swordRows = (style: unknown): Run[][] => {
  const art = STYLES[typeof style === 'string' ? style : ''] ?? STYLES.outline
  if (art === undefined) return []
  return art.chars.map((chars, y) =>
    toRuns(chars, x => {
      const key = art.fg[y]?.[x] ?? '.'
      return key === '.' ? undefined : art.palette[KEYS.indexOf(key)]
    }),
  )
}

// Polished steel at the top of each letter, gilded at the foot.
const WORDMARK_ROWS: Run[][] = WORDMARK.map((chars, y) => {
  const color = toHex(mix(hex(SILVER), hex(GOLD), y / Math.max(1, WORDMARK.length - 1)))
  return toRuns(chars, () => color)
})

// A rail as wide as the wordmark: moss at the ends, gold toward a small triangle.
const WIDTH = [...(WORDMARK[0] ?? '')].length
const CENTER = Math.floor(WIDTH / 2)
const RAIL = [...Array(WIDTH)].map((_, x) => (x === 0 || x === WIDTH - 1 ? '◆' : x === CENTER ? '▲' : '─')).join('')
const railColor = (x: number): string => {
  if (x === CENTER) return EMBLEM
  const t = 1 - Math.abs(x - CENTER) / CENTER
  return toHex(mix(hex(MOSS), hex(GOLD), Math.round(t * 6) / 6))
}
const RAIL_ROW: Run[] = toRuns(RAIL, railColor)

const isOurs = (value: unknown): boolean => typeof value === 'string' && value.includes(THEME)

export const register: Register = (on, options) => {
  // `/config` → Blade style; a change reloads the module with the new value.
  const SWORD_ROWS = swordRows(options.style)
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
          {SWORD_ROWS.map((runs, y) => drawRow(runs, `sword-${y}`))}
        </Box>
        <Box flexDirection="column" alignItems="center" marginLeft={4} flexShrink={1}>
          {WORDMARK_ROWS.map((runs, y) => drawRow(runs, `mark-${y}`))}
          <Box marginTop={1}>{drawRow(RAIL_ROW, 'rail')}</Box>
          <Text wrap="truncate-end">
            {facts.map((fact, i) => (
              <Text key={`fact-${i}`}>
                {i === 0 ? '' : <Text color={MOSS}>{'  ◆  '}</Text>}
                <Text color={STEEL}>{fact}</Text>
              </Text>
            ))}
          </Text>
          {cwd === '' ? null : (
            <Text dimColor wrap="truncate-middle">
              {cwd}
            </Text>
          )}
          {agent === null ? null : (
            <Text color={HILT_BLUE} wrap="truncate-end">
              @{agent}
            </Text>
          )}
        </Box>
      </Box>
    )
  })
}
