/**
 * Cases for how `scripts/ci-scope.mjs` runs only the link programs that moved
 * (docs/wp10-ci.md, "Only the link programs that moved"): when the `moved` job
 * compares, what it deals from the comparison, and how ci.yml takes the answer
 * or does without one. They take the module and the text of ci.yml as
 * arguments, so a copy with one rule removed can be held against them.
 */
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { readGroups, SHARE_MIN } from "../link-groups.js"
import { small } from "./related.js"

/** The files a key cannot answer for: one path per pattern of the list. */
const JUDGES = [
  ...[".github/workflows/ci.yml", ".github/actions/apt-install/action.yml", "package-lock.json"],
  ...["scripts/build.sh", "scripts/fetch-seed.sh", "scripts/output-moved.mjs", "tests/link-groups.js"],
  ...["tests/link-results.js", "tests/output-key.js", "tests/suite/harness.js", "tests/suite/link.js"],
]

const asFiles = (names) => names.map((name) => ({ path: name, status: "modified" }))
const shard = (args, words = "") => ({ args, words, needs: [] })
const because = (reason, ...names) => names.map((name) => ({ name, because: reason }))

/**
 * What is wrong with when the comparison runs: for a change that can move a
 * link program, and never for one its keys cannot judge.
 *
 * @param {typeof import("../../scripts/ci-scope.mjs")} ciScope the module
 * @param {ReturnType<typeof ciScope.readTree>} tree the repository
 * @returns {string[]} one line per failure
 */
export const compareFailures = (ciScope, tree) => {
  const asked = (files, over = {}) =>
    ciScope.decide({ event: "pull_request", files: asFiles(files), jobs: ["test"], tree, ...over })
  const wrong = []
  const table = [
    ["a compiler source", ["src/compile.ts"], {}, true],
    ["a library module", ["std/sha256.ts"], {}, true],
    ["a runtime unit", ["runtime/runtime-text.c"], {}, true],
    ["a link program", [`tests/link/${[...tree.links][0]}/main.ts`], {}, true],
    ["a deleted module nothing imports", ["std/no_such_module.ts"], {}, true],
    ["a file no program is compiled from that runs everything", ["tests/pool.js"], {}, true],
    ["an example a program imports", ["examples/relay/frame.ts"], {}, true],
    ["a page", ["docs/unread.md"], {}, false],
    ["the ci:full label", ["src/compile.ts"], { labels: ["ci:full"] }, false],
    ["the Release PR", ["src/compile.ts"], { head: "release/next" }, false],
    ["a file list GitHub cut short", ["src/compile.ts"], { truncated: true }, false],
    ["ci.yml edits of unknown jobs", [".github/workflows/ci.yml"], { jobs: null }, false],
  ]
  for (const [name, files, over, want] of table) {
    const { compare } = asked(files, over)
    if (compare !== want) {
      wrong.push(`${name}: compare is ${compare}`)
    }
  }
  // Beside a source, so that only the judge keeps the comparison away.
  for (const judge of JUDGES) {
    const { compare, suite } = asked([judge, "std/sha256.ts"])
    const every = suite.everything !== null || suite.links.length === tree.links.size
    if (compare || !every) {
      wrong.push(
        `${judge}: compare is ${compare}, ${every ? "every program" : `${suite.links.length} programs`}`
      )
    }
    const alone = asked([judge]).suite
    if (alone.everything === null && alone.links.length !== tree.links.size) {
      wrong.push(`${judge} alone: ${alone.links.length} of ${tree.links.size} programs`)
    }
  }
  return wrong
}

