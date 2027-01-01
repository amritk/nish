// What a header says about who frees a pointer, for `nish c-import`:
// `__attribute__((ownership_returns(T)))`, `ownership_takes(T, n)` and
// `ownership_holds(T, n)` (WP99 S9).
//
// clang's JSON dump writes an `OwnershipAttr` node with neither the word, the
// `T` nor the index, so `src/tools/c-import/c-import.ts` counts those nodes there and reads what
// they say from clang's text dump of the same header, in the same order. A
// line this file cannot read, or a count that differs, stops the import: a
// guess here would free memory twice.

import { splitByte } from "../../support/strings"

/** One mark: the word, the `T` it names and the parameters it is about. */
export class OwnershipMark {
  /** `ownership_returns`, `ownership_takes` or `ownership_holds`. */
  word: string = ""
  resource: string = ""
  /** The parameters, counted from 1 as the header does. */
  params: i32[]

  constructor() {
    this.params = []
  }
}

/** One parameter a function takes from its caller. */
export class OwnershipTake {
  /** The `T` the mark names. */
  resource: string
  /** The parameter's index, from 0. */
  at: i32
  /** Whether it is `ownership_holds`: kept by the function, not freed. */
  holds: boolean

  constructor(resource: string, at: i32, holds: boolean) {
    this.resource = resource
    this.at = at
    this.holds = holds
  }
}

/** What one function's marks say together. */
export class Ownership {
  /** The `T` of `ownership_returns(T)`, or empty. */
  returns: string = ""
  takes: OwnershipTake[]

  constructor() {
    this.takes = []
  }

  /** Adds `mark`. A redeclaration repeats the marks it inherits, which changes no answer here. */
  add(mark: OwnershipMark): void {
    if (mark.word === "ownership_returns") {
      this.returns = mark.resource
      return
    }
    const holds = mark.word === "ownership_holds"
    for (const param of mark.params) {
      const at = param - 1
      if (at >= 0) {
        this.takes.push(new OwnershipTake(mark.resource, at, holds))
      }
    }
  }

  /** Whether a mark frees parameter `at` as a `resource`. */
  frees(resource: string, at: i32): boolean {
    return this.takes.some((take) => take.at === at && take.resource === resource && !take.holds)
  }

  /** Whether a mark takes or holds a `resource`, whichever parameter it is. */
  takesA(resource: string): boolean {
    return this.takes.some((take) => take.resource === resource)
  }

  /** Whether any mark takes or holds parameter `at`. */
  moves(at: i32): boolean {
    return this.takes.some((take) => take.at === at)
  }
}

/** The number `digits` spells, or -1 when it is not one a parameter list can reach. */
export const smallNumber = (digits: string): i32 => {
  if (digits.length === 0 || digits.length > 4) {
    return -1
  }
  let n: i32 = 0
  for (let i = 0; i < digits.length; i++) {
    const c = digits.charCodeAt(i)
    if (c < 48 || c > 57) {
      return -1
    }
    n = n * 10 + (c - 48)
  }
  return n
}

/** The mark in `line` of clang's text dump, or null when it is not one this file knows. */
const markOf = (line: string): OwnershipMark | null => {
  // The words are clang's own and come last: a file name before them could
  // hold the same letters, so the search is from the end.
  const words = splitByte(line, 32)
  let at = words.length - 1
  while (at >= 0 && at < words.length && !words[at].startsWith("ownership_")) {
    at--
  }
  if (at < 0 || at + 1 >= words.length) {
    return null
  }
  const mark = new OwnershipMark()
  mark.word = words[at]
  mark.resource = words[at + 1]
  for (let i = at + 2; i < words.length; i++) {
    const n = smallNumber(words[i])
    if (n < 0) {
      return null
    }
    mark.params.push(n)
  }
  const known =
    mark.word === "ownership_returns" || mark.word === "ownership_takes" || mark.word === "ownership_holds"
  return known && mark.resource.length > 0 ? mark : null
}

/**
 * The lines of a clang text dump that hold a `word` attribute of a top-level
 * function, in order.
 *
 * @param dump - what `clang -Xclang -ast-dump` wrote.
 * @param word - how the attribute's line starts, as `OwnershipAttr 0x`.
 */
export const functionAttributeLines = (dump: string, word: string): string[] => {
  const lines: string[] = []
  const first = word.length > 0 ? word.charCodeAt(0) : 0
  // Whether the top-level declaration the lines belong to is a function: the
  // JSON dump is read for functions alone, and a typedef can hold a mark too.
  let inFunction = false
  let start = 0
  while (start >= 0 && start < dump.length) {
    const nl = dump.indexOf("\n", start)
    const end = nl < 0 ? dump.length : nl
    // A top-level declaration is one level deep, two bytes in, after `|-` or
    // `` `- ``. Only the tree is read for one: the text of a `deprecated` is
    // written as it is, so a line can start with what the header's author wrote.
    const branch = start + 1 < end && start + 1 < dump.length ? dump.charCodeAt(start + 1) : 0
    if (branch === 45 && (dump.charCodeAt(start) === 124 || dump.charCodeAt(start) === 96)) {
      inFunction = dump.slice(start + 2, end).startsWith("FunctionDecl 0x")
    }
    // An attribute of a top-level declaration is two levels deep, four bytes
    // in. A deeper one is on a declaration inside a function's body, which the
    // module does not bind.
    const initial = start + 4 < end && start + 4 < dump.length ? dump.charCodeAt(start + 4) : 0
    const line = inFunction && initial === first ? dump.slice(start, end) : ""
    if (line.indexOf(word) === 4) {
      lines.push(line)
    }
    start = end + 1
  }
  return lines
}

/**
 * The ownership marks on the top-level functions of a clang text dump, in
 * order, or null when a line holds one this file cannot read.
 *
 * @param dump - what `clang -Xclang -ast-dump` wrote.
 */
export const ownershipMarks = (dump: string): OwnershipMark[] | null => {
  const marks: OwnershipMark[] = []
  for (const line of functionAttributeLines(dump, "OwnershipAttr 0x")) {
    const mark = markOf(line)
    if (mark === null) {
      return null
    }
    marks.push(mark)
  }
  return marks
}
