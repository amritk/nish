// The one part of a `package.json` stage1 reads: which file a package offers an
// Nish consumer (WP21 S2, stage0's `src/manifest.ts` is the stage0 twin,
// `docs/wp21-packages.md` §2 and §6).
//
// A package says it is Nish by declaring the `nish` condition in its `exports`
// map, and its value is the **source** the consumer compiles:
//
//     { "exports": { ".": { "nish": "./src/index.ts", "import": "./dist/index.js" } } }
//
// Presence is the claim, which is what lets a bare import of an ordinary npm
// package fail saying the package has no Nish entry point rather than with a
// module-not-found that reads like the consumer's own mistake. Nothing else in
// the manifest is read: §6 talked the `--emit-manifest` sidecar out of
// existence on the rule that a fact the compiler can recompute is not metadata,
// and the mode is the one fact resolution has to know before the compiler can
// look, because it selects the file.
//
// **This is a reader, not a parser**, the same distinction `std/json` opens
// with, and the reason the stage0 twin is the same narrow scan rather than a
// `JSON.parse`: the two compilers have to select the same file for the same
// manifest, and a program that resolved under one and not the other would be a
// program that compiles with one compiler and not the other. What the narrowing
// costs is written down rather than left to be discovered:
//
//   - Only the `nish` conditions are honoured. `default`, `import`, `node` and
//     the rest are skipped, not matched — a package with `"default"` but no
//     `"nish"` has no Nish entry point, because a `default` target is
//     JavaScript and compiling it is not a thing this compiler can do.
//   - Subpath patterns (`"./*"`) are not matched; a subpath is an exact key.
//   - The mode-qualified condition wins over the plain one whatever order the
//     manifest declares them in, which is the one place this reader answers a
//     different file from the one Node's declaration-order matching would. The
//     reason is in `docs/wp21-packages.md` §6: `nish-f64` is not a rival of
//     `nish`, it is `nish` refined by the mode, and honouring the order would
//     mean that a package writing `nish` above `nish-f64` had mode-specific
//     source that is never compiled and no diagnostic saying so — the silent
//     ABI mismatch the condition exists to turn into a loud one.
//   - A target is a string beginning with `./`, with no `..` segment and no
//     backslash escape. Anything else — a nested condition object, an array of
//     targets, an escaped path — is treated as no target at all.
//   - The scan stops at the first thing it cannot read past — a missing comma,
//     a key that is not a string — and answers with what it found before it,
//     where Node refuses the whole manifest as malformed JSON. A mode-qualified
//     condition after such a break is therefore not seen, and the plain one
//     before it wins. Both compilers do the identical thing, which is what this
//     reader is for. When the scan finds nothing, `manifestMalformedAt` walks
//     the whole text and the failure names the break rather than the entry
//     point it hid (WP21 S3).
//
// `nishExportEntry` answers why a package has no file for a consumer as well as
// which file it has, so that each cause is its own diagnostic in `Compilation`
// (`docs/wp21-packages.md` §5c, §6): the package offers Nish only in the other
// number mode, it offers no Nish condition at all, or its manifest is not
// well-formed. What is left over — no `exports`, no such subpath, a shape this
// reader does not follow — is the one message S2 answered everything with. The
// `engines.nish` floor is read here too, and compared by `manifestEngineCheck`.
//
// Every helper below is `manifest`-prefixed, the way `std/json`'s are
// `json`-prefixed and for the same reason: a function name in `src/` shares one
// namespace with the rest of the compiler, so a helper called `stringValue` here
// is a name no other module can use — which the bootstrap found the moment this
// file arrived. The stage0 twin keeps the same names so the two stay diffable.

import { hexValue, isDigit } from "../syntax/lexer"
import { splitByte, StringBuilder } from "../support/strings"

const TAB: i32 = 9
const NEWLINE: i32 = 10
const CARRIAGE_RETURN: i32 = 13
const SPACE: i32 = 32
const QUOTE: i32 = 34
const PLUS: i32 = 43
const COMMA: i32 = 44
const MINUS: i32 = 45
const DOT: i32 = 46
const SLASH: i32 = 47
const DIGIT_ZERO: i32 = 48
const COLON: i32 = 58
const UPPER_E: i32 = 69
const LOWER_A: i32 = 97
const LOWER_B: i32 = 98
const LOWER_F: i32 = 102
const LOWER_N: i32 = 110
const LOWER_R: i32 = 114
const LOWER_T: i32 = 116
const UPPER_A: i32 = 65
const LOWER_U: i32 = 117
/** Above any position a manifest reaches, so a span end `+ 1` past one is provably in range. */
const MANIFEST_SPAN_LIMIT: i32 = 1073741824
const LOWER_Z: i32 = 122
const BACKSLASH: i32 = 92
const OPEN_BRACE: i32 = 123
const CLOSE_BRACE: i32 = 125
const OPEN_BRACKET: i32 = 91
const CLOSE_BRACKET: i32 = 93

/** The first index at or after `at` that is not JSON whitespace. */
const manifestSkipBlank = (text: string, at: i32): i32 => {
  let i = at
  while (i < text.length) {
    const code = text.charCodeAt(i)
    if (code !== SPACE && code !== TAB && code !== NEWLINE && code !== CARRIAGE_RETURN) {
      return i
    }
    i = i + 1
  }
  return i
}

/**
 * The index just past the string that starts at `at`, or -1 when it is not
 * closed. `\"` is stepped over so that a quote inside a string does not end it;
 * the escape is not decoded, which is why `manifestTarget` below refuses a target
 * that contains one.
 */
const manifestEndOfString = (text: string, at: i32): i32 => {
  let i = at + 1
  while (i < text.length) {
    const code = text.charCodeAt(i)
    if (code === BACKSLASH) {
      i = i + 2
    } else if (code === QUOTE) {
      return i + 1
    } else {
      i = i + 1
    }
  }
  return -1
}

/**
 * The index just past the value that starts at `at`, or -1 when the text runs
 * out first. A nested object or array is stepped over rather than searched, so
 * the fields after it stay reachable.
 */
const manifestEndOfValue = (text: string, at: i32): i32 => {
  if (at >= text.length) {
    return -1
  }
  const first = text.charCodeAt(at)
  if (first === QUOTE) {
    return manifestEndOfString(text, at)
  }
  if (first !== OPEN_BRACE && first !== OPEN_BRACKET) {
    let i = at
    while (i < text.length) {
      const code = text.charCodeAt(i)
      if (code === COMMA || code === CLOSE_BRACE || code === CLOSE_BRACKET) {
        return i
      }
      if (code === SPACE || code === TAB || code === NEWLINE || code === CARRIAGE_RETURN) {
        return i
      }
      i = i + 1
    }
    return i
  }
  let depth = 0
  let i = at
  while (i < text.length) {
    const code = text.charCodeAt(i)
    if (code === QUOTE) {
      const end = manifestEndOfString(text, i)
      if (end < 0) {
        return -1
      }
      i = end
    } else {
      if (code === OPEN_BRACE || code === OPEN_BRACKET) {
        depth = depth + 1
      } else if (code === CLOSE_BRACE || code === CLOSE_BRACKET) {
        depth = depth - 1
        if (depth === 0) {
          return i + 1
        }
      }
      i = i + 1
    }
  }
  return -1
}

/**
 * The raw text of `object`'s `name` field, or `""` when it has none.
 *
 * A key that carries a backslash escape is compared as written and so matches
 * nothing, which is the narrowing the module header states.
 */
const manifestField = (object: string, name: string): string => {
  const at = manifestFieldAt(object, name)
  return at < 0 ? "" : object.substring(at, manifestEndOfValue(object, at))
}

/** Where `object`'s `name` field's value starts, or -1 when it has none (`manifestField`). */
const manifestFieldAt = (object: string, name: string): i32 => {
  let i = manifestSkipBlank(object, 0)
  if (i >= object.length || object.charCodeAt(i) !== OPEN_BRACE) {
    return -1
  }
  i = manifestSkipBlank(object, i + 1)
  while (i < object.length && object.charCodeAt(i) === QUOTE) {
    const keyEnd = manifestEndOfString(object, i)
    if (keyEnd < 0) {
      return -1
    }
    const key = object.substring(i + 1, keyEnd - 1)
    i = manifestSkipBlank(object, keyEnd)
    if (i >= object.length || object.charCodeAt(i) !== COLON) {
      return -1
    }
    const valueAt = manifestSkipBlank(object, i + 1)
    const valueEnd = manifestEndOfValue(object, valueAt)
    if (valueEnd < 0) {
      return -1
    }
    if (key === name) {
      return valueAt
    }
    i = manifestSkipBlank(object, valueEnd)
    if (i >= object.length || object.charCodeAt(i) !== COMMA) {
      return -1
    }
    i = manifestSkipBlank(object, i + 1)
  }
  return -1
}

/**
 * The entries of a list in a root package's `"nish"` field -- `noPanic`, or a
 * capability policy's `allow` and `deny` -- each as written between its quotes
 * and beside the offset of its opening quote in the manifest, so that an entry
 * the compiler cannot honour is reported where it is written. An entry that
 * is not a string is kept as written, and so names nothing and is reported,
 * rather than dropped: a list the reader cannot follow must not quietly shrink
 * what it promises. Empty when there is no list.
 */
export class ManifestList {
  entries: string[]
  offsets: i32[]
  /** Just past each entry as written, its quotes included, so a report spans exactly what is there. */
  ends: i32[]

  constructor() {
    this.entries = []
    this.offsets = []
    this.ends = []
  }
}

/** Read the array that opens at `manifest[at]` into `out`, stopping at the first value it cannot step past. */
const manifestReadList = (manifest: string, at: i32, out: ManifestList): void => {
  let i = manifestSkipBlank(manifest, at + 1)
  while (i >= 0 && i < manifest.length && manifest.charCodeAt(i) !== CLOSE_BRACKET) {
    const end = manifestEndOfValue(manifest, i)
    if (end <= i) {
      return
    }
    // A string is decoded, escapes and all, as JSON.parse reads it; anything
    // else is kept as written, and so names nothing and is reported.
    const decoded: string | null = manifest.charCodeAt(i) === QUOTE ? manifestDecodeString(manifest, i) : null
    out.entries.push(decoded ?? manifest.substring(i, end))
    out.offsets.push(i)
    out.ends.push(end)
    i = manifestSkipBlank(manifest, end)
    if (i >= 0 && i < manifest.length && manifest.charCodeAt(i) === COMMA) {
      i = manifestSkipBlank(manifest, i + 1)
    }
  }
}