/** Over `small`: the plan, what moved, and the plan, the files and the names left out of it. */
const DEALS = {
  "a moved program scope did not choose runs": [
    { s1: shard("--sections alpha --links pair") },
    because("output", "solo"),
    { s1: "--sections alpha --links @build/moved/links-1.txt" },
    { "links-1.txt": "solo" },
    "",
  ],
  "with no key, only a program scope chose": [
    { s1: shard("--links pair") },
    because("no key", "pair", "solo"),
    { s1: "--links @build/moved/links-1.txt" },
    { "links-1.txt": "pair" },
    "solo",
  ],
  "nothing moved: the sections alone, with no list of programs": [
    { s1: shard("--sections alpha --links pair,solo") },
    [],
    { s1: "--sections alpha" },
    {},
    "",
  ],
  "nothing moved and nothing else chosen: no shard": [{ s1: shard("--links pair,solo") }, [], {}, {}, ""],
  "a shard's sections, cases and filters keep its number, and a shard of programs alone goes": [
    { s1: shard("--links pair"), s2: shard("--sections beta --cases one"), s3: shard("", "gfx") },
    because("output", "pair"),
    {
      s2: "--sections beta --cases @build/moved/cases-2.txt --links @build/moved/links-2.txt",
      s3: "",
    },
    { "cases-2.txt": "one", "links-2.txt": "pair" },
    "",
  ],
  "a group whose link inputs moved stays on one shard, and only it is shared": [
    { s1: shard("--sections alpha"), s2: shard("--sections beta") },
    [...because("link", "pair", "solo"), ...because("output", "json_text")],
    {
      s1: "--sections alpha --links @build/moved/links-1.txt --share @build/moved/share-1.txt",
      s2: "--sections beta --links @build/moved/links-2.txt",
    },
    { "links-1.txt": "pair solo", "share-1.txt": "pair solo", "links-2.txt": "json_text" },
    "",
  ],
}

/**
 * What is wrong with what is dealt from a comparison.
 *
 * @param {typeof import("../../scripts/ci-scope.mjs")} ciScope the module
 * @param {ReturnType<typeof ciScope.readTree>} tree the repository
 * @returns {string[]} one line per failure
 */
export const dealFailures = (ciScope, tree) => {
  const wrong = []
  const expect = (name, got, want) => {
    if (JSON.stringify(got) !== JSON.stringify(want)) {
      wrong.push(`${name}: ${JSON.stringify(got)}, not ${JSON.stringify(want)}`)
    }
  }
  // Shards with room, so what a case deals beside a section is not split off for its size.
  const roomy = { ...small, costs: { ...small.costs, shardOne: 1800 } }
  const from = { tree: roomy, quick: [], lanes: {}, groups: { g: ["pair", "solo", "json_text"] }, least: 2 }
  for (const [name, [plan, moved, args, files, left]] of Object.entries(DEALS)) {
    const got = ciScope.dealMoved(plan, moved, from)
    expect(
      name,
      {
        args: Object.fromEntries(Object.entries(got.plan).map(([key, s]) => [key, s.args])),
        files: Object.fromEntries(Object.entries(got.files).map(([key, list]) => [key, list.join(" ")])),
        left: got.left.join(" "),
        shards: got.shards,
      },
      { args, files, left, shards: Object.keys(args).map((key) => Number(key.slice(1))) }
    )
  }
  try {
    ciScope.dealMoved({ s1: shard("--links pair") }, because("output", "pear"), from)
    wrong.push("a name that is no link program is dealt")
  } catch (err) {
    if (!err.message.includes("pear, which is no link program")) {
      wrong.push(`a name that is no link program: ${err.message}`)
    }
  }

  // The whole suite of this repository, whose `--shard` arguments would run every program.
  const plan = Object.fromEntries(
    Array.from({ length: 9 }, (_, i) => [`s${i + 1}`, shard(`--shard ${i + 1}/9`)])
  )
  const real = { tree, quick: ciScope.QUICK, lanes: {}, groups: readGroups(), least: SHARE_MIN }
  const names = [...tree.links]
  const [first, second] = names
  const whole = {
    "nothing moved": [],
    "two programs, one with no key": [...because("output", first), ...because("no key", second)],
    "every program": because("link", ...names),
  }
  const count = {}
  for (const [name, moved] of Object.entries(whole)) {
    const got = ciScope.dealMoved(plan, moved, real)
    count[name] = got.shards.length
    const listed = (flag) =>
      Object.values(got.plan).flatMap(({ args }) => {
        const words = args.split(" ")
        const at = words.indexOf(flag)
        return at < 0 ? [] : words[at + 1].split(",")
      })
    const dealt = Object.entries(got.files).flatMap(([file, l]) => (file.startsWith("links-") ? l : []))
    expect(`${name}, whole suite: the programs`, dealt.sort(), moved.map((m) => m.name).sort())
    expect(
      `${name}, whole suite: the sections`,
      listed("--sections").sort(),
      tree.sections.filter((key) => !ciScope.QUICK.includes(key)).sort()
    )
    expect(`${name}, whole suite: the cases`, listed("--cases"), ["*"])
    for (const [need, { sections, shard: at }] of Object.entries(ciScope.NEEDS)) {
      const strays = sections.filter(
        (key) =>
          !ciScope.QUICK.includes(key) &&
          !` ${got.plan[`s${at}`]?.args ?? ""} `
            .match(/--sections (\S+)/)?.[1]
            .split(",")
            .includes(key)
      )
      if (strays.length > 0) {
        wrong.push(`${name}, whole suite: ${strays} left shard ${at}, whose steps go by ${need}`)
      }
    }
    if (got.shards.length > 9 || JSON.stringify(got.plan).length > 90_000) {
      wrong.push(
        `${name}, whole suite: ${got.shards.length} shards, ${JSON.stringify(got.plan).length} characters`
      )
    }
  }
  if (!(count["nothing moved"] < count["every program"])) {
    wrong.push(`the moved list does not decide the number of shards: ${JSON.stringify(count)}`)
  }
  return wrong
}

