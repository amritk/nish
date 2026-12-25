/**
 * `llvm-as` and `opt -passes=verify` over the modules the tests/link programs
 * emit, each distinct module once a run.
 *
 *   import { moduleChecks, openVerifier } from "./verify-memo.js"
 *   const verifier = openVerifier({ run, llvmAs: true, opt: true })
 *   const verdict = await verifier.verify("build/test/link/net_http1/text.ll")
 *   for (const [label, ok, detail] of moduleChecks("net_http1", "text.ll", verdict)) check(label, ok, detail)
 *
 * Two programs that import the same `std/` module mostly emit the same bytes
 * for it, and both tools read a module alone, so the second program's answer
 * is the first one's. A run is kept by the tool, its flags and the SHA-256 of
 * the file, never by its path, and only in memory: a program is still checked
 * by name for every module it emits, whether or not its bytes were seen before.
 *
 * Only a success is kept. A refusal's message names the file it read, so each
 * program that emits a refused module runs the tool on its own copy.
 */
import crypto from "node:crypto"
import fs from "node:fs"

/**
 * @param {object} options
 * @param {(cmd: string, args: string[], opts: object) => Promise<{ status: number | null, stderr: string }>} options.run
 *   how a tool is started: `run` of tests/pool.js, which never rejects
 * @param {boolean} options.llvmAs whether there is an `llvm-as` to run
 * @param {boolean} options.opt whether there is an `opt` to run
 */
export const openVerifier = ({ run, llvmAs, opt }) => {
  // The promise, not its result, so programs checked side by side share a run.
  const kept = new Map()

  const runOnce = async (tool, flags, file, digest) => {
    const start = () => run(tool, [...flags, file], { encoding: "utf8" })
    const key = JSON.stringify([tool, flags, digest])
    const earlier = kept.get(key)
    if (earlier !== undefined) {
      const result = await earlier
      return result.status === 0 ? result : start()
    }
    const first = start()
    kept.set(key, first)
    const result = await first
    if (result.status !== 0) {
      kept.delete(key)
    }
    return result
  }

  return {
    /** Each tool's result on the module in `file`, null for a tool there is none of. */
    verify: async (file) => {
      const digest = crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex")
      return {
        as: llvmAs ? await runOnce("llvm-as", ["-o", "/dev/null"], file, digest) : null,
        // The verifier reads what llvm-as does not: a load's alignment against
        // the datalayout the module declares.
        opt: opt ? await runOnce("opt", ["-passes=verify", "-disable-output"], file, digest) : null,
      }
    },
  }
}

/** The checks program `name` makes of its module `file`: `[label, ok, detail]` for each tool that ran. */
export const moduleChecks = (name, file, verdict) =>
  [
    ["llvm-as accepts", verdict.as],
    ["opt -passes=verify accepts", verdict.opt],
  ]
    .filter(([, result]) => result !== null)
    .map(([claim, result]) => [`link/${name}: ${claim} ${file}`, result.status === 0, result.stderr])