/**
 * A JSON string at `text[at]` (its opening quote) decoded as JSON.parse
 * decodes it, or null when it is not a well-formed string. An escape that
 * stands for a character outside ASCII becomes DEL (127), which no name this
 * reader compares against contains, so it can never match one by accident.
 * Every position is tested against the length before it is stepped past, and
 * the hex digits are combined by shifts, so nothing here carries an overflow
 * check.
 */
const manifestDecodeString = (text: string, at: i32): string | null => {
  if (at < 0 || at >= text.length || text.charCodeAt(at) !== QUOTE) {
    return null
  }
  const out = new StringBuilder()
  let i = at + 1
  while (i >= 0 && i < text.length) {
    const code = text.charCodeAt(i)
    if (code === QUOTE) {
      return out.toText()
    }
    if (code !== BACKSLASH) {
      out.addChar(code)
      i = i + 1
      continue
    }
    i = i + 1
    if (i >= text.length) {
      return null
    }
    const escaped = text.charCodeAt(i)
    if (escaped === QUOTE || escaped === BACKSLASH || escaped === SLASH) {
      out.addChar(escaped)
    } else if (escaped === LOWER_B) {
      out.addChar(8)
    } else if (escaped === LOWER_F) {
      out.addChar(12)
    } else if (escaped === LOWER_N) {
      out.addChar(NEWLINE)
    } else if (escaped === LOWER_R) {
      out.addChar(CARRIAGE_RETURN)
    } else if (escaped === LOWER_T) {
      out.addChar(TAB)
    } else if (escaped === LOWER_U) {
      let value = 0
      let digits = 0
      while (digits < 4) {
        if (i < 0 || i >= text.length) {
          return null
        }
        i = i + 1
        if (i >= text.length) {
          return null
        }
        const digit = hexValue(text.charCodeAt(i))
        if (digit < 0) {
          return null
        }
        value = (value << 4) | digit
        digits = digits + 1
      }
      out.addChar(value < 128 ? value : 127)
    } else {
      return null
    }
    if (i < 0 || i >= text.length) {
      return null
    }
    i = i + 1
  }
  return null
}

/**
 * The members of the JSON object that opens at `text[at]`, in order: each
 * key decoded (`manifestDecodeString`) beside where it and its value start and
 * end. `broken` is where the walk could not read on, or -1 when it reached the
 * closing brace; the members before it are kept. Every position is tested
 * against the length before it is stepped past.
 */
class ManifestMembers {
  keys: string[]
  keyAt: i32[]
  keyEnd: i32[]
  valueAt: i32[]
  valueEnd: i32[]
  broken: i32

  constructor() {
    this.keys = []
    this.keyAt = []
    this.keyEnd = []
    this.valueAt = []
    this.valueEnd = []
    this.broken = -1
  }
}

const manifestMembers = (text: string, at: i32): ManifestMembers => {
  const out = new ManifestMembers()
  if (at < 0 || at >= text.length || text.charCodeAt(at) !== OPEN_BRACE) {
    out.broken = at
    return out
  }
  let i = manifestSkipBlank(text, at + 1)
  if (i >= 0 && i < text.length && text.charCodeAt(i) === CLOSE_BRACE) {
    return out
  }
  while (i >= 0 && i < text.length) {
    const key = manifestDecodeString(text, i)
    const keyEnd = manifestEndOfString(text, i)
    if (key === null || keyEnd <= i) {
      out.broken = i
      return out
    }
    const colon = manifestSkipBlank(text, keyEnd)
    if (colon < 0 || colon >= text.length || text.charCodeAt(colon) !== COLON) {
      out.broken = colon
      return out
    }
    const valueAt = manifestSkipBlank(text, colon + 1)
    const valueEnd = manifestEndOfValue(text, valueAt)
    if (valueEnd <= valueAt) {
      out.broken = valueAt
      return out
    }
    out.keys.push(key)
    out.keyAt.push(i)
    out.keyEnd.push(keyEnd)
    out.valueAt.push(valueAt)
    out.valueEnd.push(valueEnd)
    i = manifestSkipBlank(text, valueEnd)
    if (i >= 0 && i < text.length && text.charCodeAt(i) === CLOSE_BRACE) {
      return out
    }
    if (i < 0 || i >= text.length || text.charCodeAt(i) !== COMMA) {
      out.broken = i
      return out
    }
    i = manifestSkipBlank(text, i + 1)
  }
  out.broken = i
  return out
}

/** The index of the first member whose key an earlier member already has, or -1. */
const manifestRepeatedMember = (members: ManifestMembers): i32 => {
  let k = 1
  while (k < members.keys.length) {
    let j = 0
    while (j < k) {
      if (members.keys[j] === members.keys[k]) {
        return k
      }
      j = j + 1
    }
    k = k + 1
  }
  return -1
}

/**
 * The root package's `"nish"` field, read strictly (docs/wp36-capability-policy.md
 * §3): where its `noPanic`, `capabilities`, `host`, `compat`, `netRings`, `link` and `cImports` values start, or -1 for one it
 * does not write. `problem` is the opening of the NL3036 message when the
 * field is not one object, written once, whose only keys are `noPanic`,
 * `capabilities`, `host` (WP50 stage 2's host modules), `compat` (WP28), `netRings` (WP63 S3), `link` (WP66 S7) and `cImports` (WP99 S12), each written once, with the span it is reported at; both
 * positions are then -1, so nothing in a field the reader cannot vouch for is
 * honoured. Keys are decoded as JSON.parse decodes them, so an escaped
 * spelling is the key it spells.
 */
export class NishManifest {
  problem: string
  problemStart: i32
  problemEnd: i32
  noPanicAt: i32
  capabilitiesAt: i32
  /** WP50 stage 2: where the `host` value starts, or -1; it is an array only if `Compilation.hostModules` says so. */
  hostAt: i32
  /** One past the end of the `host` value. */
  hostEnd: i32
  /** WP28: where the `compat` value starts, `true` or an array (`manifestCompat`), or -1. */
  compatAt: i32
  /** WP63 S3: where the `netRings` value starts, or -1; its value is judged by `Compilation.readNetRings`. */
  netRingsAt: i32
  /** One past the end of the `netRings` value. */
  netRingsEnd: i32
  /** WP66 S7: where the `link` value starts, or -1; its value is read by `manifestLink`. */
  linkAt: i32
  /** One past the end of the `link` value. */
  linkEnd: i32
  /** WP99 S12: where the `cImports` value starts, or -1; its value is read by `manifestCImports`. */
  cImportsAt: i32
  /** One past the end of the `cImports` value. */
  cImportsEnd: i32

  constructor() {
    this.problem = ""
    this.problemStart = 0
    this.problemEnd = 0
    this.noPanicAt = -1
    this.capabilitiesAt = -1
    this.hostAt = -1
    this.hostEnd = -1
    this.compatAt = -1
    this.netRingsAt = -1
    this.netRingsEnd = -1
    this.linkAt = -1
    this.linkEnd = -1
    this.cImportsAt = -1
    this.cImportsEnd = -1
  }
}

/** A problem's span end: `end`, or one past `start` when `end` does not pass it. */
const manifestSpanEnd = (start: i32, end: i32): i32 => {
  if (end > start) {
    return end
  }
  if (start >= 0 && start < MANIFEST_SPAN_LIMIT) {
    return start + 1
  }
  return start
}

/** A `"nish"` field refused, read no further: NL3036's opening and the span of what broke it. */
const manifestNishProblem = (problem: string, start: i32, end: i32): NishManifest => {
  const out = new NishManifest()
  out.problem = problem
  out.problemStart = start
  out.problemEnd = manifestSpanEnd(start, end)
  return out
}

export const manifestNish = (manifest: string, condition: string): NishManifest => {
  const out = new NishManifest()
  // A manifest that is not JSON cannot be read strictly. One that could hold
  // the field -- it spells the name, or carries an escape that might -- is
  // refused where it breaks; any other is no business of this reader's.
  const broken = manifestMalformedAt(manifest)
  if (broken >= 0) {
    if (manifest.indexOf(condition) >= 0 || manifest.indexOf("\\u") >= 0) {
      return manifestNishProblem("`package.json` stops being JSON here", broken, broken)
    }
    return out
  }
  const top = manifestMembers(manifest, manifestSkipBlank(manifest, 0))
  let nish = -1
  let k = 0
  while (k < top.keys.length && k < top.keyAt.length && k < top.keyEnd.length) {
    if (top.keys[k] === condition) {
      if (nish >= 0) {
        return manifestNishProblem(`\`${condition}\` is written twice`, top.keyAt[k], top.keyEnd[k])
      }
      nish = k
    }
    k = k + 1
  }
  if (nish < 0 || nish >= top.valueAt.length || nish >= top.valueEnd.length) {
    return out
  }
  const fields = manifestMembers(manifest, top.valueAt[nish])
  if (fields.broken >= 0) {
    return manifestNishProblem(`\`${condition}\` is not an object`, top.valueAt[nish], top.valueEnd[nish])
  }
  const repeated = manifestRepeatedMember(fields)
  if (repeated >= 0 && repeated < fields.keyAt.length && repeated < fields.keyEnd.length) {
    return manifestNishProblem(
      `\`${fields.keys[repeated]}\` is written twice`,
      fields.keyAt[repeated],
      fields.keyEnd[repeated]
    )
  }
  let f = 0
  while (
    f < fields.keys.length &&
    f < fields.keyAt.length &&
    f < fields.keyEnd.length &&
    f < fields.valueAt.length &&
    f < fields.valueEnd.length
  ) {
    const key = fields.keys[f]
    const valueAt = fields.valueAt[f]
    if (key === "noPanic") {
      if (valueAt < 0 || valueAt >= manifest.length || manifest.charCodeAt(valueAt) !== OPEN_BRACKET) {
        return manifestNishProblem("`noPanic` is not an array", valueAt, fields.valueEnd[f])
      }
      out.noPanicAt = valueAt
    } else if (key === "capabilities") {
      out.capabilitiesAt = valueAt
    } else if (key === "host") {
      // Its shape is judged where the list is read (`Compilation.hostModules`,
      // NL2694), so that the refusal names the host list rather than the field.
      out.hostAt = valueAt
      out.hostEnd = fields.valueEnd[f]
    } else if (key === "compat") {
      let shaped = false
      if (valueAt >= 0 && valueAt < manifest.length) {
        shaped =
          manifest.charCodeAt(valueAt) === OPEN_BRACKET ||
          manifest.substring(valueAt, fields.valueEnd[f]) === "true"
      }
      if (!shaped) {
        return manifestNishProblem("`compat` is neither `true` nor an array", valueAt, fields.valueEnd[f])
      }
      out.compatAt = valueAt
    } else if (key === "netRings") {
      out.netRingsAt = valueAt
      out.netRingsEnd = fields.valueEnd[f]
    } else if (key === "link") {
      // Its shape is judged where it is read (`manifestLink`, NL3059), for the
      // root and for every dependency alike.
      out.linkAt = valueAt
      out.linkEnd = fields.valueEnd[f]
    } else if (key === "cImports") {
      // Judged where it is read too (`manifestCImports`, NL3075).
      out.cImportsAt = valueAt
      out.cImportsEnd = fields.valueEnd[f]
    } else {
      return manifestNishProblem(
        `\`${key}\` is no key of \`${condition}\``,
        fields.keyAt[f],
        fields.keyEnd[f]
      )
    }
    f = f + 1
  }
  return out
}

