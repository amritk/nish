/**
 * Cases for the related checks of `scripts/ci-scope.mjs` (docs/wp10-ci.md,
 * "The related checks"): what a change to one file runs. They take the module
 * as an argument, so a copy with one rule removed can be held against them.
 */
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { isDeepStrictEqual } from "node:util"
import ts from "typescript"
import { CORPUS_DIRS } from "../self/corpus.js"
import { OWN_ROWS, TAKEN_BACK } from "../suite-budget.js"
import { SECTION_LINKS } from "../suite/sections.js"
import { uncovered } from "../suite/std-reads.js"

const PLAIN = {
  // It links the runtime, as almost every section does, so its row names a unit of it.
  alpha: {
    files: [
      ...["docs/guide/a.md", "docs/guide/b.md", "std/leaf.ts", "runtime/runtime-text.c"],
      "docs/reference/codes/**",
    ],
    lists: [],
  },
  beta: {
    files: ["tests/cases/one.ts", "tests/data/seed.txt", "tests/data/more/deep.txt", "std/middle.ts"],
    lists: ["docs/guide"],
  },
  gamma: {
    files: ["bench/fast.ts", "examples/show.ts", "tests/suite/unread.js", ".refcache/lib/a.c"],
    lists: ["tests/link", "tests/data"],
  },
  delta: {
    files: [
      ...["scripts/tool.mjs", "std/orphan.ts", "std/shown.ts", "tests/nish-cmp.js"],
      ...["docs/IR_COOKBOOK.md", "docs/cookbook/page.ts", "tests/smoke/run.js", "tests/allow-panics.js"],
      "tests/nish-cmp/**",
    ],
    lists: ["**"],
  },
  selfHosting: { everything: true },
  // Sections the script names: a compiler's, a runtime's, a socket's, the emitter's and two that scan text.
  cliChecks: { files: ["src/**", "runtime/**"], lists: [] },
  hardening: { files: ["runtime/**", "docs/untraced.md"], lists: [], traced: false },
  netTcp: { files: ["runtime/**"], lists: [] },
  emitTs: { files: ["src/**"], lists: [] },
  ciScope: { files: ["tests/scanned.js"], lists: [] },
  licences: { files: ["tests/boot.json", "tests/scanned.js"], lists: ["**"] },
  arrowCorpus: { files: [], lists: [] },
}

/** A small checkout, whose every reader is known. */
export const small = {
  files: new Set([
    ...["docs/guide/a.md", "docs/guide/b.md", "bench/fast.ts", "examples/show.ts", "scripts/tool.mjs"],
    ...["std/leaf.ts", "std/middle.ts", "std/compiler.ts", "std/math.ts", "std/orphan.ts", "src/cli.ts"],
    ...["tests/cases/one.ts", "tests/cases/one.out", "tests/cases/two.ts", "tests/data/seed.txt"],
    ...["tests/cases/one.v2.ts", "tests/cases/one.v2.out", "std/shown.ts", "docs/cookbook/page.ts"],
    ...["tests/link/pair/main.ts", "tests/link/pair/part.ts", "tests/link/solo/main.ts"],
    ...["tests/link/refused/main.ts", "tests/link/refused/expected.err"],
    ...["tests/link/net_echo/main.ts", "tests/link/json_text/main.ts"],
    ...["tests/suite/first.js", "tests/suite/second.js", "tests/suite/cases.js", "tests/suite/link.js"],
    ...["tests/used.js", "tests/scanned.js", "tests/deep.js", "docs/unread.md", "docs/reference/old.md"],
    ...[".refcache/lib/a.c", ".refcache/lib/b.c", "rfcs/rfc1.txt", ".claude/plans/old.plan.md"],
  ]),
  startup: {
    files: [
      ...["docs/boot.md", "tests/boot.json", "std/leaf.ts", "tests/cases/two.ts"],
      ...["tests/used.js", "tests/scanned.js", "tests/deep.js"],
    ],
    lists: [],
  },
  rows: PLAIN,
  costs: { shardOne: 90, link: { pair: 2, solo: 3 }, alpha: 100, beta: 100, delta: 100, selfHosting: 400 },
  ownSeconds: { pair: 2, solo: 3 },
  harness: new Set(["tests/suite/harness.js", "tests/deep.js"]),
  helpers: new Map([
    ["tests/used.js", ["alpha", "delta"]],
    ["tests/deep.js", ["alpha"]],
    ["tests/self/seed.js", ["alpha"]],
  ]),
  sections: Object.keys(PLAIN),
  areas: {
    "tests/suite/first.js": ["alpha", "beta"],
    "tests/suite/second.js": ["gamma", "delta", "selfHosting"],
    "tests/suite/cases.js": ["beta"],
    "tests/suite/link.js": ["gamma"],
    "tests/suite/unread.js": [],
  },
  cases: new Set(["one", "one.v2", "two"]),
  links: new Set(["pair", "solo", "refused", "net_echo", "json_text"]),
  refused: new Set(["refused"]),
  importers: new Map([
    ["std/leaf.ts", ["std/middle.ts", "tests/cases/two.ts"]],
    ["std/middle.ts", ["tests/link/pair/main.ts", "examples/show.ts"]],
    ["std/compiler.ts", ["src/cli.ts", "tests/link/solo/main.ts"]],
    ["std/shown.ts", ["docs/cookbook/page.ts"]],
    ["tests/data/seed.txt", ["tests/link/solo/main.ts"]],
  ]),
  implicit: new Set(["std/math.ts"]),
}

/** The same checkout, once a section opens the plans. */
const planned = {
  ...small,
  rows: { ...PLAIN, gamma: { ...PLAIN.gamma, files: [...PLAIN.gamma.files, ".claude/plans/**"] } },
}

/**
 * The same checkout with the sections that only copy or list `src/`, one of
 * them by hand, and none that reads it: `more` is what a row gains.
 */
const copying = (more = {}) => {
  const copy = { files: ["src/**"], lists: [] }
  const rows = {
    ...PLAIN,
    emitTs: { files: ["src/emit-ts/walk.ts"], lists: [] },
    ...{ bench: copy, classPrivate: copy, stdPanics: copy, runtimeChecks: { ...copy, traced: false } },
  }
  for (const [key, files] of Object.entries(more)) {
    rows[key] = { ...rows[key], files: [...rows[key].files, ...files] }
  }
  return { ...small, files: new Set([...small.files, "src/README.md"]), rows, sections: Object.keys(rows) }
}

/** The same checkout, where a section only asked for a document's real path. */
const resolving = (files = []) => ({
  ...small,
  rows: { ...PLAIN, beta: { ...PLAIN.beta, files, resolves: ["docs/unread.md"] } },
})

/** The lanes that build or drive the compiler. */
const COMPILER_LANES = ["nish_cmp", "elision", "fuzz", "bootstrap"]

const ONLY = (wanted) => ({ sections: "", links: "", cases: "", words: "", extra: "", ...wanted })
const EVERY_CASE = "one one.v2 two"
const ALL = (extra) => ({ everything: true, extra })

