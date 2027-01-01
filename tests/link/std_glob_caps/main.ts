// `nish/glob` reaches what it says it does, and the report says so with the
// chain: compiling a pattern and matching a path is pure, in both dialects, and
// expanding patterns is `fs.read` and nothing else. The expansion here names no
// existing directory, so the program finds nothing on any machine.
import { globCompile, globExpand, minimatchCompile } from "nish/glob"

/** Compiles and matches in both dialects. */
export const matching = (): boolean => {
  const fast = globCompile("src/**/*.ts")
  const mini = minimatchCompile("*.ts", true)
  return fast.isOk() && fast.value.matches("src/a/b.ts") && mini.isOk() && mini.value.matches("src/a/b.ts")
}

/** Walks for files. */
export const expanding = (): boolean => globExpand(["no-such-directory/**/*.ts"], ".").isOk()

export const main = (): number => (matching() && expanding() ? 0 : 1)