/** The root package's `noPanic` list, from the position `manifestNish` found it at (`ManifestList`). */
export const manifestNoPanic = (manifest: string, at: i32): ManifestList => {
  const out = new ManifestList()
  if (at >= 0 && at < manifest.length && manifest.charCodeAt(at) === OPEN_BRACKET) {
    manifestReadList(manifest, at, out)
  }
  return out
}

/**
 * WP28: what a package's `nish.compat` asks for, from the position
 * `manifestNish` found it at: every built feature (`true`, and `list` is
 * empty) or exactly the ones `list` names. With no `compat` key neither is
 * set, and the package asks for the strict dialect.
 */
export class ManifestCompat {
  all: boolean
  list: ManifestList

  constructor() {
    this.all = false
    this.list = new ManifestList()
  }
}

export const manifestCompat = (manifest: string, at: i32): ManifestCompat => {
  const out = new ManifestCompat()
  if (at < 0 || at >= manifest.length) {
    return out
  }
  if (manifest.charCodeAt(at) === OPEN_BRACKET) {
    manifestReadList(manifest, at, out.list)
  } else {
    out.all = true
  }
  return out
}

/** What every NL2694 says: the shape `nish.host` has to be. */
const HOST_SHAPE: string =
  ": `nish.host` is an array of strings, each the path of a host module relative to `package.json`"

/** What every NL2695 says: the form one entry has to take. */
const HOST_PATH: string =
  ": a `nish.host` entry is a host module's path relative to the directory `package.json` is in"

/** Whether `path` is rooted, by a slash, a backslash or a drive letter, and so relative to nothing. */
const manifestAbsolutePath = (path: string): boolean => {
  if (path.length === 0) {
    return false
  }
  const first = path.charCodeAt(0)
  if (first === 47 || first === BACKSLASH) {
    return true
  }
  const letter = (first >= 65 && first <= 90) || (first >= 97 && first <= 122)
  return letter && path.length >= 2 && path.charCodeAt(1) === 58
}

/**
 * Whether `path`, read segment by segment, climbs out of the directory it is
 * relative to: a `..` with no named directory before it to cancel.
 */
const manifestLeavesRoot = (path: string): boolean => {
  let depth = 0
  let start = 0
  let i = 0
  while (i < path.length) {
    const code = path.charCodeAt(i)
    if (code === 47 || code === BACKSLASH) {
      depth = manifestSegmentDepth(path.slice(start, i), depth)
      if (depth < 0) {
        return true
      }
      start = i + 1
    }
    i = i + 1
  }
  return manifestSegmentDepth(path.slice(start, path.length), depth) < 0
}

/** `depth` after one path segment: one up for `..`, one down for a name, none for `.` or an empty one. */
const manifestSegmentDepth = (segment: string, depth: i32): i32 => {
  if (segment === "..") {
    return depth - 1
  }
  if (segment.length > 0 && segment !== ".") {
    return depth + 1
  }
  return depth
}

/** The JSON kind of the value whose text starts at `at`, for a refusal that should not quote it whole. */
const manifestJsonKind = (manifest: string, at: i32): string => {
  const first = manifest.charCodeAt(at)
  if (first === OPEN_BRACE) {
    return "an object"
  }
  if (first === OPEN_BRACKET) {
    return "an array"
  }
  if (first === 116 || first === 102) {
    return "a boolean"
  }
  if (first === 110) {
    return "`null`"
  }
  return "a number"
}

/** One refused `nish.host` value or entry: its message and the span it points at. */
export class ManifestProblem {
  message: string
  start: i32
  end: i32

  constructor(message: string, start: i32, end: i32) {
    this.message = message
    this.start = start
    this.end = end
  }
}

/** What `manifestHost` read: the usable entries and the refusal of each other one. */
export class HostManifest {
  list: ManifestList
  problems: ManifestProblem[]

  constructor() {
    this.list = new ManifestList()
    this.problems = []
  }

  refuse(message: string, start: i32, end: i32): void {
    this.problems.push(new ManifestProblem(message, start, manifestSpanEnd(start, end)))
  }
}

/**
 * The root package's `"nish": { "host": [...] }` (WP50 stage 2): the host
 * modules a freestanding wasm build imports from, as written, relative to the
 * root package, read from the value at `at` that ends at `end`. `list` holds
 * the entries that are usable paths; `problems` the refusal of each that is
 * not, beside its span: NL2694 for a value or entry of the wrong shape, NL2695
 * for a string that is empty, absolute or climbs out of the package's directory. Whether the file is there is the
 * caller's question (NL2696).
 */
export const manifestHost = (manifest: string, at: i32, end: i32): HostManifest => {
  const out = new HostManifest()
  if (at < 0 || at >= manifest.length) {
    return out
  }
  if (manifest.charCodeAt(at) !== OPEN_BRACKET) {
    out.refuse(`\`host\` is not an array${HOST_SHAPE}`, at, end)
    return out
  }
  const read = new ManifestList()
  manifestReadList(manifest, at, read)
  let i = 0
  while (i < read.entries.length && i < read.offsets.length && i < read.ends.length) {
    const entry = read.entries[i]
    const start = read.offsets[i]
    const stop = read.ends[i]
    if (start < 0 || start >= manifest.length || manifest.charCodeAt(start) !== QUOTE) {
      out.refuse(`${manifestJsonKind(manifest, start)} is not a string${HOST_SHAPE}`, start, stop)
    } else if (entry.length === 0) {
      out.refuse(`an empty path names no file${HOST_PATH}`, start, stop)
    } else if (manifestAbsolutePath(entry)) {
      out.refuse(`\`${entry}\` is an absolute path${HOST_PATH}`, start, stop)
    } else if (manifestLeavesRoot(entry)) {
      out.refuse(`\`${entry}\` climbs out of the package's directory${HOST_PATH}`, start, stop)
    } else {
      out.list.entries.push(entry)
      out.list.offsets.push(start)
      out.list.ends.push(stop)
    }
    i = i + 1
  }
  return out
}

/** What every NL3059 says: the shape `nish.link` has to be. */
export const LINK_SHAPE: string =
  ": `nish.link` is an object whose `pkgConfig`, `libraries`, `libraryDirs`, `frameworks`, `rpath`, `sources`, `includeDirs`, `defines`, `staticLibraries` and `objects` are arrays of strings, and only the root package's may grant a dependency's under `dependencies`"

/** What every NL3060 says, after what is wrong with the one entry. */
export const LINK_ENTRY: string =
  ": each `nish.link` entry is checked before a compiler or a linker sees it, and one this build cannot take is refused, not skipped"

/**
 * NL3061: what a dependency's `nish.link` asked for that the root's
 * `nish.link.dependencies` does not grant it (WP40's rule, for C libraries).
 */
export const LINK_UNGRANTED: string =
  ", which the root package does not grant it: a dependency's `nish.link` takes effect only once the root's `nish.link.dependencies` names it"

/**
 * Every list a `nish.link` object may hold (WP99 S11's table,
 * docs/wp99-native-interop.md, 6.7), in the order a build takes them: what a
 * package's sources are compiled with comes before its sources, and its own
 * directories and libraries before those `pkg-config` answers. The reader, the
 * grant check and the link all walk this one table, so a key one of them knows
 * is a key all of them do.
 */
export const linkKeys = (): string[] => [
  // `-L`: directories, of the package or outside it.
  "libraryDirs",
  // `-l`.
  "libraries",
  // `-I` for the package's own `sources`: directories, of the package or outside it.
  "includeDirs",
  // `-D` for the package's own `sources`: `NAME` or `NAME=VALUE`.
  "defines",
  // Names `pkg-config --cflags --libs` is asked for at build time.
  "pkgConfig",
  // The package's C and C++ files (`.c`, `.cpp` and `.cc`), compiled into the link.
  "sources",
  // The package's `.a` files.
  "staticLibraries",
  // The package's `.o` files.
  "objects",
  // `-framework`, on macOS alone.
  "frameworks",
  // `-rpath`: `$ORIGIN`, a path under it, or an absolute path.
  "rpath",
]

/**
 * One `{ "libraries": [...], "sources": [...], ... }` object of `nish.link`:
 * the entries as written, each beside its span. An entry is here only once
 * `manifestLinkProblem` found nothing wrong with it.
 */
export class LinkRequest {
  /** `linkKeys()`. */
  keys: string[]
  /** Beside `keys`: the list under each. */
  lists: ManifestList[]
  /** In a grant alone: the names of `nish.cImports` the dependency may import (WP99 S12). */
  cImports: ManifestList

