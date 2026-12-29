/**
 * `nish/ui/tokens` reads a design token file into a `Theme`: JSON in the format
 * of the Design Tokens Community Group (DTCG), Format Module 2025.10.
 *
 *     import { themeFromTokens } from "nish/ui/tokens"
 *
 *     const theme = themeFromTokens(text)
 *     if (theme.isErr()) {
 *       console.error(theme.error.message)   // color.primary: refers to "blue", which …
 *     } else {
 *       app.ui.theme().set(theme.value)
 *     }
 *
 * The result is the light preset with the file's tokens put over it. A token
 * whose path is one of the theme's (`color.primary`, `space.3`; `Theme` lists
 * them) sets that field. A token of any other path is kept, and `themeToken`
 * reads it.
 *
 * **What is read.** Groups, a `$type` a group gives its tokens, `$deprecated`,
 * `$root`, a reference to a token (`"{color.blue}"`) and a JSON Pointer to a
 * token or to part of its value (`{ "$ref": "#/color/blue/$value/alpha" }`).
 * The types are `color`, `dimension`, `fontFamily`, `fontWeight`, `duration`,
 * `number`, `shadow` and `typography`. A token of another type the format
 * defines, such as `cubicBezier`, is left out, and `themeToken` does not have it:
 * nothing in the theme draws it. `$extensions` and `$description` are ignored.
 *
 * **Names and forms of Tokens Studio.** These come from the documentation of its
 * Figma plugin. No file that the plugin exported was tried. Its own names of types
 * are read as the ones they stand for: `borderRadius`, `borderWidth`, `spacing`,
 * `sizing`, `fontSizes`, `paragraphSpacing` and `paragraphIndent` are lengths, and
 * `fontFamilies`, `fontWeights`, `lineHeights`, `opacity` and `boxShadow` say what
 * they are. Those that no theme draws, such as `textCase`, are left out.
 *
 * These short forms are read: a length `"16px"`, `"1rem"`, `"16"` or `16`, a
 * duration `"200ms"`, a colour `"#25e"` or `"#2563eb"`, a weight `"Semi Bold"` or
 * `"600"`, a line height `"150%"`, an opacity `"0.5"` or `"50%"`, a letter spacing
 * `"2%"` of the font's size, and a shadow with `x`, `y` and `"type": "innerShadow"`.
 * A length with no unit is in pixels, and a `rem` is 16 of them.
 *
 * The format's own forms and references are read in these types too. Three forms
 * are refused because they would be read wrongly:
 *
 * - A line height is a multiple of the font's size here, and the plugin's `"24"`
 *   is 24 pixels: only a percentage is read, or a number where the format has one,
 *   in a `number` token or a text style.
 * - The plugin writes the alpha of `"#80ffff00"` first and CSS writes it last: a
 *   colour with an alpha is an object.
 * - A family `"Arial, Helvetica"` is two names to the plugin and one to the format:
 *   several names are an array.
 *
 * A sum such as `"{a} * 2"` is no reference, so it is refused as a length, and is
 * the name of a family where a family belongs.
 *
 * A colour in a space other than `srgb` or `hsl` is read from its
 * `hex`, and refused when it has none.
 *
 * **What is refused.** Anything else is a `TokenError` that names the token and
 * says what is wrong with it: a reference to nothing or to itself, a value that
 * does not fit its type, a type the format does not define, and `$extends`,
 * which this module does not read. The file is untrusted: no input panics, and
 * the size of the file, the depth of its groups, the length of a path and the
 * number of references followed are all capped.
 *
 * This module imports neither signals nor nodes, so a build step that reads
 * tokens links only the parser and the theme.
 */
import { hexCodeValue } from "../atoms/hex"
import { jsonPointerParse } from "../json-pointer"
import { JsonLimits } from "../json-tokenizer"
import {
  JSON_VALUE_ARRAY,
  JSON_VALUE_BOOLEAN,
  JSON_VALUE_ERR_DUPLICATE,
  JSON_VALUE_NONE,
  JSON_VALUE_NUMBER,
  JSON_VALUE_OBJECT,
  JSON_VALUE_STRING,
  JsonDocument,
  JsonValue,
} from "../json-value"
import {
  colorToken,
  fontFamilyToken,
  lightTheme,
  numberToken,
  Shadow,
  shadowToken,
  Theme,
  ThemeToken,
  ThemeTokenType,
  Typography,
  typographyToken,
} from "./theme"

/** The most bytes a token file can have: 4 MiB. */
const TOKEN_FILE_BYTES: i32 = 4194304
/** The most bytes a token's path can have. */
const TOKEN_PATH_BYTES: i32 = 256
/** The most bytes of the file's text one message quotes. */
const TOKEN_SHOWN_BYTES: i32 = 120
/** The longest chain of references one value can go through. */
const TOKEN_CHAIN: i32 = 64
/**
 * The most work the references of one file can ask for: `LINK_WORK` for each
 * one followed, and one for each byte of a string it reaches. A small file can
 * otherwise name one long string from every token, and be read for hours.
 */
