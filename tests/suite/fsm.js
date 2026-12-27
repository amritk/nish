/**
 * The machine of std/fsm.ts: what a step of it calls, in the IR of
 * tests/link/std_fsm, and what it answers for a table past `i32`.
 */
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { NISH, buildDir, check, dealtHere, root, shown, spawnNish } from "./harness.js"

/** The methods std/fsm.ts says allocate nothing. */
const FSM_QUIET = ["step", "next", "effect", "can", "validEventsMask"]

export const stdFsmSections = () => {
  // --- WP100 S2: a step of the machine allocates nothing ---
  // `nish/fsm` promises that asking a machine anything allocates nothing. A
  // `step` that answered an object in place of a packed `u32` would still give
  // the right moves, so only the IR tells the two apart. Every method is read
  // in the instantiation `std_fsm` calls, before inlining, and may call only
  // LLVM's intrinsics: an allocation hides as easily in `nish_array_grow` or
  // in a helper as in `nish_alloc_struct`. `fsmBuild` must allocate its tables,
  // so it shows that the pattern finds a call where there is one.
  if (dealtHere("stdFsm")) {
    for (const mode of ["i32", "f64"]) {
      const dir = path.join(buildDir, `std_fsm.allocations.${mode}`)
      fs.mkdirSync(dir, { recursive: true })
      const built = spawnNish(
        [path.join("tests", "link", "std_fsm", "main.ts"), "--number-mode", mode, "-o", `${dir}/`],
        { cwd: root, encoding: "utf8", timeout: 120000 }
      )
      const ir = built.status === 0 ? fs.readFileSync(path.join(dir, "fsm.ll"), "utf8") : ""
      const bodies = [...ir.matchAll(/^define [^@\n]*@("[^"]+"|[\w$.]+)\([^\n]*\{\n[\s\S]*?^\}/gm)].map(
        (m) => ({ name: m[1].replaceAll('"', ""), text: m[0] })
      )
      const calls = (named) =>
        bodies
          .filter((body) => named.test(body.name))
          .map((body) =>
            [...body.text.matchAll(/\b(?:call|invoke) [^\n]*/g)]
              .map((m) => m[0])
              .filter((call) => !/^call [^@]*@llvm\./.test(call))
          )
      for (const method of FSM_QUIET) {
        const found = calls(new RegExp(`Machine.*\\b${method}$`))
        check(
          `std_fsm: Machine.${method} allocates nothing (${mode})`,
          found.length === 1 && found[0].length === 0,
          built.status === 0 ? `${found.length} bodies: ${found.flat().join("\n")}` : shown(built)
        )
      }
      const build = calls(/fsmBuild/)
      check(
        `std_fsm: fsmBuild allocates, so the pattern finds a call (${mode})`,
        build.length === 1 && build[0].some((call) => call.includes("@nish_alloc")),
        built.status === 0 ? `${build.length} bodies` : shown(built)
      )
    }
    // 50,000 states by 50,000 events is a table past `i32`. Sized or indexed in
    // `i32`, it is an overflow site, so the compiler refuses the program and the
    // caller never sees `TooLarge`. The enum is written here because a fixture
    // of it would be 300 KiB.
    const wide = `import { FsmBuildError, FsmRule, fsmBuild } from "nish/fsm"
enum Wide { ${Array.from({ length: 50000 }, (_, i) => `W${i}`).join(", ")} }
enum Out { None }
export const main = (): i32 => {
  const rules: FsmRule<Wide, Wide, Out>[] = [{ from: Wide.W0, event: Wide.W1, to: Wide.W2, effect: Out.None }]
  const built = fsmBuild(rules, Wide.W0, true)
  if (built.ok) {
    const machine = built.value
    return machine.can(Wide.W0, Wide.W1) && machine.step(Wide.W0, Wide.W1).ok ? 1 : 2
  }
  return built.error === FsmBuildError.TooLarge ? 0 : 3
}
`
    for (const mode of ["i32", "f64"]) {
      const dir = path.join(buildDir, `std_fsm.wide.${mode}`)
      fs.mkdirSync(dir, { recursive: true })
      const source = path.join(dir, "main.ts")
      const exe = path.join(dir, "main")
      fs.writeFileSync(source, wide)
      // strict: `--allow-panics` would let the overflow site through.
      const built = spawnSync(NISH, [source, "--number-mode", mode, "--link", exe], {
        cwd: root,
        encoding: "utf8",
        timeout: 120000,
      })
      const ran = built.status === 0 ? spawnSync(exe, { encoding: "utf8", timeout: 120000 }) : built
      check(
        `std_fsm: a table past i32 is TooLarge, not a compile error (${mode})`,
        ran.status === 0,
        shown(ran).slice(0, 2000)
      )
    }
  }
}
