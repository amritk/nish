// The module `nish run nish/ui/import-tokens` writes from `tokens.json` is `brand.ts` beside this
// file, and the theme it makes is the one `themeFromTokens` makes of the same file, field by field.
// The suite checks that the program still writes `brand.ts`.
import { readFileSync } from 'nish:fs'
import { Shadow, Theme, ThemeToken, ThemeTokenType } from 'nish/ui/theme'
import { themeFromTokens } from 'nish/ui/tokens'
import { Suite } from 'nish/testing'
import { brandTheme } from './brand'

const layers = (shadows: Shadow[]): string => {
  const out: string[] = []
  for (const s of shadows) {
    out.push(`${s.color}@${s.alpha} ${s.x} ${s.y} ${s.blur} ${s.spread} ${s.inset}`)
  }
  return out.join('; ')
}

const numbers = (values: i32[]): string => {
  const out: string[] = []
  for (const value of values) {
    out.push(`${value}`)
  }
  return out.join(' ')
}

const kindOf = (type: ThemeTokenType): string => {
  switch (type) {
    case ThemeTokenType.Color:
      return 'Color'
    case ThemeTokenType.Dimension:
      return 'Dimension'
    case ThemeTokenType.FontFamily:
      return 'FontFamily'
    case ThemeTokenType.FontWeight:
      return 'FontWeight'
    case ThemeTokenType.Duration:
      return 'Duration'
    case ThemeTokenType.Number:
      return 'Number'
    case ThemeTokenType.Shadow:
      return 'Shadow'
    default:
      return 'Typography'
  }
}

const tokenLine = (t: ThemeToken): string => {
  const style = t.typography
  const text =
    style === null
      ? 'none'
      : `${style.families.join('|')} ${style.size} ${style.weight} ${style.letterSpacing} ${style.lineHeight}`
  return `${t.path} ${kindOf(t.type)} ${t.color}@${t.alpha} ${t.number} [${t.texts.join('|')}] [${layers(t.shadows)}] ${text} ${t.deprecated} ${t.deprecation}`
}

// Every field of a theme, a line each: one left out here is one the two could differ in.
const linesOf = (t: Theme): string[] => {
  const out: string[] = [
    `surface ${t.surface} ${t.surfaceHover} ${t.surfacePressed} ${t.onSurface}`,
    `primary ${t.primary} ${t.primaryHover} ${t.primaryPressed} ${t.onPrimary}`,
    `border ${t.border} ${t.borderHover} ${t.borderPressed} ${t.focus}`,
    `danger ${t.danger} ${t.dangerHover} ${t.dangerPressed}`,
    `radius ${t.radiusSm} ${t.radiusMd} ${t.radiusLg}`,
    `spaces ${numbers(t.spaces)}`,
    `shadowSm ${layers(t.shadowSm)}`,
    `shadowMd ${layers(t.shadowMd)}`,
    `shadowLg ${layers(t.shadowLg)}`,
    `families ${t.fontFamilies.join('|')}`,
    `sizes ${t.fontSizeSm} ${t.fontSizeMd} ${t.fontSizeLg}`,
    `weights ${t.weightRegular} ${t.weightMedium} ${t.weightBold}`,
    `line heights ${t.lineHeightTight} ${t.lineHeightNormal}`,
    `durations ${t.durationFast} ${t.durationNormal} ${t.durationSlow}`,
  ]
  for (const token of t.tokens) {
    out.push(tokenLine(token))
  }
  return out
}

export const main = (): i32 => {
  const t = new Suite('ui tokens module')
  const text = readFileSync('tests/cases/ui_tokens_module/tokens.json')
  if (text.isErr()) {
    t.ok('tokens.json is read', false)
    return t.done()
  }
  const read = themeFromTokens(text.value)
  if (read.isErr()) {
    t.ok(read.error.message, false)
    return t.done()
  }
  t.eqLines('the module makes the theme of the file', linesOf(brandTheme()), linesOf(read.value))
  return t.done()
}