const TOKEN_WORK: f64 = 67108864.0
const LINK_WORK: f64 = 64.0
/** The most layers in a shadow, families in a font and members in a value a pointer goes into. */
const TOKEN_PARTS: i32 = 16
/** The largest number read, which keeps every one finite. */
const TOKEN_NUMBER_MAX: f64 = 1000000000.0
/** The pixels in one `rem`. */
const REM_PIXELS: f64 = 16.0

/** `text` with every control character a `?`, since a terminal would obey one. */
const inert = (text: string): string => {
  const parts: string[] = []
  let from: i32 = 0
  let isSecond = false
  for (let i: i32 = 0; i < toI32(text.length); i += 1) {
    const c: i32 = toI32(text.charCodeAt(i))
    // U+0080 to U+009F are control characters too, and are two bytes: 0xc2 and one from 0x80 to 0x9f.
    const wide = c === 0xc2 && i + 1 < toI32(text.length) && toI32(text.charCodeAt(i + 1)) < 0xa0
    if (isSecond) {
      from = i + 1
    } else if (c < 0x20 || c === 0x7f || wide) {
      if (from >= 0 && from <= i) {
        parts.push(text.slice(from, i))
      }
      parts.push("?")
      from = i + 1
    }
    isSecond = wide
  }
  parts.push(text.substring(from, text.length))
  return parts.join("")
}

/** A string of the file as a message can show it: inert, and cut to a length. */
const quotable = (text: string): string => {
  // A cut goes before a character, never inside one, and a character is four bytes at most.
  for (let back: i32 = 0; back < 4; back += 1) {
    const cut: i32 = TOKEN_SHOWN_BYTES - back
    if (cut >= 0 && cut < toI32(text.length) && (toI32(text.charCodeAt(cut)) & 0xc0) !== 0x80) {
      return `${inert(text.substring(0, cut))}…`
    }
  }
  return inert(text)
}

/** Why a token file was refused. */
export class TokenError implements Error {
  /** The class's name, `TokenError`. */
  readonly name: string = "TokenError"
  /** The path and the reason, as `space.3: has no $type, and neither has a group it is in`. */
  readonly message: string
  /** Always null: the file is where the failure starts. */
  readonly cause: Error | null = null
  /** The path of the token, or of the group; `""` when the whole file is wrong. */
  readonly path: string
  /** What is wrong with it, as a phrase that follows the path. */
  readonly reason: string

  /**
   * A failure at a token. A control character in `path` is shown as `?`, and a
   * long path is cut, so the message can go to a terminal.
   *
   * @param path The path of the token, or `""` for the whole file.
   * @param reason What is wrong, as a phrase that follows the path.
   */
  constructor(path: string, reason: string) {
    const shown = quotable(path)
    this.path = shown
    this.reason = reason
    this.message = shown === "" ? `the token file ${reason}` : `${shown}: ${reason}`
  }
}

/** The value of the hexadecimal digit at `i`, or -1 when there is none. */
const hexAt = (text: string, i: i32): i32 =>
  i >= 0 && i < toI32(text.length) ? hexCodeValue(toI32(text.charCodeAt(i))) : -1

/** A part of a colour from 0 to 1, as a byte. The caller has checked the range. */
const byteOf = (part: f64): i32 => toI32(Math.floor(part * 255.0 + 0.5))

/** Three parts from 0 to 1, as `0xrrggbb`. */
const packed = (r: f64, g: f64, b: f64): i32 => (byteOf(r) << 16) | (byteOf(g) << 8) | byteOf(b)

/** One channel of an HSL colour, by the formula of CSS Color 4: `n` is 0 for red, 8 for green and 4 for blue. */
const hslChannel = (n: f64, hue: f64, saturation: f64, lightness: f64): f64 => {
  const one: f64 = 1.0
  const k = (n + hue / 30.0) % 12.0
  const a = saturation * Math.min(lightness, one - lightness)
  const slope = Math.max(-one, Math.min(k - 3.0, Math.min(9.0 - k, one)))
  return Math.min(Math.max(lightness - a * slope, 0.0), one)
}

/** Whether `name` is one of the format's colour spaces that this module reads only through `hex`. */
const isOtherSpace = (name: string): boolean =>
  name === "srgb-linear" ||
  name === "hwb" ||
  name === "lab" ||
  name === "lch" ||
  name === "oklab" ||
  name === "oklch" ||
  name === "display-p3" ||
  name === "a98-rgb" ||
  name === "prophoto-rgb" ||
  name === "rec2020" ||
  name === "xyz-d65" ||
  name === "xyz-d50"

/** The type of the format that `name`, which may be one of Tokens Studio's, is read as. */
const readAs = (name: string): string => {
  if (
    name === "borderRadius" ||
    name === "borderWidth" ||
    name === "spacing" ||
    name === "sizing" ||
    name === "fontSizes" ||
    name === "paragraphSpacing" ||
    name === "paragraphIndent"
  ) {
    return "dimension"
  }
  if (name === "fontFamilies") {
    return "fontFamily"
  }
  if (name === "fontWeights") {
    return "fontWeight"
  }
  return name === "boxShadow" ? "shadow" : name
}

