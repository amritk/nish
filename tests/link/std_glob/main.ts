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

/** One row over paths of its own, for what the shared ones do not show. */
const own = (t: Suite, dialect: string, pattern: string, candidates: string[], expected: string): void => {
  const c = dialect === "fast" ? globCompile(pattern) : minimatchCompile(pattern, false)
  t.eqStr(`${dialect} ${pattern} over its own paths`, c.isErr() ? c.error : matched(c.value, candidates), expected)
}

const viable = (t: Suite, pattern: string, prefix: string, expected: boolean): void => {
  const c = globCompile(pattern)
  t.eqBool(`viable ${pattern} under ${prefix}`, c.isOk() && c.value.viable(prefix), expected)
}

const viableMini = (t: Suite, pattern: string, prefix: string, expected: boolean): void => {
  const c = minimatchCompile(pattern, false)
  t.eqBool(`minimatch viable ${pattern} under ${prefix}`, c.isOk() && c.value.viable(prefix), expected)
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

  // Two characters whose UTF-16 units share a low byte, for the run under Node.
  own(t, "fast", "š", ["š", "ṡ"], "š")
  own(t, "minimatch", "[à-š]", ["ē", "ṡ"], "ē")

  // Two characters whose units are the bytes of one: `é` is c3 a9 in UTF-8.
  own(t, "fast", "Ã©", ["Ã©", "ÃƩ", "é"], "Ã©")
  own(t, "fast", "?", ["Ã©", "é"], "é")
  own(t, "fast", "??", ["Ã©", "é"], "Ã©")
  own(t, "minimatch", "?", ["Ã©", "é"], "é")
  own(t, "minimatch", "[Ã]©", ["Ã©", "é"], "Ã©")

  // Where a package writes a regular expression that means something else: the
  // module header lists each. `tests/glob/check.js` has the ones that a run
  // under Node answers otherwise.
  own(t, "fast", "\\s", ["s", " "], "s")
  own(t, "fast", "\\x41", ["x41", "A"], "x41")
  own(t, "minimatch", "?)", ["b)", ")b"], "b)")
  own(t, "minimatch", "?]", ["b]", "]b"], "b]")
  own(t, "minimatch", "*[", ["b[", "[b"], "b[")
  own(t, "minimatch", "[ab][", ["a[", "a"], "a[")
  own(t, "minimatch", "[*", ["[", "[b"], "[ [b")
  own(t, "minimatch", "\ta ", ["a"], "a")
  own(t, "minimatch", "\u00a0a", ["a", "\u00a0a"], "\u00a0a")

  viable(t, "src/*/b.ts", "src/", true)
  viable(t, "src/*/b.ts", "src/lib/", true)
  viable(t, "src/*/b.ts", "docs/", false)
  viable(t, "src/*/b.ts", "src/lib/deep/", false)
  // `matchBase` finds the last segment under any directory.
  const base = minimatchCompile("*.ts", true)
  t.ok("viable matchBase *.ts under src/", base.isOk() && base.value.viable("src/"))
  // A number range is read ahead of the walk, so a prefix that ends before one
  // must leave it open.
  viableMini(t, "a/{1..3}/b", "a/", true)
  viableMini(t, "a/{1..3}/b", "a/2/", true)
  viableMini(t, "a/{1..3}/b", "a/4/", false)
  viableMini(t, "a/{1..3}/b", "b/", false)
  viableMini(t, "a/{1..3}", "a/", true)
  viableMini(t, "**/{1..3}/b", "x/y/", true)

  const none = globExpand([], ".")
  t.ok("no pattern reaches no file", none.isOk() && none.value.length === 0)
  const empty = globExpand([""], ".")
  t.eqStr("an empty pattern is refused by a walk", empty.isErr() ? empty.error : "", "glob: the pattern is empty")

  return t.done()
}
