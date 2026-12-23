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

/** What one function's marks say together. */
export class Ownership {
  /** The `T` of `ownership_returns(T)`, or empty. */
  returns: string = ""
  /** Per parameter a mark takes, the `T` and the parameter's index from 0. */
  takes: string[]
  takesAt: i32[]
  /** Per parameter a mark takes, whether it is `ownership_holds`: kept by the callee, not freed. */
  holds: boolean[]

  constructor() {
    this.takes = []
    this.takesAt = []
    this.holds = []
  }

  /** Adds `mark`, which a redeclaration repeats as clang inherits it. */
  add(mark: OwnershipMark): void {
    if (mark.word === "ownership_returns") {
      this.returns = mark.resource
      return
    }
    const holds = mark.word === "ownership_holds"
    for (const param of mark.params) {
      if (param > 0 && !this.has(mark.resource, param - 1, holds)) {
        this.takes.push(mark.resource)
        this.takesAt.push(param - 1)
        this.holds.push(holds)
      }
    }
  }

  /** Whether a mark already says parameter `at` is taken, or held, as a `resource`. */
  has(resource: string, at: i32, holds: boolean): boolean {
    for (let i = 0; i < this.takes.length && i < this.takesAt.length && i < this.holds.length; i++) {
      if (this.takes[i] === resource && this.takesAt[i] === at && this.holds[i] === holds) {
        return true
      }
    }
    return false
  }

  /** Whether a mark frees parameter `at` as a `resource`. */
  frees(resource: string, at: i32): boolean {
    return this.has(resource, at, false)
  }

  /** Whether any mark takes or holds parameter `at`. */
  moves(at: i32): boolean {
    return this.takesAt.indexOf(at) >= 0
  }
}

/** The number `digits` spells, or -1 when it is not one a parameter list can reach. */
const smallNumber = (digits: string): i32 => {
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
 * The ownership marks on the top-level declarations of a clang text dump, in
 * order, or null when a line holds one this file cannot read.
 *
 * @param dump - what `clang -Xclang -ast-dump` wrote.
 */
export const ownershipMarks = (dump: string): OwnershipMark[] | null => {
  const marks: OwnershipMark[] = []
  let start = 0
  while (start < dump.length) {
    const nl = dump.indexOf("\n", start)
    const end = nl < 0 ? dump.length : nl
    // An attribute of a top-level declaration is two levels deep, four bytes
    // in. A deeper one is on a declaration inside a function's body, which the
    // module does not bind.
    const line = dump.slice(start, end)
    if (line.indexOf("OwnershipAttr 0x") === 4) {
      const mark = markOf(line)
      if (mark === null) {
        return null
      }
      marks.push(mark)
    }
    start = end + 1
  }
  return marks
}