/**
 * What is wrong with `ci-scope.mjs --moved`, the command the `moved` job runs.
 *
 * @param {string} script the script's path
 * @param {ReturnType<typeof import("../../scripts/ci-scope.mjs").readTree>} tree the repository
 * @returns {string[]} one line per failure
 */
export const commandFailures = (script, tree) => {
  const wrong = []
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nish-moved-"))
  const [first, second, third] = tree.links
  const scope = {
    shards: "[1,2]",
    quick: "[]",
    plan: JSON.stringify({ s1: shard(`--links ${first},${second}`), s2: shard("--sections licences") }),
  }
  const run = (text, env = { SCOPE: JSON.stringify(scope) }) => {
    const file = path.join(dir, "compared.json")
    fs.writeFileSync(file, text)
    const summary = path.join(dir, "summary")
    const output = path.join(dir, "output")
    fs.rmSync(summary, { force: true })
    fs.rmSync(output, { force: true })
    const { SCOPE: _, ...inherited } = process.env
    const { status } = spawnSync(process.execPath, [script, "--moved", file], {
      encoding: "utf8",
      env: { ...inherited, GITHUB_STEP_SUMMARY: summary, GITHUB_OUTPUT: output, ...env },
      timeout: 60_000,
    })
    const read = (name) => (fs.existsSync(name) ? fs.readFileSync(name, "utf8") : "")
    return { status, summary: read(summary), output: read(output) }
  }
  try {
    const moved = [...because("output", first), ...because("no key", second, third)]
    const got = run(JSON.stringify({ programs: 9, moved, keys: {} }))
    const outputs = Object.fromEntries(
      got.output
        .split("\n")
        .filter(Boolean)
        .map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)])
    )
    const args = "--sections licences --links @build/moved/links-2.txt"
    const want = { shards: "[2]", drop: '[{"shard":1}]', more: "[]" }
    for (const [name, value] of Object.entries(want)) {
      if (outputs[name] !== value) {
        wrong.push(`the output ${name} is ${outputs[name]}, not ${value}`)
      }
    }
    if (got.status !== 0 || JSON.parse(outputs.plan ?? "{}").s2?.args !== args) {
      wrong.push(`it exits ${got.status} with the plan ${outputs.plan}`)
    }
    const list = path.join(dir, "links-2.txt")
    const listed = fs.existsSync(list) ? fs.readFileSync(list, "utf8") : ""
    if (listed !== `${[first, second].sort().join("\n")}\n`) {
      wrong.push(`the list beside the comparison holds ${JSON.stringify(listed)}`)
    }
    const counts =
      "9 compared with the base commit's: 2 for the test shards to run, 6 skipped because their key is the base's, 1 skipped with no key"
    if (!got.summary.includes(counts)) {
      wrong.push(`the summary says ${got.summary}`)
    }
    // No plan at all, so the shards are `scope`'s.
    for (const [name, text, env] of [
      ["a list that is no JSON", "{", undefined],
      [
        "a list that names no program",
        JSON.stringify({ programs: 1, moved: because("output", "pear") }),
        undefined,
      ],
      ["no outputs of scope", JSON.stringify({ programs: 1, moved: [] }), {}],
    ]) {
      const bad = run(text, env)
      if (bad.status === 0 || bad.output !== "") {
        wrong.push(`${name}: it exits ${bad.status} and outputs ${JSON.stringify(bad.output)}`)
      }
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
  return wrong
}

