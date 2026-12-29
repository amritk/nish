/**
 * `std/ui/import-tokens` — a program that turns a W3C DTCG design token file
 * into a Nish module, so an application ships with its theme built in and
 * reads no JSON when it starts:
 *
 *     nish run nish/ui/import-tokens tokens.json -o brand.ts --name Brand
 *
 * writes a `brand.ts` that exports `brandTheme(): Theme`. That theme is the one
 * `themeFromTokens` in `nish/ui/tokens` answers for the same file: both put
 * the tokens `readTokens` reads over `lightTheme()`, one now and one when the
 * module runs. With no `-o` the module goes to standard output.
 *
 * It exits 0, 1 for a file it cannot read, cannot write or refuses, and 2 for
 * a command line it does not understand. A file that is refused writes nothing.
 *
 * **A token file is not trusted.** Text of the file reaches the module only
 * as an escaped string literal and a number only as a number literal, and
 * `--name` is letters and digits, so neither can add code to it.
 */

import { readFileSync, writeFileSync } from "nish:fs"
import { Style } from "../cli"
import { Cli, ROOT, finish } from "../cli-args"
import { Shadow, ThemeToken, ThemeTokenType, Typography } from "./theme"
import { readTokens, themeOfTokens } from "./tokens"

/** The longest `--name`, in characters. */
const NAME_MOST: i32 = 64

/** Whether `c` is an ASCII letter. */
const isLetter = (c: i32): boolean => (c >= 65 && c <= 90) || (c >= 97 && c <= 122)

/** `--name` with a small first letter, or `""` when it is not a letter and then letters and digits. */
const functionPrefix = (name: string): string => {
  const length: i32 = toI32(name.length)
  if (length > NAME_MOST) {
    return ""
  }
  let first: i32 = 0
  for (let i: i32 = 0; i < length; i++) {
    const c: i32 = toI32(name.charCodeAt(i))
    if (!isLetter(c) && (i === 0 || c < 48 || c > 57)) {
      return ""
    }
    if (i === 0) {
      first = c
    }
  }
  if (first === 0) {
    return ""
  }
  return `${String.fromCharCode(first | 32)}${name.substring(1)}`
}

/** The hexadecimal digits, each a string of its own, so that one is taken without a copy. */
const hexDigits = (): string[] => [
  "0",
  "1",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "a",
  "b",
  "c",
  "d",
  "e",
  "f",
]

/** Adds the hexadecimal digit of the low four bits of `n` to `parts`. */
const pushDigit = (parts: string[], digits: string[], n: i32): void => {
  const at: i32 = n & 15
  if (at < toI32(digits.length)) {
    parts.push(digits[at])
  }
}

/** `text` as a string literal: a quote, a backslash and a control character are escaped. */
const quoted = (text: string): string => {
  const digits = hexDigits()
  const parts: string[] = ['"']
  let from: i32 = 0
  const length: i32 = toI32(text.length)
  for (let i: i32 = 0; i < length; i++) {
    const c: i32 = toI32(text.charCodeAt(i))
    if (c >= 32 && c !== 34 && c !== 92 && c !== 127) {
      continue
    }
    if (from >= 0 && from <= i) {
      parts.push(text.slice(from, i))
    }
    parts.push("\\u00")
    pushDigit(parts, digits, c >> 4)
    pushDigit(parts, digits, c)
    from = i + 1
  }
  if (from >= 0 && from <= length) {
    parts.push(text.slice(from, length))
  }
  parts.push('"')
  return parts.join("")
}

/** `color` as the literal `0x2563eb`. */
const hexColor = (color: i32): string => {
  const digits = hexDigits()
  const parts: string[] = ["0x"]
  for (let shift: i32 = 20; shift >= 0; shift = shift - 4) {
    pushDigit(parts, digits, color >> shift)
  }
  return parts.join("")
}

/** `families` as an array literal. */
const familyList = (families: string[]): string => {
  const parts: string[] = []
  for (const family of families) {
    parts.push(quoted(family))
  }
  return `[${parts.join(", ")}]`
}

/** The expression that makes `shadow`. */
const shadowOf = (shadow: Shadow): string =>
  `new Shadow(${hexColor(shadow.color)}, ${shadow.alpha}, ${shadow.x}, ${shadow.y}, ${shadow.blur}, ${shadow.spread}, ${shadow.inset})`

/** The expression that makes `style`. */
const styleOf = (style: Typography): string =>
  `new Typography(${familyList(style.families)}, ${style.size}, ${style.weight}, ${style.letterSpacing}, ${style.lineHeight})`

/** The name of the `ThemeTokenType` of a token that is one number. */
const numberTypeName = (type: ThemeTokenType): string => {
  if (type === ThemeTokenType.Dimension) {
    return "Dimension"
  }
  if (type === ThemeTokenType.FontWeight) {
    return "FontWeight"
  }
  return type === ThemeTokenType.Duration ? "Duration" : "Number"
}

