// The checks of `tests/nish-cmp/`, the directory each change declares its
// output differences in: what `tests/nish-cmp-declared.js` loads and refuses,
// and what the whole tool then answers. They need no seed: the runner's own
// files are copied into a temporary tree, and the two compilers it compares
// there are scripts that write one line each. `tests/run.js` calls
// `runNishCmpDeclaredChecks` with its own `check`.
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { spawn, spawnSync } from "node:child_process"
import { once } from "node:events"
import { setTimeout as delay } from "node:timers/promises"
import { archProblem, loadDeclared, thisRow } from "./nish-cmp-declared.js"

/** What `tests/nish-cmp.js` imports, which is what a copy of it needs beside it. */
const RUNNER = [
  "nish-cmp.js",
  "nish-cmp-declared.js",
  "pool.js",
  "allow-panics.js",
  "self/corpus.js",
  "self/seed.js",
]

/** What `tests/differential/fuzz.js` imports beside those. */
const FUZZ = [
  "differential/fuzz.js",
  "differential/lib.js",
  "differential/emit-ts.js",
  "differential/goldens.js",
]

/**
 * A compiler that writes one `.ll` holding `line`, or `same` for the program
 * called that. It refuses the sidecars of the one called `bare`, as both real
 * compilers refuse some programs', and everything of the one called `refused`.
 * `--link` writes `line` as the binary.
 */
const fakeCompiler = (line, same = "same") => `import fs from "node:fs"
import path from "node:path"
const args = process.argv.slice(2)
if (args.includes("--link")) {
  fs.writeFileSync(args[args.indexOf("--link") + 1], ${JSON.stringify(line)})
  process.exit(0)
}
if (!args.includes("-o")) {
  process.stdout.write("nish 1.0.0\\n")
  process.exit(0)
}
const stem = path.basename(args[0], ".ts")
if (stem === "refused" || (stem === "bare" && args.includes("--emit-header"))) {
  process.stderr.write("no sidecars\\n")
  process.exit(1)
}
const text = stem === "same" ? ${JSON.stringify(same)} : ${JSON.stringify(line)}
fs.writeFileSync(path.join(args[args.indexOf("-o") + 1], stem + ".ll"), text + "\\n")
`

/** How long one run of the tool over these programs may take before it is killed, in ms. */
const LIMIT = 60_000

const entry = (over = {}) => ({
  program: "tests/cases/moved.ts",
  file: "moved.ll",
  changelog: "move the output",
  why: "the output moved",
  ...over,
})

/**
 * The two values an entry's `arch` takes: the row this machine stands for, and
 * the other one. A machine that is no row of the job has no `arch` an entry may
 * name, so there `HERE` is an entry without one, which is about every row.
 */
const HERE = archProblem({ arch: thisRow }) === null ? { arch: thisRow } : {}
const ELSEWHERE = { arch: thisRow === "x86_64-linux" ? "aarch64-linux" : "x86_64-linux" }

const moduleOf = (entries) => `export const declared = ${JSON.stringify(entries)}\n`

/** The loader's refusals: the files of a directory, and a part of the one error they must give. */
const REFUSALS = [
  ["a file whose name is not kebab-case .js", { "a.mjs": moduleOf([entry()]) }, "a.mjs would not be loaded"],
  ["a file in a subdirectory", { "sub/a.js": moduleOf([entry()]) }, "sub would not be loaded"],
  ["a file that does not parse", { "a.js": "export const declared = [" }, "a.js could not be loaded"],
  ["a file that exports nothing", { "a.js": "const declared = []\n" }, "and exports nothing"],
  [
    "a second list under another name",
    { "a.js": `${moduleOf([entry()])}export const more = []\n` },
    "and exports declared, more",
  ],
  ["an empty list", { "a.js": moduleOf([]) }, "not a list with an entry in it"],
  ["an entry that is not an object", { "a.js": moduleOf([null]) }, "entry 1 is not an object"],
  ["a field it does not know", { "a.js": moduleOf([entry({ files: "x" })]) }, 'does not know, "files"'],
  ["an entry with no changelog", { "a.js": moduleOf([entry({ changelog: " " })]) }, 'has no "changelog"'],
  ["an entry with no why", { "a.js": moduleOf([entry({ why: undefined })]) }, 'has no "why"'],
  ["an entry with no program", { "a.js": moduleOf([entry({ program: undefined })]) }, 'has no "program"'],
  [
    "an entry with no file",
    { "a.js": moduleOf([entry(), entry({ file: undefined })]) },
    'entry 2 has no "file"',
  ],
  ["an undo that is not a function", { "a.js": moduleOf([entry({ undo: "x" })]) }, "that is not a function"],
  [
    "an undo beside a program",
    {
      "a.js": 'export const declared = [{ program: "p", undo: (text) => text, changelog: "c", why: "w" }]\n',
    },
    "which an undo ignores",
  ],
  [
    "an arch that is not a row of the job",
    { "a.js": moduleOf([entry({ arch: "aarch64" })]) },
    'entry 1 has an "arch" that is not a row of the nish-cmp job (x86_64-linux or aarch64-linux)',
  ],
  [
    "an undo with an arch that is not a row of the job",
    {
      "a.js": 'export const declared = [{ undo: (text) => text, arch: "arm64", changelog: "c", why: "w" }]\n',
    },
    'has an "arch" that is not a row',
  ],
  [
    "one place declared twice for one row",
    { "a.js": moduleOf([entry(HERE), entry({ ...HERE, changelog: "another note" })]) },
    "entry 2 declares tests/cases/moved.ts moved.ll a second time",
  ],
  [
    "one place declared twice in a file",
    { "a.js": moduleOf([entry(), entry({ changelog: "another note" })]) },
    "entry 2 declares tests/cases/moved.ts moved.ll a second time",
  ],
  [
    "one place declared for the same note in two files",
    { "a.js": moduleOf([entry()]), "b.js": moduleOf([entry()]) },
    "/a.js",
  ],
]