const added = (...files) => files.map((f) => ({ path: f, status: "added" }))
const moved = (previous, to) => [{ path: to, status: "renamed", previous }]

/** One case per row of the table, and one per rule the rows leave to the code; over `small` unless it names a checkout. */
const TABLE = {
  "a page of the guide: the sections that read it": [["docs/guide/a.md"], ONLY({ sections: "alpha" })],
  "a file only listed, edited: not the section that lists it": [
    ["docs/guide/b.md"],
    ONLY({ sections: "alpha" }),
  ],
  "a file added beside others: the sections that list its directory too": [
    added("docs/guide/a.md"),
    ONLY({ sections: "alpha beta delta licences" }),
  ],
  "a directory added: the sections that list its parent": [
    added("tests/data/more/deep.txt"),
    ONLY({ sections: "beta delta gamma licences" }),
  ],
  "a new link program: itself and the checks of every test file's text, and no section that lists the programs":
    [
      added("tests/link/pair/main.ts", "tests/link/pair/part.ts"),
      ONLY({ sections: "arrowCorpus licences", links: "pair" }),
    ],
  "a new refused link program: the same": [
    added("tests/link/refused/main.ts", "tests/link/refused/expected.err"),
    ONLY({ sections: "arrowCorpus licences", links: "refused" }),
  ],
  "a file added to a link program: the sections that list every file too": [
    added("tests/link/pair/part.ts"),
    ONLY({ sections: "delta licences", links: "pair" }),
  ],
  "a document no section opens, though one lists every file": [["docs/unread.md"], ONLY({})],
  "a document sections only copy with its directory: none, and `examples`, which has all of `src/`": [
    ["src/README.md"],
    ONLY({ extra: "examples" }),
    copying(),
  ],
  "a document in a directory one more section has whole: every one": [
    ["src/README.md"],
    ALL("closed examples"),
    copying({ alpha: ["src/**"] }),
  ],
  "a copied document one of the sections that copy it names too: that one": [
    ["src/README.md"],
    ONLY({ sections: "bench", extra: "examples" }),
    copying({ bench: ["src/README.md"] }),
  ],
  "another document of a directory sections copy: every one": [
    ["src/NOTES.md"],
    ALL("closed examples"),
    copying(),
  ],
  "a document a section only asks the real path of: none": [["docs/unread.md"], ONLY({}), resolving()],
  "the same document, which that section opens": [
    ["docs/unread.md"],
    ONLY({ sections: "beta" }),
    resolving(["docs/unread.md"]),
  ],
  "a document only an untraced row names": [["docs/untraced.md"], ONLY({})],
  "a document the suite opens before its first section": [["docs/boot.md"], ALL("examples")],
  "a document of a link program: the program": [["tests/link/pair/README.md"], ONLY({ links: "pair" })],
  "a document of the cookbook no section opens: the examples job": [
    ["docs/cookbook/README.md"],
    ONLY({ extra: "examples" }),
  ],
  "a new document no section opens: those that scan every file's name": [
    added("docs/new.md"),
    ONLY({ sections: "licences" }),
  ],
  "a new document in a directory a section lists: that section too": [
    added("docs/guide/new.md"),
    ONLY({ sections: "beta licences" }),
  ],
  "a renamed document no section opens": [moved("docs/unread.md", "docs/new.md"), ALL("closed examples")],
  "a new or renamed page of the reference: none": [
    [...added("docs/reference/new.md"), ...moved("docs/reference/old.md", "docs/reference/other.md")],
    ONLY({}),
  ],
  "a new page of the reference a row names: its reader, and the sections that list every file": [
    added("docs/reference/codes/new.md"),
    ONLY({ sections: "alpha delta licences" }),
  ],
  "a plan, while no row names one: none": [
    [...added(".claude/plans/new.plan.md"), ".claude/plans/old.plan.md"],
    ONLY({}),
  ],
  "a plan, once a section's row names them: that section, and for a new one those that list every file": [
    [...added(".claude/plans/new.plan.md"), ".claude/plans/old.plan.md"],
    ONLY({ sections: "delta gamma licences" }),
    planned,
  ],
  "a reference file a row names: its reader": [[".refcache/lib/a.c"], ONLY({ sections: "gamma" })],
  "a reference file no row names: the readers of its directory": [
    [".refcache/lib/b.c"],
    ONLY({ sections: "gamma" }),
  ],
  "a new reference file a row names: the sections that list every file too": [
    added(".refcache/lib/a.c"),
    ONLY({ sections: "delta gamma licences" }),
  ],
  "a new reference file no row names: those that scan every file's name too": [
    added(".refcache/lib/b.c"),
    ONLY({ sections: "gamma licences" }),
  ],
  "a reference file of a directory no section reads: none": [
    ["rfcs/rfc1.txt", "specs/new.txt", "tests/json-schema-suite/new.json"],
    ONLY({}),
  ],
  "a golden case: itself and its readers": [
    ["tests/cases/one.ts"],
    ONLY({ sections: "beta selfHosting", cases: "one" }),
  ],
  "a golden case's expected output: the case": [["tests/cases/one.out"], ONLY({ cases: "one" })],
  "a case's file with two suffixes: the case": [["tests/cases/one.wasm.out"], ONLY({ cases: "one" })],
  "a case with a dot in its name: that case": [["tests/cases/one.v2.out"], ONLY({ cases: "one.v2" })],
  "one link program: no other": [["tests/link/pair/part.ts"], ONLY({ links: "pair" })],
  "a refused link program: the self-hosting section too": [
    ["tests/link/refused/expected.err"],
    ONLY({ sections: "selfHosting", links: "refused" }),
  ],
  "test data: its readers, and the programs that name it": [
    ["tests/data/seed.txt"],
    ONLY({ sections: "beta", links: "solo" }),
  ],
  "one area of the suite: its sections": [["tests/suite/first.js"], ONLY({ sections: "alpha beta" })],
  "the cases' area: every case": [
    ["tests/suite/cases.js"],
    ONLY({ sections: "beta", cases: "one one.v2 two" }),
  ],
  "the link programs' area: one in ten": [
    ["tests/suite/link.js"],
    ONLY({ sections: "gamma", links: "json_text" }),
  ],
  "a section added: its file's sections, and the one that checks the calls": [
    ["tests/run.js", "tests/suite/first.js"],
    ONLY({ sections: "alpha beta ciScope" }),
  ],
  "the list of calls alone": [["tests/run.js"], ALL("examples")],
  "the list of calls and the harness": [["tests/run.js", "tests/suite/harness.js"], ALL("examples")],
  "a file the harness loads": [["tests/deep.js"], ALL("examples")],
  "a start-up file a file of sections imports: those sections": [
    ["tests/used.js"],
    ONLY({ sections: "alpha delta selfHosting" }),
  ],
  "a start-up file only text scans name": [["tests/scanned.js"], ALL("examples")],
  "an area with no section it can name": [["tests/suite/unread.js"], ALL("closed examples")],
  "the harness": [["tests/suite/harness.js"], ALL("examples")],
  "what the suite reads before its first section": [["tests/boot.json"], ALL("examples")],
  "an example: its readers and the examples job": [
    ["examples/show.ts"],
    ONLY({ sections: "gamma selfHosting", extra: "examples" }),
  ],
  "the cookbook: the examples job, which checks it": [
    ["docs/IR_COOKBOOK.md"],
    ONLY({ sections: "delta", extra: "examples" }),
  ],
  "a cookbook program: the examples job": [
    ["docs/cookbook/page.ts"],
    ONLY({ sections: "delta selfHosting", extra: "examples" }),
  ],
  "a script: the examples job, which runs some": [
    ["scripts/tool.mjs"],
    ONLY({ sections: "delta selfHosting", extra: "examples" }),
  ],
  "a smoke test: the examples job, which runs them": [
    ["tests/smoke/run.js"],
    ONLY({ sections: "delta", extra: "examples" }),
  ],
  "the panics allowed: the examples job, which reads them": [
    ["tests/allow-panics.js"],
    ONLY({ sections: "delta selfHosting", extra: "examples" }),
  ],
  "a library module only the cookbook imports: the examples job": [
    ["std/shown.ts"],
    ONLY({ sections: "delta selfHosting", extra: "examples" }),
  ],
  "a benchmark: its readers": [["bench/fast.ts"], ONLY({ sections: "gamma selfHosting" })],
  "a library module: every importer, through others, and the sections that read one in std/": [
    ["std/leaf.ts"],
    ONLY({ sections: "alpha beta selfHosting", links: "pair", cases: "two", extra: "examples" }),
  ],
  "a library module: not the sections that read only what it imports, or a program that imports it": [
    ["std/middle.ts"],
    ONLY({ sections: "beta selfHosting", links: "pair", extra: "examples" }),
  ],
  "a library module no program imports": [["std/orphan.ts"], ONLY({ sections: "delta selfHosting" })],
  "a golden of the self-hosting section: that section": [
    ["tests/self/goldens/checked/a.json"],
    ONLY({ sections: "selfHosting" }),
  ],
  "a library module nothing names": [["std/unnamed.ts"], ALL("closed examples")],
  "a library module of the compiler: as any other": [
    ["std/compiler.ts"],
    ONLY({ sections: "selfHosting", links: "solo" }),
  ],
  "a library module no program has to import: the compiler's core": [
    ["std/math.ts"],
    ONLY({ sections: "arrowCorpus cliChecks selfHosting", cases: EVERY_CASE, extra: "examples" }),
  ],
  "the compiler: its core and every case, not each section whose row is all of src/": [
    ["src/cli.ts"],
    ONLY({ sections: "arrowCorpus cliChecks selfHosting", cases: EVERY_CASE, extra: "examples" }),
  ],
  "a part of the compiler with a section of its own: that section too": [
    ["src/emit-ts/walk.ts"],
    ONLY({ sections: "arrowCorpus cliChecks emitTs selfHosting", cases: EVERY_CASE, extra: "examples" }),
  ],
  "a unit of the runtime: its core, every case and its own programs": [
    ["runtime/runtime-text.c"],
    ONLY({ sections: "hardening", links: "json_text", cases: EVERY_CASE, extra: "examples" }),
  ],
  "a unit of the runtime with sections of its own, and the Windows job's: those too": [
    ["runtime/runtime-net.c"],
    ONLY({
      sections: "hardening netTcp sqliteLink",
      links: "net_echo",
      cases: EVERY_CASE,
      extra: "examples",
    }),
  ],
  "the script a page starts a module with: every case, and no C unit's core": [
    ["runtime/shim.mjs"],
    ONLY({ cases: EVERY_CASE, extra: "examples" }),
  ],
  "a unit of the runtime the script has no entry for: every program": [
    ["runtime/unheard-of.c"],
    ONLY({
      sections: "hardening",
      links: "json_text net_echo pair refused solo",
      cases: EVERY_CASE,
      extra: "examples",
    }),
  ],
  "what the self-hosting section shares with others: that section alone": [
    ["tests/self/seed.js"],
    ONLY({ sections: "selfHosting" }),
  ],
  "the declared differences from the last release: the sections that check them, their text and the names in it":
    [
      ["tests/nish-cmp/declared.js", ...added("tests/nish-cmp/new.js")],
      ONLY({ sections: "arrowCorpus ciScope licences selfHosting" }),
    ],
  "a workflow: the filters that read it": [
    ["package.json"],
    ONLY({ words: "ci.yml wp12 wp19 third-party-licence" }),
  ],
  "a workflow and a page: both": [
    ["package.json", "docs/guide/a.md"],
    ONLY({ sections: "alpha", words: "ci.yml wp12 wp19 third-party-licence" }),
  ],
  "a file no row names": [["tests/unheard-of.txt"], ALL("closed examples")],
  "a deleted file": [[{ path: "docs/guide/a.md", status: "removed" }], ALL("closed examples")],
  "a renamed file": [
    [{ path: "docs/guide/a.md", status: "renamed", previous: "docs/guide/c.md" }],
    ALL("closed examples"),
  ],
  "two files: the union": [
    ["docs/guide/a.md", "tests/cases/one.out", "tests/link/solo/main.ts"],
    ONLY({ sections: "alpha", links: "solo", cases: "one" }),
  ],
}

