/**
 * Link tests that share a program (`--share`, tests/link-groups.js): the build
 * of each shared program and the run of each test in it, and the section that
 * holds the rules to what they promise.
 */
import path from "node:path"
import { pool } from "../pool.js"
import { LINK_JOBS, buildSharedProgram, runInSharedProgram } from "./harness.js"

/**
 * Build the shared programs of a run that may share `names`, and answer how to
 * run each test in them.
 *
 * Every program is built before the first test runs, so that no test waits in
 * the pool for a build it does not make.
 *
 * A failure in a shared program is never the last word on a test: `run` then
 * builds it alone, with `alone`, and that is the result it reports. When alone
 * it passes, the shared program changed what it does, which is a failure of its
 * own with both outputs in it. A program that does not build fails once, under
 * its own name, and each of its tests is built alone.
 *
 * @param {object} options
 * @param {ReturnType<typeof import("../link-groups.js").openLinkGroups>} options.rules
 * @param {Record<string, string[]>} options.groups
 * @param {Set<string>} options.names
 * @param {string} options.testDir where the tests are, as `rules` was opened on
 * @param {string} options.outDir where the shared programs go
 * @param {(name: string) => Promise<{ steps: object[] }>} options.alone
 */
export const openSharing = async ({ rules, groups, names, testDir, outDir, alone }) => {
  const homes = new Map()
  const programs = await pool(rules.plan(groups, names), LINK_JOBS, async ({ group, members }) => {
    const entry = rules.writeProgram(path.join(outDir, group), members)
    const { steps, exe } = await buildSharedProgram(`shared-${group}`, entry)
    if (exe !== null) {
      for (const name of members) {
        homes.set(name, { group, exe })
      }
    }
    return { steps }
  })
  const run = async (name) => {
    const { group, exe } = homes.get(name)
    const shared = await runInSharedProgram(name, path.join(testDir, name), exe)
    const wrong = shared.steps.filter((step) => !step.ok)
    if (wrong.length === 0) {
      return shared
    }
    const confirmed = await alone(name)
    const steps = [
      { kind: "log", text: `link/${name}: failed in shared-${group}, so these are its checks built alone` },
      ...confirmed.steps,
    ]
    if (confirmed.steps.every((step) => step.kind !== "check" || step.ok)) {
      steps.push({
        kind: "check",
        label: `link/${name}: passes in shared-${group} as it does built alone`,
        ok: false,
        detail: [
          "built alone, it prints what is expected; in the shared program:",
          ...wrong.map(({ label, detail }) => `${label}\n${detail}`),
        ].join("\n"),
      })
    }
    return { ...confirmed, steps }
  }
  return { programs, tests: homes.size, has: (name) => homes.has(name), run }
}