/**
 * What is wrong with how ci.yml hands the list on: a step that fails leaves
 * the shards to `scope`, and no output is given before the list is uploaded.
 *
 * @param {string} workflow the text of ci.yml
 * @returns {string[]} one line per failure
 */
export const wiringFailures = (workflow) => {
  const job = (id) =>
    new RegExp(`\\n {2}${id}:\\n[\\s\\S]*?(?=\\n {2}[\\w-]+:\\n|$)`).exec(workflow)?.[0] ?? ""
  const moved = job("moved")
  const test = job("test")
  const steps = moved.split(/\n {6}- /).slice(1)
  const stepOf = (id) => steps.find((s) => s.includes(`\n        id: ${id}\n`)) ?? ""
  const wrong = []
  const wants = (name, held) => {
    if (!held) {
      wrong.push(name)
    }
  }
  wants(
    "moved runs when scope says to compare",
    /\n {4}if: needs\.scope\.outputs\.compare != 'false'\n/.test(moved)
  )
  for (const name of ["shards", "plan", "drop", "more"]) {
    wants(
      `${name} is given only once the list is uploaded`,
      moved.includes(
        `\n      ${name}: \${{ steps.upload.outcome == 'success' && steps.deal.outputs.${name} || '' }}\n`
      )
    )
  }
  const from = steps.findIndex((s) => s.includes("\n        id: base\n"))
  const guarded = from < 0 ? [] : steps.slice(from)
  wants("the steps from the base commit's tree on are found", guarded.length === 6)
  for (const step of guarded) {
    wants(`a failure passes: ${step.split("\n")[0]}`, step.includes("\n        continue-on-error: true\n"))
  }
  for (const [id, before] of [
    ["base-link", "base"],
    ["compare", "base-link"],
    ["deal", "compare"],
    ["upload", "deal"],
  ]) {
    wants(
      `${id} waits for ${before}`,
      stepOf(id).includes(`\n        if: steps.${before}.outcome == 'success'\n`)
    )
  }
  for (const [name, text] of [
    ["test waits for moved", "\n    needs: [scope, quick, moved]\n"],
    ["test runs though moved was skipped", "\n    if: ${{ !cancelled() && needs.scope.result == 'success' "],
    ["an empty list starts no shard", "&& needs.moved.outputs.shards != '[]' }}\n"],
    ["the matrix leaves out", "\n        exclude: ${{ fromJSON(needs.moved.outputs.drop || '[]') }}\n"],
    ["the matrix adds", "\n        include: ${{ fromJSON(needs.moved.outputs.more || '[]') }}\n"],
    [
      "the arguments are scope's without a list",
      "fromJSON(needs.moved.outputs.plan || needs.scope.outputs.plan)[format('s{0}', matrix.shard)].args",
    ],
    ["the lists are downloaded", "\n        if: needs.moved.outputs.plan != ''\n"],
  ]) {
    wants(name, test.includes(text))
  }
  return wrong
}
