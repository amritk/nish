/**
 * The `sync-main` section: `scripts/sync-main.mjs`, run in a repository of its
 * own whose generators are stubs, through a merge that stales each row of its
 * table.
 */
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { ROWS } from "../../scripts/sync-main.mjs"
import { CORPUS_DIRS } from "../self/corpus.js"
import { buildDir, check, picks, root, selects } from "./harness.js"

/**
 * What each stubbed command writes (`out`, and `also` beside it), and one file
 * for each kind of path that makes it stale. Kept apart from `ROWS`, so a path
 * dropped there fails here.
 */
const GENERATORS = {
  "node tests/self/goldens.js --update": {
    script: "tests/self/goldens.js",
    out: "tests/self/goldens/checked/a.txt",
    also: [
      "tests/self/goldens/diagnostics.txt",
      "tests/self/goldens/symbols.txt",
      "tests/self/goldens/types.txt",
    ],
    reads: [
      "bench/a/main.ts",
      "docs/cookbook/a.args",
      "examples/a.ts",
      "src/a.ts",
      "src/diagnostics/codes.ts",
      "src/driver/a.ts",
      "std/a.ts",
      "tests/cases/a.args",
      "tests/cases/a.ts",
      "tests/cases/a/args",
      "tests/differential/corpus/a.ts",
      "tests/parser/a.ts",
      "tests/self/types.ts",
    ],
  },
  "node tests/differential/goldens.js --update": {
    script: "tests/differential/goldens.js",
    out: "tests/differential/goldens/rewrites.txt",
    reads: ["tests/cases/a.args", "tests/cases/a.ts", "tests/differential/corpus/a.ts"],
  },
  "node scripts/gen-reference.mjs": {
    script: "scripts/gen-reference.mjs",
    out: "docs/reference/a.md",
    also: ["scalar.config.json"],
    reads: [
      "docs/LANGUAGE.md",
      "runtime/nish.d.ts",
      "schemas/a.json",
      "scripts/codes-registry.js",
      "scripts/flat-lists.mjs",
      "scripts/gen-reference.mjs",
      "scripts/language-pages.mjs",
      "scripts/route-head.mjs",
      "scripts/typedoc-nish-widths.mjs",
      "scripts/undocumented.txt",
      "src/diagnostics/codes.ts",
      "src/driver/a.ts",
      "std/a.ts",
      "tests/wordings/a.txt",
    ],
  },
  "NISH=build/nish bash docs/cookbook/regen.sh": {
    script: "docs/cookbook/regen.sh",
    out: "docs/IR_COOKBOOK.md",
    reads: ["docs/cookbook/a.args", "src/a.ts", "src/diagnostics/codes.ts", "src/driver/a.ts", "std/a.ts"],
  },
  "node examples/break-web/build.mjs": {
    script: "examples/break-web/build.mjs",
    out: "docs/site/break/manifest.json",
    reads: [
      "examples/break-web/shell.mjs",
      "runtime/page-game.mjs",
      "runtime/runtime-wasm.c",
      "runtime/wasm-memories.mjs",
      "scripts/build.sh",
      "src/a.ts",
      "src/diagnostics/codes.ts",
      "src/driver/a.ts",
      "std/a.ts",
    ],
  },
  "node examples/gfx/demos/build.mjs": {
    script: "examples/gfx/demos/build.mjs",
    out: "demos/manifest.json",
    reads: [
      "docs/site/mark.svg",
      "examples/gfx/demos/web/index.html",
      "runtime/nish.h",
      "runtime/page-game.mjs",
      "runtime/runtime-cross.c",
      "runtime/runtime-parallel.c",
      "runtime/runtime-wasm.c",
      "runtime/wasm-memories.mjs",
      "scripts/build.sh",
      "src/a.ts",
      "src/diagnostics/codes.ts",
      "src/driver/a.ts",
      "std/a.ts",
    ],
  },
}
const BUILD = "npm run build"
const BREAK = "node examples/break-web/build.mjs"
const DEMOS = "node examples/gfx/demos/build.mjs"
const REFERENCE = "node scripts/gen-reference.mjs"
const COOKBOOK = "NISH=build/nish bash docs/cookbook/regen.sh"
const SELF = "node tests/self/goldens.js --update"
const DIFFERENTIAL = "node tests/differential/goldens.js --update"
/** The commands that run the compiler, so the build comes before them. */
const COMPILERS = [COOKBOOK, BREAK, DEMOS]