/** The expression that makes `token` again. */
const tokenOf = (token: ThemeToken): string => {
  const path = quoted(token.path)
  const typography = token.typography
  if (token.type === ThemeTokenType.Color) {
    return `colorToken(${path}, ${hexColor(token.color)}, ${token.alpha})`
  }
  if (token.type === ThemeTokenType.FontFamily) {
    return `fontFamilyToken(${path}, ${familyList(token.texts)})`
  }
  if (token.type === ThemeTokenType.Shadow) {
    const layers: string[] = []
    for (const shadow of token.shadows) {
      layers.push(shadowOf(shadow))
    }
    return `shadowToken(${path}, [${layers.join(", ")}])`
  }
  if (typography !== null) {
    return `typographyToken(${path}, ${styleOf(typography)})`
  }
  return `numberToken(${path}, ThemeTokenType.${numberTypeName(token.type)}, ${token.number})`
}

/** The name of the maker in `std/ui/theme` that `tokenOf` calls for a token of `type`. */
const makerOf = (type: ThemeTokenType): string => {
  if (type === ThemeTokenType.Color) {
    return "colorToken"
  }
  if (type === ThemeTokenType.FontFamily) {
    return "fontFamilyToken"
  }
  if (type === ThemeTokenType.Shadow) {
    return "shadowToken"
  }
  return type === ThemeTokenType.Typography ? "typographyToken" : "numberToken"
}

/** What the module imports to make `tokens`: a name it does not use would be a lint error for its reader. */
const importsOf = (tokens: ThemeToken[]): string[] => {
  const makers = new Set<string>()
  for (const token of tokens) {
    makers.add(makerOf(token.type))
  }
  const names: string[] = ["Theme"]
  if (makers.has("shadowToken")) {
    names.push("Shadow")
  }
  if (makers.has("numberToken")) {
    names.push("ThemeTokenType")
  }
  if (makers.has("typographyToken")) {
    names.push("Typography")
  }
  for (const maker of ["colorToken", "fontFamilyToken", "numberToken", "shadowToken", "typographyToken"]) {
    if (makers.has(maker)) {
      names.push(maker)
    }
  }
  names.push("lightTheme as preset")
  return names
}

/** The statement that puts `token` on the theme. */
const putOf = (token: ThemeToken): string => {
  const made = tokenOf(token)
  return token.deprecated
    ? `  theme.put(${made}.deprecate(${quoted(token.deprecation)}))`
    : `  theme.put(${made})`
}

/** The module that exports `<prefix>Theme`: the light preset with `tokens` put over it, and no newline at its end. */
const moduleOf = (tokens: ThemeToken[], prefix: string): string => {
  const lines: string[] = [
    "// Written by `nish run nish/ui/import-tokens`. Change the token file and run it again.",
    "",
    `import { ${importsOf(tokens).join(", ")} } from "nish/ui/theme"`,
    "",
    "/** The theme of the token file: its tokens over `lightTheme()`. */",
    `export const ${prefix}Theme = (): Theme => {`,
    "  const theme = preset()",
  ]
  for (const token of tokens) {
    lines.push(putOf(token))
  }
  lines.push("  return theme")
  lines.push("}")
  return lines.join("\n")
}

/** Prints `message` as an error of this program and answers its exit status. */
const failed = (message: string): i32 => {
  console.error(`import-tokens: ${message}`)
  return 1
}

/**
 * Reads the command line and the token file it names, and writes the module.
 *
 * @returns The exit status: 0, 1 for a file it cannot read, use or write, or 2
 * for a wrong command line.
 */
export const main = (): i32 => {
  const cli = new Cli(
    "import-tokens",
    "",
    "Writes a Nish theme module from a W3C design token file (DTCG 2025.10)."
  )
  const file = cli.argument(ROOT, "<tokens.json>", "the token file to read")
  const output = cli.flag(ROOT, "-o, --output <file>", "the module to write (default: standard output)")
  const name = cli.flag(ROOT, "--name <name>", "what to call the theme: Brand exports brandTheme()")
  cli.defaultValue(name, "Brand")
  const r = cli.parse(process.argv, 1)
  finish(r, new Style(false, false), new Style(false, false))
  const prefix = functionPrefix(r.value(name) ?? "")
  const source = r.positional(file)
  const target = r.value(output)
  if (source === null) {
    return 2
  }
  if (prefix === "") {
    console.error(
      `import-tokens: --name takes a letter and then letters and digits, at most ${NAME_MOST} of them`
    )
    return 2
  }
  const text = readFileSync(source)
  if (text.isErr()) {
    return failed(`cannot read the token file (errno ${text.error})`)
  }
  const tokens = readTokens(text.value)
  if (tokens.isErr()) {
    return failed(tokens.error.message)
  }
  const theme = themeOfTokens(tokens.value)
  if (theme.isErr()) {
    return failed(theme.error.message)
  }
  const module = moduleOf(tokens.value, prefix)
  if (target === null) {
    console.log(module)
    return 0
  }
  const written = writeFileSync(target, `${module}\n`)
  if (written.isErr()) {
    return failed(`cannot write the module (errno ${written.error})`)
  }
  return 0
}
