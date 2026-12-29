/**
 * What `node tests/run.js link-results` asks of `scripts/shard-costs.mjs`: the
 * table of a run whose `quick` job ran some of the dealt sections, over logs
 * written here from the recognizers the script finds those sections by.
 */
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"

/** A check name `source`, the text of one of the script's regular expressions, matches. */
const nameFor = (source) => {
  let text = source.replace(/^\^/, "").replace(/\$$/, "")
  text = text.replace(/\(\?!(?:[^()]|\([^()]*\))*\)/g, "").replaceAll("\\w", "a")
  for (let last = ""; last !== text; ) {
    last = text
    text = text.replace(/\(([^()|]*)(?:\|[^()]*)?\)(\??)/, (_, first, optional) => (optional ? "" : first))
  }
  const name = text
    .replace(/\[(.)[^\]]*\]/g, "$1")
    .replace(/([^\\])\+/g, "$1")
    .replace(/\\(.)/g, "$1")
  if (!new RegExp(source).test(name)) {
    throw new Error(`no name made for /${source}/: ${name}`)
  }
  return name
}

/** The regular expressions in `text`, each as its source. */
const regexesIn = (text) =>
  [...text.matchAll(/^ {2}(?:(\w+): )?\/(\^.*)\/,$/gm)].map(([, key, source]) => ({ key, source }))

/** A log of `[seconds, line]` pairs, each at that many seconds from the start. */
const logOf = (lines) => lines.map(([at, line]) => `${new Date(at * 1000).toISOString()} ${line}\n`).join("")

/**
 * What is wrong with the table `shard-costs.mjs` measures from a run whose
 * shards leave every section to the `quick` job, and with what it refuses.
 *
 * @param {string} root the repository
 * @param {Record<string, {name: string}>} dealt `DEALT_SECTIONS`
 * @returns {string[]} one line per failure
 */
export const quickCostFailures = (root, dealt) => {
  const wrong = []
  const script = path.join(root, "scripts", "shard-costs.mjs")
  const text = fs.readFileSync(script, "utf8")
  const [, table] = /^const RECOGNIZERS = \{\n([\s\S]*?)^\}/m.exec(text)
  const [, own] = /^const SHARD_ONE_STARTS = \[\n([\s\S]*?)^\]/m.exec(text)
  const sections = regexesIn(table)
  // A shard 1 whose `ci-scope` went to the `quick` job starts at the last of the first name's choices.
  const starts = regexesIn(own).map(({ source }, i) => (i === 0 ? "class-private: x" : nameFor(source)))
  const shard = [
    [0, "PASS  native run limit: x"],
    [10, "PASS  link/one: compiles"],
    [14, "PASS  link/one: runs"],
    ...Object.values(dealt).map(({ name }) => [14, `DELEGATED  ${name} -- proved by the quick job`]),
    ...starts.map((name, i) => [20 + i, `PASS  ${name}`]),
    [60, "9 passed, 0 failed."],
  ]
  // Each section prints two checks, 3 and then 4 seconds after the one before.
  const checks = sections.flatMap(({ key, source }, i) => [
    [i * 7 + 3, `PASS  ${nameFor(source)}`, key],
    [i * 7 + 7, `PASS  ${nameFor(source)}`, key],
  ])
  const end = sections.length * 7
  const quick = [
    [0, "##[group]Run node tests/run.js"],
    ...checks,
    [end, `PASS  ${nameFor(regexesIn(own)[0].source)}`],
    [end + 90, "9 passed, 0 failed."],
  ]
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nish-costs-"))
  const run = (shardLines, quickLines) => {
    fs.rmSync(dir, { recursive: true, force: true })
    fs.mkdirSync(dir)
    fs.writeFileSync(path.join(dir, "1_test (ubuntu-latest, shard 1_1).txt"), logOf(shardLines))
    if (quickLines !== null) {
      fs.writeFileSync(path.join(dir, "2_quick.txt"), logOf(quickLines))
    }
    // The script wants three runs, and one run three times measures as that run.
    return spawnSync(process.execPath, [script, dir, dir, dir], { encoding: "utf8", timeout: 60_000 })
  }
  const measured = run(shard, quick)
  if (measured.status === 0) {
    const costs = JSON.parse(measured.stdout)
    // The last one ends where `ci-scope` starts, 90 seconds before the job's summary line.
    for (const key of ["cSymbols", "diagnostics", "licences", "performance", sections.at(-1).key]) {
      if (costs[key] !== 7) {
        wrong.push(`${key}: ${costs[key]} s, not the 7 the quick job's log gives it`)
      }
    }
    if (costs.shardOne !== 46 || costs.link.one !== 14) {
      wrong.push(`shard 1's own: ${costs.shardOne} s, and link/one ${costs.link.one} s, not 46 and 14`)
    }
  } else {
    wrong.push(`a run with a quick job: exit ${measured.status}\n${measured.stderr}`)
  }
  const without = (key) => quick.filter((line) => line[2] !== key)
  const refusals = {
    "no quick log": [shard, null, "and there is no quick job's log"],
    "a section missing from it": [
      shard,
      without("licences"),
      "every shard leaves licences to the quick job, which prints nothing",
    ],
    "a red one": [
      shard,
      [...quick.slice(0, -1), [end + 90, "8 passed, 1 failed."]],
      "the quick job reports 1 failed; measure green runs only",
    ],
    "one that was cut short": [shard, quick.slice(0, -1), "the quick job has no summary line"],
    "programs built in shared ones": [
      [...shard.slice(0, 1), [9, "link groups: 6 test(s) in 1 shared program(s)"], ...shard.slice(1)],
      quick,
      "built 6 link program(s) in shared ones",
    ],
  }
  for (const [name, [shardLines, quickLines, says]] of Object.entries(refusals)) {
    const refused = run(shardLines, quickLines)
    if (refused.status !== 1 || !refused.stderr.includes(says)) {
      wrong.push(`${name}: exit ${refused.status}\n${refused.stderr}`)
    }
  }
  fs.rmSync(dir, { recursive: true, force: true })
  return wrong
}
