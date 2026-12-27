// Lists whose items are really paragraphs, laid out as paragraphs.
//
// A phone shows about six words to a line of a list item, so an item of a few
// hundred words is several screens of text pushed in from the margin, with its
// bullet long gone off the top. `flattenLongLists` rewrites such a list as
// plain paragraphs. scripts/gen-reference.mjs runs every page it writes through
// it, so docs/LANGUAGE.md can keep its rules as bullets; the hand-written guide
// pages are held to the same limit by `longLists` (tests/run.js, "guide").

/** The most words an item may hold and still be read as a list item: about a phone's screen of text. */
export const MAX_ITEM_WORDS = 100

const marker = /^(?:[-*+]|\d+[.)]) +/
const fence = /^\s*(`{3,}|~{3,})/

/** Whether the line at `i` is still inside a list: its text is indented, or carries on the item's paragraph. */
const continues = (lines, i) =>
  /^\s/.test(lines[i]) || (lines[i - 1].trim() !== "" && !/^(?:#|\||<|`{3}|~{3})/.test(lines[i]))

/** The next line at or after `i` that is not blank, or `lines.length`. */
const nextText = (lines, i) => {
  let at = i
  while (at < lines.length && lines[at].trim() === "") {
    at++
  }
  return at
}

/**
 * The end of the fenced block that opens at `i`, one past its closing line.
 * A line in a fence is never read as a list's.
 */
const pastFence = (lines, i) => {
  const [, open] = fence.exec(lines[i])
  let at = i + 1
  while (at < lines.length && !lines[at].trim().startsWith(open)) {
    at++
  }
  return Math.min(at + 1, lines.length)
}

/** The items `[from, to)` of the list that starts at `start`, and the line after the list. */
const readList = (lines, start) => {
  const items = []
  let i = start
  while (i < lines.length) {
    if (lines[i].trim() === "") {
      const next = nextText(lines, i)
      if (next === lines.length || !(/^\s/.test(lines[next]) || marker.test(lines[next]))) {
        break
      }
      i = next
    }
    if (marker.test(lines[i])) {
      items.push({ from: i, to: i + 1 })
      i++
    } else if (!continues(lines, i)) {
      break
    } else {
      i = fence.test(lines[i]) ? pastFence(lines, i) : i + 1
    }
    items.at(-1).to = i
  }
  return { items, end: i }
}

const words = (lines) => lines.join(" ").split(/\s+/).filter(Boolean).length

/** Every list of `lines` that is not nested in another: its items, its end and whether it is too long for a list. */
const listsOf = (lines) => {
  const lists = []
  let i = 0
  while (i < lines.length) {
    if (fence.test(lines[i])) {
      i = pastFence(lines, i)
    } else if (marker.test(lines[i])) {
      const { items, end } = readList(lines, i)
      const long = items.some((it) => words(lines.slice(it.from, it.to)) - 1 > MAX_ITEM_WORDS)
      lists.push({ start: i, end, items, long })
      i = end
    } else {
      i++
    }
  }
  return lists
}

/** The 1-based lines of `text` where a list with an item over `MAX_ITEM_WORDS` starts. */
export const longLists = (text) =>
  listsOf(text.split("\n"))
    .filter((list) => list.long)
    .map((list) => list.start + 1)

/** An item's lines as they read outside the list: no marker, and its indent taken off every line under it. */
const dedented = (lines) => {
  const indent = marker.exec(lines[0])[0].length
  const under = new RegExp(`^ {1,${indent}}`)
  return [lines[0].slice(indent), ...lines.slice(1).map((line) => line.replace(under, ""))]
}

/**
 * `text` with every list that has an item over `MAX_ITEM_WORDS` written as
 * paragraphs, one item after another, and a list inside such an item judged
 * the same way. The whole list goes, short items too: a bullet left between
 * two paragraphs would read as belonging to the first.
 *
 * A numbered list is refused rather than flattened, because its numbers are
 * something the text around it cites: number the headings instead.
 */
export const flattenLongLists = (text, name) => {
  const flatten = (lines) => {
    const out = []
    let at = 0
    for (const { start, end, items } of listsOf(lines).filter((list) => list.long)) {
      if (/^\d/.test(lines[start])) {
        throw new Error(
          `${name}: a numbered list has an item over ${MAX_ITEM_WORDS} words; give each item a numbered heading instead: ${lines[start]}`
        )
      }
      out.push(...lines.slice(at, start))
      if (out.length > 0 && out.at(-1).trim() !== "") {
        out.push("")
      }
      for (const [k, item] of items.entries()) {
        const body = flatten(dedented(lines.slice(item.from, item.to)))
        while (body.at(-1).trim() === "") {
          body.pop()
        }
        out.push(...(k > 0 ? [""] : []), ...body)
      }
      at = end
    }
    out.push(...lines.slice(at))
    return out
  }
  return flatten(text.split("\n")).join("\n")
}