/**
 * Whether `name` is a type that nothing in a theme draws: of the format on the
 * first lines, and of Tokens Studio after them. A `letterSpacing` may be a share
 * of a font's size, so it is read where a text style refers to it.
 */
const isOtherType = (name: string): boolean =>
  name === "cubicBezier" ||
  name === "strokeStyle" ||
  name === "border" ||
  name === "transition" ||
  name === "gradient" ||
  name === "letterSpacing" ||
  name === "text" ||
  name === "textCase" ||
  name === "textDecoration" ||
  name === "composition" ||
  name === "asset" ||
  name === "boolean" ||
  name === "other"

/** `text` with small letters and without its hyphens and spaces: `semibold` for `Semi Bold`. */
const folded = (text: string): string => {
  const parts: string[] = []
  for (let i: i32 = 0; i < toI32(text.length); i += 1) {
    const c: i32 = toI32(text.charCodeAt(i))
    if (c !== 45 && c !== 32) {
      parts.push(String.fromCharCode(c >= 65 && c <= 90 ? c | 32 : c))
    }
  }
  return parts.join("")
}

/**
 * The number a name of a weight stands for, or 0 when the format has no such
 * name. `Semi Bold` and `SemiBold`, as a font calls it, are `semi-bold`.
 */
const weightNamed = (text: string): f64 => {
  const name = folded(text)
  if (name === "thin" || name === "hairline") {
    return 100.0
  }
  if (name === "extralight" || name === "ultralight") {
    return 200.0
  }
  if (name === "light") {
    return 300.0
  }
  if (name === "normal" || name === "regular" || name === "book") {
    return 400.0
  }
  if (name === "medium") {
    return 500.0
  }
  if (name === "semibold" || name === "demibold") {
    return 600.0
  }
  if (name === "bold") {
    return 700.0
  }
  if (name === "extrabold" || name === "ultrabold") {
    return 800.0
  }
  if (name === "black" || name === "heavy") {
    return 900.0
  }
  return name === "extrablack" || name === "ultrablack" ? 950.0 : 0.0
}

/** Whether `text` is a plain decimal, as `-1.5`: what may stand before a unit. */
const isDecimal = (text: string): boolean => {
  let digits: i32 = 0
  let dots: i32 = 0
  for (let i: i32 = 0; i < toI32(text.length); i += 1) {
    const c: i32 = toI32(text.charCodeAt(i))
    if (c >= 48 && c <= 57) {
      digits += 1
    } else if (c === 46) {
      dots += 1
    } else if (c !== 45 || i > 0) {
      return false
    }
  }
  return digits > 0 && dots <= 1
}

/** The path inside `"{color.blue}"`, or `""` when `text` is not a reference. */
const referenced = (text: string): string =>
  text.length > 2 && text.startsWith("{") && text.endsWith("}") ? text.substring(1, text.length - 1) : ""

/** A token as `collect` finds it: its value not yet read, and what its groups give it. */
class TokenEntry {
  path: string
  /** Its own `$type`, or `""`. */
  ownType: string
  /** The `$type` of the nearest group that has one, or `""`. */
  groupType: string
  /** Why it is deprecated, `""` with no reason given, or null when it is not. */
  deprecation: string | null = null
  value: JsonValue

  constructor(path: string, value: JsonValue, ownType: string, groupType: string) {
    this.path = path
    this.value = value
    this.ownType = ownType
    this.groupType = groupType
  }
}

/**
 * One reading of one file. `collect` lists every token with what its groups
 * give it, so that a reference can point forward; `read` then makes each one.
 *
 * The first problem found is kept and everything after it is skipped, so a
 * method that fails answers any value and its caller looks at `problem` once.
 */
class TokenReader {
  doc: JsonDocument
  /** The tokens, in the file's order. */
  entries: TokenEntry[]
  /** The same tokens by path. */
  byPath: Map<string, TokenEntry>
  /** The references being followed, the outermost first: one met twice is a cycle. */
  trail: JsonValue[]
  /** The path being read, for `fail`. */
  at: string = ""
  problem: TokenError | null = null
  /** The colour `color` read last. */
  ink: i32 = 0
  alpha: f64 = 1.0
  /** What the references have asked for so far, against `TOKEN_WORK`. */
  work: f64 = 0.0

  constructor(doc: JsonDocument) {
    this.doc = doc
    this.entries = []
    this.byPath = new Map<string, TokenEntry>()
    this.trail = []
  }

  /** Keeps the first problem, at the path being read. */
  fail(reason: string): void {
    if (this.problem === null) {
      this.problem = new TokenError(this.at, reason)
    }
  }

  /** `fail`, with a string of the file shown between the two halves of the reason. */
  failShowing(before: string, shown: string, after: string): void {
    this.fail(`${before} "${quotable(shown)}"${after}`)
  }