const asFiles = (files) => files.map((f) => (typeof f === "string" ? { path: f, status: "modified" } : f))

const summary = (s) => {
  const extra = ["closed", "examples"].filter((k) => s[k] === true).join(" ")
  return s.everything === null
    ? {
        ...Object.fromEntries(["sections", "links", "cases", "words"].map((k) => [k, s[k].join(" ")])),
        extra,
      }
    : { everything: true, extra }
}

/** The names each `--sections`, `--links` and `--cases` of some arguments has. */
export const listsOf = (args, tree) => {
  const lists = { sections: [], links: [], cases: [] }
  for (const [, flag, names] of args.matchAll(/--(sections|links|cases) (\S+)/g)) {
    lists[flag].push(...(names === "*" ? tree[flag] : names.split(",")))
  }
  return lists
}

/**
 * What is wrong with what a section and a link program are taken to cost: the
 * section its row, whichever table has it, and the program its own seconds.
 * The gap `costs.link` has for `pair` is far from those, so only they can
 * answer for it.
 *
 * @param {typeof import("../../scripts/ci-scope.mjs")} ciScope the module
 * @returns {string[]} one line per failure
 */
export const pricingFailures = ({ costsOf }) => {
  const tree = {
    ...small,
    sections: [...small.sections, "playground"],
    costs: { ...small.costs, link: { pair: 200, solo: 0 }, shardOne: 900 },
  }
  const { ofSection, ofLinks } = costsOf(tree, {})
  const unmeasured = tree.sections.filter((key) => small.costs[key] === undefined)
  const wrong = []
  for (const [name, got, want] of [
    ["a section of shard-costs.json", ofSection("alpha"), 100],
    ["a section of OWN_ROWS", ofSection("playground"), OWN_ROWS.playground],
    ["the sections shardOne counts, together", unmeasured.reduce((sum, key) => sum + ofSection(key), 0), 900],
    ["a program ten times another's seconds", ofLinks(["solo"]) / ofLinks(["pair"]), 1.5],
  ]) {
    if (Math.abs(got - want) > 0.001) {
      wrong.push(`${name}: ${got}, not ${want}`)
    }
  }
  if (!(ofLinks(["refused"]) < ofLinks(["json_text"]) && ofLinks(["json_text"]) < ofLinks(["pair"]))) {
    wrong.push("a refused program, one with no seconds of its own and one of two seconds are not in order")
  }
  return wrong
}

