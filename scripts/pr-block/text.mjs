/**
 * How text somebody else wrote gets into the block.
 *
 * A claim's comment, a file name or the reason beside a survivor is all written
 * by the author of the pull request, so each is treated as an attack on the
 * page: it must not be able to open a heading, close a code fence, or end the
 * block early. Everything copied goes through one of the functions here.
 */

/** A pull request the block cannot describe, which the author can put right. The CLI exits 1. */
export class Refusal extends Error {}

const MARKER_NAME = "nish-pr-block"
export const START = `<!-- ${MARKER_NAME}:start -->`
export const END = `<!-- ${MARKER_NAME}:end -->`

/** Each marker however it is cased or spaced, so that a near copy is refused as well. */
const ANY_MARKER = new RegExp(`${MARKER_NAME}\\s*:\\s*(?:start|end)`, "i")

/**
 * Characters that draw nothing or reorder the line around them, in the form
 * JavaScript writes them. A reviewer sees them, and a lone surrogate or carriage
 * return cannot change on its way through GitHub and fail the byte comparison.
 * U+2800 is a Braille cell without a dot, which Unicode does not count as blank.
 */
const UNSEEN = /(?!\t)[\p{Cc}\p{Cf}\p{Zl}\p{Zp}\p{Default_Ignorable_Code_Point}\u2800]/gu
/** What asks for the colored form of an emoji or a keycap, or joins two emoji: no surprise to a reader. */
const EMOJI =
  /(?<=\p{Extended_Pictographic})\ufe0f|(?<=[0-9#*])\ufe0f(?=\u20e3)|(?<=\p{Extended_Pictographic}[\ufe0f\p{Emoji_Modifier}]?)\u200d(?=\p{Extended_Pictographic})/u
const visible = (text) =>
  text
    .toWellFormed()
    .replace(new RegExp(`${EMOJI.source}|(${UNSEEN.source})`, "gu"), (c, unseen) =>
      unseen === undefined ? c : `\\u{${c.codePointAt(0).toString(16)}}`
    )

const refuseMarker = (text) => {
  if (ANY_MARKER.test(text)) {
    throw new Refusal(`a copied text holds a marker of this block: ${visible(text).slice(0, 200)}`)
  }
}

const ENTITIES = new Map([
  ["&", "&amp;"],
  ["<", "&lt;"],
  [">", "&gt;"],
])

/**
 * Where GitHub would find a mention, an issue, an address or a commit, none of
 * which is meant. It looks after it has decoded entities, so `&#35;12` is still
 * a link; a comment that holds nothing splits the text it looks at.
 */
const REFERENCES = [
  /(?<=[@#])(?=.)/g, // @name, #12, owner/name#12, a@b.example
  /(?<=(?<![a-z0-9])GH)(?=-\d)/gi, // GH-12
  /(?<=(?:issues|pull|discussions)\/)(?=\d)/gi, // github.com/owner/name/issues/12
  /(?<=(?<![a-z0-9])(?:CVE|GHSA))(?=-)/gi, // CVE-2026-1234
  /(?<=[a-z]:)(?=\/\/)/gi, // https://a.example
  /(?<=mailto|xmpp)(?=:)/gi, // mailto:a@b.example
  /(?<=www)(?=\.)/gi, // www.a.example
  /(?<=(?<![a-z0-9])(?:[0-9a-f]{6})+)(?=[0-9a-f])/gi, // a commit, which GitHub finds from 7 digits
]
const SPLIT = "<!-- -->"

/**
 * `text` on one line, with nothing in it that Markdown or HTML reads. An
 * underscore inside a word is left alone, as GitHub does not read it there and
 * file names are full of them.
 */
export const inline = (text) => {
  refuseMarker(text)
  const line = visible(text.replace(/\s*\n\s*/g, " "))
  const splits = new Set(REFERENCES.flatMap((at) => [...line.matchAll(at)].map(({ index }) => index)))
  const escaped = line.replace(
    /[\\`*[\]~|$&<>]|(?:)/g,
    (c, at) => `${splits.has(at) ? SPLIT : ""}${ENTITIES.get(c) ?? (c === "" ? "" : `\\${c}`)}`
  )
  return escaped
    .replace(/(?<![\p{L}\p{N}])_|_(?![\p{L}\p{N}])/gu, "\\_")
    .replace(/^(\s*)([-+=#])/, "$1\\$2")
    .replace(/^(\s*\d+)([.)])(?=\s|$)/, "$1\\$2")
}

/** A name from the code, in a code span, or escaped when a code span could not hold it. */
export const code = (name) => {
  refuseMarker(name)
  return /^[\p{L}\p{N}$_]+$/u.test(name) ? `\`${name}\`` : inline(name)
}

/** `text` in a code fence longer than any run of backticks in it, as part of a list item. */
export const fence = (text, language = "ts") => {
  refuseMarker(text)
  const runs = text.match(/`+/g) ?? []
  const ticks = "`".repeat(Math.max(3, ...runs.map((run) => run.length + 1)))
  const lines = text.replaceAll("\r\n", "\n").split("\n").map(visible)
  return [`${ticks}${language}`, ...lines, ticks].map((line) => (line === "" ? "" : `  ${line}`))
}

export const plural = (count, noun) => `${count} ${noun}${count === 1 ? "" : "s"}`

const runsOf = (numbers) => {
  const runs = []
  for (const n of [...numbers].sort((a, b) => a - b)) {
    const last = runs.at(-1)
    if (last !== undefined && last[1] === n - 1) {
      last[1] = n
    } else {
      runs.push([n, n])
    }
  }
  return runs
}

/**
 * Lines as `649, 652-653, -651`: the lines of the new file, then the deleted
 * ones, each with a minus and the number it had in the old file. A run of
 * deleted lines is `-7 to -9`, as `-7--9` is hard to read.
 */
export const ranges = (lines) => {
  const numbers = (side) => lines.filter((line) => line.side === side).map((line) => line.number)
  return [
    ...runsOf(numbers("+")).map(([a, b]) => (a === b ? `${a}` : `${a}-${b}`)),
    ...runsOf(numbers("-")).map(([a, b]) => (a === b ? `-${a}` : `-${a} to -${b}`)),
  ].join(", ")
}