/**
 * `--base` of the fuzz pass, run as CI runs it over the same stand-in
 * compilers. The copy's own lists are replaced, so an entry somebody declares
 * in `tests/differential/fuzz.js` moves nothing here.
 */
const fuzzBaseChecks = ({ check, root, work, write, spawned, release }) => {
  for (const name of FUZZ) {
    write(`tests/${name}`, fs.readFileSync(path.join(root, "tests", name), "utf8"))
  }
  fs.symlinkSync(path.join(root, "node_modules"), path.join(work, "node_modules"))
  // The mode asks for a clang and never runs it.
  write("bin/clang", "#!/bin/sh\n")
  fs.chmodSync(path.join(work, "bin", "clang"), 0o755)
  const source = fs.readFileSync(path.join(root, "tests", "differential", "fuzz.js"), "utf8")
  const holding = (checks, groups = "") =>
    source
      .replace(/^const DECLARED = \[(\]|[\s\S]*?^\])$/m, () => `const DECLARED = [${groups}]`)
      .replace(/^const DECLARED_CHECKS = \[(\]|[\s\S]*?^\])$/m, () => `const DECLARED_CHECKS = [${checks}]`)
  const claim = (from, to, changelog = "move the output") =>
    `{ explains: (a, b) => a === "${from}\\n" && b === "${to}\\n", changelog: "${changelog}", why: "it moved" },`
  const fuzz = (base, mine, { reference = "ref", candidate = "new", seed = "", lists = "" } = {}) => {
    if (base === null) {
      fs.rmSync(path.join(work, "base", "tests", "differential"), { recursive: true, force: true })
    } else {
      write("base/tests/differential/fuzz.js", base)
    }
    write("tests/differential/fuzz.js", holding(mine, lists))
    write("CHANGELOG.md", "- move the output\n")
    const args = ["--stage1", "--seed", "1", "--count", "2", "--reference", `${reference}/nish.js`]
    const built = candidate === null ? [] : ["--candidate", `${candidate}/nish.js`]
    const pair = [...args, ...built, "--base", "base"]
    const ran = spawned(["tests/differential/fuzz.js", ...pair], seed, `${path.join(work, "bin")}:`)
    return { status: ran.status, shown: `${ran.stdout}${ran.stderr}` }
  }
  const expect = (what, ran, status, present, missing = []) =>
    check(
      `fuzz --base: ${what}`,
      ran.status === status &&
        present.every((text) => ran.shown.includes(text)) &&
        missing.every((text) => !ran.shown.includes(text)),
      `exit ${ran.status}\n${ran.shown}`
    )
  const none = holding("")
  const now = claim("before", "after")
  const same = { candidate: "ref" }
  expect("an entry the tree adds explains the difference it makes", fuzz(none, now), 0, [
    "declared=2",
    "stale=0",
  ])
  expect("an entry the base has explains nothing", fuzz(holding(now), now), 1, ["disagreements=2 stale=0"])
  expect("an entry the base has is not stale", fuzz(holding(now), now, same), 0, ["agree=2", "stale=0"])
  expect(
    "an added entry nothing differs at is stale, and the run says no release was looked in",
    fuzz(none, now, same),
    1,
    ["stale=1", "NISH_BOOTSTRAP names no last release"]
  )
  // The stand-in release writes "after", and `--candidate ref` writes "before".
  const late = claim("after", "before")
  expect(
    "an added entry only the last release differs at is accepted",
    fuzz(none, late, { ...same, seed: release }),
    0,
    ["stale=0", 'declared late: "move the output": it moved (differs from the last release, nish 1.0.0']
  )
  expect("an added entry neither differs at is stale", fuzz(none, now, { ...same, seed: release }), 1, [
    "stale=1",
    "from the base or from the last release (nish 1.0.0)",
  ])
  expect(
    "a corrected changelog is not stale, and still needs its words in a release note",
    fuzz(holding(claim("before", "after", "old words")), claim("before", "after", "say more"), same),
    1,
    ["stale=0", 'the declaration asks for "say more"']
  )
  expect(
    "a corrected entry is in force, and explains a change of its shape",
    fuzz(holding(claim("before", "after", "old words")), now),
    0,
    ["declared=2", "stale=0"]
  )
  expect(
    "an entry that matched still needs its words in a release note",
    fuzz(none, claim("before", "after", "say more")),
    1,
    ["declared=2", 'the declaration asks for "say more"']
  )
  expect("a disagreement is reproduced against the same base", fuzz(none, ""), 1, [
    "reproduce: node tests/differential/fuzz.js --seed 1 --count 1 --reference ref/nish.js --candidate new/nish.js --base base",
  ])
  const method = '{ explains() { return true }, changelog: "move the output", why: "it moved" },'
  expect(
    "a list of the tree's own that cannot be read is named as its own",
    fuzz(none, method),
    2,
    ["fuzz: tests/differential/fuzz.js: DECLARED_CHECKS holds an entry"],
    ["--base base: "]
  )

  // The other list: a function whose attribute group moved, and nothing else.
  const module = (group, more = "") => `declare void @f() #0${more}\nattributes #0 = ${group}`
  write("bare/nish.js", fakeCompiler(module("{ nounwind }")))
  write("willreturn/nish.js", fakeCompiler(module("{ nounwind willreturn }")))
  write("more/nish.js", fakeCompiler(module("{ nounwind willreturn }", "\ndeclare void @g()")))
  const grouped = (changelog = "move the output") =>
    `{ function: "f", seed: "{ nounwind }", head: "{ nounwind willreturn }", changelog: "${changelog}", why: "it returns" },`
  const attrs = { reference: "bare", candidate: "willreturn", lists: grouped() }
  const holds = holding("", grouped())
  expect("a group entry the tree adds explains the difference it makes", fuzz(none, "", attrs), 0, [
    "declared=2",
    "stale=0",
    "declared: @f { nounwind } -> { nounwind willreturn }",
  ])
  expect("a group entry the base has explains nothing", fuzz(holds, "", attrs), 1, [
    "disagreements=2 stale=0",
  ])
  expect("a group entry the base has is not stale", fuzz(holds, "", { ...attrs, candidate: "bare" }), 0, [
    "agree=2",
    "stale=0",
  ])
  expect(
    "a group entry that matched still needs its words in a release note",
    fuzz(none, "", { ...attrs, lists: grouped("say more") }),
    1,
    ["declared=2", 'the declaration asks for "say more"']
  )
  expect(
    "a group entry is not stale where something else moved beside it",
    fuzz(none, "", { ...attrs, candidate: "more" }),
    1,
    ["disagreements=2 stale=0"],
    ["STALE"]
  )
  expect("a base whose lists cannot be read stops the run", fuzz("const DECLARED = []\n", now), 2, [
    "--base base: it has no `const DECLARED_CHECKS",
  ])
  const beside = `${now}\n${claim("before", "after", "say more")}`
  expect("an entry added beside the base's same one is stale", fuzz(holding(now), beside, same), 1, [
    "agree=2",
    "stale=1",
  ])
  expect(
    "a release that is not there stops the run before a program is compared",
    fuzz(none, now, { seed: "nowhere/nish.js" }),
    2,
    ["fuzz: the last release: ", "nothing compared"],
    ["disagree"]
  )
  expect("a base without the file stops the run", fuzz(null, now), 2, [
    "--base base: it has no tests/differential/fuzz.js",
  ])
  // A stand-in's `--link` writes its own word: `after` is the release's, `before` the base's.
  const unbuilt = fuzz(none, "", { candidate: null, seed: release })
  const linked = path.join(work, "build", "self", "compile")
  check(
    "fuzz --base: the last release builds the candidate, not the base's compiler",
    fs.existsSync(linked) && fs.readFileSync(linked, "utf8") === "after",
    `exit ${unbuilt.status}\n${unbuilt.shown}`
  )
}