  /** A `$type` of `v`: `""` when it has none, and a problem when it is not a string. */
  typeAt(v: JsonValue): string {
    const type = this.doc.get(v, "$type")
    if (this.doc.kind(type) === JSON_VALUE_NONE) {
      return ""
    }
    const name = this.doc.string(type)
    if (name === "") {
      this.fail("has a $type that is not the name of a type")
    }
    return name
  }

  /** The first member of `v` that is a token or a group rather than a property, or -1. */
  childOf(v: JsonValue): i32 {
    for (let i: i32 = 0; i < this.doc.length(v); i += 1) {
      if (!this.doc.keyAt(v, i).startsWith("$")) {
        return i
      }
    }
    return -1
  }

  /** Why `v` is deprecated, `""` with no reason given and null when it is not: `outer` unless it says. */
  deprecationOf(v: JsonValue, outer: string | null): string | null {
    const mark = this.doc.get(v, "$deprecated")
    const kind = this.doc.kind(mark)
    if (kind === JSON_VALUE_NONE) {
      return outer
    }
    if (kind === JSON_VALUE_STRING) {
      return this.doc.string(mark)
    }
    if (kind !== JSON_VALUE_BOOLEAN) {
      this.fail("has a $deprecated that is neither true, false nor a string")
    }
    return this.doc.boolean(mark) ? "" : null
  }

  /**
   * Lists the tokens of the group `v`, at `path`. The document's own limit on
   * nesting is what bounds the recursion. `reason` is what `deprecationOf` answers
   * for the group.
   */
  collect(v: JsonValue, path: string, groupType: string, reason: string | null): void {
    const doc = this.doc
    for (let i: i32 = 0; i < doc.length(v) && this.problem === null; i += 1) {
      const name = doc.keyAt(v, i)
      this.at = path
      if (name === "$extends") {
        this.fail("uses $extends, which is not read: copy the tokens of the other group in")
        return
      }
      if (name.startsWith("$") && name !== "$root") {
        continue
      }
      if (name === "" || name.indexOf(".") >= 0 || name.indexOf("{") >= 0 || name.indexOf("}") >= 0) {
        this.failShowing("holds the name", name, ', and a name is not empty and has no ".", "{" or "}"')
        return
      }
      const child = doc.at(v, i)
      const place = path === "" ? name : `${path}.${name}`
      this.at = place
      if (toI32(place.length) > TOKEN_PATH_BYTES) {
        this.fail(`is a path of more than ${TOKEN_PATH_BYTES} bytes`)
        return
      }
      if (doc.kind(child) !== JSON_VALUE_OBJECT) {
        this.fail("is neither a token, an object with a $value, nor a group of tokens")
        return
      }
      const type = this.typeAt(child)
      const why = this.deprecationOf(child, reason)
      const value = doc.get(child, "$value")
      const isAlias = doc.kind(doc.get(child, "$ref")) !== JSON_VALUE_NONE
      if (doc.kind(value) === JSON_VALUE_NONE && !isAlias) {
        if (name === "$root") {
          this.fail("is a $root with no $value, and a $root is a token")
        }
        this.collect(child, place, type === "" ? groupType : type, why)
        continue
      }
      const other = this.childOf(child)
      if (other >= 0) {
        this.failShowing("is a token, and holds", doc.keyAt(child, other), ": a token holds no other")
        return
      }
      // `{ "$ref": … }` in a token's place stands for the token it names, as its value would.
      const held = isAlias && doc.kind(value) === JSON_VALUE_NONE ? child : value
      const entry = new TokenEntry(place, held, type, groupType)
      entry.deprecation = why
      this.entries.push(entry)
      this.byPath.set(place, entry)
    }
  }

  /** The token at `path`, or null and a problem. */
  find(path: string): TokenEntry | null {
    const entry = this.byPath.get(path)
    if (entry === undefined) {
      this.failShowing("refers to", path, ", which is not the path of a token")
      return null
    }
    return entry
  }

  /**
   * The token a reference `v` names: null when `v` is no reference to a whole
   * token, and also when it names nothing, which is a problem by then.
   */
  target(v: JsonValue): TokenEntry | null {
    return this.named(this.doc.string(v), this.pointer(v))
  }

  /**
   * `target` of a value whose text is `text` and whose pointer has `parts`. A
   * pointer to a token's `$value` names that token, as `{color.blue}` does.
   */
  named(text: string, parts: string[] | null): TokenEntry | null {
    if (parts !== null) {
      const inside: f64 = toF64(parts.indexOf("$value"))
      if (inside >= 0.0 && inside < toF64(parts.length) - 1.0) {
        return null
      }
      // No name holds a dot, so what is before `.$value` is the token's path.
      const path = parts.join(".")
      const end: i32 = toI32(path.indexOf(".$value"))
      return this.find(inside >= 0.0 && end >= 0 ? path.substring(0, end) : path)
    }
    const path = referenced(text)
    return path === "" ? null : this.find(path)
  }