/**
 * Every generator of the fixture, the build included. It logs how it was run,
 * then answers `--check` or writes its files from the files it reads. A
 * `build/fail` that names its script makes it fail.
 */
const STUB = `
import fs from "node:fs"
import path from "node:path"
const script = process.env.STUB ?? path.relative(process.cwd(), process.argv[1])
const args = process.argv.slice(2)
const nish = process.env.NISH === undefined ? "" : "NISH=" + process.env.NISH + " "
const spelled = script === "build" ? "npm run build" : [nish + (script.endsWith(".sh") ? "bash" : "node"), script, ...args].join(" ")
fs.appendFileSync("build/ran", spelled + "\\n")
if (fs.existsSync("build/fail") && fs.readFileSync("build/fail", "utf8") === script) {
  console.error("the stub was told to fail")
  process.exit(3)
}
if (script === "build") {
  process.exit(0)
}
const { out, also = [], reads } = Object.values(JSON.parse(fs.readFileSync("generators.json", "utf8"))).find((g) => g.script === script)
const text = reads.map((file) => file + ": " + (fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "none\\n")).join("")
if (args.includes("--check")) {
  process.exit([out, ...also].every((file) => fs.existsSync(file) && fs.readFileSync(file, "utf8") === text) ? 0 : 1)
}
for (const file of [out, ...also]) {
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, text)
}
console.log("wrote " + out)
`

/** A code span that is a command: an interpreter or the compiler with arguments, or a script by its path. */
const COMMAND =
  /^(?:[A-Z_]+=\S+ )*(?:(?:node|bash|sh|npm|npx|python3?|build\/nish) |\S+\.(?:sh|js|mjs|cjs|py)(?: |$))/

/**
 * The generators a Run cell of CLAUDE.md's "Generated files" table names, each
 * once: not a command's `--check`, nor `npm run sync-main`, which runs them.
 */