/**
 * What is wrong with how a selection is dealt, by `scope` and again by the
 * `moved` job. Its programs fill two machines and its two sections one, so
 * sections dealt ahead of the programs, or kept on the shard `scope` gave them,
 * leave the machines uneven. Programs that share one link stay together, though
 * they are more than one machine's part.
 *
 * @param {typeof import("../../scripts/ci-scope.mjs")} ciScope the module
 * @returns {string[]} one line per failure
 */
export const togetherFailures = ({ planTests, dealMoved }) => {
  const tree = {
    ...small,
    // Room for 120 seconds on each of the nine machines.
    costs: { shardOne: 9 * 120 - 340, alpha: 60, beta: 60, link: {} },
    ownSeconds: { pair: 100, solo: 100 },
  }
  const nothing = { everything: null, closed: false, examples: false, why: [], cases: [], words: [] }
  const suite = { ...nothing, sections: ["alpha", "beta"], links: ["pair", "solo"] }
  const first = planTests(suite, {}, tree)
  const run = ["pair", "solo"].map((name) => ({ name, because: "output" }))
  // `scope`'s sections on one machine: dealt afresh, the numbers say nothing.
  const given = { s1: { args: "--sections alpha,beta", words: "", needs: [] } }
  const again = dealMoved(given, run, { tree, quick: [], lanes: {}, groups: {}, least: 2 })
  const shown = ({ shards, plan }, files = {}) =>
    shards
      .map((n) => plan[`s${n}`].args.replace(/@build\/moved\/(\S+)/g, (_, name) => files[name].join(",")))
      .join(" | ")
  const linked = run.map(({ name }) => ({ name, because: "link" }))
  const groups = { g: ["pair", "solo"] }
  const grouped = dealMoved(given, linked, { tree, quick: [], lanes: {}, groups, least: 2 })
  const even = "--links pair | --links solo | --sections alpha,beta"
  return [
    ["scope", shown(first), even],
    ["moved", shown(again, again.files), even],
    [
      "moved, of a group",
      shown(grouped, grouped.files),
      "--links pair,solo --share pair,solo | --sections alpha,beta",
    ],
  ]
    .filter(([, got, want]) => got !== want)
    .map(([job, got, want]) => `${job} deals ${got}, not ${want}`)
}

/** What is wrong with a selection's shards: each name has to run once, in a shard or in the quick job, a section's own link programs with it. */
const dealtWrong = (suite, lanes, tree, planTests) => {
  const { shards, plan, quick } = planTests(suite, lanes, tree)
  const runs = shards.map((n) => plan[`s${n}`])
  const dealt = runs.map((r) => listsOf(r.args, tree))
  const wrong = []
  for (const list of ["sections", "links", "cases"]) {
    const got = [...dealt.flatMap((d) => d[list]), ...(list === "sections" ? quick : [])].sort()
    if (got.join() !== [...suite[list]].sort().join()) {
      wrong.push(`${list}: ran ${got.length}, chose ${suite[list].length}`)
    }
  }
  for (const [i, d] of dealt.entries()) {
    const apart = d.sections.flatMap((k) =>
      (SECTION_LINKS[k] ?? []).filter((l) => suite.links.includes(l) && !d.links.includes(l))
    )
    if (apart.length > 0) {
      wrong.push(`shard ${i + 1} builds ${apart} a second time`)
    }
  }
  if (runs.some((r) => r.args === "" && r.words === "")) {
    wrong.push("a shard has nothing to run")
  }
  if (runs.some((r) => r.args.includes("--shard"))) {
    wrong.push("a shard's lists depend on its number")
  }
  if (runs.map((r) => r.words).join("") !== suite.words.join(" ")) {
    wrong.push("the filters do not run once")
  }
  return wrong
}

/**
 * The table's cases a build of the script fails, over the small checkout.
 *
 * @param {typeof import("../../scripts/ci-scope.mjs")} ciScope the module
 * @returns {string[]} one line per failure
 */
export const tableFailures = ({ decide, planTests }) =>
  Object.entries(TABLE).flatMap(([name, [files, want, tree = small]]) => {
    const { suite, lanes } = decide({ event: "pull_request", files: asFiles(files), jobs: [], tree })
    const got = summary(suite)
    const keys = Object.keys(want)
    const wrong = keys.every((k) => want[k] === got[k]) && keys.length === Object.keys(got).length
    return [
      ...(wrong ? [] : [`${name}: got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`]),
      ...(suite.everything === null
        ? dealtWrong(suite, lanes, tree, planTests).map((w) => `${name}: ${w}`)
        : []),
    ]
  })

/**
 * What is wrong with the documents the script calls copied: each has to be in
 * the tree, with every section whose row reaches it, by its directory's glob or
 * by anything closer, in one of its two lists. One listed as a copier reaches
 * it by the glob alone, and an edit runs the readers and nothing else.
 *
 * @param {typeof import("../../scripts/ci-scope.mjs")} ciScope the module
 * @param {ReturnType<typeof import("../../scripts/ci-scope.mjs").readTree>} tree the checkout
 * @returns {string[]} one line per failure
 */
export const copiedFailures = ({ COPIED, decide, matches }, tree) =>
  Object.entries(COPIED).flatMap(([file, { glob, sections, readers }]) => {
    const rows = Object.entries({ startup: tree.startup, ...tree.rows })
    const through = rows.flatMap(([key, row]) =>
      (row.files ?? []).filter((g) => matches(file, [g])).map((g) => [key, `${key} by ${g}`])
    )
    const ways = through.map(([, way]) => way)
    const want = sections.map((key) => `${key} by ${glob}`)
    const reaching = through.map(([key]) => key)
    const { suite } = decide({ event: "pull_request", files: asFiles([file]), jobs: [], tree })
    const ran = [...suite.sections, ...suite.links, ...suite.cases].sort().join()
    return [
      ...(tree.files.has(file) ? [] : [`${file} is not in the tree`]),
      ...through
        .filter(([key, way]) => !want.includes(way) && !readers.includes(key))
        .map(([, way]) => `${file} is read: ${way}`),
      ...want.filter((way) => !ways.includes(way)).map((way) => `${file} has no such copier now: ${way}`),
      ...readers
        .filter((key) => !reaching.includes(key) || sections.includes(key))
        .map((key) => `${file} has no such reader now: ${key}`),
      ...(suite.everything === null && ran === [...readers].sort().join()
        ? []
        : [
            `${file} alone runs ${suite.everything ?? (ran || "nothing")}, want ${readers.join() || "nothing"}`,
          ]),
    ]
  })

