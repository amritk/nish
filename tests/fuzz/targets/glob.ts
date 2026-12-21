/**
 * Fuzz target: the glob compiler and matcher (std/glob.ts).
 *
 * The bytes up to the first 0x00 are the pattern, and the rest is the path. The
 * pattern is compiled in fast-glob's dialect and in minimatch's, with and
 * without `matchBase`. One that compiles is run over the path twice, since a
 * match reuses the state sets of the one before, and `viable` must say yes to
 * every directory on the way to a path that matches: a walk leaves out the
 * others. No file is read. A refusal is an error result; a panic, or answers
 * that disagree, is a crash.
 */
import { Glob, globCompile, minimatchCompile } from "nish/glob"

const SLASH: i32 = 47

const exercise = (glob: Glob, path: string): void => {
  const found: boolean = glob.matches(path)
  let k: i32 = 0
  while (k < toI32(path.length)) {
    if (path.charCodeAt(k) === SLASH && !glob.viable(path.substring(0, k + 1)) && found) {
      panic(`glob: a walk would not enter byte ${k} of a path that matches`)
    }
    k += 1
  }
  if (glob.matches(path) !== found) {
    panic("glob: a second match disagrees with the first")
  }
}

export const fuzzOne = (data: u8[]): void => {
  const n: i32 = toI32(data.length)
  let cut: i32 = 0
  while (cut < n && data[cut] !== 0) {
    cut += 1
  }
  const pattern: string = String.fromBytes(data, 0, cut)
  const path: string = String.fromBytes(data, cut < n ? cut + 1 : n, n)
  const fast = globCompile(pattern)
  if (fast.isOk()) {
    exercise(fast.value, path)
  }
  const whole = minimatchCompile(pattern, false)
  if (whole.isOk()) {
    exercise(whole.value, path)
  }
  const base = minimatchCompile(pattern, true)
  if (base.isOk()) {
    exercise(base.value, path)
  }
}