  /** The parts of the JSON Pointer in `{ "$ref": … }`, or null when `v` is not one. */
  pointer(v: JsonValue): string[] | null {
    const ref = this.doc.get(v, "$ref")
    if (this.doc.kind(ref) === JSON_VALUE_NONE) {
      return null
    }
    const text = this.doc.string(ref)
    this.work += toF64(text.length)
    const parts: string[] | null = text.startsWith("#")
      ? jsonPointerParse(text.substring(1, text.length))
      : null
    if (parts === null) {
      this.failShowing('has a $ref that is not a JSON Pointer into this file, as "#/color/blue":', text, "")
    } else if (parts.join("").includes(".")) {
      // No name in the file holds a dot, and one here would join into the path of another token.
      this.failShowing("refers to", text, ", which is not the path of a token")
      return null
    }
    return parts
  }

  /**
   * The value `v` stands for: `v`, or what is at the end of its references.
   *
   * `trail` holds every reference on the way, those of the pointers they go
   * through included, so a cycle is found where it closes however it is made.
   */
  settle(v: JsonValue): JsonValue {
    const doc = this.doc
    if (this.problem !== null) {
      return v
    }
    if (doc.kind(v) === JSON_VALUE_OBJECT && doc.length(v) > TOKEN_PARTS) {
      this.fail(`has a value of more than ${TOKEN_PARTS} members`)
      return v
    }
    const text = doc.string(v)
    this.work += toF64(text.length)
    const parts = this.pointer(v)
    if (parts === null && referenced(text) === "") {
      return v
    }
    this.work += LINK_WORK
    if (this.trail.indexOf(v) >= 0) {
      this.fail("refers to itself, through the references it follows")
    } else if (toI32(this.trail.length) >= TOKEN_CHAIN || this.work > TOKEN_WORK) {
      this.fail("goes through too many references")
    }
    if (this.problem !== null) {
      return v
    }
    this.trail.push(v)
    const entry = this.named(text, parts)
    let next = v
    if (entry !== null) {
      next = entry.value
    } else if (parts !== null && this.problem === null) {
      next = this.enter(parts)
    }
    const end = this.settle(next)
    if (this.trail.length > 0) {
      this.trail.pop()
    }
    return end
  }

  /** The value a pointer reaches: the token before its `$value`, then a member for each part after. */
  enter(parts: string[]): JsonValue {
    const doc = this.doc
    const names: string[] = []
    const members: string[] = []
    let isInside = false
    for (const part of parts) {
      if (isInside) {
        members.push(part)
      } else if (part === "$value") {
        isInside = true
      } else {
        names.push(part)
      }
    }
    const entry = this.find(names.join("."))
    if (entry === null) {
      return -1
    }
    let v = entry.value
    for (const part of members) {
      v = this.settle(v)
      if (this.problem !== null) {
        return -1
      }
      // `settle` refused an object of many members, so a file cannot ask for a long search many times.
      let next: JsonValue = -1
      if (doc.kind(v) === JSON_VALUE_ARRAY) {
        // An index is written one way: `00` is not another name of the first item.
        const index: i32 = toI32(Number(part))
        next = part === `${index}` ? doc.at(v, index) : -1
      } else {
        next = doc.get(v, part)
      }
      if (doc.kind(next) === JSON_VALUE_NONE) {
        this.failShowing("has a $ref to", part, " of a value that has no such part")
      }
      v = next
    }
    return v
  }

  /** The name of a token's type: its own, that of the token it refers to, or its group's. */
  typeOf(entry: TokenEntry): string {
    let at = entry
    // The caller settled the value first, so the chain ends.
    while (at.ownType === "") {
      const next = this.target(at.value)
      if (next === null) {
        return at.groupType
      }
      at = next
    }
    return at.ownType
  }

  /** A number, called `what` in a message. */
  number(v: JsonValue, what: string): f64 {
    const n = this.settle(v)
    const value = this.doc.f64(n)
    // A number JSON can write, as 1e400, can be more than any f64.
    if (this.doc.kind(n) !== JSON_VALUE_NUMBER || !(Math.abs(value) <= TOKEN_NUMBER_MAX)) {
      this.fail(`${what} is not a number of at most a thousand million`)
      return 0.0
    }
    return value
  }

  /** A number with one of two units, in the first: `big` is how many of the first are in the second. */
  measure(v: JsonValue, what: string, small: string, large: string, big: f64): f64 {
    const doc = this.doc
    const m = this.settle(v)
    let unit = ""
    let value: f64 = 0.0
    if (doc.kind(m) === JSON_VALUE_OBJECT) {
      value = this.number(doc.get(m, "value"), `the value of ${what}`)
      unit = doc.string(this.settle(doc.get(m, "unit")))
    } else {
      const text = doc.string(m)
      if (text.endsWith(small)) {
        unit = small
      } else if (text.endsWith(large)) {
        unit = large
      }
      const digits = text.substring(0, text.length - unit.length)
      if (!isDecimal(digits)) {
        unit = ""
      }
      value = unit === "" ? 0.0 : Number(digits)
    }
    const scaled = unit === large ? value * big : value
    if ((unit !== small && unit !== large) || !(Math.abs(scaled) <= TOKEN_NUMBER_MAX)) {
      this.fail(`${what} is not a number, of at most a thousand million, with the unit ${small} or ${large}`)
      return 0.0
    }
    return scaled
  }

