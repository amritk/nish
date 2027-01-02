// The compiler's root with one module of std/ edited, for the checks that a painter with a
// line of it changed fails. It imports nothing of tests/gfx/checks/: what tests/suite/gfx.js
// loads is read by CI's `scope` job, whose checkout holds no runtime/.
import fs from "node:fs"
import path from "node:path"

/** Each module of std/, as the list of them that the compiler prints names it. */
const stdModules = (root) =>
  (
    /stdModuleNames = \(\): string =>\s*"([^"]+)"/.exec(
      fs.readFileSync(path.join(root, "src/checker/std-modules.ts"), "utf8")
    )?.[1] ?? ""
  )
    .split(", ")
    .map((name) => `std/${name}.ts`)

/**
 * A root for the compiler in `to`: this checkout's, with `file` of std/ edited. Says why not,
 * or "".
 * The other modules are hard links, found by the compiler's own list of them: a copy or a
 * listing of std/ would read what no row of tests/section-reads.json names for the section,
 * which tests/suite/std-reads.js fails, and asking git would have the recorder take the
 * section to list the whole checkout. What a module has for another target is not there.
 */
export const mutate = (root, nish, to, { file, edits }) => {
  let text = fs.readFileSync(path.join(root, file), "utf8")
  for (const [was, now] of edits) {
    if (text.split(was).length !== 2) {
      return `${JSON.stringify(was)} is not in ${file} exactly once`
    }
    text = text.replace(was, () => now)
  }
  fs.mkdirSync(path.join(to, "build"), { recursive: true })
  for (const name of stdModules(root)) {
    fs.mkdirSync(path.dirname(path.join(to, name)), { recursive: true })
    fs.linkSync(path.join(root, name), path.join(to, name))
  }
  fs.unlinkSync(path.join(to, file))
  fs.writeFileSync(path.join(to, file), text)
  // The compiler looks for std/ and runtime/ from where its own file is.
  fs.copyFileSync(fs.realpathSync(nish), path.join(to, "build/nish"))
  for (const name of ["runtime", "scripts", "package.json"]) {
    fs.symlinkSync(path.join(root, name), path.join(to, name))
  }
  return ""
}