/**
 * What is wrong with the check each run makes of what its sections read of
 * `std/` (tests/suite/std-reads.js), over this checkout's import graph:
 * `std/compress/gzip.ts` imports `deflate.ts` and `bytes.ts`, and neither
 * `zlib.ts` nor `std/date.ts`.
 *
 * @param {typeof import("../../scripts/ci-scope.mjs")} ciScope the module
 * @param {string} root the checkout
 * @param {ReturnType<typeof import("../../scripts/ci-scope.mjs").readTree>} tree the same, read
 * @returns {string[]} one line per failure
 */
export const coverFailures = ({ stdCover }, root, tree) => {
  const covers = stdCover(root)
  const gzip = { files: ["std/compress/gzip.ts"] }
  const taken = ["std/compress/gzip.ts", "std/compress/deflate.ts", "std/bytes.ts"]
  const others = ["std/compress/zlib.ts", "std/date.ts"]
  const { fnref } = tree.rows
  const lessOne = { ...fnref, files: fnref.files.filter((f) => f !== "std/collections.ts") }
  const listed = ["std/array.ts", "std/collections.ts"]
  return [
    ["what the row names and takes in", gzip, taken, []],
    ["what it does not", gzip, [...taken, ...others], others],
    ["a row of all of std/", { files: ["std/**"] }, [...taken, ...others], []],
    ["no read", { files: [] }, [], []],
    ["no row", undefined, others, others],
    ["fnref's row", fnref, listed, []],
    ["fnref's row less a module", lessOne, listed, ["std/collections.ts"]],
  ].flatMap(([what, row, read, want]) => {
    const got = uncovered(new Map([["key", new Set(read)]]), row === undefined ? {} : { key: row }, covers)
    const wanted = want.length === 0 ? [] : [{ key: "key", missing: want }]
    return JSON.stringify(got) === JSON.stringify(wanted)
      ? []
      : [`${what}: ${JSON.stringify(got)}, want ${JSON.stringify(wanted)}`]
  })
}

/**
 * What is wrong with the cost of a section a job takes a check over from: the
 * job's lane off, the section does the check itself and costs that much more.
 *
 * @param {typeof import("../../scripts/ci-scope.mjs")} ciScope the module
 * @returns {string[]} one line per failure
 */
export const takenBackFailures = ({ costsOf }) => {
  const tree = { ...small, costs: { ...small.costs, sanitizers: 50 } }
  const cost = (key, lanes) => costsOf(tree, lanes).ofSection(key)
  return [
    ["selfHosting", "bootstrap", TAKEN_BACK.selfHosting.seconds],
    ["sanitizers", "fuzz", TAKEN_BACK.sanitizers.seconds],
    ["alpha", "bootstrap", 0],
  ].flatMap(([key, lane, seconds]) => {
    const more = cost(key, { [lane]: false }) - cost(key, { [lane]: true })
    return more === seconds ? [] : [`${key} without ${lane}: ${more} s more, want ${seconds}`]
  })
}

/**
 * What is wrong with the lanes that build the compiler: off for a change
 * outside it, on for one inside or one the script cannot place.
 *
 * @param {typeof import("../../scripts/ci-scope.mjs")} ciScope the module
 * @returns {string[]} one line per failure
 */
export const laneFailures = ({ decide }) => {
  const want = {
    "docs/guide/a.md": "",
    "tests/link/pair/main.ts": "",
    "tests/cases/one.ts": "",
    "examples/show.ts": "",
    "bench/fast.ts": "",
    "std/leaf.ts": "",
    "std/compiler.ts": "",
    "std/math.ts": "",
    "src/cli.ts": "nish_cmp fuzz",
    "src/analysis/bounds.ts": "nish_cmp elision fuzz",
    "runtime/runtime.c": "nish_cmp fuzz",
    "tests/nish-cmp.js": "nish_cmp",
    "tests/nish-cmp/declared.js": "nish_cmp",
    "docs/unread.md": "",
    ".refcache/lib/a.c": "",
    "rfcs/rfc1.txt": "",
    "scripts/bootstrap.sh": "nish_cmp fuzz bootstrap",
    "tests/nish/cli.ts": "fuzz bootstrap",
    "std/unnamed.ts": "nish_cmp fuzz",
    "lib/unheard-of.txt": "nish_cmp fuzz",
  }
  return Object.entries(want).flatMap(([file, lanes]) => {
    const on = decide({ event: "pull_request", files: asFiles([file]), jobs: [], tree: small }).lanes
    const got = COMPILER_LANES.filter((l) => on[l]).join(" ")
    return got === lanes ? [] : [`${file}: ${got || "none"}, want ${lanes || "none"}`]
  })
}

/**
 * What is wrong with the selection for `tests/json-schema-ajv/`: a change to one
 * of its files, whatever changes beside it, must run the section that holds
 * ajv's answers to the packs, a pack or an answer the program that reads it, and
 * a file `THIRD_PARTY_NOTICES.md` lists, or a licence it names, `licences`, which
 * holds the one to the other.
 *
 * @param {typeof import("../../scripts/ci-scope.mjs")} ciScope the module
 * @param {string} root the repository
 * @param {ReturnType<typeof ciScope.readTree>} tree what `readTree` gives for the repository
 * @returns {string[]} one line per failure
 */
export const ajvCorpusFailures = (ciScope, root, tree) => {
  const dir = "tests/json-schema-ajv/"
  const answers = `${dir}cases.txt`
  const files = [...tree.files].filter((f) => f.startsWith(dir))
  const notices = fs.readFileSync(path.join(root, "THIRD_PARTY_NOTICES.md"), "utf8")
  const copied = files.filter(
    (f) => notices.includes(`\n### \`${f}\`\n`) || notices.includes(`\n| \`${f}\` |`)
  )
  const changes = [
    ...files.map((f) => [f]),
    [answers, "std/json-schema.ts"],
    [answers, "docs/guide/using-nish/json-schema.md"],
  ]
  const wrong = changes.flatMap((paths) => {
    const { suite, lanes } = ciScope.decide({
      event: "pull_request",
      files: paths.map((f) => ({ path: f, status: "modified" })),
      jobs: [],
      tree,
    })
    const { shards, plan } = ciScope.planTests(suite, lanes, tree)
    const dealt = shards.map((n) => listsOf(plan[`s${n}`].args, tree))
    const isWhole = suite.everything !== null
    const runs = isWhole || dealt.some((list) => list.sections.includes("ajvAnswers"))
    const isRead = paths.some((f) => f.endsWith(".txt"))
    const asks = isWhole || !isRead || suite.links.includes("std_json_schema_ajv")
    const isCopied = paths.some((f) => copied.includes(f))
    const isLicensed = isWhole || !isCopied || suite.sections.includes("licences")
    return [
      ...(runs ? [] : [`${paths.join(" and ")}: does not run ajvAnswers`]),
      ...(asks ? [] : [`${paths.join(" and ")}: does not run std_json_schema_ajv`]),
      ...(isLicensed ? [] : [`${paths.join(" and ")}: does not run licences`]),
    ]
  })
  return [
    ...wrong,
    ...(files.includes(answers) ? [] : [`found no ${answers}`]),
    ...(copied.length > 0 ? [] : [`THIRD_PARTY_NOTICES.md names no file of ${dir}`]),
  ]
}

