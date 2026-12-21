// `nish/glob` checked with `nish/testing`: what a program sees of each dialect,
// one row per feature, and every error a compile answers. How the two dialects
// compare with fast-glob and minimatch over a whole corpus, and what a walk
// finds, is `tests/glob/check.js`.
import { Glob, globCompile, globExpand, minimatchCompile } from "nish/glob"
import { Suite } from "nish/testing"

/** The paths `glob` matches, joined by a blank. */
const matched = (glob: Glob, paths: string[]): string => {
  const hits: string[] = []
  for (const file of paths) {
    if (glob.matches(file)) {
      hits.push(file)
    }
  }
  return hits.join(" ")
}

const paths = (): string[] => [
  "a.ts",
  "b.ts",
  ".a.ts",
  "a.js",
  "src/a.ts",
  "src/lib/b.ts",
  "src/.x/c.ts",
  "v1",
  "v2",
  "v10",
  "a*b",
]

/** One row in fast-glob's dialect. */
const fast = (t: Suite, pattern: string, expected: string): void => {
  const c = globCompile(pattern)
  t.eqStr(`fast ${pattern}`, c.isErr() ? c.error : matched(c.value, paths()), expected)
}

/** One row in minimatch's dialect. */
const mini = (t: Suite, pattern: string, matchBase: boolean, expected: string): void => {
  const c = minimatchCompile(pattern, matchBase)
  const name = matchBase ? "minimatch matchBase" : "minimatch"
  t.eqStr(`${name} ${pattern}`, c.isErr() ? c.error : matched(c.value, paths()), expected)
}

const viable = (t: Suite, pattern: string, prefix: string, expected: boolean): void => {
  const c = globCompile(pattern)
  t.eqBool(`viable ${pattern} under ${prefix}`, c.isOk() && c.value.viable(prefix), expected)
}

export const main = (): i32 => {
  const t = new Suite("std_glob")

  fast(t, "*.ts", "a.ts b.ts .a.ts")
  fast(t, "**/*.ts", "a.ts b.ts .a.ts src/a.ts src/lib/b.ts src/.x/c.ts")
  fast(t, "src/**", "src/a.ts src/lib/b.ts src/.x/c.ts")
  fast(t, "?.ts", "a.ts b.ts")
  fast(t, "[a-b].[jt]s", "a.ts b.ts a.js")
  fast(t, "[!a].ts", "b.ts")
  fast(t, "{a,src/{a,lib/b}}.ts", "a.ts src/a.ts src/lib/b.ts")
  fast(t, "v{1..9}", "v1 v2")
  fast(t, "!(a).ts", "b.ts .a.ts")
  fast(t, "@(a|b).ts", "a.ts b.ts")
  fast(t, "a\\*b", "a*b")
  fast(t, "", "glob: the pattern is empty")

  mini(t, "*.ts", false, "a.ts b.ts")
  mini(t, "*.ts", true, "a.ts b.ts src/a.ts src/lib/b.ts src/.x/c.ts")
  mini(t, "**/*.ts", false, "a.ts b.ts src/a.ts src/lib/b.ts")
  mini(t, "!*.ts", false, ".a.ts a.js src/a.ts src/lib/b.ts src/.x/c.ts v1 v2 v10 a*b")
  mini(t, "v{1..10}", false, "v1 v2 v10")
  mini(t, "[{1..3}]", false, "glob: a number range inside [...] is not supported")
  mini(t, "#a.ts", false, "")

  viable(t, "src/*/b.ts", "src/", true)
  viable(t, "src/*/b.ts", "src/lib/", true)
  viable(t, "src/*/b.ts", "docs/", false)
  viable(t, "src/*/b.ts", "src/lib/deep/", false)
  // `matchBase` finds the last segment under any directory.
  const base = minimatchCompile("*.ts", true)
  t.ok("viable matchBase *.ts under src/", base.isOk() && base.value.viable("src/"))

  const none = globExpand([], ".")
  t.ok("no pattern reaches no file", none.isOk() && none.value.length === 0)
  const empty = globExpand([""], ".")
  t.eqStr("an empty pattern is refused by a walk", empty.isErr() ? empty.error : "", "glob: the pattern is empty")

  return t.done()
}