/** Runs the checks; the caller's section filter has already chosen them. */
export const runNishCmpDeclaredChecks = async ({ check, root }) => {
  // The runner compares its own path with argv's, so the path has no symlink in it.
  const work = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "nish-cmp-declared-")))
  const write = (name, text) => {
    const file = path.join(work, name)
    fs.mkdirSync(path.dirname(file), { recursive: true })
    fs.writeFileSync(file, text)
  }
  write("package.json", '{ "type": "module", "version": "1.0.0" }\n')

  // Node keeps a module it has imported, so each case has a directory of its own.
  let made = 0
  const load = (files, shared) => {
    const name = `loader-${made++}`
    fs.mkdirSync(path.join(work, name))
    for (const [file, text] of Object.entries(files)) {
      write(`${name}/${file}`, text)
    }
    return loadDeclared(path.join(work, name), shared)
  }

  try {
    for (const [what, files, expected] of REFUSALS) {
      const { error } = await load(files)
      check(
        `nish-cmp: the declarations directory refuses ${what}`,
        error?.includes(expected) === true,
        String(error)
      )
    }
    const copied = await load({ "a.js": moduleOf([entry()]) }, [entry()])
    check(
      "nish-cmp: the declarations directory refuses an entry the shared list already holds",
      copied.error?.includes("the shared DECLARED list") === true,
      String(copied.error)
    )
    const absent = await loadDeclared(path.join(work, "absent"))
    check(
      "nish-cmp: a declarations directory that is not there is an error, not an empty one",
      absent.error?.includes("could not be read") === true,
      String(absent.error)
    )
    const two = await load({
      "README.md": "the format\n",
      "b.js": moduleOf([entry({ changelog: "another note" })]),
      "a.js": moduleOf([entry()]),
    })
    const from = (two.entries ?? []).map((e) => `${path.basename(two.sources.get(e))}: ${e.changelog}`)
    check(
      "nish-cmp: two files may declare one place for two notes, and load in name order",
      from.join("; ") === "a.js: move the output; b.js: another note",
      `${two.error ?? from.join("; ")}`
    )

    // The whole tool. The copy's shared list gets one entry that covers the
    // same file for a note nobody wrote, so a run passes only when the
    // per-change file is loaded and is asked first. It also gets a narrow one,
    // for a per-change file to repeat.
    for (const name of RUNNER) {
      write(`tests/${name}`, fs.readFileSync(path.join(root, "tests", name), "utf8"))
    }
    const runner = path.join(work, "tests", "nish-cmp.js")
    const listStart = "\nconst DECLARED = [\n"
    const shared = {
      file: "moved.ll",
      changelog: "a note nobody wrote",
      why: "the shared list was asked first",
    }
    const narrow = entry({ program: "tests/cases/narrow.ts", file: "narrow.ll" })
    const added = `  ${JSON.stringify(shared)},\n  ${JSON.stringify(narrow)},\n`
    fs.writeFileSync(
      runner,
      fs.readFileSync(runner, "utf8").replace(listStart, () => `${listStart}${added}`)
    )
    write("ref/nish.js", fakeCompiler("before"))
    write("new/nish.js", fakeCompiler("after"))
    write("tests/cases/moved.ts", "")
    write("tests/cases/same.ts", "")
    const declare = (files, notes) => {
      const directory = path.join(work, "tests", "nish-cmp")
      fs.rmSync(directory, { recursive: true, force: true })
      fs.mkdirSync(directory)
      for (const [file, text] of Object.entries(files)) {
        write(`tests/nish-cmp/${file}`, text)
      }
      write("CHANGELOG.md", notes)
    }
    const compared = [runner, "--reference", "ref/nish.js", "--candidate", "new/nish.js", "--jobs", "1"]
    // The last release, in the runs that have one; what it compiled goes to `asked`.
    const release = path.join(work, "release", "nish.js")
    const asked = path.join(work, "asked")
    write(
      "release/nish.js",
      `${fakeCompiler("after", "older")}fs.appendFileSync(${JSON.stringify(asked)}, stem + "\\n")\n`
    )
    const spawned = (args, seed = "", bin = "") =>
      spawnSync(process.execPath, args, {
        cwd: work,
        encoding: "utf8",
        maxBuffer: 64 * 1024 * 1024,
        timeout: LIMIT,
        env: { ...process.env, NISH_BOOTSTRAP: seed, PATH: `${bin}${process.env.PATH}` },
      })
    const run = (files, notes, more = [], seed = "") => {
      declare(files, notes)
      const ran = spawned([...compared, ...more], seed)
      // Nothing differs at any entry of the real list here, so its notes are most of the output.
      const shown = `${ran.stdout}${ran.stderr}`
        .split("\n")
        .filter((line) => !line.startsWith("note: ") || line.includes("tests/nish-cmp/"))
        .join("\n")
      return { status: ran.status, shown }
    }

    const stale = entry({ program: "tests/cases/same.ts", file: "same.ll" })
    const good = { "a-change.js": moduleOf([entry(), stale]) }
    const passed = run(good, "- move the output\n")
    check(
      "nish-cmp: a per-change file excuses its difference, ahead of a wider entry in the shared list",
      passed.status === 0 &&
        passed.shown.includes("declared: 1 × tests/cases/moved.ts moved.ll — the output moved"),
      `exit ${passed.status}\n${passed.shown}`
    )
    check(
      "nish-cmp: an entry of a per-change file that excuses nothing is reported with its file",
      passed.shown.includes(
        "nothing differs at tests/cases/same.ts same.ll; the declaration in tests/nish-cmp/a-change.js can go"
      ),
      passed.shown
    )
    const unnamed = run(good, "- something else\n")
    check(
      "nish-cmp: a per-change entry whose words are in no release note fails the run",
      unnamed.status === 1 && unnamed.shown.includes('the declaration asks for "move the output"'),
      `exit ${unnamed.status}\n${unnamed.shown}`
    )
    const elsewhere = run({ "a-change.js": moduleOf([stale]) }, "- move the output\n")
    check(
      "nish-cmp: a per-change entry excuses no program but its own",
      elsewhere.status === 1 && elsewhere.shown.includes('the declaration asks for "a note nobody wrote"'),
      `exit ${elsewhere.status}\n${elsewhere.shown}`
    )
    const second = {
      ...good,
      "b-change.js": moduleOf([entry({ changelog: "say more", why: "it moved again" })]),
    }
    const both = run(second, "- move the output\n- say more\n")
    check(
      "nish-cmp: a second per-change entry for one place is shown as covered, not as stale",
      both.status === 0 &&
        both.shown.includes('it moved again (already covered by "move the output")') &&
        !both.shown.includes("the declaration in tests/nish-cmp/b-change.js can go"),
      `exit ${both.status}\n${both.shown}`
    )
    const unnamedSecond = run(second, "- move the output\n")
    check(
      "nish-cmp: a second per-change entry for one place still needs its words in a release note",
      unnamedSecond.status === 1 && unnamedSecond.shown.includes('the declaration asks for "say more"'),
      `exit ${unnamedSecond.status}\n${unnamedSecond.shown}`
    )
    const undoing = `export const declared = [
  { undo: (text) => text.replace("after", "before"), changelog: "move the output", why: "undone" },
]
`
    const undone = run({ "a-change.js": undoing }, "- move the output\n")
    check(
      "nish-cmp: an undo in a per-change file excuses the difference it turns back",
      undone.status === 0 && undone.shown.includes("declared: 1 × every program — undone"),
      `exit ${undone.status}\n${undone.shown}`
    )
    const repeated = run({ "a-change.js": moduleOf([narrow]) }, "- move the output\n")
    check(
      "nish-cmp: a per-change entry the runner's shared list already holds stops the run",
      repeated.status === 2 && repeated.shown.includes("the shared DECLARED list"),
      `exit ${repeated.status}\n${repeated.shown}`
    )
    const misnamed = run({ "a-change.mjs": moduleOf([entry()]) }, "- move the output\n")
    check(
      "nish-cmp: a file it would not load stops the run before anything is compiled",
      misnamed.status === 2 && misnamed.shown.includes("nish-cmp/a-change.mjs would not be loaded"),
      `exit ${misnamed.status}\n${misnamed.shown}`
    )

    // An entry about one row of CI's job. `HERE` is the row this machine stands
    // for and `ELSEWHERE` the other, so the cases hold on both.
    const unseen = (where, why = "the output moved") =>
      `not looked at here: ${where} — ${why} (it is about ${ELSEWHERE.arch}, and this run is on ${thisRow})`
    const expectRow = (what, ran, status, present, missing = []) =>
      check(
        `nish-cmp: ${what}`,
        ran.status === status &&
          present.every((text) => ran.shown.includes(text)) &&
          missing.every((text) => !ran.shown.includes(text)),
        `exit ${ran.status}\n${ran.shown}`
      )
    expectRow(
      "an entry about this row excuses its difference like any other",
      run({ "a.js": moduleOf([entry(HERE)]) }, "- move the output\n"),
      0,
      ["declared: 1 × tests/cases/moved.ts moved.ll — the output moved"],
      ["not looked at here"]
    )
    // Named with its own words, the shared list's wide entry covers the difference instead.
    expectRow(
      "an entry about the other row excuses nothing, and the run says it did not look",
      run({ "a.js": moduleOf([entry(ELSEWHERE)]) }, "- move the output\n- a note nobody wrote\n"),
      0,
      ["the shared list was asked first", unseen("tests/cases/moved.ts moved.ll")],
      ["moved.ll — the output moved\n", "the declaration in tests/nish-cmp/a.js can go"]
    )
    expectRow(
      "one place may have an entry for each row",
      run({ "a.js": moduleOf([entry(HERE), entry({ ...ELSEWHERE, why: "there" })]) }, "- move the output\n"),
      0,
      [
        "declared: 1 × tests/cases/moved.ts moved.ll — the output moved",
        unseen("tests/cases/moved.ts moved.ll", "there"),
      ]
    )

    // `--base`: the reference is the compiler of the commit a pull request
    // starts from, so only what the tree adds to that commit's list counts.
    const against = (base, files, more = [], seed = "", notes = "- move the output\n- say more\n") => {
      const directory = path.join(work, "base", "tests", "nish-cmp")
      fs.rmSync(directory, { recursive: true, force: true })
      fs.mkdirSync(directory, { recursive: true })
      for (const [file, text] of Object.entries(base)) {
        write(`base/tests/nish-cmp/${file}`, text)
      }
      return run(files, notes, ["--base", "base", ...more], seed)
    }
    const expectBase = (what, ran, status, present, missing = []) =>
      check(
        `nish-cmp --base: ${what}`,
        ran.status === status &&
          present.every((text) => ran.shown.includes(text)) &&
          missing.every((text) => !ran.shown.includes(text)),
        `exit ${ran.status}\n${ran.shown}`
      )
    const NOTHING = "FAIL nothing differs from the base at"
    const moved = { "a-change.js": moduleOf([entry()]) }
    expectBase("an entry the tree adds excuses the difference it makes", against({}, moved), 0, [
      "declared: 1 × tests/cases/moved.ts moved.ll — the output moved",
    ])
    expectBase(
      "an added entry about this row excuses its difference",
      against({}, { "a.js": moduleOf([entry(HERE)]) }),
      0,
      ["declared: 1 × tests/cases/moved.ts moved.ll — the output moved"],
      ["not looked at here"]
    )
    expectBase(
      "an added entry about this row that no difference matches fails the run",
      against({}, { ...moved, "b.js": moduleOf([{ ...stale, ...HERE }]) }),
      1,
      [`${NOTHING} tests/cases/same.ts same.ll`]
    )
    expectBase(
      "an added entry about the other row excuses nothing",
      against({}, { "a.js": moduleOf([entry(ELSEWHERE)]) }),
      1,
      ["1 undeclared difference(s)", unseen("tests/cases/moved.ts moved.ll")],
      ["declared: 1"]
    )
    expectBase(
      "an added entry about the other row is not judged, its words included",
      against(
        {},
        { ...moved, "b.js": moduleOf([{ ...stale, ...ELSEWHERE, changelog: "no note has this" }]) }
      ),
      0,
      [unseen("tests/cases/same.ts same.ll")],
      [NOTHING, "no note has this"]
    )
    expectBase(
      "an added undo about the other row is not judged either",
      against({}, { ...moved, "b.js": undoing.replace("undo:", `arch: "${ELSEWHERE.arch}", undo:`) }),
      0,
      ["declared: 1 × tests/cases/moved.ts moved.ll — the output moved", unseen("an undo", "undone")],
      [NOTHING]
    )
    expectBase(
      "an entry about the other row that the base has is not mentioned",
      against(
        { "b.js": moduleOf([{ ...stale, ...ELSEWHERE }]) },
        { ...moved, "b.js": moduleOf([{ ...stale, ...ELSEWHERE }]) }
      ),
      0,
      [],
      ["not looked at here"]
    )
    expectBase(
      "a run of named programs mentions the other row's entries for those alone",
      against(
        {},
        {
          "b.js": moduleOf([entry(ELSEWHERE), { ...stale, ...ELSEWHERE }]),
        },
        ["tests/cases/same.ts"]
      ),
      0,
      [unseen("tests/cases/same.ts same.ll")],
      [unseen("tests/cases/moved.ts moved.ll")]
    )
    expectBase(
      "an entry moved from the other row to this one is an added claim",
      against(
        { "b.js": moduleOf([{ ...stale, ...ELSEWHERE }]) },
        { ...moved, "b.js": moduleOf([{ ...stale, ...HERE }]) }
      ),
      1,
      [`${NOTHING} tests/cases/same.ts same.ll`]
    )
    expectBase(
      "an entry the base has excuses nothing, whichever file holds it",
      against(moved, { "renamed.js": moduleOf([entry()]) }),
      1,
      ["1 undeclared difference(s)"],
      [NOTHING]
    )
    expectBase(
      "the shared list excuses nothing",
      against({}, { "a-change.js": moduleOf([stale]) }),
      1,
      ["1 undeclared difference(s)"],
      ["a note nobody wrote"]
    )
    expectBase(
      "an entry the base has that no difference matches is not reported",
      against({ "old.js": moduleOf([stale]) }, { ...moved, "old.js": moduleOf([stale]) }),
      0,
      [],
      ["same.ll", "note: "]
    )
    expectBase(
      "an entry the tree adds that no difference matches fails the run with its file",
      against({}, good),
      1,
      [`${NOTHING} tests/cases/same.ts same.ll`, ": the declaration in tests/nish-cmp/a-change.js"]
    )
    expectBase(
      "a note corrected in the file that holds it is not an added claim",
      against(
        { "old.js": moduleOf([stale]) },
        { ...moved, "old.js": moduleOf([{ ...stale, changelog: "say more" }]) }
      ),
      0,
      [],
      [NOTHING, "note: "]
    )
    const correcting = { ...moved, "old.js": moduleOf([{ ...stale, changelog: "say more" }]) }
    expectBase(
      "a note corrected to words no release note has fails the run, matched or not",
      against({ "old.js": moduleOf([stale]) }, correcting, [], "", "- move the output\n"),
      1,
      ['the declaration asks for "say more"'],
      [NOTHING]
    )
    expectBase(
      "an entry whose note was corrected is in force, and excuses an output that moved there",
      against({ "old.js": moduleOf([entry({ changelog: "say more" })]) }, { "old.js": moduleOf([entry()]) }),
      0,
      ["declared: 1 × tests/cases/moved.ts moved.ll — the output moved"],
      [NOTHING]
    )
    expectBase(
      "a note corrected on the way to another file is an added claim",
      against(
        { "old.js": moduleOf([stale]) },
        { ...moved, "new.js": moduleOf([{ ...stale, changelog: "say more" }]) }
      ),
      1,
      [`${NOTHING} tests/cases/same.ts same.ll`]
    )
    expectBase(
      "a second place added to a file the base has is an added claim",
      against(moved, { "a-change.js": moduleOf([entry(), stale]) }, ["tests/cases/same.ts"]),
      1,
      [`${NOTHING} tests/cases/same.ts same.ll`]
    )
    expectBase(
      "a second added entry for one place is covered, not unmatched",
      against({}, { ...moved, "b-change.js": second["b-change.js"] }),
      0,
      ['it moved again (already covered by "move the output")'],
      [NOTHING]
    )
    expectBase("an added undo excuses the difference it turns back", against({}, { "a.js": undoing }), 0, [
      "declared: 1 × every program — undone",
    ])
    expectBase(
      "an undo the base has excuses nothing",
      against({ "a.js": undoing }, { "a.js": undoing }),
      1,
      ["1 undeclared difference(s)"],
      ["declared: 1"]
    )
    expectBase(
      "an entry the base has is not listed as covered by one the tree adds",
      against({ "b-change.js": second["b-change.js"] }, { ...moved, "b-change.js": second["b-change.js"] }),
      0,
      ["declared: 1 × tests/cases/moved.ts moved.ll — the output moved"],
      ["already covered"]
    )
    const idle = undoing.replace("after", "never written")
    expectBase(
      "an undo beside another the base has under the same note is an added one",
      against({ "a.js": idle }, { "a.js": idle, "b.js": undoing }),
      0,
      ["declared: 1 × every program — undone"],
      [NOTHING]
    )
    expectBase(
      "an added undo that turns nothing back fails the run",
      against({}, { ...moved, "b.js": idle }),
      1,
      [`${NOTHING} every program`, ": the declaration in tests/nish-cmp/b.js"]
    )
    expectBase(
      "an added entry for a program that is not in the corpus fails the run",
      against({}, { ...moved, "b.js": moduleOf([entry({ program: "tests/cases/typo.ts" })]) }),
      1,
      [`${NOTHING} tests/cases/typo.ts moved.ll`]
    )
    expectBase(
      "a run of named programs answers for the entries of those programs alone",
      against({}, { ...good, "b.js": idle }, ["tests/cases/moved.ts"]),
      0,
      [],
      [NOTHING]
    )
    expectBase(
      "a run of named programs still refuses their own unmatched entry",
      against({}, good, ["tests/cases/same.ts"]),
      1,
      [`${NOTHING} tests/cases/same.ts same.ll`]
    )

    // Declared late: an earlier pull request moved the output, so the base has
    // it already and only the last release still differs.
    fs.rmSync(asked, { force: true })
    expectBase(
      "an added entry only the last release differs at is accepted, and the run says so",
      against({}, good, [], release),
      0,
      [
        "declared late: tests/cases/same.ts same.ll — the output moved (differs from the last release, nish 1.0.0",
      ],
      [NOTHING]
    )
    const compiled = fs.existsSync(asked)
      ? [...new Set(fs.readFileSync(asked, "utf8").trim().split("\n"))]
      : []
    check(
      "nish-cmp --base: the last release compiles no program but the ones such entries name",
      compiled.join() === "same",
      compiled.join()
    )
    expectBase(
      "an added entry neither the base nor the last release differs at fails the run",
      against({}, { ...moved, "b.js": moduleOf([{ ...stale, file: "same.h" }]) }, [], release),
      1,
      [`${NOTHING} tests/cases/same.ts same.h or from the last release (nish 1.0.0)`],
      ["declared late"]
    )
    expectBase("without a last release to look in, the run says why the entry fails", against({}, good), 1, [
      `${NOTHING} tests/cases/same.ts same.ll, and it was not compared with the last release`,
    ])
    expectBase(
      "an undo is never looked for in the last release, because it names no program",
      against({}, { ...moved, "b.js": idle }, [], release),
      1,
      [`${NOTHING} every program, and an undo names no program`]
    )
    expectBase(
      "a late entry still needs its words in a release note",
      against(
        {},
        { ...moved, "b.js": moduleOf([{ ...stale, changelog: "say more" }]) },
        [],
        release,
        "- move the output\n"
      ),
      1,
      ["declared late: tests/cases/same.ts same.ll", 'the declaration asks for "say more"'],
      [NOTHING]
    )
    expectBase(
      "a last release that does not run stops the run",
      against({}, good, [], path.join(work, "absent.js")),
      2,
      ["nish-cmp: the last release: "]
    )

    // `bare` is refused for its sidecars by both, so the two passes of CI's
    // job share its entries: the IR is the second's, the rest the first's.
    write("tests/cases/bare.ts", "")
    const bare = entry({ program: "tests/cases/bare.ts", file: "bare.ll" })
    const header = { ...bare, file: "bare.h" }
    const onlyIr = ["--no-sidecars", "tests/cases/bare.ts"]
    expectBase(
      "the IR of a program both refuse is left to the IR-only pass",
      against({}, { ...moved, "b.js": moduleOf([bare]) }),
      0,
      ["refused"],
      [NOTHING]
    )
    expectBase(
      "a sidecar of a program both refuse is not",
      against({}, { ...moved, "b.js": moduleOf([header]) }),
      1,
      [`${NOTHING} tests/cases/bare.ts bare.h`]
    )
    expectBase(
      "the IR-only pass answers for IR and not for sidecars",
      against({}, { "b.js": moduleOf([bare, header]) }, onlyIr),
      0,
      ["declared: 1 × tests/cases/bare.ts bare.ll"],
      [NOTHING]
    )
    expectBase(
      "the IR-only pass refuses an entry for IR that did not move",
      against({}, { "b.js": moduleOf([stale]) }, ["--no-sidecars", "tests/cases/same.ts"]),
      1,
      [`${NOTHING} tests/cases/same.ts same.ll`]
    )
    expectBase(
      "the IR-only pass looks in the last release for IR alone too",
      against({}, { "b.js": moduleOf([bare]) }, [...onlyIr, "--candidate", "ref/nish.js"], release),
      0,
      ["declared late: tests/cases/bare.ts bare.ll"],
      [NOTHING]
    )
    const exits = { "b.js": moduleOf([{ ...bare, file: "exit" }]) }
    expectBase(
      "the exit code of a program both refuse is left to the IR-only pass",
      against({}, { ...moved, ...exits }),
      0,
      ["refused"],
      [NOTHING]
    )
    expectBase("and the IR-only pass answers for it", against({}, exits, onlyIr), 1, [
      `${NOTHING} tests/cases/bare.ts exit`,
    ])
    write("tests/cases/refused.ts", "")
    const never = entry({ program: "tests/cases/refused.ts", file: "refused.ll" })
    expectBase(
      "the IR of a program both refuse in the IR-only pass too is that pass's to answer for",
      against({}, { "b.js": moduleOf([never]) }, ["--no-sidecars", "tests/cases/refused.ts"]),
      1,
      [`${NOTHING} tests/cases/refused.ts refused.ll`]
    )
    fs.rmSync(path.join(work, "tests", "cases", "refused.ts"))
    fs.rmSync(path.join(work, "tests", "cases", "bare.ts"))

    // The last release refuses this program for its second copy of `std/`,
    // which is how the corpus reads and not an output that moved.
    const twoStds = "tests/link/std_relative_import/main.ts"
    write(twoStds, "")
    write(
      "refusing/nish.js",
      `${fakeCompiler("before").replace('stem === "refused"', 'stem === "main"').replace("no sidecars", "error: `GpuContext` cannot declare `[Symbol.dispose]`: in this version `using` takes only `scope()`")}`
    )
    expectBase(
      "a refusal over two copies of the library is no move for a late entry to name",
      against(
        {},
        { "b.js": moduleOf([entry({ program: twoStds, file: "exit" })]) },
        [twoStds, "--candidate", "ref/nish.js"],
        path.join(work, "refusing", "nish.js")
      ),
      1,
      [`${NOTHING} ${twoStds} exit`],
      ["declared late"]
    )
    fs.rmSync(path.join(work, "tests", "link"), { recursive: true, force: true })

    expectBase("a base whose declarations cannot be read stops the run", against({ "a.mjs": "" }, moved), 2, [
      "--base base: ",
      "a.mjs would not be loaded",
    ])
    const bareFlag = run(moved, "- move the output\n", ["--base"])
    check(
      "nish-cmp --base: a missing tree is a usage error",
      bareFlag.status === 2,
      `exit ${bareFlag.status}\n${bareFlag.shown}`
    )

    // The seed builds the candidate even when the reference is another
    // compiler: the one that links leaves its own name in what it writes.
    write("seed/nish.js", fakeCompiler("linked by the seed"))
    write("other/nish.js", fakeCompiler("linked by the reference"))
    const linked = path.join(work, "build", "self", "compile")
    fs.mkdirSync(path.dirname(linked), { recursive: true })
    declare(moved, "- move the output\n")
    const building = [runner, "--reference", "other/nish.js", "tests/cases/same.ts"]
    const built = spawned(building, path.join(work, "seed", "nish.js"))
    const builder = fs.existsSync(linked)
      ? fs.readFileSync(linked, "utf8")
      : `nothing was linked\n${built.stderr}`
    check(
      "nish-cmp: NISH_BOOTSTRAP builds the candidate when --reference names another compiler",
      builder === "linked by the seed",
      builder
    )

    fuzzBaseChecks({ check, root, work, write, spawned, release })

    // A reader that has gone: the exit status is still the comparison's.
    declare(good, "- move the output\n")
    const gone = spawn(process.execPath, compared, {
      cwd: work,
      stdio: ["ignore", "pipe", "ignore"],
      timeout: LIMIT,
    })
    gone.stdout.destroy()
    await once(gone, "close")
    check(
      "nish-cmp: a reader that closes the pipe early does not fail the run",
      gone.exitCode === 0,
      `exit ${gone.exitCode}`
    )

    // A reader slower than the run: nothing is read until the report, the last
    // thing the run writes, is there. What the pipe could not hold by then is
    // lost if the run exits without waiting for it (#3858).
    const long = entry({ program: `tests/cases/${"long".repeat(400_000)}.ts` })
    declare({ "a-change.js": moduleOf([entry(), long]) }, "- move the output\n")
    const found = path.join(work, "found.json")
    const slow = spawn(process.execPath, [...compared, "--report", found], {
      cwd: work,
      stdio: ["ignore", "pipe", "ignore"],
      timeout: LIMIT,
    })
    const closed = once(slow, "close")
    while (!fs.existsSync(found) && slow.exitCode === null && slow.signalCode === null) {
      await delay(20)
    }
    let output = ""
    slow.stdout.setEncoding("utf8").on("data", (text) => {
      output += text
    })
    await closed
    check(
      "nish-cmp: everything it prints reaches a slow reader, the summary line last",
      output.length > 1024 * 1024 && /undeclared difference\(s\)\n$/.test(output),
      `${output.length} characters, ending ${JSON.stringify(output.slice(-200))}`
    )
  } finally {
    fs.rmSync(work, { recursive: true, force: true })
  }
}