const claudeCommands = () => {
  const text = fs.readFileSync(path.join(root, "CLAUDE.md"), "utf8").split("\n")
  const start = text.findIndex((line) => line.startsWith("| What changed | Run |"))
  const rows = text.slice(start + 2)
  const spans = rows
    .slice(
      0,
      rows.findIndex((line) => !line.startsWith("|"))
    )
    .flatMap((line) => [...line.split(" | ")[1].matchAll(/`([^`]+)`/g)].map(([, code]) => code))
  return [
    ...new Set(
      spans.filter(
        (code) => COMMAND.test(code) && !code.endsWith(" --check") && !code.startsWith("npm run sync-main")
      )
    ),
  ]
}

export const syncMainSections = () => {
  if (!picks("syncMain")) {
    return
  }
  if (!selects("sync-main")) {
    return
  }
  const named = claudeCommands()
  const have = ROWS.map((row) => row.command)
  check(
    "sync-main: every generator CLAUDE.md's table names is in the script's, and no other",
    [...named].sort().join("\n") === [...have].sort().join("\n"),
    `CLAUDE.md names:\n${named.join("\n")}\nscripts/sync-main.mjs has:\n${have.join("\n")}`
  )
  const missing = ROWS.flatMap((row) => [...row.reads, ...row.whole, ...row.partly]).filter((spec) => {
    const [head, tail] = spec.split("*")
    if (tail === undefined || head.endsWith("/")) {
      return !fs.existsSync(path.join(root, head))
    }
    // A glob in the middle of a name, as `runtime/page*.mjs`, has to match one.
    const dir = path.join(root, path.dirname(head))
    const names = fs.existsSync(dir) ? fs.readdirSync(dir) : []
    return !names.some((name) => name.startsWith(path.basename(head)) && name.endsWith(tail))
  })
  check(
    "sync-main: every path in the table is one the repository has",
    missing.length === 0,
    `no such path: ${missing.join(", ")}`
  )
  const corpus = [...CORPUS_DIRS, "std"].flatMap((dir) => [`${dir}/*.ts`, `${dir}/*.args`, `${dir}/*/args`])
  const self = ROWS.find((row) => row.command === SELF)
  check(
    "sync-main: the self goldens' row reads every directory tests/self/corpus.js does, and std/",
    [...self.reads].sort().join("\n") === [...corpus, "tests/self/"].sort().join("\n"),
    `the corpus is:\n${corpus.join("\n")}\nthe row reads:\n${self.reads.join("\n")}`
  )

  const repo = path.join(buildDir, "sync-main")
  fs.rmSync(repo, { recursive: true, force: true })
  // Without the caller's GIT_* variables: a GIT_DIR among them would point the
  // fixture's git at the caller's repository.
  const env = {
    ...Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith("GIT_"))),
    GIT_CONFIG_GLOBAL: "/dev/null",
    GIT_CONFIG_NOSYSTEM: "1",
    GIT_AUTHOR_NAME: "T",
    GIT_AUTHOR_EMAIL: "t@example.com",
    GIT_COMMITTER_NAME: "T",
    GIT_COMMITTER_EMAIL: "t@example.com",
    NPM_CONFIG_UPDATE_NOTIFIER: "false",
  }
  const spawn = (cmd, args) => spawnSync(cmd, args, { cwd: repo, encoding: "utf8", env, timeout: 120000 })
  /** Run git in the fixture; a step of the fixture's own that fails throws. */
  const git = (...args) => {
    const r = spawn("git", args)
    if (r.status !== 0) {
      throw new Error(`git ${args.join(" ")}: ${r.stdout}${r.stderr}`)
    }
    return r.stdout
  }
  /** Write files, or delete one whose text is null. */
  const write = (files) => {
    for (const [file, text] of Object.entries(files)) {
      const at = path.join(repo, file)
      if (text === null) {
        fs.rmSync(at)
      } else {
        fs.mkdirSync(path.dirname(at), { recursive: true })
        fs.writeFileSync(at, text)
      }
    }
  }
  const read = (file) => {
    const at = path.join(repo, file)
    return fs.existsSync(at) ? fs.readFileSync(at, "utf8") : null
  }
  /** What each of a command's files holds when it is fresh. */
  const fresh = (command) =>
    GENERATORS[command].reads.map((file) => `${file}: ${read(file) ?? "none\n"}`).join("")
  const outs = (commands) =>
    commands.flatMap((command) => [GENERATORS[command].out, ...(GENERATORS[command].also ?? [])])
  /** The files of `commands` that are not staged fresh. */
  const notFresh = (commands) =>
    commands.flatMap((command) =>
      outs([command]).filter((file) => {
        const staged = spawn("git", ["show", `:${file}`])
        return staged.status !== 0 || staged.stdout !== fresh(command)
      })
    )

  const every = Object.keys(GENERATORS)
  const specimens = [...new Set(every.flatMap((command) => GENERATORS[command].reads))].sort()
  fs.mkdirSync(repo, { recursive: true })
  const seed = {
    ".gitignore": "build/\n",
    "README.md": "readme\n",
    "demos/old.html": "old\n",
    "generators.json": JSON.stringify(GENERATORS),
    "package.json": JSON.stringify({ type: "module", scripts: { build: "STUB=build node stub.mjs" } }),
    "scripts/sync-main.mjs": fs.readFileSync(path.join(root, "scripts", "sync-main.mjs"), "utf8"),
    "stub.mjs": STUB,
    "tests/self/goldens/support.txt": "recorded\n",
    ...Object.fromEntries(specimens.map((file) => [file, "seed\n"])),
    ...Object.fromEntries(
      every.map((command) => {
        const { script } = GENERATORS[command]
        return [script, script.endsWith(".sh") ? `STUB=${script} exec node stub.mjs "$@"\n` : STUB]
      })
    ),
  }
  write(seed)
  write(Object.fromEntries(every.flatMap((command) => outs([command]).map((file) => [file, fresh(command)]))))
  git("init", "-q", "-b", "main")
  git("remote", "add", "origin", ".")
  git("add", "-A")
  git("commit", "-q", "-m", "seed")
  git("tag", "seed")

  const commit = (branch, files) => {
    git("checkout", "-q", "-B", branch, "seed")
    if (files !== null) {
      write(files)
      git("add", "-A")
      git("commit", "-q", "-m", branch)
    }
  }
  /** A branch with `ours` and a main with `theirs`, both from the seed; null makes no commit. */
  const fork = (ours, theirs) => {
    git("reset", "-q", "--hard")
    git("clean", "-fdxq")
    fs.mkdirSync(path.join(repo, "build"))
    commit("main", theirs)
    commit("branch", ours)
  }
  /** Run the script; `ran` is what it started since the last run, in order. */
  const sync = (...args) => {
    fs.rmSync(path.join(repo, "build", "ran"), { force: true })
    const r = spawn("node", ["scripts/sync-main.mjs", ...args])
    const ran = (read("build/ran") ?? "").split("\n").filter((line) => line !== "")
    return { status: r.status, ran, said: `${r.stdout}${r.stderr}` }
  }
  const merging = () => fs.existsSync(path.join(repo, ".git", "MERGE_HEAD"))
  /** The commands of a run, its checks left out, without regard to their order. */
  const same = (ran, commands) =>
    ran
      .filter((line) => !line.endsWith("--check"))
      .sort()
      .join("\n") === [...commands].sort().join("\n")
  const shown = (r) => `exit ${r.status}, ran:\n${r.ran.join("\n")}\nsaid:\n${r.said}`

  // A merge that stales each row: main moves one file and leaves what is made
  // from it as it was, and the branch touches none of it.
  for (const file of specimens) {
    fork({ "README.md": "ours\n" }, { [file]: `${seed[file]}\n` })
    const r = sync()
    const due = every.filter((command) => GENERATORS[command].reads.includes(file))
    const builds = due.some((command) => COMPILERS.includes(command))
    const stale = notFresh(due)
    check(
      `sync-main: a merge that moves ${file} regenerates and stages what is made from it, and nothing else`,
      r.status === 0 &&
        merging() &&
        same(r.ran, builds ? [BUILD, ...due] : due) &&
        (!builds || r.ran[0] === BUILD) &&
        stale.length === 0,
      `stale: ${stale.join(", ")}\n${shown(r)}`
    )
  }

  fork({ "runtime/nish.h": "ours\n" }, { "README.md": "theirs\n" })
  const branchOnly = sync()
  check(
    "sync-main: a file only the branch moved regenerates too",
    branchOnly.status === 0 && same(branchOnly.ran, [BUILD, DEMOS]) && notFresh([DEMOS]).length === 0,
    shown(branchOnly)
  )

  fork({ "README.md": "ours\n" }, { "runtime/nish.h": null, "docs/nish.h": "seed\n" })
  const renamed = sync()
  check(
    "sync-main: a file renamed out of a row's paths regenerates it",
    renamed.status === 0 && same(renamed.ran, [BUILD, DEMOS]),
    shown(renamed)
  )

  fork({ "README.md": "ours\n" }, { "docs/guide.md": "theirs\n" })
  const nothing = sync()
  check(
    "sync-main: a merge that moves nothing generated runs nothing, and says how to finish it",
    nothing.status === 0 &&
      nothing.ran.length === 0 &&
      nothing.said.includes("nothing a generated file is made from moved") &&
      nothing.said.includes("git commit --no-edit"),
    shown(nothing)
  )

  // The branch has all of main: there is no merge, and its own files are held.
  fork({ "docs/LANGUAGE.md": "ours\n" }, null)
  const upToDate = sync()
  check(
    "sync-main: a branch that has all of main regenerates what it moved itself",
    upToDate.status === 0 &&
      !merging() &&
      same(upToDate.ran, [REFERENCE]) &&
      notFresh([REFERENCE]).length === 0 &&
      upToDate.said.includes("then commit it"),
    shown(upToDate)
  )

  // Break's page is rebuilt only when its check fails.
  const src = { "src/a.ts": "theirs\n" }
  fork({ "README.md": "ours\n" }, src)
  write(src)
  const page = fresh(BREAK)
  fork({ "README.md": "ours\n" }, { ...src, [GENERATORS[BREAK].out]: page })
  const held = sync()
  check(
    "sync-main: docs/site/break/ is not rebuilt when its check passes",
    held.status === 0 && held.ran.includes(`${BREAK} --check`) && !held.ran.includes(BREAK),
    shown(held)
  )

  // A conflict in every file a command writes whole, one of them deleted on
  // one side and no longer written by its command.
  const WHOLE = [SELF, REFERENCE, BREAK, DEMOS]
  const conflicted = (commands, text) =>
    Object.fromEntries(
      outs(commands)
        .filter((file) => file !== "scalar.config.json")
        .map((file) => [file, `${text}\n`])
    )
  fork(
    { ...conflicted(WHOLE, "ours"), "demos/old.html": null },
    { ...conflicted(WHOLE, "theirs"), "demos/old.html": "theirs\n" }
  )
  const taken = sync()
  const left = notFresh(WHOLE)
  check(
    "sync-main: a conflict in a file a command writes whole is taken out and regenerated",
    taken.status === 0 &&
      merging() &&
      same(taken.ran, [BUILD, ...WHOLE]) &&
      left.length === 0 &&
      git("ls-files", "-u", "demos/old.html") === "" &&
      read("demos/old.html") === null,
    `not regenerated: ${left.join(", ")}\n${shown(taken)}`
  )

  // The files written in part or frozen, a source, and the golden beside the
  // self goldens that their command does not write: each stops the merge, while
  // the whole files beside them are taken out as above.
  const BY_HAND = [
    ...outs([DIFFERENTIAL, COOKBOOK]),
    "scalar.config.json",
    "README.md",
    "tests/self/goldens/support.txt",
  ]
  const byHand = (text) => Object.fromEntries(BY_HAND.map((file) => [file, `${text}\n`]))
  fork(
    { ...byHand("ours"), ...conflicted([SELF], "ours") },
    { ...byHand("theirs"), ...conflicted([SELF], "theirs") }
  )
  const stopped = sync()
  check(
    "sync-main: a conflict in a file written in part, a frozen or recorded one or a source stops the merge, named",
    stopped.status === 1 &&
      merging() &&
      stopped.ran.length === 0 &&
      BY_HAND.every((file) => stopped.said.includes(`\n  ${file}\n`)) &&
      outs([SELF]).every((file) => !stopped.said.includes(`\n  ${file}\n`)) &&
      git("diff", "--name-only", "--diff-filter=U").trim().split("\n").sort().join() ===
        [...BY_HAND].sort().join(),
    shown(stopped)
  )
  write(byHand("both"))
  git("add", ...BY_HAND)
  const resumed = sync("--continue")
  const due = [SELF, DIFFERENTIAL, REFERENCE, COOKBOOK]
  check(
    "sync-main: --continue regenerates every file that was in conflict, resolved by hand or taken out",
    resumed.status === 0 &&
      merging() &&
      same(resumed.ran, [BUILD, ...due]) &&
      notFresh(due).length === 0 &&
      git("show", ":tests/self/goldens/support.txt") === "both\n",
    shown(resumed)
  )

  // What the resolution itself moves: a file only the branch moved and one only
  // main moved, each put back to the merge base's text, and one neither touched.
  fork(
    { "README.md": "ours\n", "docs/LANGUAGE.md": "ours\n" },
    { "README.md": "theirs\n", "runtime/nish.h": "theirs\n" }
  )
  sync()
  write({
    "README.md": "both\n",
    "docs/LANGUAGE.md": "seed\n",
    "runtime/nish.h": "seed\n",
    "tests/parser/a.ts": "by hand\n",
  })
  git("add", "-A")
  const edited = sync("--continue")
  check(
    "sync-main: --continue regenerates what either side moved and what a resolution by hand did",
    edited.status === 0 &&
      same(edited.ran, [SELF, REFERENCE, BUILD, DEMOS]) &&
      notFresh([SELF, REFERENCE, DEMOS]).length === 0,
    shown(edited)
  )

  for (const [what, script, ran] of [
    ["the build", "build", [BUILD]],
    ["a command", GENERATORS[BREAK].script, [BUILD, `${BREAK} --check`, BREAK]],
  ]) {
    fork({ "README.md": "ours\n" }, { "scripts/build.sh": "theirs\n" })
    write({ "build/fail": script })
    const failed = sync()
    fs.rmSync(path.join(repo, "build", "fail"))
    const retried = sync("--continue")
    check(
      `sync-main: ${what} that fails stops the run with the merge open, and --continue takes it up again`,
      failed.status === 1 &&
        failed.ran.join() === ran.join() &&
        failed.said.includes("the stub was told to fail") &&
        failed.said.includes("the merge is left open") &&
        retried.status === 0 &&
        notFresh([BREAK, DEMOS]).length === 0,
      `${shown(failed)}\nthen ${shown(retried)}`
    )
  }

  // The same with no merge to leave open, after a command that did write.
  fork({ "std/a.ts": "ours\n" }, null)
  write({ "build/fail": GENERATORS[REFERENCE].script })
  const halfway = sync()
  fs.rmSync(path.join(repo, "build", "fail"))
  const dirty = git("status", "--porcelain")
  git("restore", ".")
  // New files a failed run wrote, where a row both reads and writes: whole, and in part.
  write({
    "tests/self/goldens/checked/new.txt": "left\n",
    "tests/differential/goldens/new.txt": "left\n",
  })
  const again = sync()
  check(
    "sync-main: a command that fails with no merge open says how to put back what was rewritten, and that works",
    halfway.status === 1 &&
      !merging() &&
      dirty !== "" &&
      halfway.said.includes("`git restore .` puts back the files it rewrote (a new one can stay)") &&
      again.status === 0 &&
      notFresh([SELF, REFERENCE, COOKBOOK, BREAK, DEMOS]).length === 0,
    `left:\n${dirty}\n${shown(halfway)}\nthen ${shown(again)}`
  )

  // A git step that fails before there is a merge to leave open.
  fork({ "README.md": "ours\n" }, { "new.md": "theirs\n" })
  write({ "new.md": "untracked\n" })
  const blocked = sync()
  check(
    "sync-main: a merge git will not start stops the run, and leaves the file in its way",
    blocked.status === 1 &&
      !merging() &&
      blocked.said.includes("git merge origin/main failed") &&
      read("new.md") === "untracked\n",
    shown(blocked)
  )
  fork({ "README.md": "ours\n" }, { "docs/LANGUAGE.md": "theirs\n" })
  git("remote", "set-url", "origin", "./nowhere")
  const unfetched = sync()
  git("remote", "set-url", "origin", ".")
  check(
    "sync-main: a fetch that fails stops the run before it merges",
    unfetched.status === 1 &&
      !merging() &&
      unfetched.ran.length === 0 &&
      unfetched.said.includes("git fetch origin main failed"),
    shown(unfetched)
  )

  // The runs that are refused before anything moves.
  fork({ "README.md": "ours\n" }, { "docs/guide.md": "theirs\n" })
  sync()
  const refused = [["a merge already in progress", sync(), "a merge is already in progress"]]
  fork({ "README.md": "ours\n" }, { "README.md": "theirs\n" })
  refused.push(
    ["--continue with no merge in progress", sync("--continue"), "needs a merge in progress"],
    ["an unknown argument", sync("--now"), "unknown argument --now"]
  )
  write({ "README.md": "uncommitted\n" })
  refused.push(["a working tree with uncommitted changes", sync(), "has uncommitted changes"])
  fork({ "README.md": "ours\n" }, { "docs/guide.md": "theirs\n" })
  write({ "notes.md": "untracked\n", "std/new.ts": "untracked\n" })
  refused.push([
    "an untracked file a generator reads",
    sync(),
    "commit or move them first:\n\n  std/new.ts\n",
  ])
  fork({ "README.md": "ours\n" }, { "docs/guide.md": "theirs\n" })
  write({ "std/café.ts": "untracked\n" })
  refused.push([
    "an untracked file with a name git would quote",
    sync(),
    "commit or move them first:\n\n  std/café.ts\n",
  ])
  fork({ "README.md": "ours\n" }, { "README.md": "theirs\n" })
  sync()
  write({ "README.md": "both\n", "std/new.ts": "untracked\n" })
  git("add", "README.md")
  refused.push([
    "an untracked file made while a conflict was resolved",
    sync("--continue"),
    "`git add` or move them first:\n\n  std/new.ts\n",
  ])
  for (const [what, r, why] of refused) {
    check(
      `sync-main: ${what} is refused with exit 2`,
      r.status === 2 && r.ran.length === 0 && r.said.includes(why),
      shown(r)
    )
  }
}