  /** The number a plain decimal writes, called `what` in a message, or 0 and a problem. */
  decimal(text: string, what: string): f64 {
    const value: f64 = isDecimal(text) ? Number(text) : 0.0
    if (!isDecimal(text) || !(Math.abs(value) <= TOKEN_NUMBER_MAX)) {
      this.fail(`${what} is not a number of at most a thousand million`)
      return 0.0
    }
    return value
  }

  /** A length, in pixels: they are what a number with no unit is in. */
  length(v: JsonValue, what: string): f64 {
    const m = this.settle(v)
    if (this.doc.kind(m) === JSON_VALUE_NUMBER) {
      return this.number(m, what)
    }
    const text = this.doc.string(m)
    return isDecimal(text) ? this.decimal(text, what) : this.measure(m, what, "px", "rem", REM_PIXELS)
  }

  /** A share of something: a number, or the text of one, which may be a percentage. */
  ratio(v: JsonValue, what: string): f64 {
    const r = this.settle(v)
    if (this.doc.kind(r) !== JSON_VALUE_STRING) {
      return this.number(r, what)
    }
    const text = this.doc.string(r)
    return text.endsWith("%")
      ? this.decimal(text.substring(0, text.length - 1), what) / 100.0
      : this.decimal(text, what)
  }

  /**
   * A line height as a multiple of the font's size: a percentage, or a number
   * when `isPlain` says that one is a multiple where `v` is. Every other text is
   * a length to Tokens Studio, `"24"` too.
   */
  multiple(v: JsonValue, what: string, isPlain: boolean): f64 {
    const m = this.settle(v)
    if ((isPlain && this.doc.kind(m) === JSON_VALUE_NUMBER) || this.doc.string(m).endsWith("%")) {
      return this.ratio(m, what)
    }
    this.fail(`${what} is not a line height as a share of the font's size, such as "150%"`)
    return 0.0
  }

  /**
   * Reads `#rgb` or `#rrggbb` into `ink`; false for any other text. One with an
   * alpha has it first in Tokens Studio and last in CSS, so it is not read.
   */
  hex(text: string): boolean {
    const n: i32 = toI32(text.length)
    if (!text.startsWith("#") || (n !== 4 && n !== 7)) {
      return false
    }
    let ink: i32 = 0
    for (let i: i32 = 0; i < 3; i += 1) {
      const high = hexAt(text, n === 7 ? i * 2 + 1 : i + 1)
      const low = n === 7 ? hexAt(text, i * 2 + 2) : high
      if (high < 0 || low < 0) {
        return false
      }
      ink = (ink << 8) | (high << 4) | low
    }
    this.ink = ink
    this.alpha = 1.0
    return true
  }

  /** A component of a colour as a part of `most`, from 0 to 1. The format's `"none"` is 0. */
  component(v: JsonValue, most: f64): f64 {
    const c = this.settle(v)
    if (this.doc.stringEquals(c, "none")) {
      return 0.0
    }
    const value = this.number(c, "a component of its colour")
    if (value < 0.0 || value > most) {
      this.fail(`a component of its colour is not from 0 to ${most}`)
      return 0.0
    }
    return value / most
  }

  /** Reads a colour into `ink` and `alpha`. */
  color(v: JsonValue): void {
    const doc = this.doc
    const c = this.settle(v)
    if (doc.kind(c) !== JSON_VALUE_OBJECT) {
      if (!this.hex(doc.string(c))) {
        this.fail('its colour is neither "#rrggbb" nor an object with a colorSpace, which can have an alpha')
      }
      return
    }
    const space = doc.string(this.settle(doc.get(c, "colorSpace")))
    const parts = this.settle(doc.get(c, "components"))
    if (doc.length(parts) !== 3 || doc.kind(parts) !== JSON_VALUE_ARRAY) {
      this.fail("its colour does not have three components")
      return
    }
    const first = doc.at(parts, 0)
    const second = doc.at(parts, 1)
    const third = doc.at(parts, 2)
    if (space === "srgb") {
      this.ink = packed(this.component(first, 1.0), this.component(second, 1.0), this.component(third, 1.0))
    } else if (space === "hsl") {
      const hue = this.component(first, 360.0) * 360.0
      const saturation = this.component(second, 100.0)
      const lightness = this.component(third, 100.0)
      this.ink = packed(
        hslChannel(0.0, hue, saturation, lightness),
        hslChannel(8.0, hue, saturation, lightness),
        hslChannel(4.0, hue, saturation, lightness)
      )
    } else if (isOtherSpace(space)) {
      const hex = doc.string(this.settle(doc.get(c, "hex")))
      if (toI32(hex.length) !== 7 || !this.hex(hex)) {
        this.fail(`its colour is in ${space}, which is read from its hex, and it has no hex of six digits`)
      }
    } else {
      this.failShowing("its colour has a colorSpace the format does not define:", space, "")
    }
    const alpha = doc.get(c, "alpha")
    this.alpha = doc.kind(alpha) === JSON_VALUE_NONE ? 1.0 : this.number(alpha, "its alpha")
    if (this.alpha < 0.0 || this.alpha > 1.0) {
      this.fail("its alpha is not from 0 to 1")
    }
  }

