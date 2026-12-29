// WP97 S10: exports that take a string and touch no module storage, so the
// page's loader is the plain one: a trap leaves the module callable.

/** The shape a formatter's page calls: a path, and a whole source file, ended by one newline. */
export const format = (path: string, source: string): string => {
  if (!path.endsWith(".ts")) {
    return source
  }
  let end: i32 = toI32(source.length)
  while (end > 0 && source.charCodeAt(end - 1) <= 32) {
    end = end - 1
  }
  return `${source.substring(0, end)}\n`
}

export const same = (s: string): string => s

export const bytes = (s: string): i32 => toI32(s.length)

/** The byte at `i`, or -1 past the end: an index the caller names, checked here. */
export const byteAt = (s: string, i: i32): i32 => (i >= 0 && i < s.length ? toI32(s.charCodeAt(i)) : -1)

/** Panics once its argument has crossed. */
export const refuse = (s: string): i32 => {
  if (s.length > 0) {
    panic(`refused ${s}`)
  }
  return 0
}

/** A string beside a number, a boolean and an array the call writes through. */
export const stamp = (out: u8[], name: string, loud: boolean, n: i32): string => {
  if (out.length > 0) {
    out[0] = toU8(name.length)
  }
  return `${name}${loud ? "!" : "."}${n}`
}

/** Parameters named as the loader names its own helpers. */
export const named = (stringIn: string, stringOut: string, encoder: string, raw: string): string =>
  stringIn + stringOut + encoder + raw

/** Still left out of the page's exports: a string that may be null, or inside an array or a class. */
export const maybe = (s: string | null): i32 => (s === null ? -1 : toI32(s.length))
export const many = (names: string[]): i32 => toI32(names.length)
export class Tag {
  name: string
  constructor(name: string) {
    this.name = name
  }
}
export const tagged = (tag: Tag): string => tag.name
