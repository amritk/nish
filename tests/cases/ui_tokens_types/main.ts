// Every token type std/ui reads, in each form a tool writes it, with the type and the
// deprecation a group gives, references, and the fields of the theme the paths set.
import { Shadow, Theme, ThemeToken, ThemeTokenType, themeToken } from 'nish/ui/theme'
import { themeFromTokens } from 'nish/ui/tokens'
import { Suite } from 'nish/testing'

// A colour as `#rrggbb`, so a failure reads as the file does.
const hex = (color: i32): string => {
  const digits = '0123456789abcdef'
  const out: string[] = ['#']
  for (let i: i32 = 5; i >= 0; i -= 1) {
    const digit: i32 = (color >> (i * 4)) & 15
    if (digit >= 0 && digit < toI32(digits.length)) {
      out.push(digits.slice(digit, digit + 1))
    }
  }
  return out.join('')
}

const layer = (s: Shadow): string =>
  `${hex(s.color)}@${s.alpha} ${s.x},${s.y} ${s.blur} ${s.spread}${s.inset ? ' inset' : ''}`

const show = (theme: Theme, path: string): string => {
  const token: ThemeToken | null = themeToken(theme, path)
  if (token === null) {
    return 'none'
  }
  const old = token.deprecated ? ` deprecated(${token.deprecation})` : ''
  const style = token.typography
  if (style !== null) {
    return `${style.families.join('|')} ${style.size} ${style.weight} ${style.letterSpacing} ${style.lineHeight}${old}`
  }
  if (token.type === ThemeTokenType.Color) {
    return `${hex(token.color)}@${token.alpha}${old}`
  }
  if (token.type === ThemeTokenType.FontFamily) {
    return `${token.texts.join('|')}${old}`
  }
  if (token.type === ThemeTokenType.Shadow) {
    return `${token.shadows.map((s: Shadow): string => layer(s)).join(' / ')}${old}`
  }
  return `${token.number}${old}`
}

const each = (theme: Theme, paths: string[]): string =>
  paths.map((path: string): string => show(theme, path)).join(' ')

const TYPES: string = `{
  "$description": "ignored", "$extensions": { "tool": { "a": [1] } },
  "c": { "$type": "color",
    "srgb": { "$value": { "colorSpace": "srgb", "components": [1, 0.5, "none"], "alpha": 0.25 } },
    "hsl": { "$value": { "colorSpace": "hsl", "components": [217, 91, 60] } },
    "p3": { "$value": { "colorSpace": "display-p3", "components": [0.2, 0.4, 0.9], "hex": "#2563EB" } },
    "h3": { "$value": "#f80" }, "h6": { "$value": "#FF8800" }
  },
  "d": { "$type": "dimension",
    "px": { "$value": { "value": -3.5, "unit": "px" } }, "rem": { "$value": { "value": 1.5, "unit": "rem" } },
    "text": { "$value": "12px" }, "textrem": { "$value": "0.5rem" }
  },
  "t": { "$type": "duration",
    "ms": { "$value": { "value": 150, "unit": "ms" } }, "s": { "$value": { "value": 0.5, "unit": "s" } },
    "text": { "$value": "200ms" }
  },
  "w": { "$type": "fontWeight", "n": { "$value": 650 }, "name": { "$value": "semi-bold" }, "black": { "$value": "extra-black" } },
  "f": { "$type": "fontFamily", "one": { "$value": "Inter" }, "list": { "$value": ["Inter", "sans-serif"] } },
  "n": { "ratio": { "$type": "number", "$value": 1.25e0 } },
  "s": { "$type": "shadow",
    "one": { "$value": { "color": "#000", "offsetX": "1px", "offsetY": "2px", "blur": "3px", "spread": "4px" } },
    "two": { "$value": [
      { "color": "{c.srgb}", "offsetX": "{d.px}", "offsetY": "2px", "blur": "3px", "spread": "4px", "inset": true }, "{s.one}" ] }
  },
  "y": { "body": { "$type": "typography", "$value": { "fontFamily": "{f.list}", "fontSize": "{d.text}",
    "fontWeight": "{w.name}", "letterSpacing": "0px", "lineHeight": "{n.ratio}" } } },
  "e": { "ease": { "$type": "cubicBezier", "$value": [0, 0, 1, 1] } }
}`

