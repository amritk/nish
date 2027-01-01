// The Node half of tests/link/std_gzip_small: `judge` reads the program's
// `--emit` lines (`<name> <input hex> <member hex>`), inflates each member with
// Node's zlib and compares it with the input the line carries, and reads the
// kind of the member's first block, so that a case meant to be written in one
// of the three block types fails when it is written in another. tests/run.js
// calls it.
import zlib from "node:zlib"

/** The names the program prints: the named cases, then `prop0` to `prop299` and `skewed0` to `skewed59`. */
export const CASES = [
  "empty", "one", "eight", "nine", "a70k", "noise64k", "d32768", "d32769", "feed", "feeds",
  ...Array.from({ length: 300 }, (_, k) => `prop${k}`),
  ...Array.from({ length: 60 }, (_, k) => `skewed${k}`),
]

/** The first block's type (RFC 1951 §3.2.3): 0 stored, 1 fixed, 2 dynamic. */
const KINDS = { empty: 1, one: 1, nine: 1, noise64k: 0, feed: 2, feeds: 2 }

/** Every problem in the program's output, and how many lines it had. */
export const judge = (text) => {
  const problems = []
  const lines = text.split("\n").filter((line) => line !== "")
  const size = {}
  lines.forEach((line, i) => {
    const [name, input, member] = line.split(" ")
    if (name !== CASES[i]) {
      problems.push(`line ${i + 1} is ${name}, not ${CASES[i]}`)
      return
    }
    const bytes = Buffer.from(member, "hex")
    size[name] = bytes.length
    let back
    try {
      back = zlib.gunzipSync(bytes)
    } catch (error) {
      problems.push(`${name}: Node's zlib refuses the member: ${error.message}`)
      return
    }
    if (back.toString("hex") !== input) {
      problems.push(`${name}: the member inflates to other bytes`)
    }
    const kind = (bytes[10] >> 1) & 3
    if (KINDS[name] !== undefined && kind !== KINDS[name]) {
      problems.push(`${name}: the first block is of type ${kind}, not ${KINDS[name]}`)
    }
  })
  // The repeat exactly a window back is matched, and the one a byte past it is not.
  if (!(size.d32768 + 200 < size.d32769)) {
    problems.push(`d32768 is ${size.d32768} bytes and d32769 ${size.d32769}: the window's edge is not matched`)
  }
  return { lines: lines.length, problems }
}
