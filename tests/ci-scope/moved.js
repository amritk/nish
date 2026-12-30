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
  ...["tests/link-results.js", "tests/output-key.js", "tests/suite/harness.js"],
  "tests/suite/link-groups.js",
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
  // The loop over the programs: compared like any other, with one program in ten beside.
  const loop = "tests/suite/link.js"
  const tenth = [...tree.links].sort().filter((_, i) => i % 10 === 0)
  for (const [files, sample] of [
    [[loop], true],
    [[loop, "std/sha256.ts"], true],
    [[loop, "tests/pool.js"], true],
    [["std/sha256.ts"], false],
  ]) {
    const got = asked(files)
    const chosen = got.suite.everything !== null || tenth.every((name) => got.suite.links.includes(name))
    if (got.compare !== true || got.sample !== sample || (sample && !chosen)) {
      wrong.push(`${files}: compare is ${got.compare}, sample ${got.sample}, chosen ${chosen}`)
    }
  }
  return wrong
}

/** Over `small`: the plan, what moved, the plan, the files and the names left out of it, `sample` and `unkeyed`. */
const DEALS = {
  "a moved program scope did not choose runs": [
    { s1: shard("--sections alpha --links pair") },
    because("output", "solo"),
    { s1: "--sections alpha --links @build/moved/links-1.txt" },
    { "links-1.txt": "solo" },
    "",
  ],
  "with no key and a change to none of the sources, only a program scope chose": [
    { s1: shard("--links pair") },
    because("no key", "pair", "solo"),
    { s1: "--links @build/moved/links-1.txt" },
    { "links-1.txt": "pair" },
    "solo",
    false,
    false,
  ],
  "with no key and nothing said of the change, every program": [
    { s1: shard("--links pair") },
    because("no key", "pair", "solo"),
    { s1: "--links @build/moved/links-1.txt" },
    { "links-1.txt": "pair solo" },
    "",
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
  "the loop changed: the sample runs beside what moved": [
    { s1: shard("--sections alpha --links json_text") },
    because("output", "solo"),
    { s1: "--sections alpha --links @build/moved/links-1.txt" },
    { "links-1.txt": "json_text solo" },
    "",
    true,
  ],
  "a program of the sample that moved runs once": [
    { s1: shard("--links json_text") },
    because("output", "json_text"),
    { s1: "--links @build/moved/links-1.txt" },
    { "links-1.txt": "json_text" },
    "",
    true,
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
  for (const [name, [plan, moved, args, files, left, sample, unkeyed]] of Object.entries(DEALS)) {
    const got = ciScope.dealMoved(plan, moved, { ...from, sample, unkeyed })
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
 * What is wrong with the plan the `scope` job makes of a decision, on a
 * checkout where a run that compares is dealt otherwise than one that does not:
 * its two programs cost more than its section, so only the comparison puts the
 * section first.
 *
 * @param {typeof import("../../scripts/ci-scope.mjs")} ciScope the module
 * @returns {string[]} one line per failure
 */
export const scopePlanFailures = ({ planDecision }) => {
  const tree = { ...small, costs: { ...small.costs, link: { pair: 100, solo: 100 }, alpha: 60 } }
  const nothing = { everything: null, closed: false, examples: false, why: [], cases: [], words: [] }
  const suite = { ...nothing, sections: ["alpha"], links: ["pair", "solo"] }
  const wants = [
    [true, "--sections alpha | --links pair | --links solo"],
    [false, "--links pair | --links solo | --sections alpha"],
  ]
  return wants.flatMap(([compare, want]) => {
    const { shards, plan } = planDecision({ suite, lanes: {}, compare, unkeyed: false }, tree).planned
    const got = shards.map((n) => plan[`s${n}`].args).join(" | ")
    return got === want ? [] : [`compare ${compare}: scope plans ${got}, not ${want}`]
  })
}

/**
 * What is wrong with `ci-scope.mjs --moved`, the command the `moved` job runs.
 *
 * @param {typeof import("../../scripts/ci-scope.mjs")} ciScope the module
 * @param {string} script the script's path
 * @param {ReturnType<typeof import("../../scripts/ci-scope.mjs").readTree>} tree the repository
 * @returns {string[]} one line per failure
 */
export const commandFailures = (ciScope, script, tree) => {
  const wrong = []
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nish-moved-"))
  const [first, second, third] = tree.links
  const scope = {
    shards: "[1,2]",
    quick: "[]",
    unkeyed: "false",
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
    // The first name in order is one of the sample's, whatever moved.
    const least = [...tree.links].sort()[0]
    const sampled = run(JSON.stringify({ programs: tree.links.size, moved: [], keys: {} }), {
      SCOPE: JSON.stringify({ ...scope, sample: "true" }),
    })
    const extra = Math.ceil(tree.links.size / 10)
    if (!sampled.summary.includes(`${extra} more run as the sample a change to tests/suite/link.js takes`)) {
      wrong.push(`with a sample the summary says ${sampled.summary}`)
    }
    const left = `${tree.links.size - extra} skipped because their key is the base's`
    if (!sampled.summary.includes(left)) {
      wrong.push(`with a sample the summary says ${sampled.summary}, not ${left}`)
    }
    if (!fs.readFileSync(path.join(dir, "links-2.txt"), "utf8").split("\n").includes(least)) {
      wrong.push(`${least} is not dealt as part of the sample`)
    }
    // One of the sample that moved is counted with what moved, not again.
    const both = run(JSON.stringify({ programs: 9, moved: because("output", least), keys: {} }), {
      SCOPE: JSON.stringify({ ...scope, sample: "true" }),
    })
    for (const said of ["1 for the test shards to run", `${extra - 1} more run as the sample`]) {
      if (!both.summary.includes(said)) {
        wrong.push(`with a program of the sample moved the summary says ${both.summary}, not ${said}`)
      }
    }
    // What `scope` writes for the job to read: whether there is a sample, and its plan. Whether
    // that plan differs from the one of a run that does not compare is up to the programs this
    // repository holds, so `scopePlanFailures` asks that of a checkout made for it.
    for (const [file, sample] of [
      ["tests/suite/link.js", true],
      ["std/json.ts", false],
    ]) {
      const changed = path.join(dir, "files.txt")
      const output = path.join(dir, "scope")
      fs.writeFileSync(changed, file)
      fs.rmSync(output, { force: true })
      spawnSync(process.execPath, [script, "--files", changed], {
        env: {
          ...process.env,
          GITHUB_EVENT_NAME: "pull_request",
          GITHUB_HEAD_REF: "",
          NISH_CI_SCOPE: "",
          PR_LABELS: "[]",
          GITHUB_STEP_SUMMARY: "",
          GITHUB_OUTPUT: output,
        },
        timeout: 60_000,
      })
      const written = fs.existsSync(output) ? fs.readFileSync(output, "utf8").split("\n") : []
      const { suite, lanes } = ciScope.decide({ event: "pull_request", files: [{ path: file }], tree })
      const { plan } = ciScope.planTests(suite, lanes, tree, true)
      for (const line of ["compare=true", `sample=${sample}`, `plan=${JSON.stringify(plan)}`]) {
        if (!written.includes(line)) {
          wrong.push(`a change to ${file} does not write ${line.slice(0, 300)}`)
        }
      }
    }
    // No plan at all, so the job is red and no shard starts.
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
 * A change to each tree a link program is built with, then other changes that
 * compare: whether every program with no key runs, or only the chosen ones.
 */
const UNKEYED = [
  ["src/compile.ts", true],
  ["std/sha256.ts", true],
  ["runtime/runtime-text.c", true],
  // Only the `quick` job reads it, so `scope` alone would start no shard for `moved` to add to.
  ["runtime/LICENSE-zmij", true],
  ["examples/relay/frame.ts", false],
  ["tests/link/class_import_rename/main.ts", false],
]

/**
 * What is wrong with which link programs with no output key run, from the
 * changed files to the lists the shards are given.
 *
 * @param {typeof import("../../scripts/ci-scope.mjs")} ciScope the module
 * @param {string} script the script's path
 * @param {ReturnType<typeof import("../../scripts/ci-scope.mjs").readTree>} tree the repository
 * @returns {string[]} one line per failure
 */
export const unkeyedFailures = (ciScope, script, tree) => {
  const wrong = []
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nish-unkeyed-"))
  const names = [...tree.links]
  const command = (args, env = {}) => {
    const output = path.join(dir, "output")
    fs.rmSync(output, { force: true })
    spawnSync(process.execPath, [script, ...args], {
      env: {
        ...process.env,
        GITHUB_EVENT_NAME: "pull_request",
        GITHUB_HEAD_REF: "",
        NISH_CI_SCOPE: "",
        PR_LABELS: "[]",
        GITHUB_STEP_SUMMARY: "",
        GITHUB_OUTPUT: output,
        ...env,
      },
      timeout: 60_000,
    })
    const lines = fs.existsSync(output) ? fs.readFileSync(output, "utf8").split("\n").filter(Boolean) : []
    return Object.fromEntries(lines.map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]))
  }
  /** The programs dealt when every one is without a key, under what `scope` wrote. */
  const dealt = (scope) => {
    const compared = path.join(dir, "compared.json")
    fs.writeFileSync(compared, JSON.stringify({ programs: names.length, moved: because("no key", ...names) }))
    const plan = JSON.parse(command(["--moved", compared], { SCOPE: JSON.stringify(scope) }).plan ?? "{}")
    return Object.keys(plan)
      .map((key) => path.join(dir, `links-${key.slice(1)}.txt`))
      .filter((file) => fs.existsSync(file))
      .flatMap((file) => fs.readFileSync(file, "utf8").split("\n").filter(Boolean))
      .sort()
  }
  try {
    for (const [file, every] of UNKEYED) {
      const { suite } = ciScope.decide({ event: "pull_request", files: asFiles([file]), tree })
      if (suite.everything !== null || suite.links.length === names.length) {
        wrong.push(`${file} selects every program by itself, so it shows nothing`)
      }
      const changed = path.join(dir, "files.txt")
      fs.writeFileSync(changed, file)
      const scope = command(["--files", changed])
      if (scope.compare !== "true" || scope.shards === "[]") {
        wrong.push(`${file}: compare is ${scope.compare}, shards ${scope.shards}`)
        continue
      }
      const got = dealt(scope)
      const want = [...(every ? names : suite.links)].sort()
      if (JSON.stringify(got) !== JSON.stringify(want)) {
        wrong.push(`${file}: ${got.length} programs with no key run, not ${want.length}`)
      }
      // An output ci.yml did not hand on is no answer, so they all run.
      const { unkeyed: _, ...without } = scope
      if (!every && dealt(without).length !== names.length) {
        wrong.push(`${file}, with no output unkeyed: not every program with no key runs`)
      }
    }
    for (const file of Object.keys(ciScope.COPIED)) {
      const changed = path.join(dir, "files.txt")
      fs.writeFileSync(changed, file)
      const { compare, unkeyed, shards } = command(["--files", changed])
      if (compare !== "false" || unkeyed !== "false" || shards !== "[]") {
        wrong.push(`${file} alone: compare is ${compare}, unkeyed ${unkeyed}, shards ${shards}`)
      }
    }
    for (const [name, change, want] of [
      [
        "a copied document beside a source",
        { files: asFiles([...Object.keys(ciScope.COPIED), "src/compile.ts"]) },
        true,
      ],
      ["a module moved out of std/", { files: [{ path: "docs/a.md", previous: "std/a.ts" }] }, true],
      ["a module moved into src/", { files: [{ path: "src/a.ts", previous: "docs/a.md" }] }, true],
      ["a page beside a source", { files: asFiles(["docs/unread.md", "runtime/runtime-text.c"]) }, true],
      ["a page", { files: asFiles(["docs/unread.md"]) }, false],
      ["a file list that could not be read", { files: null }, true],
      ["a file list GitHub cut short", { files: asFiles(["docs/unread.md"]), truncated: true }, true],
      ["ci.yml edits of unknown jobs", { files: asFiles([".github/workflows/ci.yml"]), jobs: null }, true],
    ]) {
      const { unkeyed } = ciScope.decide({ event: "pull_request", tree, ...change })
      if (unkeyed !== want) {
        wrong.push(`${name}: unkeyed is ${unkeyed}`)
      }
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
  return wrong
}

/**
 * What is wrong with how ci.yml makes the list and hands it on: a step that may
 * fail and pass its job, a slice of the keys nobody makes, or a name one job
 * writes and the next does not read.
 *
 * @param {string} workflow the text of ci.yml
 * @returns {string[]} one line per failure
 */
export const wiringFailures = (workflow, ciJob) => {
  const [keys, moved, test] = ["link-keys", "moved", "test"].map((job) => ciJob(workflow, job))
  const scope = ciJob(workflow, "scope")
  const stepsOf = (job) => job.split(/\n {6}- /).slice(1)
  const wrong = []
  const wants = (name, held) => {
    if (!held) {
      wrong.push(name)
    }
  }
  for (const name of ["compare", "sample", "unkeyed", "shards", "plan", "quick"]) {
    wants(`scope hands on ${name}`, scope.includes(`\n      ${name}: \${{ steps.scope.outputs.${name} }}\n`))
  }
  /** The place of the step whose text has `mark`, so that an order can be asked. */
  const at = (job, mark) => {
    const found = stepsOf(job).flatMap((s, i) => (s.includes(mark) ? [i] : []))
    wants(`one step has ${mark.trim()}`, found.length === 1)
    return found[0] ?? -1
  }
  const step = (job, mark) => stepsOf(job)[at(job, mark)] ?? ""
  for (const [name, job] of [
    ["link-keys", keys],
    ["moved", moved],
  ]) {
    wants(
      `${name} runs when scope says to compare`,
      /\n {4}if: needs\.scope\.outputs\.compare != 'false'\n/.test(job)
    )
    wants(`no step of ${name} fails and passes its job`, !/\n +continue-on-error:/.test(job))
    const limits = stepsOf(job).map((s) => Number(/\n {8}timeout-minutes: (\d+)\n/.exec(s)?.[1] ?? 0))
    const whole = Number(/\n {4}timeout-minutes: (\d+)\n/.exec(job)?.[1] ?? 0)
    wants(`the limit of ${name} is above its steps'`, limits.reduce((sum, n) => sum + n, 0) < whole)
  }
  // The gate checks out the files its script loads and no others.
  const gated =
    /sparse-checkout: \|\n((?: {12}\S+\n)+)/.exec(ciJob(workflow, "ci-gate"))?.[1].trim().split(/\s+/) ?? []
  const loads = new Set(["scripts/ci-scope.mjs"])
  for (const file of loads) {
    const text = fs.readFileSync(path.join(import.meta.dirname, "../..", file), "utf8")
    for (const [, name] of text.matchAll(/^(?:import |[^"]* from )"(\.[^"]+)"/gm)) {
      loads.add(path.posix.join(path.posix.dirname(file), name))
    }
  }
  wants(
    "the gate checks out what its script imports",
    JSON.stringify(gated.toSorted()) === JSON.stringify([...loads].sort())
  )
  wants("moved waits for the keys", moved.includes("\n    needs: [scope, link-keys]\n"))
  for (const name of ["shards", "plan", "drop", "more"]) {
    wants(`${name} is the deal's`, moved.includes(`\n      ${name}: \${{ steps.deal.outputs.${name} }}\n`))
  }
  // Both sides and every slice of each, by the count the key step divides by.
  const slices = /\n {8}slice: \[(.*)\]\n/.exec(keys)?.[1].split(", ") ?? []
  wants(
    "every slice of both sides has a machine",
    keys.includes("\n        side: [base, head]\n") &&
      slices.length > 0 &&
      slices.every((n, i) => Number(n) === i + 1) &&
      !/\n {8}(in|ex)clude:/.test(keys) &&
      keys.includes(` --slice "$SLICE/${slices.length}" `) &&
      keys.includes(`(\${{ matrix.side }}, \${{ matrix.slice }}/${slices.length})\n`)
  )
  const order = [
    [
      "link-keys",
      keys,
      ["\n        id: base\n", " --link ", " --side ", "\n        uses: actions/upload-artifact@"],
    ],
    [
      "moved",
      moved,
      ["uses: actions/download-artifact@", " --merge ", " --moved ", "\n        id: upload\n"],
    ],
  ]
  for (const [name, job, marks] of order) {
    const places = marks.map((mark) => at(job, mark))
    wants(
      `the steps of ${name} are in order`,
      places.every((n, i) => i === 0 || n > places[i - 1])
    )
  }
  for (const [name, text] of [
    ["test waits for moved", "\n    needs: [scope, quick, moved]\n"],
    ["test runs though moved was skipped", "\n    if: ${{ !cancelled() && needs.scope.result == 'success' "],
    [
      "a comparison that was asked for and gave no list starts no shard",
      " && (needs.moved.result == 'success' || needs.scope.outputs.compare == 'false') && ",
    ],
    ["an empty list starts no shard", "&& needs.moved.outputs.shards != '[]' }}\n"],
    ["the matrix leaves out", "\n        exclude: ${{ fromJSON(needs.moved.outputs.drop || '[]') }}\n"],
    ["the matrix adds", "\n        include: ${{ fromJSON(needs.moved.outputs.more || '[]') }}\n"],
    [
      "the arguments are scope's where nothing was compared",
      "fromJSON(needs.moved.outputs.plan || needs.scope.outputs.plan)[format('s{0}', matrix.shard)].args",
    ],
    ["the lists are downloaded", "\n        if: needs.moved.outputs.plan != ''\n"],
  ]) {
    wants(name, test.includes(text))
  }
  // What one job writes is what the next reads: the base commit's tree and
  // compiler, the keys, `scope`'s answer, the list, and the artifacts they
  // travel in.
  const base = step(keys, "\n        id: base\n")
  const link = step(keys, " --link ")
  const key = step(keys, " --side ")
  const sent = step(keys, "uses: actions/upload-artifact@")
  const got = step(moved, "uses: actions/download-artifact@")
  const merge = step(moved, " --merge ")
  const deal = step(moved, "\n        id: deal\n")
  const upload = step(moved, "\n        id: upload\n")
  const downloads = step(test, "actions/download-artifact@")
  const list = "build/moved/compared.json"
  for (const [name, text, line] of [
    ["the base commit's tree", base, 'echo "tree=$tree"; '],
    ["who makes the base tree", base, "\n        if: matrix.side == 'base'\n"],
    ["the base compiler's tree", link, "BASE: ${{ steps.base.outputs.tree }}\n"],
    ["who links the base compiler", link, "\n        if: matrix.side == 'base'\n"],
    ["the base compiler", link, '--link "$BASE/build/nish" --seed "$SEED"\n'],
    ["who builds this compiler", step(keys, "/compiler-cache\n"), "\n        if: matrix.side == 'head'\n"],
    ["the keyed tree", key, "BASE: ${{ steps.base.outputs.tree }}\n"],
    ["the keyed side", key, "SIDE: ${{ matrix.side }}\n"],
    ["the keyed slice", key, "SLICE: ${{ matrix.slice }}\n"],
    [
      "the choice of a side",
      key,
      '          tree=.\n          compiler=build/nish-test\n          if [ "$SIDE" = base ]; then\n' +
        '            tree="$BASE"\n            compiler="$BASE/build/nish"\n          fi\n',
    ],
    [
      "the keys",
      key,
      `node tests/output-key.js --side "$SIDE" --tree "$tree" --compiler "$compiler" --slice "$SLICE/${slices.length}" --out "build/link-keys/$SIDE-$SLICE.json"`,
    ],
    ["the keys' name", sent, "\n          name: link-keys-${{ matrix.side }}-${{ matrix.slice }}\n"],
    ["the keys' path", sent, "\n          path: build/link-keys/\n"],
    ["keys that are missing", sent, "\n          if-no-files-found: error\n"],
    ["the keys read back", got, "\n          pattern: link-keys-*\n          merge-multiple: true\n"],
    ["where the keys are read back", `${got}\n`, "\n          path: build/link-keys\n"],
    ["the comparison", merge, `run: node tests/output-key.js --merge build/link-keys --out ${list}\n`],
    ["scope's answer", deal, "SCOPE: ${{ toJSON(needs.scope.outputs) }}\n"],
    ["the dealt list", deal, `run: node scripts/ci-scope.mjs --moved ${list}\n`],
    ["the uploaded name", upload, "\n          name: moved-programs\n"],
    ["the uploaded path", upload, "\n          path: build/moved/\n"],
    ["a list that is missing", upload, "\n          if-no-files-found: error\n"],
    ["the downloaded name", downloads, "\n          name: moved-programs\n"],
    ["the downloaded path", downloads, "\n          path: build/moved\n"],
    ["when it is downloaded", downloads, "\n        if: needs.moved.outputs.plan != ''\n"],
    ["the keys a shard reads", test, ` --link-keys ${list})\n`],
  ]) {
    wants(`${name} is as the other side has it`, `${text}\n`.includes(line))
  }
  return wrong
}