const INHERITED: string = `{
  "$type": "number",
  "root": { "$value": 1 },
  "g": { "$type": "color", "$deprecated": "use h",
    "$root": { "$value": "#111111" },
    "a": { "$value": "#222222" },
    "deep": { "b": { "$value": "#333333" }, "own": { "$type": "number", "$value": 7 } },
    "kept": { "$deprecated": false, "$value": "#444444" },
    "plain": { "$deprecated": true, "$value": "#555555" },
    "size": { "$value": "{len.a}" }
  },
  "len": { "a": { "$type": "dimension", "$value": "9px" } },
  "chain": { "one": { "$value": "{chain.two}" }, "two": { "$value": "{chain.three}" }, "three": { "$value": "{g.a}" } },
  "ref": {
    "whole": { "$ref": "#/g/a" },
    "inner": { "$value": { "$ref": "#/g/a/$value" } },
    "token": { "$ref": "#/g/a/$value" },
    "value": { "$type": "color", "$value": { "$ref": "#/g/a/$value" } },
    "part": { "$value": { "$ref": "#/sh/x/$value/1/blur/value" } },
    "slash~/name": { "$value": 3 },
    "escaped": { "$value": { "$ref": "#/ref/slash~0~1name" } }
  },
  "sh": { "x": { "$type": "shadow", "$value": ["{sh.y}",
    { "color": "#000", "offsetX": "0px", "offsetY": "0px", "blur": { "value": 6, "unit": "px" }, "spread": "0px" }] },
    "y": { "$type": "shadow", "$value": { "color": "#000", "offsetX": "0px", "offsetY": "0px", "blur": "1px", "spread": "0px" } } }
}`

// What Tokens Studio writes: its names of types, and a number as text with or without a unit.
const STUDIO: string = `{
  "radius": { "$type": "borderRadius", "$value": "4" },
  "edge": { "$type": "borderWidth", "$value": "1px" },
  "gap": { "$type": "spacing", "$value": 16 },
  "box": { "$type": "sizing", "$value": "-2.5" },
  "size": { "$type": "fontSizes", "$value": "1.5rem" },
  "after": { "$type": "paragraphSpacing", "$value": "3" },
  "before": { "$type": "paragraphIndent", "$value": "5" },
  "family": { "$type": "fontFamilies", "$value": "Inter" },
  "weight": {
    "$type": "fontWeights",
    "text": { "$value": "650" }, "semi": { "$value": "Semi Bold" }, "extra": { "$value": "ExtraLight" },
    "caps": { "$value": "Bold" }, "ultra": { "$value": "ultra-black" }
  },
  "line": { "$type": "lineHeights", "share": { "$value": "150%" }, "part": { "$value": "87.5%" } },
  "times": { "$type": "number", "$value": 1.25 }, "same": { "$type": "number", "$value": "{times}" }, "again": { "$value": "{same}" },
  "faint": { "$type": "opacity", "share": { "$value": "25%" }, "text": { "$value": "0.5" }, "number": { "$value": 1 } },
  "tight": { "$type": "letterSpacing", "$value": "-10%" },
  "drop": { "$type": "boxShadow", "$value": [
    { "color": "#000000", "x": "0", "y": 2, "blur": "4", "spread": "0", "type": "dropShadow" },
    { "color": "#000000", "x": "1", "y": "1", "blur": "0", "spread": "0", "type": "innerShadow" }] },
  "body": { "$type": "typography", "$value": { "fontFamily": "{family}", "fontWeight": "Regular", "fontSize": "20",
    "letterSpacing": "{tight}", "lineHeight": "{line.share}", "paragraphSpacing": "0", "textCase": "none" } },
  "plain": { "$type": "typography", "$value": { "fontFamily": "Inter", "fontWeight": "400", "fontSize": "20px",
    "letterSpacing": "1px", "lineHeight": 1.2 } },
  "named": { "$type": "typography", "$value": { "fontFamily": "Inter", "fontWeight": "400", "fontSize": "20px",
    "letterSpacing": "1", "lineHeight": "{again}" } },
  "undrawn": {
    "a": { "$type": "text", "$value": "x" }, "b": { "$type": "textCase", "$value": "x" },
    "c": { "$type": "textDecoration", "$value": "x" }, "d": { "$type": "composition", "$value": { "fill": "x" } },
    "e": { "$type": "asset", "$value": "x" }, "f": { "$type": "boolean", "$value": "true" },
    "g": { "$type": "other", "$value": "x" }
  }
}`