  constructor() {
    this.cImports = new ManifestList()
    this.keys = []
    this.lists = []
    for (const key of linkKeys()) {
      this.keys.push(key)
      this.lists.push(new ManifestList())
    }
  }

  /** The list under the key `key`, or null for a key `nish.link` does not have. */
  list(key: string): ManifestList | null {
    const at = this.keys.indexOf(key)
    return at >= 0 && at < this.lists.length ? this.lists[at] : null
  }
}

/**
 * The place in `names` of the grant that covers the package `name` at the
 * real directory `dir`, or -1. `dirs` is the one directory each grant is for,
 * `""` for none. The root may resolve two names to one directory (an alias),
 * and then the grant under the package's own name is taken first. Capability
 * grants and link grants both ask this.
 */
export const grantPlace = (names: string[], dirs: string[], name: string, dir: string): i32 => {
  let found = -1
  let g = 0
  while (g < names.length && g < dirs.length) {
    if (dirs[g].length > 0 && dirs[g] === dir) {
      if (names[g] === name) {
        return g
      }
      if (found < 0) {
        found = g
      }
    }
    g = g + 1
  }
  return found
}

/**
 * A package's `"nish": { "link": ... }` (WP66 S7, WP99 S11): the C libraries it
 * links, the C files it compiles beside the runtime and how, and, in the root package
 * only, what it grants each dependency under `dependencies` (the WP40 rule: a
 * dependency's link takes effect only once the root names it). `problems`
 * holds every refusal, none dropped and none capped: NL3059 for a shape this
 * reader does not know -- an unknown key included, since a key it cannot read
 * might ask for something -- and NL3060 for a name or path that is not one.
 */
export class LinkManifest {
  own: LinkRequest
  grantees: string[]
  /** Beside `grantees`: the one directory each grant is for, filled by the reader that can resolve the names. */
  granteeDirs: string[]
  grants: LinkRequest[]
  problems: ManifestProblem[]
  /** What ends a refusal of a shape: `LINK_SHAPE`, or `C_IMPORT_SHAPE` for the lists of a `nish.cImports` entry. */
  shape: string
  /** What ends a refusal of one entry: `LINK_ENTRY` or `C_IMPORT_ENTRY`. */
  entry: string

  constructor() {
    this.shape = LINK_SHAPE
    this.entry = LINK_ENTRY
    this.own = new LinkRequest()
    this.grantees = []
    this.granteeDirs = []
    this.grants = []
    this.problems = []
  }

  refuse(message: string, start: i32, end: i32): void {
    this.problems.push(new ManifestProblem(message, start, manifestSpanEnd(start, end)))
  }

  /** What the root grants the dependency `name` at the real directory `dir`: an empty request when it grants nothing. */
  grantFor(name: string, dir: string): LinkRequest {
    const at = grantPlace(this.grantees, this.granteeDirs, name, dir)
    return at >= 0 && at < this.grants.length ? this.grants[at] : new LinkRequest()
  }
}

/** Whether `code` is an ASCII letter, a digit or `_`. */
const manifestWordByte = (code: i32): boolean =>
  isDigit(code) || (code >= UPPER_A && code <= 90) || (code >= LOWER_A && code <= LOWER_Z) || code === 95

/** Whether `name` is a library name `-l` takes and no flag: `[A-Za-z0-9_][A-Za-z0-9_.+-]*`. */
export const manifestLinkLibrary = (name: string): boolean => {
  if (name.length === 0 || name.length > 255) {
    return false
  }
  let i = 0
  while (i < name.length) {
    const code = name.charCodeAt(i)
    const inner = code === DOT || code === PLUS || code === MINUS
    if (!manifestWordByte(code) && !(inner && i > 0)) {
      return false
    }
    i = i + 1
  }
  return true
}

/**
 * Whether every character of `text` is printable ASCII (space to `~`). The
 * string decoder turns each character past ASCII into one stand-in, so two
 * distinct names that are not plain ASCII would read as the same one, and a
 * grant of either would grant both: such an entry is refused, never compared.
 */
export const manifestPrintableAscii = (text: string): boolean => {
  let i = 0
  while (i < text.length) {
    const code = text.charCodeAt(i)
    if (code < 32 || code > 126) {
      return false
    }
    i = i + 1
  }
  return true
}

/** What is wrong with `path` as any path of `nish.link`, inside the package or not, or `""`. */
const manifestLinkPathProblem = (path: string): string => {
  if (path.length === 0) {
    return "an empty path names no file"
  }
  if (!manifestPrintableAscii(path)) {
    return "the path holds a character that is not printable ASCII"
  }
  return ""
}

/** Whether `path` ends in one of `suffixes`, in the case they are written in. */
const manifestLinkEndsIn = (path: string, suffixes: string[]): boolean =>
  suffixes.some((suffix) => path.endsWith(suffix))

/** Why `path` is no file of the package whose name ends in one of `suffixes`, or `""` when it is one. */
const manifestLinkFileProblem = (path: string, suffixes: string[]): string => {
  const problem = manifestLinkPathProblem(path)
  if (problem.length > 0) {
    return problem
  }
  if (manifestAbsolutePath(path)) {
    return `\`${path}\` is an absolute path`
  }
  if (manifestLeavesRoot(path)) {
    return `\`${path}\` climbs out of the package's directory`
  }
  if (path.indexOf("\\") >= 0 || path.charCodeAt(0) === MINUS) {
    return `\`${path}\` is not a plain relative path`
  }
  if (manifestLinkEndsIn(path, suffixes)) {
    return ""
  }
  const names = suffixes.map((suffix) => `\`${suffix}\``)
  return `\`${path}\` is not a ${names.join(" or ")} file`
}

/**
 * Why `path` is no `includeDirs` or `libraryDirs` entry, or `""` when it is
 * one. A directory outside the package is one a build asks for (`/opt/x/lib`),
 * so it is taken as written: the root names it for itself, and a dependency's
 * is refused like any ask the root's grant does not name. `manifestLinkOutside`
 * tells the two apart where the directory is resolved.
 */
const manifestLinkDirProblem = (path: string): string => {
  const problem = manifestLinkPathProblem(path)
  if (problem.length > 0) {
    return problem
  }
  return path.indexOf("\\") >= 0 ||
    path.charCodeAt(0) === MINUS ||
    (path.length > 1 && path.charCodeAt(1) === 58)
    ? `\`${path}\` is not a plain path`
    : ""
}

/** Whether the `nish.link` directory `path` says it is outside the package: absolute, or climbing out with `..`. */
export const manifestLinkOutside = (path: string): boolean =>
  manifestAbsolutePath(path) || manifestLeavesRoot(path)

/**
 * Whether `text` is one `-D` takes and nothing more: a C name, alone or before
 * `=` and a value of printable ASCII. The value is one word of the compiler's
 * arguments whatever it holds, so a blank or a `-` in it starts no flag.
 */
export const manifestLinkDefine = (text: string): boolean => {
  const equals = text.indexOf("=")
  const name = equals < 0 ? text : text.slice(0, equals)
  let i = 0
  while (i < name.length) {
    const code = name.charCodeAt(i)
    if (!manifestWordByte(code) || (i === 0 && isDigit(code))) {
      return false
    }
    i = i + 1
  }
  return name.length > 0 && manifestPrintableAscii(text)
}

/**
 * Whether `path` is one entry of a run path: `$ORIGIN`, a path under it, or an
 * absolute path. No other `$` word, which the loader would expand, no `:`,
 * which starts a second entry, and no `,` or `\`.
 */
const manifestLinkRpath = (path: string): boolean => {
  const origin = path === "$ORIGIN" || path.startsWith("$ORIGIN/")
  const rest = origin ? path.slice(7, path.length) : path
  return (
    (origin || path.startsWith("/")) &&
    manifestPrintableAscii(path) &&
    rest.indexOf("$") < 0 &&
    rest.indexOf(":") < 0 &&
    rest.indexOf(",") < 0 &&
    rest.indexOf("\\") < 0
  )
}

/**
 * What the name of each file in `nish.link`'s list `kind` ends in, one of
 * these, or none for a list that names no files. A source's says what
 * `scripts/build.sh` compiles it as, and that script refuses any other.
 */
export const manifestLinkSuffixes = (kind: string): string[] => {
  if (kind === "sources") {
    return [".c", ".cpp", ".cc"]
  }
  if (kind === "staticLibraries") {
    return [".a"]
  }
  return kind === "objects" ? [".o"] : []
}

/**
 * Whether `pkg-config` loads `name` as a file, from anywhere, rather than looks
 * it up: it ends in `.pc`, which pkgconf compares in any case.
 */
const manifestLinkPcFile = (name: string): boolean =>
  name.endsWith(".pc") || name.endsWith(".PC") || name.endsWith(".Pc") || name.endsWith(".pC")

/**
 * Why `entry` is no entry of `nish.link`'s list `kind`, or `""` when it is
 * one. A kind no rule here is for has every entry refused.
 */
const manifestLinkProblem = (kind: string, entry: string): string => {
  const suffixes = manifestLinkSuffixes(kind)
  if (suffixes.length > 0) {
    return manifestLinkFileProblem(entry, suffixes)
  }
  if (kind === "includeDirs" || kind === "libraryDirs") {
    return manifestLinkDirProblem(entry)
  }
  if (kind === "defines") {
    return manifestLinkDefine(entry)
      ? ""
      : `\`${entry}\` is not a \`NAME\` or \`NAME=VALUE\` of printable ASCII`
  }
  if (kind === "rpath") {
    return manifestLinkRpath(entry)
      ? ""
      : `\`${entry}\` is not \`$ORIGIN\`, a path under \`$ORIGIN/\` or an absolute path, of printable ASCII with no \`$\`, \`:\`, \`,\` or backslash`
  }
  if (kind === "pkgConfig" && manifestLinkPcFile(entry)) {
    return `\`${entry}\` is a file, not a pkg-config package name`
  }
  let what = ""
  if (kind === "libraries" || kind === "link") {
    what = "a library name"
  } else if (kind === "include") {
    return manifestLinkFileProblem(entry, [""])
  } else if (kind === "cImports") {
    what = "the name of a C import"
  } else if (kind === "pkgConfig") {
    what = "a pkg-config package name"
  } else if (kind === "frameworks") {
    what = "a framework name"
  } else {
    return `\`${entry}\` is in \`${kind}\`, a list this build has no rule for`
  }
  return manifestLinkLibrary(entry)
    ? ""
    : `\`${entry}\` is not ${what} (letters, digits, \`_\`, \`.\`, \`+\` and \`-\`, and no \`.\`, \`+\` or \`-\` first)`
}