  /** A weight: a number from 1 to 1000, or one of the format's names. */
  weight(v: JsonValue): f64 {
    const w = this.settle(v)
    const text = this.doc.string(w)
    let value: f64 = 0.0
    if (this.doc.kind(w) !== JSON_VALUE_STRING) {
      value = this.number(w, "its font weight")
    } else {
      value = isDecimal(text) ? Number(text) : weightNamed(text)
    }
    if (!(value >= 1.0 && value <= 1000.0)) {
      this.fail("its font weight is neither from 1 to 1000 nor a name the format defines")
    }
    return value
  }

  /** The families of a font: a name with no comma in it, or an array of names. */
  families(v: JsonValue): string[] {
    const doc = this.doc
    const names: string[] = []
    const f = this.settle(v)
    const isArray = doc.kind(f) === JSON_VALUE_ARRAY
    const count: i32 = isArray ? doc.length(f) : 1
    if (count < 1 || count > TOKEN_PARTS) {
      this.fail(`its font family is a list of ${count} names, and a list has from 1 to ${TOKEN_PARTS}`)
      return names
    }
    for (let i: i32 = 0; i < count; i += 1) {
      const name = doc.string(isArray ? this.settle(doc.at(f, i)) : f)
      if (name === "") {
        this.fail("its font family is neither a name nor a list of names")
      } else if (!isArray && name.includes(",")) {
        this.failShowing("its font family has a comma in it, and several names are an array:", name, "")
      }
      names.push(name)
    }
    return names
  }

  /** The member `name` of `v`, or the one Tokens Studio calls `other`. */
  either(v: JsonValue, name: string, other: string): JsonValue {
    const member = this.doc.get(v, name)
    return this.doc.kind(member) === JSON_VALUE_NONE ? this.doc.get(v, other) : member
  }

  /** The layers of a shadow: one object, or an array of them. */
  shadows(v: JsonValue): Shadow[] {
    const doc = this.doc
    const layers: Shadow[] = []
    const s = this.settle(v)
    const isArray = doc.kind(s) === JSON_VALUE_ARRAY
    const count: i32 = isArray ? doc.length(s) : 1
    if (count < 1 || count > TOKEN_PARTS) {
      this.fail(`its shadow has ${count} layers, and a shadow has from 1 to ${TOKEN_PARTS}`)
      return layers
    }
    for (let i: i32 = 0; i < count && this.problem === null; i += 1) {
      const layer = isArray ? this.settle(doc.at(s, i)) : s
      if (doc.kind(layer) !== JSON_VALUE_OBJECT) {
        this.fail("its shadow is neither an object nor a list of objects")
        return layers
      }
      this.color(doc.get(layer, "color"))
      const x = this.length(this.either(layer, "offsetX", "x"), "offsetX")
      const y = this.length(this.either(layer, "offsetY", "y"), "offsetY")
      const blur = this.length(doc.get(layer, "blur"), "blur")
      const spread = this.length(doc.get(layer, "spread"), "spread")
      const inset = this.settle(doc.get(layer, "inset"))
      if (doc.kind(inset) !== JSON_VALUE_NONE && doc.kind(inset) !== JSON_VALUE_BOOLEAN) {
        this.fail("inset is neither true nor false")
      }
      if (blur < 0.0) {
        this.fail("blur is below 0")
      }
      const isInner = doc.boolean(inset) || doc.stringEquals(doc.get(layer, "type"), "innerShadow")
      layers.push(new Shadow(this.ink, this.alpha, x, y, blur, spread, isInner))
    }
    return layers
  }

  /** A text style: every part is required, as the format says. */
  typography(v: JsonValue): Typography {
    const doc = this.doc
    const t = this.settle(v)
    if (doc.kind(t) !== JSON_VALUE_OBJECT) {
      this.fail("its value is not an object")
    }
    const families = this.families(doc.get(t, "fontFamily"))
    const size = this.length(doc.get(t, "fontSize"), "fontSize")
    const weight = this.weight(doc.get(t, "fontWeight"))
    const gap = this.settle(doc.get(t, "letterSpacing"))
    const spacing = doc.string(gap).endsWith("%")
      ? this.ratio(gap, "letterSpacing") * size
      : this.length(gap, "letterSpacing")
    if (!(Math.abs(spacing) <= TOKEN_NUMBER_MAX)) {
      this.fail("letterSpacing is more than a thousand million pixels")
    }
    const leading = doc.get(t, "lineHeight")
    const height = this.multiple(leading, "lineHeight", this.isMultiple(leading))
    return new Typography(families, size, weight, spacing, height)
  }