const FIELDS: string = `{
  "color": { "$type": "color", "surface": { "$value": "#010101" }, "surface-hover": { "$value": "#020202" },
    "surface-pressed": { "$value": "#030303" }, "on-surface": { "$value": "#040404" }, "primary": { "$value": "#050505" },
    "primary-hover": { "$value": "#060606" }, "primary-pressed": { "$value": "#070707" }, "on-primary": { "$value": "#080808" },
    "border": { "$value": "#090909" }, "border-hover": { "$value": "#0a0a0a" }, "border-pressed": { "$value": "#0b0b0b" },
    "focus": { "$value": "#0c0c0c" }, "danger": { "$value": "#0d0d0d" }, "danger-hover": { "$value": "#0e0e0e" },
    "danger-pressed": { "$value": "#0f0f0f" } },
  "space": { "$type": "dimension", "0": { "$value": "1px" }, "8": { "$value": "48px" } },
  "radius": { "$type": "dimension", "sm": { "$value": "2px" }, "md": { "$value": "3px" }, "lg": { "$value": "5px" } },
  "shadow": { "$type": "shadow",
    "sm": { "$value": { "color": "#010101", "offsetX": "0px", "offsetY": "1px", "blur": "1px", "spread": "0px" } },
    "md": { "$value": { "color": "#020202", "offsetX": "0px", "offsetY": "2px", "blur": "2px", "spread": "0px" } },
    "lg": { "$value": { "color": "#030303", "offsetX": "0px", "offsetY": "3px", "blur": "3px", "spread": "0px" } } },
  "font": { "family": { "$type": "fontFamily", "$value": ["Inter", "serif"] },
    "size": { "$type": "dimension", "sm": { "$value": "11px" }, "md": { "$value": "15px" }, "lg": { "$value": "21px" } },
    "weight": { "$type": "fontWeight", "regular": { "$value": 350 }, "medium": { "$value": 550 }, "bold": { "$value": 800 } },
    "line-height": { "$type": "number", "tight": { "$value": 1.1 }, "normal": { "$value": 1.6 } } },
  "duration": { "$type": "duration", "fast": { "$value": "50ms" }, "normal": { "$value": "150ms" }, "slow": { "$value": "1s" } }
}`

const read = (t: Suite, name: string, json: string): Theme => {
  const theme = themeFromTokens(json)
  t.eqStr(`${name} is read`, theme.isErr() ? theme.error.message : '', '')
  return theme.isErr() ? new Theme() : theme.value
}

