/**
 * What `@stoplight/json` over jsonc-parser makes of a broken document, in the
 * form `tests/json-recover/compare.mjs` compares: `scripts/gen-json-recover.mjs`
 * records it, and nothing else needs the two packages.
 */
import { isDeepStrictEqual } from "node:util"

/** jsonc-parser's `ParseErrorCode`s by number, which its 2.2 has no function to name, and `@stoplight/json`'s 20. */
const CODES = {
  1: "InvalidSymbol",
  2: "InvalidNumberFormat",
  3: "PropertyNameExpected",
  4: "ValueExpected",
  5: "ColonExpected",
  6: "CommaExpected",
  7: "CloseBraceExpected",
  8: "CloseBracketExpected",
  9: "EndOfFileExpected",
  10: "InvalidCommentToken",
  11: "UnexpectedEndOfComment",
  12: "UnexpectedEndOfString",
  13: "UnexpectedEndOfNumber",
  14: "InvalidUnicode",
  15: "InvalidEscapeCharacter",
  16: "InvalidCharacter",
  20: "DuplicateKey",
}

/**
 * `text` as jsonc-parser's own `visit` reports it, put together the way
 * `@stoplight/json` means to: `root`, a tree of nodes; `errors`, with every
 * repeated key among them; and `quirk`, whether an object ends right after a
 * key with no value, where `@stoplight/json` closes that member and leaves the
 * object open.
 */
const visited = (visit, text, disallowComments) => {
  const errors = []
  let root = null
  let quirk = false
  const open = []
  const hold = (node) => {
    const parent = open.at(-1)
    if (parent === undefined) {
      root = node
    } else if (parent.type === "array") {
      parent.items.push(node)
    } else {
      parent.members.at(-1).value = node
    }
    return node
  }
  const opener = (type) => (offset) => {
    open.push(hold({ type, start: offset, end: offset, items: [], members: [], keys: new Set() }))
  }
  const close = (offset, length) => {
    open.pop().end = offset + length
  }
  visit(
    text,
    {
      onObjectBegin: opener("object"),
      onArrayBegin: opener("array"),
      onObjectProperty: (key, offset, length, line, character) => {
        const { keys, members } = open.at(-1)
        if (keys.has(key)) {
          errors.push(["DuplicateKey", offset, length, line, character])
        }
        keys.add(key)
        members.push({ key, start: offset, end: offset + length, value: null })
      },
      onObjectEnd: (offset, length) => {
        const last = open.at(-1).members.at(-1)
        quirk ||= last !== undefined && last.value === null
        close(offset, length)
      },
      onArrayEnd: close,
      onLiteralValue: (value, offset, length) => {
        hold({ type: "literal", value, start: offset, end: offset + length })
      },
      onError: (code, offset, length, line, character) => {
        errors.push([CODES[code], offset, length, line, character])
      },
    },
    { disallowComments }
  )
  // An unclosed container has no end event: it ends where the text does.
  for (const node of open) {
    node.end = text.length
    const last = node.members.at(-1)
    quirk ||= node.type === "object" && last !== undefined && last.value === null
  }
  return { root, errors, quirk }
}

/** An object's members, a key once: at its first member that has a value, with the last value. */
const membersOf = (node) => {
  const kept = new Map()
  for (const { key, start, end, value } of node.members) {
    if (value !== null) {
      kept.set(key, { ...(kept.get(key) ?? { key, start, end }), value })
    }
  }
  return [...kept.values()]
}

/** What a value says itself: a bracket for a container, `s` and a string, or `n` and a number, `true`, `null`. */
const shown = (node) => {
  if (node.type !== "literal") {
    return node.type === "object" ? "{" : "["
  }
  return typeof node.value === "string" ? `s${node.value}` : `n${String(node.value)}`
}

/** `node` and everything in it as rows of `[path, start, end, shown]`, and a member's key range. */
const rowsOf = (node, path, key) => [
  [path, node.start, node.end, shown(node), ...key],
  ...(node.type === "array" ? node.items.flatMap((item, i) => rowsOf(item, [...path, i], [])) : []),
  ...(node.type === "object"
    ? membersOf(node).flatMap(({ key: name, start, end, value }) => rowsOf(value, [...path, name], [start, end]))
    : []),
]

