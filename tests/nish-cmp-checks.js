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
import { loadDeclared } from "./nish-cmp-declared.js"

/** What `tests/nish-cmp.js` imports, which is what a copy of it needs beside it. */
const RUNNER = [
  "nish-cmp.js",
  "nish-cmp-declared.js",
  "pool.js",
  "allow-panics.js",
  "self/corpus.js",
  "self/seed.js",
]

/**
 * A compiler that writes one `.ll` holding `line`, or `same` for the program
 * called that. It refuses the sidecars of the one called `bare`, as both real
 * compilers refuse some programs', and `--link` writes `line` as the binary.
 */
const fakeCompiler = (line) => `import fs from "node:fs"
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
if (stem === "bare" && args.includes("--emit-header")) {
  process.stderr.write("no sidecars\\n")
  process.exit(1)
}
const text = stem === "same" ? "same" : ${JSON.stringify(line)}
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
    const run = (files, notes, more = []) => {
      declare(files, notes)
      const args = [...compared, ...more]
      const ran = spawnSync(process.execPath, args, {
        cwd: work,
        encoding: "utf8",
        maxBuffer: 64 * 1024 * 1024,
        timeout: LIMIT,
      })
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

    // `--base`: the reference is the compiler of the commit a pull request
    // starts from, so only what the tree adds to that commit's list counts.
    const against = (base, files, more = []) => {
      const directory = path.join(work, "base", "tests", "nish-cmp")
      fs.rmSync(directory, { recursive: true, force: true })
      fs.mkdirSync(directory, { recursive: true })
      for (const [file, text] of Object.entries(base)) {
        write(`base/tests/nish-cmp/${file}`, text)
      }
      return run(files, "- move the output\n- say more\n", ["--base", "base", ...more])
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
      [`${NOTHING} tests/cases/same.ts same.ll: the declaration in tests/nish-cmp/a-change.js`]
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
      [`${NOTHING} every program: the declaration in tests/nish-cmp/b.js`]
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
    fs.rmSync(path.join(work, "tests", "cases", "bare.ts"))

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
    const built = spawnSync(process.execPath, building, {
      cwd: work,
      encoding: "utf8",
      timeout: LIMIT,
      env: { ...process.env, NISH_BOOTSTRAP: path.join(work, "seed", "nish.js") },
    })
    const builder = fs.existsSync(linked)
      ? fs.readFileSync(linked, "utf8")
      : `nothing was linked\n${built.stderr}`
    check(
      "nish-cmp: NISH_BOOTSTRAP builds the candidate when --reference names another compiler",
      builder === "linked by the seed",
      builder
    )

    // A reader slower than the run: nothing is read until the report, the last
    // thing the run writes, is there. What the pipe could not hold by then is
    // lost if the run exits without waiting for it (#3858).
    declare({ "a-change.js": moduleOf([entry(), stale]) }, "- move the output\n")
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
