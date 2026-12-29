#!/usr/bin/env node
/**
 * Print the link programs whose result could differ between two checkouts.
 *
 *   node scripts/output-moved.mjs --base <tree> --base-compiler <path>
 *       [--tree <tree>] [--compiler <path>] [--links <a,b>] [--jobs <n>] [--json]
 *
 * The list is comma-separated, on one line, as `node tests/run.js --links` takes
 * it. It is every program of `tests/link` in `--tree` (this checkout) whose key in
 * `tests/output-key.js` is not the one it has in `--base`, and every one that
 * has no key in either: a new program, a refusal, one the key cannot vouch for.
 * A program that is not on it would build and run in `--tree` as it did in
 * `--base`, so a pass there holds here. A program that is gone from `--tree`
 * is not listed, since there is nothing to run. When nothing moved the line is
 * empty, and there is nothing to pass on: `node tests/run.js --links ""` exits 2.
 *
 * `--compiler` is `build/nish-test` of `--tree`, the compiler `tests/run.js`
 * builds, and each compiler has to be in the `build/` of its own tree.
 * `--links` looks at those programs only. A name `--tree` has no program for is
 * an error, and so is a list with no name in it, as both are to `tests/run.js`.
 *
 * `--json` prints an object in its place: `programs` is how many were looked
 * at, `keyed` how many had a key on both sides, and `moved` has an entry for
 * each program listed, whose `because` is `output` (the compiler answers
 * something else), `link` (only what surrounds its answer moved), or `no key`,
 * and whose `detail` names the inputs or gives the reason.
 *
 * Both sides are made on this machine with its one toolchain, so a change of
 * toolchain moves nothing here. Whoever reads the list has to run everything
 * for one.
 */
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { parseArgs } from "node:util"
import { Tree, outputKey } from "../tests/output-key.js"
import { defaultJobs, jobsFrom, pool } from "../tests/pool.js"

/** The programs of a checkout: each directory of `tests/link` with a `main.ts`. */
const programsOf = (tree) =>
  fs
    .readdirSync(path.join(tree.top, "tests", "link"))
    .filter((name) => tree.has(`tests/link/${name}/main.ts`))
    .sort()

/**
 * How a program's key moved, or null when it did not.
 *
 * @param {Awaited<ReturnType<typeof outputKey>>} was its key in the base tree
 * @param {Awaited<ReturnType<typeof outputKey>>} now its key in this one
 * @returns {{because: "output" | "link" | "no key", detail: string} | null}
 */
export const movedBy = (was, now) => {
  if (now.refusal !== null || was.refusal !== null) {
    return { because: "no key", detail: now.refusal ?? `in the base: ${was.refusal}` }
  }
  const inputs = [...new Set([...Object.keys(was.inputs), ...Object.keys(now.inputs)])].filter(
    (input) => was.inputs[input] !== now.inputs[input]
  )
  if (was.output !== now.output) {
    return { because: "output", detail: ["the compiler's output", ...inputs].join(", ") }
  }
  return was.link === now.link ? null : { because: "link", detail: inputs.join(", ") }
}

/**
 * The programs that moved between two checkouts.
 *
 * @param {{tree: string, compiler: string}} base
 * @param {{tree: string, compiler: string}} head
 * @param {{links?: string[], jobs?: number}} [options]
 */
export const outputMoved = async (base, head, { links, jobs = defaultJobs() } = {}) => {
  const was = new Tree(base.tree)
  const now = new Tree(head.tree)
  const all = programsOf(now)
  const unknown = (links ?? []).filter((name) => !all.includes(name))
  if (unknown.length > 0) {
    throw new Error(`--links: no such name: ${unknown.join(", ")}`)
  }
  const names = all.filter((name) => links === undefined || links.includes(name))
  const moves = await pool(names, jobs, async (name) => {
    const key = await outputKey(now, head.compiler, name)
    // Without a key here it runs whatever the base says, so the base is not asked.
    if (key.refusal !== null) {
      return { name, because: "no key", detail: key.refusal }
    }
    const move = movedBy(await outputKey(was, base.compiler, name), key)
    return move === null ? null : { name, ...move }
  })
  const moved = moves.filter((m) => m !== null)
  return {
    programs: names.length,
    keyed: names.length - moved.filter((m) => m.because === "no key").length,
    moved,
  }
}

const main = async () => {
  const { values } = parseArgs({
    options: {
      base: { type: "string" },
      "base-compiler": { type: "string" },
      tree: { type: "string", default: path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..") },
      compiler: { type: "string" },
      links: { type: "string" },
      jobs: { type: "string" },
      json: { type: "boolean", default: false },
    },
  })
  if (values.base === undefined || values["base-compiler"] === undefined) {
    throw new Error("--base <tree> and --base-compiler <path> are both needed")
  }
  const links = values.links?.split(",").filter((n) => n !== "")
  if (links?.length === 0) {
    throw new Error("--links names no program")
  }
  const answer = await outputMoved(
    { tree: values.base, compiler: values["base-compiler"] },
    { tree: values.tree, compiler: values.compiler ?? path.join(values.tree, "build", "nish-test") },
    {
      links,
      jobs: jobsFrom(["--jobs", values.jobs]),
    }
  )
  process.stdout.write(
    values.json ? `${JSON.stringify(answer, null, 2)}\n` : `${answer.moved.map((m) => m.name).join(",")}\n`
  )
}

if (process.argv[1] !== undefined && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    await main()
  } catch (error) {
    process.stderr.write(`output-moved: ${error.message}\n`)
    process.exitCode = 2
  }
}