  /**
   * Whether a number at `v` is a plain one, and not the 24 pixels of a length:
   * every token on the way to it is a `number`. A pointer to a part of a value,
   * as `#/gap/$value/value`, reaches no token, so its number is taken as plain.
   */
  isMultiple(v: JsonValue): boolean {
    this.settle(v)
    if (this.problem !== null) {
      return false
    }
    let token = this.target(v)
    // The value is settled, so the chain ends.
    while (token !== null) {
      const next = this.target(token.value)
      if (next === null) {
        return this.typeOf(token) === "number"
      }
      if (token.ownType !== "" && token.ownType !== "number") {
        return false
      }
      token = next
    }
    return true
  }

  /** The token, or null when it is of a type no theme draws, or wrong. */
  read(entry: TokenEntry): ThemeToken | null {
    const path = entry.path
    this.at = path
    const v = this.settle(entry.value)
    if (this.problem !== null) {
      return null
    }
    const type = readAs(this.typeOf(entry))
    if (type === "color") {
      this.color(v)
      return colorToken(path, this.ink, this.alpha)
    }
    if (type === "dimension") {
      return numberToken(path, ThemeTokenType.Dimension, this.length(v, "its value"))
    }
    if (type === "duration") {
      return numberToken(path, ThemeTokenType.Duration, this.measure(v, "its value", "ms", "s", 1000.0))
    }
    if (type === "number") {
      return numberToken(path, ThemeTokenType.Number, this.number(v, "its value"))
    }
    if (type === "lineHeights") {
      return numberToken(path, ThemeTokenType.Number, this.multiple(v, "its value", false))
    }
    if (type === "opacity") {
      return numberToken(path, ThemeTokenType.Number, this.ratio(v, "its value"))
    }
    if (type === "fontWeight") {
      return numberToken(path, ThemeTokenType.FontWeight, this.weight(v))
    }
    if (type === "fontFamily") {
      return fontFamilyToken(path, this.families(v))
    }
    if (type === "shadow") {
      return shadowToken(path, this.shadows(v))
    }
    if (type === "typography") {
      return typographyToken(path, this.typography(v))
    }
    if (type === "") {
      this.fail("has no $type, and neither has a group it is in")
    } else if (!isOtherType(type)) {
      this.failShowing("has a $type the format does not define:", type, "")
    }
    return null
  }
}

/**
 * Reads a token file into its tokens, in the file's order, with every reference
 * replaced by the value it names. `themeFromTokens` is this and `themeOfTokens`.
 *
 * @param json The text of the file.
 * @returns The tokens of the types a theme holds, or the first thing wrong with the file.
 */
export const readTokens = (json: string): Result<ThemeToken[], TokenError> => {
  const limits = new JsonLimits()
  limits.maxTotalBytes = TOKEN_FILE_BYTES
  const doc = new JsonDocument(limits)
  const root = doc.parseText(json)
  if (root < 0) {
    const what =
      doc.failed === JSON_VALUE_ERR_DUPLICATE
        ? "gives a name twice in one object"
        : "is not JSON, or is larger or deeper than a token file can be"
    return Err(new TokenError("", `${what}: byte ${doc.errorAt}`))
  }
  const reader = new TokenReader(doc)
  if (doc.kind(root) !== JSON_VALUE_OBJECT) {
    return Err(new TokenError("", "is not a JSON object"))
  }
  reader.collect(root, "", reader.typeAt(root), reader.deprecationOf(root, null))
  const tokens: ThemeToken[] = []
  if (reader.problem === null) {
    for (const entry of reader.entries) {
      const token = reader.read(entry)
      if (reader.problem !== null) {
        break
      }
      if (token !== null) {
        const reason = entry.deprecation
        tokens.push(reason === null ? token : token.deprecate(reason))
      }
    }
  }
  const problem = reader.problem
  if (problem !== null) {
    return Err(problem)
  }
  return Ok(tokens)
}

/**
 * The light preset with tokens put over it.
 *
 * @param tokens The tokens, as `readTokens` answers them.
 * @returns The theme, or which token a field of the theme cannot take and why.
 */
export const themeOfTokens = (tokens: ThemeToken[]): Result<Theme, TokenError> => {
  const theme = lightTheme()
  for (const token of tokens) {
    const wrong = theme.put(token)
    if (wrong !== "") {
      return Err(new TokenError(token.path, wrong))
    }
  }
  return Ok(theme)
}

/**
 * Builds a theme from a design token file, while the program runs. To build it
 * into the program instead, run `nish run nish/ui/import-tokens` on the file.
 *
 * @param json The text of the file, in the format of the DTCG.
 * @returns The light preset with the file's tokens put over it, or the first
 *   thing wrong with the file.
 */
export const themeFromTokens = (json: string): Result<Theme, TokenError> => {
  const tokens = readTokens(json)
  if (tokens.isErr()) {
    return Err(tokens.error)
  }
  return themeOfTokens(tokens.value)
}