/**
 * Each of `read`'s entries from `at` on kept in `into`, or refused into `out`
 * when it is no string or no `kind` entry. Recursive rather than a loop, so
 * each entry's refusal text is given back when its call returns (NL9011).
 */
const manifestKeepLinkEntries = (
  manifest: string,
  kind: string,
  read: ManifestList,
  at: i32,
  into: ManifestList,
  out: LinkManifest
): void => {
  if (at < 0 || at >= read.entries.length || at >= read.offsets.length || at >= read.ends.length) {
    return
  }
  const entry = read.entries[at]
  const start = read.offsets[at]
  const stop = read.ends[at]
  const problem = manifestLinkProblem(kind, entry)
  if (start < 0 || start >= manifest.length || manifest.charCodeAt(start) !== QUOTE) {
    out.refuse(`${manifestJsonKind(manifest, start)} in \`${kind}\` is not a string${out.shape}`, start, stop)
  } else if (problem.length > 0) {
    out.refuse(`${problem}${out.entry}`, start, stop)
  } else {
    into.entries.push(entry)
    into.offsets.push(start)
    into.ends.push(stop)
  }
  manifestKeepLinkEntries(manifest, kind, read, at + 1, into, out)
}

/** The array at `manifest[at]` (`kind` is its key) read into `into`, each bad entry refused. */
const manifestReadLinkList = (
  manifest: string,
  at: i32,
  end: i32,
  kind: string,
  into: ManifestList,
  out: LinkManifest
): void => {
  if (at < 0 || at >= manifest.length || manifest.charCodeAt(at) !== OPEN_BRACKET) {
    out.refuse(`\`${kind}\` is not an array${out.shape}`, at, end)
    return
  }
  const read = new ManifestList()
  manifestReadList(manifest, at, read)
  manifestKeepLinkEntries(manifest, kind, read, 0, into, out)
  // A list the walk could not finish might hold more than it read: refuse it
  // rather than link part of it.
  const last = read.ends.length > 0 ? read.ends[read.ends.length - 1] : at + 1
  const close = manifestSkipBlank(manifest, last)
  const comma = close >= 0 && close < manifest.length && manifest.charCodeAt(close) === COMMA
  const closeAt = comma ? manifestSkipBlank(manifest, close + 1) : close
  if (closeAt < 0 || closeAt >= manifest.length || manifest.charCodeAt(closeAt) !== CLOSE_BRACKET) {
    out.refuse(`\`${kind}\` could not be read to its end${out.shape}`, at, end)
  }
}

/**
 * The object at `manifest[at]` read into `into`: each list `LinkRequest` has,
 * `dependencies` only when `grants` (the root's top level), and `cImports`, the
 * names of the C imports a dependency may have, only when `isGrant`. Anything else
 * is refused, since a key this reader does not know may be asking for something.
 */
const manifestReadLinkObject = (
  manifest: string,
  at: i32,
  end: i32,
  what: string,
  grants: boolean,
  isGrant: boolean,
  into: LinkRequest,
  out: LinkManifest
): void => {
  const members = manifestMembers(manifest, at)
  if (members.broken >= 0) {
    out.refuse(`${what} is not an object${out.shape}`, at, end)
    return
  }
  const repeated = manifestRepeatedMember(members)
  if (repeated >= 0 && repeated < members.keyAt.length && repeated < members.keyEnd.length) {
    out.refuse(
      `\`${members.keys[repeated]}\` is written twice in ${what}${out.shape}`,
      members.keyAt[repeated],
      members.keyEnd[repeated]
    )
    return
  }
  let k = 0
  while (
    k < members.keys.length &&
    k < members.keyAt.length &&
    k < members.keyEnd.length &&
    k < members.valueAt.length &&
    k < members.valueEnd.length
  ) {
    const key = members.keys[k]
    const valueAt = members.valueAt[k]
    const valueEnd = members.valueEnd[k]
    const list = into.list(key)
    if (list !== null) {
      manifestReadLinkList(manifest, valueAt, valueEnd, key, list, out)
    } else if (key === "dependencies" && grants) {
      manifestReadLinkGrants(manifest, valueAt, valueEnd, out)
    } else if (key === "cImports" && isGrant) {
      manifestReadLinkList(manifest, valueAt, valueEnd, key, into.cImports, out)
    } else {
      out.refuse(`\`${key}\` is no key of ${what}${out.shape}`, members.keyAt[k], members.keyEnd[k])
    }
    k = k + 1
  }
}

/** The root's `nish.link.dependencies` at `manifest[at]`: each package named once, granted one link object. */
const manifestReadLinkGrants = (manifest: string, at: i32, end: i32, out: LinkManifest): void => {
  const members = manifestMembers(manifest, at)
  if (members.broken >= 0) {
    out.refuse(`\`dependencies\` is not an object${out.shape}`, at, end)
    return
  }
  const repeated = manifestRepeatedMember(members)
  if (repeated >= 0 && repeated < members.keyAt.length && repeated < members.keyEnd.length) {
    out.refuse(
      `\`${members.keys[repeated]}\` is named twice in \`dependencies\`${out.shape}`,
      members.keyAt[repeated],
      members.keyEnd[repeated]
    )
    return
  }
  let k = 0
  while (
    k < members.keys.length &&
    k < members.keyAt.length &&
    k < members.keyEnd.length &&
    k < members.valueAt.length &&
    k < members.valueEnd.length
  ) {
    if (!manifestPrintableAscii(members.keys[k])) {
      out.refuse(
        `a package name in \`dependencies\` holds a character that is not printable ASCII${out.entry}`,
        members.keyAt[k],
        members.keyEnd[k]
      )
      k = k + 1
      continue
    }
    const grant = new LinkRequest()
    manifestReadLinkObject(
      manifest,
      members.valueAt[k],
      members.valueEnd[k],
      `the grant of \`${members.keys[k]}\``,
      false,
      true,
      grant,
      out
    )
    out.grantees.push(members.keys[k])
    out.grants.push(grant)
    k = k + 1
  }
}

/**
 * A package's `nish.link`, from the position `manifestNish` found it at (-1
 * for none), which ends at `end`. `root` says whether it may grant its
 * dependencies (`LinkManifest`).
 */
export const manifestLink = (manifest: string, at: i32, end: i32, root: boolean): LinkManifest => {
  const out = new LinkManifest()
  if (at < 0 || at >= manifest.length) {
    return out
  }
  manifestReadLinkObject(manifest, at, end, "`link`", root, false, out.own, out)
  return out
}

/** What every NL3075 says: the shape `nish.cImports` has to be. */
export const C_IMPORT_SHAPE: string =
  ": `nish.cImports` is an object that names each C import once, and each is an object with a `header` and any of `include`, `includeDirs`, `defines`, `std`, `pkgConfig`, `overrides`, `link` and `lang`"

/** What every NL3076 says, after what is wrong with the one value. */
export const C_IMPORT_ENTRY: string =
  ": each `nish.cImports` value is checked before clang or `pkg-config` sees it, and one this build cannot take is refused, not skipped"

/** What every NL3077 says, after the dependency and the import. */
export const C_IMPORT_UNGRANTED: string =
  ", which the root package does not grant it: a dependency's `nish.cImports` takes effect only once `cImports` in the root's grant of it names the import"

/** What every NL3078 says, after the specifier no manifest answers. */
export const C_IMPORT_UNNAMED: string =
  ": `c:<name>` imports the C module the build writes for a name in `nish.cImports` of the importing package's package.json"

/** What every NL3079 says, after why there is no module. */
export const C_IMPORT_FAILED: string =
  ": the build writes a `c:` module from the header `nish.cImports` names, and this one it could not write"

/**
 * One entry of `nish.cImports` (WP99 S12): the header the build writes the
 * module `c:<name>` from, and how clang reads it. `asked` holds its
 * `includeDirs`, its `defines`, its one `pkgConfig` name and its `link`
 * libraries (as `libraries`), so the grant check and the link read a C import
 * with the code that reads `nish.link`.
 */
export class CImportEntry {
  name: string
  header: string
  std: string
  overrides: string
  asked: LinkRequest
  /** The headers and directories bound besides `header`, as an `#include` names them: an umbrella header's parts. */
  include: ManifestList
  /** The span of the entry's name, where a refusal of the whole entry points. */
  start: i32
  end: i32
  /** `"lang": "c++"`. */
  cxx: boolean
  /** Whether `link` is written: it then stands for the libraries `pkg-config` answers. */
  linkGiven: boolean

  constructor(name: string, start: i32, end: i32) {
    this.name = name
    this.header = ""
    this.std = ""
    this.overrides = ""
    this.cxx = false
    this.asked = new LinkRequest()
    this.include = new ManifestList()
    this.linkGiven = false
    this.start = start
    this.end = end
  }
}

/** A `nish.cImports`, read: its entries, and every refusal (NL3075 for a shape, NL3076 for a value), none dropped. */
export class CImportsManifest {
  entries: CImportEntry[]
  problems: ManifestProblem[]

  constructor() {
    this.entries = []
    this.problems = []
  }

  /** The entry `c:<name>` imports, or null. */
  entry(name: string): CImportEntry | null {
    for (const entry of this.entries) {
      if (entry.name === name) {
        return entry
      }
    }
    return null
  }
}

/** Whether `text` is a name `-std=` may be given: lowercase letters, digits, `+` and `:`, a letter first. */
const manifestStdName = (text: string): boolean => {
  let i = 0
  while (i < text.length) {
    const code = text.charCodeAt(i)
    const letter = code >= 97 && code <= 122
    if (!letter && (i === 0 || (!isDigit(code) && code !== 43 && code !== 58))) {
      return false
    }
    i = i + 1
  }
  return text.length > 0
}

