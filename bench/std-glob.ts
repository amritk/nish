// Globs (std/glob.ts) under an instruction count: four patterns of the kinds a
// linter's command line and overrides hold (a globstar with braces, nested
// braces with a number range, a negation group, and a file name tried on the
// last segment) compiled `n` times, in fast-glob's dialect and minimatch's, and
// each run over every path of a generated listing. It reads no file, so the
// count is the compiler's and the matcher's alone. It prints how many matched.
// It fails where a round matches any other number than MATCHED.
import { Glob, globCompile, minimatchCompile } from "nish/glob"

const PATHS: i32 = 200
const MATCHED: u64 = 205

const generate = (): string[] => {
  const paths: string[] = []
  for (let i: i32 = 0; i < PATHS; i++) {
    let kind = "md"
    if (i % 3 === 0) {
      kind = "yaml"
    } else if (i % 3 === 1) {
      kind = "json"
    }
    paths.push(`apis/service-${i % 41}/v${i % 7}/paths/resource-${i}.${kind}`)
  }
  return paths
}

const count = (glob: Result<Glob, string>, paths: string[]): u64 => {
  if (glob.isErr()) {
    console.error(glob.error)
    return 0
  }
  let found: u64 = 0
  for (const path of paths) {
    if (glob.value.matches(path)) {
      found += 1
    }
  }
  return found
}

export const main = (): i32 => {
  const n: i32 = 6 // bench:n
  const paths = generate()
  let sum: u64 = 0
  for (let round: i32 = 0; round < n; round++) {
    sum += count(globCompile("apis/**/*.{yaml,yml,json}"), paths)
    sum += count(globCompile("apis/{service-{1..9},gateway}/v[1-3]/**"), paths)
    sum += count(minimatchCompile("apis/!(service-1*)/**/resource-*.md", false), paths)
    sum += count(minimatchCompile("resource-?(1)0*.yaml", true), paths)
  }
  console.log(`${sum}`)
  return sum === toU64(n) * MATCHED ? 0 : 1
}
