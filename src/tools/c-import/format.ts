// Which parameter of a variadic function is its format string, for
// `nish c-import`: `__attribute__((format(printf, 1, 2)))` and `scanf`
// (WP99 S7).
//
// clang's JSON dump writes a `FormatAttr` node with neither the kind nor the
// indices, so `src/tools/c-import/c-import.ts` counts those nodes there and
// reads what they say from clang's text dump of the same header, in the same
// order, as `src/tools/c-import/ownership.ts` does for its marks. A line this
// file cannot read, or a count that differs, stops the import: a check against
// the wrong parameter would pass what the C function then misreads.

import { splitByte } from "../../support/strings"
import { FORMAT_NONE, FORMAT_PRINTF, FORMAT_SCANF } from "../../capabilities/c-symbols"
import { functionAttributeLines, smallNumber } from "./ownership"

/** One `format` attribute. */
export class FormatMark {
  /**
   * `FORMAT_PRINTF` or `FORMAT_SCANF`; `FORMAT_NONE` for a kind whose
   * conversions nish does not know, and for a function that takes a `va_list`,
   * which has no arguments to check.
   */
  kind: i32 = FORMAT_NONE
  /** The format string's parameter, from 0. */
  at: i32 = -1
}

/** What `kind` names, with the `gnu_` spelling meaning the same conversions. */
const kindOf = (kind: string): i32 => {
  if (kind === "printf" || kind === "gnu_printf") {
    return FORMAT_PRINTF
  }
  return kind === "scanf" || kind === "gnu_scanf" ? FORMAT_SCANF : FORMAT_NONE
}

/** The mark on a `FormatAttr` line, which ends `<kind> <format index> <first argument>`, or null. */
const formatMarkOf = (line: string): FormatMark | null => {
  const words = splitByte(line, 32)
  const n = words.length
  if (n < 3) {
    return null
  }
  const at = smallNumber(words[n - 2])
  const first = smallNumber(words[n - 1])
  if (at < 1 || first < 0) {
    return null
  }
  const mark = new FormatMark()
  mark.kind = first > 0 ? kindOf(words[n - 3]) : FORMAT_NONE
  mark.at = at - 1
  return mark
}

/**
 * The format marks on the top-level functions of a clang text dump, in order,
 * or null when a line holds one this file cannot read.
 *
 * @param dump - what `clang -Xclang -ast-dump` wrote.
 */
export const formatMarks = (dump: string): FormatMark[] | null => {
  const marks: FormatMark[] = []
  for (const line of functionAttributeLines(dump, "FormatAttr 0x")) {
    const mark = formatMarkOf(line)
    if (mark === null) {
      return null
    }
    marks.push(mark)
  }
  return marks
}