/** Why `value` is no value of the C import key `key`, one that is a single string, or `""`. */
const manifestCImportProblem = (key: string, value: string): string => {
  if (key === "header") {
    return manifestLinkFileProblem(value, [""])
  }
  if (key === "overrides") {
    return manifestLinkFileProblem(value, [".json"])
  }
  if (key === "pkgConfig") {
    return manifestLinkProblem(key, value)
  }
  if (key === "std") {
    return manifestStdName(value) ? "" : `\`${value}\` is no name of a C or C++ standard`
  }
  return value === "c" || value === "c++" ? "" : `\`${value}\` is neither \`c\` nor \`c++\``
}

/** The single string at `manifest[at]`, the value of `key`, into `into`. */
const manifestReadCImportText = (
  manifest: string,
  at: i32,
  end: i32,
  key: string,
  into: CImportEntry,
  out: LinkManifest
): void => {
  const value: string | null =
    at >= 0 && at < manifest.length && manifest.charCodeAt(at) === QUOTE
      ? manifestDecodeString(manifest, at)
      : null
  if (value === null) {
    out.refuse(`\`${key}\` of \`${into.name}\` is not a string${out.shape}`, at, end)
    return
  }
  const problem = manifestCImportProblem(key, value)
  if (problem.length > 0) {
    out.refuse(`${problem}${out.entry}`, at, end)
    return
  }
  if (key === "header") {
    into.header = value
  } else if (key === "overrides") {
    into.overrides = value
  } else if (key === "std") {
    into.std = value
  } else if (key === "lang") {
    into.cxx = value === "c++"
  } else {
    const names = into.asked.list("pkgConfig")
    if (names !== null) {
      names.entries.push(value)
      names.offsets.push(at)
      names.ends.push(end)
    }
  }
}

/** The list the C import key `key` writes into `entry`, or null for a key that is one string. */
const manifestCImportList = (entry: CImportEntry, key: string): ManifestList | null => {
  if (key === "includeDirs" || key === "defines") {
    return entry.asked.list(key)
  }
  if (key === "link") {
    return entry.asked.list("libraries")
  }
  return key === "include" ? entry.include : null
}

/** The object at `manifest[at]` read into `into`; a key this reader does not know is refused. */
const manifestReadCImport = (
  manifest: string,
  at: i32,
  end: i32,
  into: CImportEntry,
  out: LinkManifest
): void => {
  const members = manifestMembers(manifest, at)
  if (members.broken >= 0) {
    out.refuse(`\`${into.name}\` is not an object${out.shape}`, at, end)
    return
  }
  const repeated = manifestRepeatedMember(members)
  if (repeated >= 0 && repeated < members.keyAt.length && repeated < members.keyEnd.length) {
    out.refuse(
      `\`${members.keys[repeated]}\` is written twice in \`${into.name}\`${out.shape}`,
      members.keyAt[repeated],
      members.keyEnd[repeated]
    )
    return
  }
  let k = 0
  while (
    k < members.keys.length &&
    k < members.keyAt.length &&
    k < members.keyEnd.length &&
    k < members.valueAt.length &&
    k < members.valueEnd.length
  ) {
    const key = members.keys[k]
    const valueAt = members.valueAt[k]
    const valueEnd = members.valueEnd[k]
    const list = manifestCImportList(into, key)
    if (list !== null) {
      manifestReadLinkList(manifest, valueAt, valueEnd, key, list, out)
      into.linkGiven = into.linkGiven || key === "link"
    } else if (
      key === "header" ||
      key === "std" ||
      key === "pkgConfig" ||
      key === "overrides" ||
      key === "lang"
    ) {
      manifestReadCImportText(manifest, valueAt, valueEnd, key, into, out)
    } else {
      out.refuse(`\`${key}\` is no key of \`${into.name}\`${out.shape}`, members.keyAt[k], members.keyEnd[k])
    }
    k = k + 1
  }
  if (members.keys.indexOf("header") < 0) {
    out.refuse(`\`${into.name}\` names no \`header\`${out.shape}`, into.start, into.end)
  }
  if (into.cxx && into.overrides.length > 0) {
    out.refuse(`\`${into.name}\` is C++, which takes no \`overrides\`${out.entry}`, into.start, into.end)
  }
}

/** `code` with an ASCII capital as its small letter. */
const manifestFold = (code: i32): i32 => (code >= 65 && code <= 90 ? code + 32 : code)

/**
 * Whether two names of `cImports` differ at most in case. A name that is kept
 * is ASCII (`manifestLinkLibrary`), so this needs none of `String`'s Unicode
 * case mapping, whose tables would go into the compiler.
 */
const manifestSameFold = (a: string, b: string): boolean => {
  if (a.length !== b.length) {
    return false
  }
  for (let i = 0; i < a.length && i < b.length; i++) {
    if (manifestFold(a.charCodeAt(i)) !== manifestFold(b.charCodeAt(i))) {
      return false
    }
  }
  return true
}

/** Reads the `k`th entry of `cImports` and each one after it. */
const manifestReadCImports = (
  manifest: string,
  members: ManifestMembers,
  k: i32,
  read: LinkManifest,
  out: CImportsManifest
): void => {
  if (
    k < 0 ||
    k >= members.keys.length ||
    k >= members.keyAt.length ||
    k >= members.keyEnd.length ||
    k >= members.valueAt.length ||
    k >= members.valueEnd.length
  ) {
    return
  }
  const name = members.keys[k]
  const problem = manifestLinkProblem("cImports", name)
  const entry = new CImportEntry(name, members.keyAt[k], members.keyEnd[k])
  if (problem.length > 0) {
    read.refuse(`${problem}${C_IMPORT_ENTRY}`, entry.start, entry.end)
  } else if (out.entries.some((other) => manifestSameFold(other.name, name))) {
    read.refuse(
      `\`${name}\` is named twice in \`cImports\`, where case does not tell two names apart${C_IMPORT_SHAPE}`,
      entry.start,
      entry.end
    )
  } else {
    manifestReadCImport(manifest, members.valueAt[k], members.valueEnd[k], entry, read)
    out.entries.push(entry)
  }
  manifestReadCImports(manifest, members, k + 1, read, out)
}

/**
 * The `nish.cImports` object at `manifest[at]`, which ends at `end` (WP99 S12),
 * or the whole of `std/c-imports.json`, which is one. Two names that differ
 * only in case are one file on macOS and Windows, so the second is refused.
 */
export const manifestCImports = (manifest: string, at: i32, end: i32): CImportsManifest => {
  const out = new CImportsManifest()
  if (at < 0 || at >= manifest.length) {
    return out
  }
  const read = new LinkManifest()
  read.shape = C_IMPORT_SHAPE
  read.entry = C_IMPORT_ENTRY
  out.problems = read.problems
  const members = manifestMembers(manifest, at)
  if (members.broken >= 0) {
    read.refuse(`\`cImports\` is not an object${C_IMPORT_SHAPE}`, at, end)
    return out
  }
  manifestReadCImports(manifest, members, 0, read, out)
  return out
}

/**
 * The root package's `"nish": { "capabilities": { "allow": [...], "deny": [...] } }`
 * (docs/wp36-capability-policy.md §3), read but not judged: the names are
 * resolved, and refused, by `Compilation.readCapabilityPolicy`. `problem` is
 * the opening of the NL3032 message when the field is not that shape, with the
 * span it is reported at, and the lists are then empty: a policy the reader
 * cannot follow is refused rather than half applied.
 *
 * Its `dependencies` (docs/wp40-dependency-capabilities.md) are the grants:
 * each package it names, decoded, beside the list of capabilities granted it.
 * `grantsProblem` is the opening of the NL3041 message when that object is not
 * the shape, and no grant is then read.
 */
export class CapabilityManifest {
  problem: string
  problemStart: i32
  problemEnd: i32
  /** Whether `allow` is written at all: an empty list allows nothing, and no list allows everything. */
  allowGiven: boolean
  allow: ManifestList
  deny: ManifestList
  grantsProblem: string
  grantsProblemStart: i32
  grantsProblemEnd: i32
  grantees: string[]
  grants: ManifestList[]

  constructor() {
    this.problem = ""
    this.problemStart = 0
    this.problemEnd = 0
    this.allowGiven = false
    this.allow = new ManifestList()
    this.deny = new ManifestList()
    this.grantsProblem = ""
    this.grantsProblemStart = 0
    this.grantsProblemEnd = 0
    this.grantees = []
    this.grants = []
  }
}

/** Refuse `out`'s grants for their shape, NL3041's opening and the span of what broke them, keeping none. */
const manifestGrantsProblem = (out: CapabilityManifest, problem: string, start: i32, end: i32): void => {
  out.grantsProblem = problem
  out.grantsProblemStart = start
  out.grantsProblemEnd = manifestSpanEnd(start, end)
  out.grantees = []
  out.grants = []
}

/**
 * The `dependencies` object that opens at `manifest[at]` into `out`: each key
 * a package, decoded and written once, and each value an array of strings.
 * The names in a list are judged by `Compilation.readCapabilityPolicy`; a
 * package the program does not load is no error, since a grant is only ever
 * read for a package that is there.
 */
const manifestReadGrants = (manifest: string, at: i32, out: CapabilityManifest): void => {
  const members = manifestMembers(manifest, at)
  if (members.broken >= 0) {
    manifestGrantsProblem(out, "`dependencies` is not an object", at, manifestEndOfValue(manifest, at))
    return
  }
  const repeated = manifestRepeatedMember(members)
  if (repeated >= 0 && repeated < members.keyAt.length && repeated < members.keyEnd.length) {
    manifestGrantsProblem(
      out,
      `\`${members.keys[repeated]}\` is named twice`,
      members.keyAt[repeated],
      members.keyEnd[repeated]
    )
    return
  }
  let k = 0
  while (k < members.keys.length && k < members.valueAt.length && k < members.valueEnd.length) {
    const name = members.keys[k]
    const valueAt = members.valueAt[k]
    if (valueAt < 0 || valueAt >= manifest.length || manifest.charCodeAt(valueAt) !== OPEN_BRACKET) {
      manifestGrantsProblem(out, `the grant of \`${name}\` is not an array`, valueAt, members.valueEnd[k])
      return
    }
    const list = new ManifestList()
    manifestReadList(manifest, valueAt, list)
    let e = 0
    while (e < list.entries.length && e < list.offsets.length && e < list.ends.length) {
      const entryAt = list.offsets[e]
      if (entryAt < 0 || entryAt >= manifest.length || manifest.charCodeAt(entryAt) !== QUOTE) {
        manifestGrantsProblem(
          out,
          `\`${list.entries[e]}\` in the grant of \`${name}\` is not a string`,
          entryAt,
          list.ends[e]
        )
        return
      }
      e = e + 1
    }
    out.grantees.push(name)
    out.grants.push(list)
    k = k + 1
  }
}