/** The value itself, as `@stoplight/json`'s `data` is it. */
const dataOf = (node) => {
  if (node.type === "literal") {
    return node.value
  }
  return node.type === "array"
    ? node.items.map(dataOf)
    : Object.fromEntries(membersOf(node).map(({ key, value }) => [key, dataOf(value)]))
}

/** An `ast` node of `@stoplight/json` has the ranges of `node`, and so has everything in it. */
const sameRanges = (node, ast) => {
  if (ast.offset !== node.start || ast.offset + ast.length !== node.end) {
    return false
  }
  const children = ast.children ?? []
  if (node.type === "array") {
    return children.length === node.items.length && node.items.every((item, i) => sameRanges(item, children[i]))
  }
  if (node.type !== "object") {
    return true
  }
  return (
    children.length === node.members.length &&
    node.members.every(({ start, end, value }, i) => {
      const [key, held] = children[i].children
      return key.offset === start && key.offset + key.length === end && (value === null ? !held : sameRanges(value, held))
    })
  )
}

/** An error's range as `@stoplight/json` gives it, which ends on the line it starts on however long it is. */
const rangeOf = (length, line, character) => ({
  start: { line, character },
  end: { line, character: character + length },
})

/** `errors` with none ending past the text, where jsonc-parser puts the end of an unclosed block comment. */
const inside = (text, errors) =>
  errors.map(([code, offset, length]) => [code, offset, Math.min(offset + length, text.length) - offset])

/**
 * `text` as both packages read it: `errors` with comments accepted, `strict`
 * with them refused, each `[name, offset, length]`; and `rows`, the tree.
 * `quirk` is set where `@stoplight/json` answers other ranges than its
 * parser's events say, and only there is it allowed to: anywhere else this
 * throws, and everywhere where the two differ in an error's name or in the
 * data, so that no document is recorded that they do not agree on.
 * `past` is set where jsonc-parser ended an error past the text, and with it
 * every container left open there, which are recorded as ending with the text.
 */
export const upstreamOf = ({ parseWithPointers, visit }, { name, text }) => {
  const { root, errors, quirk } = visited(visit, text, false)
  const strict = visited(visit, text, true).errors
  const { ast, data, diagnostics } = parseWithPointers(text, { ignoreDuplicateKeys: false, preserveKeyOrder: true })
  const wanted = errors.map(([code, , length, line, character]) => ({
    code,
    range: rangeOf(length, line, character),
  }))
  const got = diagnostics.map(({ code, message, range }) => ({ code: CODES[code] ?? message, range }))
  const sameData =
    root === null ? data === undefined : JSON.stringify(sorted(data)) === JSON.stringify(sorted(dataOf(root)))
  const codes = (list) => list.map(({ code }) => code)
  const agrees = isDeepStrictEqual(got, wanted) && sameData && (root === null || sameRanges(root, ast))
  const onlyRanges = sameData && isDeepStrictEqual(codes(got), codes(wanted))
  if (!agrees && !(quirk && onlyRanges)) {
    const both = JSON.stringify({ got, wanted, data, root }, null, 1)
    throw new Error(`@stoplight/json does not answer what jsonc-parser reports for "${name}": ${both}`)
  }
  const held = inside(text, errors)
  const heldStrict = inside(text, strict)
  const past = errors.some(([, offset, length]) => offset + length > text.length)
  return {
    name,
    text,
    errors: held,
    ...(isDeepStrictEqual(held, heldStrict) ? {} : { strict: heldStrict }),
    ...(past ? { past: true } : {}),
    rows: (root === null ? [] : rowsOf(root, [], [])).map(([steps, start, end, ...rest]) => [
      steps,
      start,
      Math.min(end, text.length),
      ...rest,
    ]),
    ...(agrees ? {} : { quirk: true }),
  }
}

/** `value` with every object's keys sorted: `@stoplight/json` moves a repeated key to the end. */
const sorted = (value) => {
  if (Array.isArray(value)) {
    return value.map(sorted)
  }
  if (value === null || typeof value !== "object") {
    return value
  }
  return Object.keys(value)
    .sort()
    .map((key) => [key, sorted(value[key])])
}