/**
 * What is wrong with the selection over this repository: the files whose
 * readers the acceptance list names, by a second reading of the imports.
 *
 * @param {typeof import("../../scripts/ci-scope.mjs")} ciScope the module
 * @param {string} root the repository
 * @param {ReturnType<typeof ciScope.readTree>} [tree] what `readTree` gives for `root`
 * @returns {string[]} one line per failure
 */
export const checkoutFailures = (ciScope, root, tree = ciScope.readTree(root)) => {
  const wrong = []
  const of = (file, status = "modified") => {
    const r = ciScope.decide({ event: "pull_request", files: [{ path: file, status }], jobs: [], tree })
    return {
      ...r,
      on: Object.keys(r.lanes).filter((l) => r.lanes[l]),
      ...ciScope.planTests(r.suite, r.lanes, tree),
    }
  }
  const guide = [...tree.files].filter((f) => /^docs\/guide\/.*\.md$/.test(f))
  for (const f of guide) {
    const r = of(f)
    if (r.on.length > 0 || r.shards.length > 1 || r.suite.examples) {
      wrong.push(`${f}: lanes ${r.on}, ${r.shards.length} shards, examples ${r.suite.examples}`)
    }
  }
  for (const link of tree.links) {
    const r = of(`tests/link/${link}/main.ts`)
    const { links } = r.suite
    if (!links.includes(link) || !links.every((l) => l === link || reads(root, l, `tests/link/${link}`))) {
      wrong.push(`tests/link/${link}: builds ${links.join() || "none"}`)
    }
    if (r.suite.everything !== null) {
      wrong.push(`tests/link/${link}: ${r.suite.everything}`)
    }
  }
  const direct = directImporters(root, tree)
  const std = [...tree.files].filter((f) => /^std\/.*\.ts$/.test(f) && !tree.implicit.has(f))
  for (const f of std) {
    const r = of(f)
    if (r.suite.everything !== null) {
      wrong.push(`${f}: ${r.suite.everything}`)
      continue
    }
    const missing = (direct.get(f) ?? []).filter(([list, name]) => !r.suite[list].includes(name))
    if (missing.length > 0) {
      wrong.push(`${f}: leaves out ${missing.map(([, name]) => name).join(", ")}`)
    }
    const compiler = r.on.filter((l) => COMPILER_LANES.includes(l)).join()
    if (compiler !== "") {
      wrong.push(`${f}: lanes ${compiler}`)
    }
    wrong.push(...dealtWrong(r.suite, r.lanes, tree, ciScope.planTests).map((w) => `${f}: ${w}`))
  }
  // A module's file for one target is read by whatever reads the module.
  const targets = std.flatMap((f) => {
    const [, base, target] = /^(.*)\.(wasm32|windows)\.ts$/.exec(f) ?? []
    return tree.files.has(`${base}.ts`) ? [[f, `${base}.ts`, target]] : []
  })
  for (const [f, base] of targets) {
    const [half, all] = [of(f).suite, of(base).suite]
    const missing = ["links", "cases"].flatMap((list) => all[list].filter((n) => !half[list].includes(n)))
    if (missing.length > 0 || (all.examples && !half.examples)) {
      wrong.push(`${f}: leaves out ${missing.length} programs or the examples, which import ${base}`)
    }
  }
  if (new Set(targets.map(([, , target]) => target)).size !== 2) {
    wrong.push(`found only the target files ${targets.map(([f]) => f)}`)
  }
  // The programs the `windows-native` job runs come from this section.
  const native = [...tree.files].filter((f) => /^tests\/(windows|link\/windows_\w+)\//.test(f))
  for (const f of native) {
    const { suite, lanes } = of(f)
    if (!lanes.windows || (suite.everything === null && !suite.sections.includes("sqliteLink"))) {
      wrong.push(`${f}: does not start windows-native with programs to run`)
    }
  }
  if (native.length === 0) {
    wrong.push("found no file of the windows-native job")
  }
  // This file's own checks have made-up sections in their strings.
  for (const [f, keys] of Object.entries(tree.areas)) {
    const unknown = [...new Set([...keys, ...of(f).suite.sections])].filter((k) => !tree.sections.includes(k))
    if (unknown.length > 0) {
      wrong.push(`${f}: names ${unknown}, which tests/run.js refuses`)
    }
  }
  // A case opens a file by its path from the repository, and by its directory.
  const opened = of("tests/cases/bytes_read.bin").suite.cases
  if (!["bytes_read", "bytes_read_import", "os_mtime"].every((name) => opened.includes(name))) {
    wrong.push(`tests/cases/bytes_read.bin: runs only the cases ${opened}`)
  }
  // The self-hosting section's row is `everything`, so a list of the script's holds what it reads.
  const selfHosted = [
    "tests/perf-baseline.json",
    "scripts/std-module-paths.mjs",
    ...CORPUS_DIRS.map((dir) =>
      [...tree.files].find((f) => path.posix.dirname(f) === dir && f.endsWith(".ts"))
    ),
  ]
  for (const f of selfHosted) {
    const { suite } = of(f)
    if (suite.everything === null && !suite.sections.includes("selfHosting")) {
      wrong.push(`${f}: leaves out selfHosting`)
    }
  }
  // The compiler and the runtime run a core, and every name the script spells is one of the suite's.
  const src = of("src/cli.ts")
  const { everything, sections, cases } = src.suite
  if (everything !== null || src.shards.length > 4 || cases.length !== tree.cases.size) {
    wrong.push(`src/cli.ts: ${everything ?? `${src.shards.length} shards, ${cases.length} cases`}`)
  }
  const unnamed = ciScope.COMPILER_CORE.filter((key) => !sections.includes(key))
  wrong.push(...unnamed.map((key) => `src/cli.ts: leaves out ${key}`))
  for (const { files, sections: keys, links } of ciScope.RUNTIME_AREAS) {
    const dead = [
      ...keys.filter((key) => !tree.sections.includes(key)),
      ...(links ?? []).filter((word) => ![...tree.links].some((name) => name.startsWith(`${word}_`))),
      ...files.filter((f) => !f.includes("*") && !tree.files.has(f)),
    ]
    wrong.push(...dead.map((name) => `RUNTIME_AREAS, ${files[0]}: there is no ${name}`))
  }
  const units = [...tree.files].filter((f) => /^runtime\/[^/]+\.c$/.test(f))
  for (const f of units) {
    if (of(f).suite.links.length === tree.links.size) {
      wrong.push(`${f}: builds every link program, as a unit with no entry in RUNTIME_AREAS does`)
    }
  }
  // The demo manifest hashes these, so an edit without a rebuild fails `gfxDemos`.
  const { inputs } = JSON.parse(fs.readFileSync(path.join(root, "demos/manifest.json"), "utf8"))
  const hashed = Object.keys(inputs).filter((f) => f.startsWith("runtime/"))
  for (const f of hashed) {
    const { suite } = of(f)
    if (suite.everything === null && !suite.sections.includes("gfxDemos")) {
      wrong.push(`${f}: leaves out gfxDemos, whose manifest hashes it`)
    }
  }
  if (hashed.length < 10) {
    wrong.push(`demos/manifest.json hashes only ${hashed.length} files of runtime/`)
  }
  const zones = [...tree.files].filter((f) => f.startsWith("std/temporal-tzdata"))
  for (const f of zones) {
    const { suite } = of(f)
    if (suite.everything === null && !suite.links.includes("std_temporal_tzdata_embedded")) {
      wrong.push(`${f}: leaves out the program with the zones embedded`)
    }
  }
  if (std.length < 50 || guide.length < 10 || zones.length < 2 || units.length < 10) {
    wrong.push(
      `found only ${std.length} modules, ${guide.length} pages, ${zones.length} zone files and ${units.length} units`
    )
  }
  const nowhere = tree.sections.filter((k) => !Object.values(tree.areas).some((keys) => keys.includes(k)))
  if (nowhere.length > 0) {
    wrong.push(`no file of tests/suite/ holds ${nowhere}`)
  }
  return wrong
}

/** Whether a link program names a directory of another in its files. */
const reads = (root, link, dir) => {
  const at = path.join(root, "tests/link", link)
  return (
    `tests/link/${link}` === dir ||
    fs
      .readdirSync(at, { recursive: true, withFileTypes: true })
      .filter((e) => e.isFile())
      .some((e) => {
        const text = fs.readFileSync(path.join(e.parentPath, e.name), "utf8")
        return text.includes(dir) || text.includes(`../${path.basename(dir)}/`)
      })
  )
}

const programs = (tree) =>
  [...tree.files].filter((f) =>
    /^(std|src|examples|docs\/cookbook|tests\/cases|tests\/link)\/.*\.ts$/.test(f)
  )

/** TypeScript's own reading of a file's imports. */
const tsImports = (text) => ts.preProcessFile(text, true, false).importedFiles.map((i) => i.fileName)

/** The same from a whole parse: slower, and right where the quick reading loses its place in a file. */
const parsedImports = (text) =>
  ts
    .createSourceFile("a.ts", text, ts.ScriptTarget.Latest)
    .statements.map((s) => s.moduleSpecifier?.text)
    .filter(Boolean)

/** The compiler's sources that hold a Nish program as text, and what it imports: the script counts it as theirs. */
const EMBEDDED = { "src/driver/upgrade.ts": "nish/release", "src/driver/watch.ts": "nish/text" }

/** Whether an import names a file of this repository; a refused case may import one there is none of. */
const names = (tree, file, spec) =>
  spec.startsWith("nish") || tree.files.has(`${path.posix.join(path.posix.dirname(file), spec)}.ts`)

/** The two `nish:` modules written in Nish, spelled out so the script's own list is checked against them. */
const IN_STD = { "nish:region": "std/region.ts", "nish:secret": "std/secret.ts" }

/** For each `std/` module, the cases and link programs that import it by its `nish/` or `nish:` name, as TypeScript reads them. */
const directImporters = (root, tree) => {
  const direct = new Map()
  for (const file of programs(tree).filter((f) => f.startsWith("tests/"))) {
    const at = path.join(root, file)
    const link = /^tests\/link\/([^/]+)\/(?!node_modules)/.exec(file)?.[1]
    const kase = /^tests\/cases\/([^/]+)\.ts$/.exec(file)?.[1]
    const user = kase ? ["cases", kase] : ["links", link]
    if (!(kase || tree.links.has(link)) || fs.lstatSync(at).isSymbolicLink()) {
      continue
    }
    for (const spec of tsImports(fs.readFileSync(at, "utf8"))) {
      const module =
        IN_STD[spec] ?? (spec.startsWith("nish/") ? `std/${spec.slice("nish/".length)}.ts` : null)
      direct.set(module, [...(direct.get(module) ?? []), user])
    }
  }
  return direct
}

/**
 * Where the import graph disagrees with TypeScript or with the checker.
 *
 * @param {typeof import("../../scripts/ci-scope.mjs")} ciScope the module
 * @param {string} root the repository
 * @param {ReturnType<typeof ciScope.readTree>} [tree] what `readTree` gives for `root`
 * @returns {string[]} one line per failure
 */
export const graphFailures = (ciScope, root, tree = ciScope.readTree(root)) => {
  const wrong = []
  const files = programs(tree).filter((f) => !fs.lstatSync(path.join(root, f)).isSymbolicLink())
  for (const file of files) {
    const text = fs.readFileSync(path.join(root, file), "utf8")
    const got = ciScope.importsOf(text)
    const read = tsImports(text)
    const missed = read.filter((s) => !got.includes(s) && names(tree, file, s))
    if (missed.length > 0) {
      wrong.push(`${file}: misses its import of ${missed}`)
    }
    const extra = got.filter((s) => !read.includes(s))
    const real = extra.length === 0 ? [] : [...parsedImports(text), EMBEDDED[file]]
    const invented = extra.filter((s) => !real.includes(s))
    if (invented.length > 0) {
      wrong.push(`${file}: has no import of ${invented}`)
    }
  }
  if (files.length < 1000) {
    wrong.push(`read only ${files.length} programs`)
  }
  const { unresolved } = ciScope.importGraph(root, [...tree.files])
  // The page's half of the graphics module, which the compiler supplies.
  const known = [
    "std/gfx/framebuffer.ts: nish/gfx/page",
    "std/gfx/image.ts: nish/gfx/page",
    "std/gfx/mesh.ts: nish/gfx/page",
  ]
  wrong.push(
    ...unresolved
      .filter((u) => /^(std|src|examples)\//.test(u) && !known.includes(u))
      .map((u) => `an import that names no file: ${u}`)
  )
  const sources = [...tree.files].filter((f) => /^src\/.*\.ts$/.test(f))
  const text = sources.map((f) => fs.readFileSync(path.join(root, f), "utf8")).join("\n")
  const specifiers = Object.fromEntries(
    [...text.matchAll(/const (\w+_SPECIFIER): string = "([^"]+)"/g)].map((m) => [m[1], m[2]])
  )
  const checker = fs.readFileSync(path.join(root, "src/checker/checker.ts"), "utf8")
  const bound = [...checker.matchAll(/new ImportBinding\(\s*(\w+)/g)].map((m) => specifiers[m[1]] ?? m[1])
  const implicit = [...new Set(bound)].sort().join(" ")
  const listed = ciScope.IMPLICIT_MODULES.map((m) => `nish/${m}`)
    .sort()
    .join(" ")
  if (implicit !== listed) {
    wrong.push(`the checker loads ${implicit} without an import, the script lists ${listed}`)
  }
  return wrong
}

/** Whether `run` throws an error that says `text`. */
const throws = (run, text) => {
  try {
    run()
    return false
  } catch (err) {
    return err.message.includes(text)
  }
}

/** The names a step of ci.yml goes by, `contains(<the shard's needs>, '<name>')`. */
const NEED =
  /contains\(fromJSON\(needs\.moved\.outputs\.plan \|\| needs\.scope\.outputs\.plan\)\[format\('s\{0\}', matrix\.shard\)\]\.needs, '([\w-]+)'\)/

/**
 * What is wrong with how a selection reaches ci.yml: the needs its steps go
 * by, the files the `scope` job checks out, and the plan when something fails.
 *
 * @param {typeof import("../../scripts/ci-scope.mjs")} ciScope the module
 * @param {string} root the repository
 * @param {Record<string, {pinned?: number}>} dealt the harness's `DEALT_SECTIONS`
 * @param {ReturnType<typeof ciScope.readTree>} [tree] what `readTree` gives for `root`
 * @returns {string[]} one line per failure
 */
export const planFailures = (ciScope, root, dealt, tree = ciScope.readTree(root)) => {
  const wrong = []
  const workflow = fs.readFileSync(path.join(root, ".github/workflows/ci.yml"), "utf8")
  const steps = workflow.split(/\n {6}- /)
  const needOf = (step) => NEED.exec(step)?.[1]
  const asked = [...new Set(steps.map(needOf).filter(Boolean))].sort().join()
  const known = Object.keys(ciScope.NEEDS).sort().join()
  if (asked !== known) {
    wrong.push(`the steps go by ${asked}, NEEDS has ${known}`)
  }
  const installs = steps.filter((s) => / --prefix playground\b/.test(s))
  if (installs.length < 2 || installs.some((s) => needOf(s) !== "browser")) {
    wrong.push(`${installs.length} steps install the browser: ${installs.map(needOf)}`)
  }
  for (const [name, { sections, shard }] of Object.entries(ciScope.NEEDS)) {
    for (const key of sections) {
      if (!tree.sections.includes(key)) {
        wrong.push(`${name}: the suite has no section ${key}`)
      }
      // `bench`'s steps read the compiler every shard builds and nothing the
      // section writes, so a full run may deal the section to another shard.
      const at = dealt[key]?.pinned ?? (dealt[key] ? "any shard" : 1)
      if (name !== "bench" && at !== shard) {
        wrong.push(`${name}: a run of the whole suite has ${key} in ${at}, not in shard ${shard}`)
      }
      const needs = ciScope.needsOf([key])
      if (!needs.includes(name)) {
        wrong.push(`${key} alone does not ask for ${name}`)
      }
    }
  }

  // A step that runs a script of the repository answers for it, so a change to
  // the script starts the step.
  for (const step of steps.filter(needOf)) {
    for (const [, script] of step.matchAll(/\bnode ((?:bench|scripts|tests)\/\S+\.m?js)\b/g)) {
      const change = { event: "pull_request", files: asFiles([script]), jobs: [], tree }
      const { suite, lanes } = ciScope.decide(change)
      const { shards, plan } = ciScope.planTests(suite, lanes, tree)
      if (!shards.some((n) => plan[`s${n}`].needs.includes(needOf(step)))) {
        wrong.push(`a change to ${script} does not start the ${needOf(step)} step that runs it`)
      }
    }
  }

  // The `scope` job's checkout: links to the paths it lists, and the index.
  const scopeJob = /\n {2}scope:\n[\s\S]*?(?=\n {2}[\w-]+:\n)/.exec(workflow)?.[0] ?? ""
  const listed = /sparse-checkout: \|\n((?: {12}\S+\n)+)/.exec(scopeJob)?.[1].trim().split(/\s+/) ?? []
  const sparse = fs.mkdtempSync(path.join(os.tmpdir(), "nish-scope-"))
  try {
    for (const name of [".git", ...listed.map((l) => l.replace(/\/$/, ""))]) {
      fs.mkdirSync(path.dirname(path.join(sparse, name)), { recursive: true })
      fs.symlinkSync(path.join(root, name), path.join(sparse, name))
    }
    if (!isDeepStrictEqual(ciScope.readTree(sparse), tree)) {
      wrong.push("the scope job's checkout reads as another repository")
    }
    // A table that lacks a section is refused, not read as one nothing selects.
    const table = path.join(sparse, "tests/section-reads.json")
    const sparseReads = JSON.parse(fs.readFileSync(table, "utf8"))
    delete sparseReads.sections.bench
    fs.rmSync(path.join(sparse, "tests"))
    fs.mkdirSync(path.join(sparse, "tests"))
    for (const name of fs.readdirSync(path.join(root, "tests")).filter((n) => n !== "section-reads.json")) {
      fs.symlinkSync(path.join(root, "tests", name), path.join(sparse, "tests", name))
    }
    fs.writeFileSync(table, JSON.stringify(sparseReads))
    if (!throws(() => ciScope.readTree(sparse), "no row for bench")) {
      wrong.push("a table with no row for a section is read as if it had one")
    }
  } catch (err) {
    wrong.push(`the scope job's checkout cannot be read: ${err.message}`)
  } finally {
    fs.rmSync(sparse, { recursive: true, force: true })
  }

  // Whatever fails on the way to a plan ends in a run of everything.
  const whole = (r) => r.suite.everything !== null && r.suite.examples
  const page = { event: "pull_request", files: asFiles(["docs/guide/a.md"]), jobs: [] }
  const broken = {
    "a checkout with no reads on record": { ...page, tree: { ...small, rows: undefined } },
    "a file list GitHub cut short": { ...page, truncated: true, tree: small },
    "no file list": { ...page, files: null, tree: small },
    "an empty file list": { ...page, files: [], tree: small },
  }
  for (const [name, change] of Object.entries(broken)) {
    if (!whole(ciScope.decide(change))) {
      wrong.push(`${name} does not run everything`)
    }
  }
  const cases = Array.from({ length: 9000 }, (_, i) => `a_long_name_of_a_golden_case_${i}`)
  const wide = { ...small, cases: new Set([...cases, "one"]) }
  const { suite, lanes } = ciScope.decide({ ...page, files: asFiles(["tests/cases/one.out"]), tree: wide })
  const { shards, plan, quick } = ciScope.planTests({ ...suite, cases }, lanes, wide)
  if (shards.length !== 9 || !shards.every((n) => plan[`s${n}`].args === `--shard ${n}/9`)) {
    wrong.push(`a plan too long for a job output runs ${shards.length} shards of lists`)
  }
  if (quick.join() !== ciScope.QUICK.join()) {
    wrong.push(`a plan too long for a job output has the quick job run ${quick.join() || "nothing"}`)
  }
  return wrong
}