/** A policy refused for its shape, read no further: NL3032's opening and the span of what broke it. */
const manifestPolicyProblem = (problem: string, start: i32, end: i32): CapabilityManifest => {
  const out = new CapabilityManifest()
  out.problem = problem
  out.problemStart = start
  out.problemEnd = manifestSpanEnd(start, end)
  return out
}

/**
 * The root package's capability policy, from the position `manifestNish`
 * found `capabilities` at (-1 for none): an object whose only keys are `allow`,
 * `deny` and `dependencies`, each written once, the first two arrays and the
 * third an object (`manifestReadGrants`). Keys are decoded, as `manifestNish`
 * decodes them.
 */
export const manifestCapabilities = (manifest: string, at: i32): CapabilityManifest => {
  const out = new CapabilityManifest()
  if (at < 0) {
    return out
  }
  const members = manifestMembers(manifest, at)
  if (members.broken >= 0) {
    return manifestPolicyProblem("`capabilities` is not an object", at, manifestEndOfValue(manifest, at))
  }
  const repeated = manifestRepeatedMember(members)
  if (repeated >= 0 && repeated < members.keyAt.length && repeated < members.keyEnd.length) {
    return manifestPolicyProblem(
      `\`${members.keys[repeated]}\` is written twice`,
      members.keyAt[repeated],
      members.keyEnd[repeated]
    )
  }
  let k = 0
  while (
    k < members.keys.length &&
    k < members.keyAt.length &&
    k < members.keyEnd.length &&
    k < members.valueAt.length &&
    k < members.valueEnd.length
  ) {
    const key = members.keys[k]
    const valueAt = members.valueAt[k]
    if (key === "dependencies") {
      manifestReadGrants(manifest, valueAt, out)
      k = k + 1
      continue
    }
    if (key !== "allow" && key !== "deny") {
      return manifestPolicyProblem(
        `\`${key}\` is no key of \`capabilities\``,
        members.keyAt[k],
        members.keyEnd[k]
      )
    }
    if (valueAt < 0 || valueAt >= manifest.length || manifest.charCodeAt(valueAt) !== OPEN_BRACKET) {
      return manifestPolicyProblem(`\`${key}\` is not an array`, valueAt, members.valueEnd[k])
    }
    if (key === "allow") {
      out.allowGiven = true
      manifestReadList(manifest, valueAt, out.allow)
    } else {
      manifestReadList(manifest, valueAt, out.deny)
    }
    k = k + 1
  }
  return out
}

/**
 * `raw` as an export target, or null when it is not one.
 *
 * The three refusals are the module header's list, and each is a resolution
 * failure rather than a silent fallback: a value that is not a quoted string is
 * a shape this reader does not understand (a nested condition object, or an
 * array of targets); a `\` is an escape it does not decode; and a target that
 * does not begin with `./`, or that climbs with `..`, is one Node itself
 * refuses, because an export must name a file inside the package.
 */
const manifestTarget = (raw: string): string | null => {
  if (raw.length < 2 || raw.charCodeAt(0) !== QUOTE) {
    return null
  }
  const text = raw.substring(1, raw.length - 1)
  if (text.indexOf("\\") >= 0 || !text.startsWith("./")) {
    return null
  }
  for (const segment of splitByte(text, SLASH)) {
    if (segment === "..") {
      return null
    }
  }
  return text
}

/** `nishExportEntry` found a file: `target` names it. */
export const MANIFEST_FOUND: i32 = 0

/**
 * No file, for a reason none of the codes below names: no `exports`, no key
 * for the subpath, or a value this reader does not follow (an array of
 * targets, a nested condition object, an escaped or climbing path).
 */
const MANIFEST_NO_FILE: i32 = 1

/** The subpath's conditions offer only the *other* number mode's condition. */
export const MANIFEST_OTHER_MODE: i32 = 2

/**
 * The subpath's entry offers no Nish condition in any spelling: a JavaScript
 * package, which is §6's `lodash` case.
 */
export const MANIFEST_NOT_NISH: i32 = 3

/**
 * What `nishExportEntry` came away with: a status above, and the target when
 * the status is `MANIFEST_FOUND` (`""` otherwise). A class rather than a
 * nullable string because the failure has four shapes and each is its own
 * diagnostic.
 */
export class ManifestEntry {
  status: i32 = 0
  target: string = ""

  constructor(status: i32, target: string) {
    this.status = status
    this.target = target
  }
}

/** `manifestHasKeyOrValue` asks for a key that begins with `.`. */
const SCAN_SUBPATH_KEY: i32 = 0

/** `manifestHasKeyOrValue` asks for a value that is an object or an array. */
const SCAN_NESTED_VALUE: i32 = 1

/**
 * Whether `object` has a key or a value of the kind `scan` names. A `.` key
 * makes it a subpath map rather than a condition map; a nested value is a
 * condition this reader does not follow, so a map that has one cannot be said
 * to declare no Nish condition — the `nish` row may be inside it.
 */
const manifestHasKeyOrValue = (object: string, scan: i32): boolean => {
  let i = manifestSkipBlank(object, 0)
  if (i < 0 || i >= object.length || object.charCodeAt(i) !== OPEN_BRACE) {
    return false
  }
  i = manifestSkipBlank(object, i + 1)
  while (i >= 0 && i < object.length && object.charCodeAt(i) === QUOTE) {
    const keyEnd = manifestEndOfString(object, i)
    if (keyEnd < 0) {
      return false
    }
    if (scan === SCAN_SUBPATH_KEY && object.substring(i + 1, keyEnd - 1).startsWith(".")) {
      return true
    }
    i = manifestSkipBlank(object, keyEnd)
    if (i < 0 || i >= object.length || object.charCodeAt(i) !== COLON) {
      return false
    }
    const valueAt = manifestSkipBlank(object, i + 1)
    if (scan === SCAN_NESTED_VALUE && valueAt >= 0 && valueAt < object.length) {
      const first = object.charCodeAt(valueAt)
      if (first === OPEN_BRACE || first === OPEN_BRACKET) {
        return true
      }
    }
    const valueEnd = manifestEndOfValue(object, valueAt)
    if (valueEnd < 0) {
      return false
    }
    i = manifestSkipBlank(object, valueEnd)
    if (i < 0 || i >= object.length || object.charCodeAt(i) !== COMMA) {
      return false
    }
    i = manifestSkipBlank(object, i + 1)
  }
  return false
}

/**
 * The file `manifest` offers for `subpath` under the Nish conditions, relative
 * to the package directory — or, when it offers none, which of the reasons
 * above it is.
 *
 * `primary` is the mode-qualified condition (`nish-f64`) and `fallback` the
 * plain one (`nish`), so a both-modes package matches either and a single-mode
 * package matches one — which is what makes a mode mismatch a resolution
 * failure at the boundary instead of a wrong answer at run time
 * (`docs/wp21-packages.md` §6, and the `bench/strbuild.ts` demonstration in it).
 * `other` is the mode-qualified condition of the mode this program is *not*
 * compiled in, and is only ever asked about to name the failure: a package
 * that offers it and neither of the other two supports the other mode only.
 *
 * `targeted` is asked about before either: the target-qualified condition
 * (`nish-wasm32`) a wasm build reads, or empty for a native build, which reads
 * no target row. It outranks `primary` for the reason `branding.ts` gives, and
 * a `targeted` key whose value is not a target answers no file, as `primary`'s
 * does.
 *
 * The whole object is asked for `primary` before it is asked for `fallback`,
 * rather than both being asked for in one walk: the mode-qualified condition is
 * the plain one refined, so a manifest that declares `nish` above `nish-f64`
 * must not thereby make its own f64 source unreachable. That is the reader's
 * one deliberate departure from Node's declaration-order matching and the
 * module header says why. A `primary` key whose value is not a target — an
 * array, a nested object, an escaped path — answers no file here rather than
 * falling back to `fallback`, for the same reason: the package named a file for
 * this mode, and quietly compiling the other one is what this is avoiding.
 */
export const nishExportEntry = (
  manifest: string,
  subpath: string,
  targeted: string,
  primary: string,
  fallback: string,
  other: string
): ManifestEntry => {
  const exports = manifestField(manifest, "exports")
  if (exports.length === 0) {
    return new ManifestEntry(MANIFEST_NO_FILE, "")
  }
  const forSubpath = manifestField(exports, subpath)
  // Node reads an `exports` object with no `.`-prefixed key as the condition
  // map for `.` itself, so `{"exports": {"nish": "./x.ts"}}` is the one-entry
  // shorthand for the example in the module header. Reaching it by "the subpath
  // was not a key" rather than by scanning for `.`-prefixed keys is one walk
  // instead of two, and differs from Node only for a manifest that mixes the
  // two forms, which Node refuses outright. The scan is paid only on the way
  // to a failure below, where a subpath map without `.` must not be reported
  // as a condition map that forgot its condition.
  let conditions = forSubpath
  if (conditions.length === 0 && subpath === ".") {
    conditions = exports
  }
  if (conditions.length === 0) {
    return new ManifestEntry(MANIFEST_NO_FILE, "")
  }
  let selected = targeted.length > 0 ? manifestField(conditions, targeted) : ""
  if (selected.length === 0) {
    selected = manifestField(conditions, primary)
  }
  if (selected.length === 0) {
    selected = manifestField(conditions, fallback)
  }
  if (selected.length > 0) {
    const target = manifestTarget(selected)
    return target === null
      ? new ManifestEntry(MANIFEST_NO_FILE, "")
      : new ManifestEntry(MANIFEST_FOUND, target)
  }
  if (forSubpath.length === 0 && manifestHasKeyOrValue(exports, SCAN_SUBPATH_KEY)) {
    return new ManifestEntry(MANIFEST_NO_FILE, "")
  }
  // A string where the conditions would be is a target with no condition on
  // it at all — `".": "./index.js"` — which is as JavaScript as a map of
  // `import` and `require` rows. An array is a fallback list this reader does
  // not follow, and stays the general answer.
  const first = conditions.charCodeAt(manifestSkipBlank(conditions, 0))
  if (first === QUOTE) {
    return new ManifestEntry(MANIFEST_NOT_NISH, "")
  }
  if (first !== OPEN_BRACE) {
    return new ManifestEntry(MANIFEST_NO_FILE, "")
  }
  if (manifestField(conditions, other).length > 0) {
    return new ManifestEntry(MANIFEST_OTHER_MODE, "")
  }
  // `{"node": {"nish": "./x.ts"}}` may well declare the condition, one level
  // down where this reader does not look, so it is not a claim that the
  // package has none.
  if (manifestHasKeyOrValue(conditions, SCAN_NESTED_VALUE)) {
    return new ManifestEntry(MANIFEST_NO_FILE, "")
  }
  return new ManifestEntry(MANIFEST_NOT_NISH, "")
}