export const main = (): i32 => {
  const t = new Suite('ui tokens')
  const types = read(t, 'a file of every type', TYPES)
  t.eqStr('srgb, with alpha and none', show(types, 'c.srgb'), '#ff8000@0.25')
  t.eqStr('hsl', show(types, 'c.hsl'), '#3c83f6@1')
  t.eqStr('another space, by its hex', show(types, 'c.p3'), '#2563eb@1')
  t.eqStr('three digits', show(types, 'c.h3'), '#ff8800@1')
  t.eqStr('six digits in capitals', show(types, 'c.h6'), '#ff8800@1')
  t.eqStr('a dimension in px', show(types, 'd.px'), '-3.5')
  t.eqStr('a dimension in rem', show(types, 'd.rem'), '24')
  t.eqStr('a dimension as text', `${show(types, 'd.text')} ${show(types, 'd.textrem')}`, '12 8')
  t.eqStr('durations', `${show(types, 't.ms')} ${show(types, 't.s')} ${show(types, 't.text')}`, '150 500 200')
  t.eqStr('font weights', `${show(types, 'w.n')} ${show(types, 'w.name')} ${show(types, 'w.black')}`, '650 600 950')
  t.eqStr('font families', `${show(types, 'f.one')} ${show(types, 'f.list')}`, 'Inter Inter|sans-serif')
  t.eqStr('a number', show(types, 'n.ratio'), '1.25')
  t.eqStr('a shadow', show(types, 's.one'), '#000000@1 1,2 3 4')
  t.eqStr('two layers', show(types, 's.two'), '#ff8000@0.25 -3.5,2 3 4 inset / #000000@1 1,2 3 4')
  t.eqStr('a text style', show(types, 'y.body'), 'Inter|sans-serif 12 600 0 1.25')
  t.eqStr('a type nothing draws is left out', show(types, 'e.ease'), 'none')

  const g = read(t, 'a file of groups and references', INHERITED)
  t.eqStr('a type from the top', show(g, 'root'), '1')
  t.eqStr('a type and a deprecation from a group', show(g, 'g.a'), '#222222@1 deprecated(use h)')
  t.eqStr('a token named $root', show(g, 'g.$root'), '#111111@1 deprecated(use h)')
  t.eqStr('through a group with no type', show(g, 'g.deep.b'), '#333333@1 deprecated(use h)')
  t.eqStr('its own type first', show(g, 'g.deep.own'), '7 deprecated(use h)')
  t.eqStr('false undoes a deprecation', show(g, 'g.kept'), '#444444@1')
  t.eqStr('true gives no reason', show(g, 'g.plain'), '#555555@1 deprecated()')
  t.eqStr('the type of the token named, before the group', show(g, 'g.size'), '9 deprecated(use h)')
  t.eqStr('a chain of references', show(g, 'chain.one'), '#222222@1')
  t.eqStr('a pointer to a token', show(g, 'ref.whole'), '#222222@1')
  t.eqStr('a pointer to a value', show(g, 'ref.value'), '#222222@1')
  t.eqStr('and the type of its token', show(g, 'ref.inner'), '#222222@1')
  t.eqStr('in the place of a token too', show(g, 'ref.token'), '#222222@1')
  t.eqStr('a pointer to part of a value', show(g, 'ref.part'), '6')
  t.eqStr('a pointer with escapes', show(g, 'ref.escaped'), '3')
  t.eqStr('a path of nothing', show(g, 'ref.nothing'), 'none')

  const old = read(t, 'a file deprecated as a whole', '{ "$type": "number", "$deprecated": "use b.json", "a": { "$value": 1 } }')
  t.eqStr('a deprecation from the top', show(old, 'a'), '1 deprecated(use b.json)')

  const s = read(t, 'a file of Tokens Studio', STUDIO)
  t.eqStr('its names of a length', each(s, ['radius', 'edge', 'gap', 'box', 'size', 'after', 'before']), '4 1 16 -2.5 24 3 5')
  t.eqStr('its name of a family', each(s, ['family']), 'Inter')
  t.eqStr('its weights', each(s, ['weight.text', 'weight.semi', 'weight.extra', 'weight.caps', 'weight.ultra']), '650 600 200 700 950')
  t.eqStr('its line heights', each(s, ['line.share', 'line.part']), '1.5 0.875')
  t.eqStr('its opacity', each(s, ['faint.share', 'faint.text', 'faint.number']), '0.25 0.5 1')
  t.eqStr('its shadow', each(s, ['drop']), '#000000@1 0,2 4 0 / #000000@1 1,1 0 0 inset')
  t.eqStr('its text style, spaced by a share of the size', each(s, ['body']), 'Inter 20 400 -2 1.5')
  t.eqStr('and by a length', each(s, ['plain']), 'Inter 20 400 1 1.2')
  t.eqStr('and a line height that is a number token', each(s, ['named']), 'Inter 20 400 1 1.25')
  t.eqStr('its types nothing draws are left out', each(s, ['tight', 'undrawn.a', 'undrawn.b', 'undrawn.c', 'undrawn.d', 'undrawn.e', 'undrawn.f', 'undrawn.g']), 'none none none none none none none none')

  const f = read(t, 'a file of every path', FIELDS)
  t.eqStr(
    'the colours',
    [
      f.surface, f.surfaceHover, f.surfacePressed, f.onSurface, f.primary, f.primaryHover, f.primaryPressed, f.onPrimary,
      f.border, f.borderHover, f.borderPressed, f.focus, f.danger, f.dangerHover, f.dangerPressed
    ].map((c: i32): string => `${c / 65793}`).join(' '),
    '1 2 3 4 5 6 7 8 9 10 11 12 13 14 15'
  )
  t.eqStr('the spaces', `${f.spacing(0)} ${f.spacing(1)} ${f.spacing(8)}`, '1 2 48')
  t.eqStr('the radii', `${f.radiusSm} ${f.radiusMd} ${f.radiusLg}`, '2 3 5')
  t.eqStr('the shadows', [f.shadowSm, f.shadowMd, f.shadowLg].map((s: Shadow[]): string => s.map((l: Shadow): string => layer(l)).join('/')).join(' '),
    '#010101@1 0,1 1 0 #020202@1 0,2 2 0 #030303@1 0,3 3 0')
  t.eqStr('the font', `${f.fontFamilies.join('|')} ${f.fontSizeSm} ${f.fontSizeMd} ${f.fontSizeLg}`, 'Inter|serif 11 15 21')
  t.eqStr('the weights', `${f.weightRegular} ${f.weightMedium} ${f.weightBold}`, '350 550 800')
  t.eqStr('the line heights', `${f.lineHeightTight} ${f.lineHeightNormal}`, '1.1 1.6')
  t.eqStr('the durations', `${f.durationFast} ${f.durationNormal} ${f.durationSlow}`, '50 150 1000')
  return t.done()
}
