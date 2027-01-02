// The `paths` entry `nish c-import --sync` adds to a `tsconfig.json` (WP99
// S12). The file is a person's, and JSON with comments, so the entry is put
// into the text and every other byte stays as it was. Where the entry would
// not mean what it says, the file is left alone and the answer says why.

/** The pattern `tsc` matches a `c:` import against. */
const C_PATTERN: string = '"c:*"'

/** The `paths` entry, as it is written and as a message shows it. */
export const C_PATHS_ENTRY: string = '"c:*": ["./.nish/c/host/*"]'

/** An edited `tsconfig.json`: its text, or why it was not edited. Both are empty when the entry is there already. */
export class TsconfigEdit {
  text: string = ""
  problem: string = ""
}

/** One object of the file: where its first member goes, and the member asked for. */
class TsconfigObject {
  /** One past the `{`. */
  open: i32 = -1
  /** Where the value of the member asked for starts, or -1. */
  value: i32 = -1
  /** One past that value. */
  end: i32 = -1
  /** Whether it has no member at all. */
  empty: boolean = true
  /** Whether the text is an object as far as it was read. */
  whole: boolean = false
}

/** The character at `i`, or -1 past the end. */
const charAt = (text: string, i: i32): i32 => (i >= 0 && i < text.length ? text.charCodeAt(i) : -1)

/** The first place at or after `from` that is neither white space nor in a comment. */
const skipBlank = (text: string, from: i32): i32 => {
  let i = from
  while (i < text.length) {
    const c = charAt(text, i)
    if (c === 0x2f && charAt(text, i + 1) === 0x2f) {
      const line = text.indexOf("\n", i)
      i = line < 0 ? text.length : line + 1
    } else if (c === 0x2f && charAt(text, i + 1) === 0x2a) {
      const close = text.indexOf("*/", i + 2)
      i = close < 0 ? text.length : close + 2
    } else if (c === 0x20 || (c >= 0x09 && c <= 0x0d)) {
      i = i + 1
    } else if (c === 0xef && charAt(text, i + 1) === 0xbb && charAt(text, i + 2) === 0xbf) {
      i = i + 3
    } else {
      return i
    }
  }
  return i
}

/** One past the string whose opening quote is at `from`. */
const skipText = (text: string, from: i32): i32 => {
  let i = from + 1
  while (i < text.length) {
    const c = charAt(text, i)
    if (c === 0x22) {
      return i + 1
    }
    i = i + (c === 0x5c ? 2 : 1)
  }
  return text.length
}

/** One past the value that starts at `from`, whatever it is. */
const skipValue = (text: string, from: i32): i32 => {
  let depth = 0
  let i = from
  while (i < text.length) {
    const c = charAt(text, i)
    if (c === 0x22) {
      i = skipText(text, i)
    } else if (c === 0x7b || c === 0x5b) {
      depth = depth + 1
      i = i + 1
    } else if (depth > 0 && (c === 0x7d || c === 0x5d)) {
      depth = depth - 1
      i = i + 1
    } else if (depth === 0 && (c === 0x2c || c === 0x7d || c === 0x5d)) {
      return i
    } else {
      const next = skipBlank(text, i)
      i = next > i ? next : i + 1
    }
    if (depth === 0 && i > from && (c === 0x22 || c === 0x7d || c === 0x5d)) {
      return i
    }
  }
  return i
}

/** The object at `at`, and the last of its members named `key`, a name in its quotes. */
const readObject = (text: string, at: i32, key: string): TsconfigObject => {
  const out = new TsconfigObject()
  let i = skipBlank(text, at)
  if (charAt(text, i) !== 0x7b) {
    return out
  }
  i = i + 1
  out.open = i
  while (i < text.length) {
    i = skipBlank(text, i)
    const c = charAt(text, i)
    if (c === 0x7d) {
      out.whole = true
      return out
    }
    if (c !== 0x22) {
      return out
    }
    const named = skipText(text, i)
    const name = text.slice(i, named)
    i = skipBlank(text, named)
    if (charAt(text, i) !== 0x3a) {
      return out
    }
    const value = skipBlank(text, i + 1)
    const end = skipValue(text, value)
    out.empty = false
    if (name === key) {
      out.value = value
      out.end = end
    }
    i = skipBlank(text, end)
    if (charAt(text, i) === 0x2c) {
      i = i + 1
    } else if (charAt(text, i) !== 0x7d) {
      return out
    }
  }
  return out
}

/** `text` with `member` put first in `object`, whose members are `indent` deep. */
const withMember = (text: string, object: TsconfigObject, indent: string, member: string): string => {
  const after = object.empty ? "\n" + indent.slice(2) : ","
  return `${text.slice(0, object.open)}\n${indent}${member}${after}${text.slice(object.open)}`
}

/** An answer that leaves the file as it is, for the reason `problem`. */
const notEdited = (problem: string): TsconfigEdit => {
  const out = new TsconfigEdit()
  out.problem = problem
  return out
}

/** `text`, a `tsconfig.json` beside the package's `package.json`, with the entry for `c:` imports in its `paths`. */
export const withCPaths = (text: string): TsconfigEdit => {
  const edit = new TsconfigEdit()
  const root = readObject(text, 0, '"compilerOptions"')
  if (!root.whole) {
    return notEdited("it is not a JSON object")
  }
  // A config's own `paths` stands for the whole of the one it extends, so a
  // new one here would take away what the base maps.
  const inherits = readObject(text, 0, '"extends"').value >= 0
  const inherited = 'it extends a config whose own "paths" a new one would replace'
  if (root.value < 0) {
    if (inherits) {
      return notEdited(inherited)
    }
    edit.text = withMember(text, root, "  ", `"compilerOptions": { "paths": { ${C_PATHS_ENTRY} } }`)
    return edit
  }
  const options = readObject(text, root.value, '"paths"')
  if (!options.whole) {
    return notEdited('its "compilerOptions" is not an object')
  }
  const baseUrl = 'its "baseUrl" decides what a path in "paths" is relative to'
  const based = readObject(text, root.value, '"baseUrl"').value >= 0
  if (options.value < 0) {
    if (inherits) {
      return notEdited(inherited)
    }
    if (based) {
      return notEdited(baseUrl)
    }
    edit.text = withMember(text, options, "    ", `"paths": { ${C_PATHS_ENTRY} }`)
    return edit
  }
  const paths = readObject(text, options.value, C_PATTERN)
  if (!paths.whole) {
    return notEdited('its "paths" is not an object')
  }
  if (paths.value >= 0) {
    return edit
  }
  if (based) {
    return notEdited(baseUrl)
  }
  if (inherits) {
    return notEdited('it extends a config whose "baseUrl" can decide what a path in "paths" is relative to')
  }
  edit.text = withMember(text, paths, "      ", C_PATHS_ENTRY)
  return edit
}
