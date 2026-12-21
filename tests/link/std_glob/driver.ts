// What `tests/glob/check.js` runs `nish/glob` with. The link suite does not
// build it: `main.ts` beside it is that case.
//
//   driver match <dialect> <patterns file> <paths file>
//   driver expand <directory cap> <root> <pattern>...
//
// `match` prints one line per pattern: a "1" or a "0" for each path, or the
// error it was refused with. `expand` prints one file to a line.
import { Glob, globCompile, globExpandWithin, minimatchCompile } from "../../../std/glob"
import { readFileSync } from "nish:fs"

const linesOf = (text: string): string[] => {
  const lines: string[] = []
  let from: i32 = 0
  for (let at: i32 = 0; at < toI32(text.length); at += 1) {
    if (text.charCodeAt(at) === 10) {
      lines.push(text.substring(from, at))
      from = at + 1
    }
  }
  return lines
}

const compile = (dialect: string, pattern: string): Result<Glob, string> =>
  dialect === "fast" ? globCompile(pattern) : minimatchCompile(pattern, dialect === "matchBase")

const match = (dialect: string, patterns: string[], paths: string[]): void => {
  for (const pattern of patterns) {
    const compiled = compile(dialect, pattern)
    if (compiled.isErr()) {
      console.log(compiled.error)
      continue
    }
    const bits: string[] = []
    for (const file of paths) {
      bits.push(compiled.value.matches(file) ? "1" : "0")
    }
    console.log(bits.join(""))
  }
}

export const main = (): i32 => {
  const args: string[] = process.argv
  if (args.length < 5) {
    console.error("usage: driver match|expand ...")
    return 2
  }
  const verb = args[1]
  const second = args[2]
  const third = args[3]
  const fourth = args[4]
  if (verb === "match") {
    match(second, linesOf(readFileSync(third).unwrapOr("")), linesOf(readFileSync(fourth).unwrapOr("")))
    return 0
  }
  const found = globExpandWithin(args.slice(4), third, toI32(parseInt(second)))
  if (found.isErr()) {
    console.error(found.error)
    return 1
  }
  for (const file of found.value) {
    console.log(file)
  }
  return 0
}