/**
 * `nishExportEntry`'s file alone, or null when there is none: the question
 * `tests/self/support.ts` asks, whose answers are frozen from the S2 reader.
 */
export const nishExportTarget = (
  manifest: string,
  subpath: string,
  primary: string,
  fallback: string
): string | null => {
  const entry = nishExportEntry(manifest, subpath, "", primary, fallback, "")
  return entry.status === MANIFEST_FOUND ? entry.target : null
}

/** Nesting deeper than this is refused as unreadable, so a hostile manifest cannot exhaust the stack. */
const MANIFEST_DEPTH_LIMIT: i32 = 256

/** Whether `code` may appear in a JSON number or in `true` / `false` / `null`. */
const manifestIsScalarByte = (code: i32): boolean =>
  isDigit(code) ||
  (code >= LOWER_A && code <= LOWER_Z) ||
  code === MINUS ||
  code === PLUS ||
  code === DOT ||
  code === UPPER_E

/**
 * The index just past the JSON value at `at`, or `-1 - i` where `i` is the
 * byte this walk could not read past.
 *
 * Unlike `manifestEndOfValue`, which steps over a nested value to reach the
 * fields after it, this reads every byte, because its question is the one the
 * narrow scan never asks: whether the whole text is JSON. It is still a reader
 * rather than a parser — a scalar is any run of number and letter bytes that is
 * `true`, `false`, `null` or begins like a number — and it is asked only once
 * resolution has already failed.
 */
const manifestCheckValue = (text: string, at: i32, depth: i32): i32 => {
  const i = manifestSkipBlank(text, at)
  if (i >= text.length || depth > MANIFEST_DEPTH_LIMIT) {
    return -1 - i
  }
  const first = text.charCodeAt(i)
  if (first === QUOTE) {
    const end = manifestEndOfString(text, i)
    return end < 0 ? -1 - i : end
  }
  if (first === OPEN_BRACE || first === OPEN_BRACKET) {
    const close = first === OPEN_BRACE ? CLOSE_BRACE : CLOSE_BRACKET
    let j = manifestSkipBlank(text, i + 1)
    if (j < text.length && text.charCodeAt(j) === close) {
      return j + 1
    }
    while (j >= 0 && j < text.length) {
      if (first === OPEN_BRACE) {
        if (text.charCodeAt(j) !== QUOTE) {
          return -1 - j
        }
        const keyEnd = manifestEndOfString(text, j)
        if (keyEnd < 0) {
          return -1 - j
        }
        j = manifestSkipBlank(text, keyEnd)
        if (j < 0 || j >= text.length || text.charCodeAt(j) !== COLON) {
          return -1 - j
        }
        j = j + 1
      }
      const end = manifestCheckValue(text, j, depth + 1)
      if (end < 0) {
        return end
      }
      j = manifestSkipBlank(text, end)
      if (j < 0 || j >= text.length) {
        return -1 - j
      }
      const next = text.charCodeAt(j)
      if (next === close) {
        return j + 1
      }
      if (next !== COMMA) {
        return -1 - j
      }
      j = manifestSkipBlank(text, j + 1)
    }
    return -1 - j
  }
  let j = i
  while (j >= 0 && j < text.length && manifestIsScalarByte(text.charCodeAt(j))) {
    j = j + 1
  }
  const word = text.substring(i, j)
  const numeric = first === MINUS || isDigit(first)
  if (j === i || (!numeric && word !== "true" && word !== "false" && word !== "null")) {
    return -1 - i
  }
  return j
}

/**
 * The byte offset at which `manifest` stops being JSON, or -1 when all of it
 * is. Whitespace after the top-level value is allowed and anything else is
 * not, so a second object pasted below the first is a break at its brace.
 */
export const manifestMalformedAt = (manifest: string): i32 => {
  const end = manifestCheckValue(manifest, 0, 0)
  if (end < 0) {
    return -1 - end
  }
  const rest = manifestSkipBlank(manifest, end)
  return rest < manifest.length ? rest : -1
}

/** How `engines.<condition>` stands to this compiler. */
export enum EngineFloor {
  /** `engines.<condition>` is absent, or a floor this compiler meets. */
  Ok = 0,
  /** `engines.<condition>` is a floor above this compiler's version. */
  TooOld = 1,
  /** `engines.<condition>` is present and is not a range this reader accepts. */
  Unreadable = 2,
}

/**
 * The text of `engines.<condition>`, unquoted when it is a string and as
 * written when it is not, or `""` when the manifest declares none. This is
 * what a diagnostic quotes back to the package's author.
 */
export const manifestEngineRange = (manifest: string, condition: string): string =>
  manifestUnquoted(manifestField(manifestField(manifest, "engines"), condition))

/**
 * The manifest's `version`, unquoted when it is a string and as written when
 * it is not, or `""` when it declares none. A diagnostic that names two copies
 * of one package tells them apart by it.
 */
export const manifestVersion = (manifest: string): string =>
  manifestUnquoted(manifestField(manifest, "version"))

/** A raw field value unquoted when it is a string, and as written when it is not. */
const manifestUnquoted = (raw: string): string =>
  raw.length >= 2 && raw.charCodeAt(0) === QUOTE ? raw.substring(1, raw.length - 1) : raw

/**
 * The run of digits of `text` at `at` as a number, and the index after it
 * through `next`, a one-element array because the language has no tuple. -1
 * when there is no digit, or more than nine: a version component that does not
 * fit an `i32` is not one anybody has published.
 */
const manifestReadNumber = (text: string, at: i32, next: i32[]): i32 => {
  let i = at
  let value = 0
  while (i >= 0 && i < text.length) {
    const code = text.charCodeAt(i)
    if (!isDigit(code)) {
      break
    }
    if (i - at >= 9) {
      return -1
    }
    value = value * 10 + (code - DIGIT_ZERO)
    i = i + 1
  }
  next[0] = i
  return i === at ? -1 : value
}

/**
 * The `X.Y` or `X.Y.Z` at `at` in `text` as `[major, minor, patch]`, a missing
 * patch read as 0, with the index after it through `next`; empty when there is
 * no such version there. What follows it is the caller's to judge.
 */
const manifestVersionParts = (text: string, at: i32, next: i32[]): i32[] => {
  const parts: i32[] = []
  let i = at
  while (parts.length < 3) {
    const value = manifestReadNumber(text, i, next)
    if (value < 0) {
      const none: i32[] = []
      return none
    }
    parts.push(value)
    i = next[0]
    if (parts.length === 3 || i < 0 || i >= text.length || i + 1 >= text.length) {
      break
    }
    if (text.charCodeAt(i) !== DOT) {
      break
    }
    i = i + 1
  }
  if (parts.length < 2) {
    const none: i32[] = []
    return none
  }
  if (parts.length === 2) {
    parts.push(0)
  }
  next[0] = i
  return parts
}

/**
 * Whether `version` meets the floor `manifest` declares in
 * `engines.<condition>` (`docs/wp21-packages.md` §6, the slot npm already has
 * for exactly this).
 *
 * The one range accepted is a floor, `>=X.Y.Z` or `>=X.Y`, with blanks allowed
 * around the version; every other shape — a caret, a tilde, an upper bound, a
 * `||`, a bare version, a value that is not a string — is `EngineFloor.Unreadable`
 * and never treated as satisfied, because a floor this compiler cannot read is
 * a floor it cannot claim to meet.
 */
export const manifestEngineCheck = (manifest: string, condition: string, version: string): EngineFloor => {
  const raw = manifestField(manifestField(manifest, "engines"), condition)
  if (raw.length === 0) {
    return EngineFloor.Ok
  }
  if (raw.charCodeAt(0) !== QUOTE) {
    return EngineFloor.Unreadable
  }
  const range = raw.substring(1, raw.length - 1)
  const next: i32[] = [0]
  const opAt = manifestSkipBlank(range, 0)
  if (!range.substring(opAt, range.length).startsWith(">=")) {
    return EngineFloor.Unreadable
  }
  const floor = manifestVersionParts(range, manifestSkipBlank(range, opAt + 2), next)
  if (floor.length === 0 || manifestSkipBlank(range, next[0]) < range.length) {
    return EngineFloor.Unreadable
  }
  // This compiler's own version may carry a prerelease tag after its third
  // number, which is ignored: `0.9.0-rc.1` meets a floor of `>=0.9`.
  const running = manifestVersionParts(version, 0, next)
  if (running.length === 0) {
    return EngineFloor.Unreadable
  }
  let i = 0
  while (i < 3 && i < running.length && i < floor.length) {
    if (running[i] > floor[i]) {
      return EngineFloor.Ok
    }
    if (running[i] < floor[i]) {
      return EngineFloor.TooOld
    }
    i = i + 1
  }
  return EngineFloor.Ok
}
