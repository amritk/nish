/**
 * Link tests that share a program (`--share`, tests/link-groups.js): the build
 * of each shared program and the run of each test in it, and the section that
 * holds the rules to what they promise.
 */
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { GROUP_MAX, SHARE_MIN, openLinkGroups, readGroups } from "../link-groups.js"
import { pool } from "../pool.js"
import {
  DELEGATE_IR_CHECKS,
  LINK_JOBS,
  buildDir,
  buildSharedProgram,
  check,
  has,
  picks,
  root,
  runInSharedProgram,
  selects,
} from "./harness.js"
import { shareList, withoutShare } from "./sections.js"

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
 * @param {string} options.outDir where the shared programs go
 * @param {(name: string) => Promise<{ steps: object[] }>} options.alone
 */
export const openSharing = async ({ rules, groups, names, outDir, alone }) => {
  const homes = new Map()
  const programs = await pool(rules.plan(groups, names), LINK_JOBS, async ({ group, members }) => {
    const entry = rules.writeProgram(path.join(outDir, group), members)
    const { steps, exe } = await buildSharedProgram(`shared-${group}`, entry)
    if (exe !== null) {
      for (const name of members) {
        homes.set(name, { group, exe })
      }
    }
    return { steps, exe }
  })
  const run = async (name) => {
    const { group, exe } = homes.get(name)
    const shared = await runInSharedProgram(name, path.join(rules.linkDir, name), exe)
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
  const built = programs.filter(({ exe }) => exe !== null).length
  return { programs, built, tests: homes.size, has: (name) => homes.has(name), run }
}

/** Where the section writes its own tests: `link/` stands for `tests/link`, with `shared/` beside it. */
const OWN = path.join(buildDir, "link-groups-own")
const OWN_LINK = path.join(OWN, "link")

const RETURNS_0 = "export const main = (): i32 => 0\n"

/** Write the files of the test `name`, a string being its `main.ts`. */
const writeTest = (name, files) => {
  const all = typeof files === "string" ? { "main.ts": files } : files
  for (const [file, text] of Object.entries({ "expected.code": "0\n", ...all })) {
    const to = path.join(OWN_LINK, name, file)
    fs.mkdirSync(path.dirname(to), { recursive: true })
    fs.writeFileSync(to, text)
  }
}

/** One of each kind of test that may share, with what it is there for. */
const MAY_SHARE = [
  ["returns_number", "export const main = (): number => 0\n"],
  ["returns_code", { "main.ts": "export const main = (): i32 => 3\n", "expected.code": "3\n" }],
  [
    "returns_void",
    {
      // nish-function: a main declared as a function may share as well
      "main.ts": `import { twice } from "./parts/twice"

export function main(): void {
  console.log(\`\${twice(21)}\`)
}
`,
      "parts/twice.ts": "export const twice = (n: i32): i32 => n * 2\n",
      "expected.out": "42\n",
    },
  ],
  // A panic ends its process, so it shows that each test has one of its own.
  [
    "panics",
    {
      "main.ts": `export const main = (): i32 => {
  const xs: i32[] = [1]
  let at = 0
  while (at < 7) {
    at++
  }
  return xs[at]
}
`,
      "expected.code": "1\n",
      "expected.stderr": "index out of range: 7 >= 1\n",
    },
  ],
  [
    "imports_a_test",
    {
      "main.ts": `import { twice } from "../returns_void/parts/twice"

export const main = (): i32 => twice(2) - 4
`,
    },
  ],
  // `./x.js` is another way to name `x.ts`.
  [
    "imports_js",
    {
      "main.ts": `import { four } from "./parts/four.js"\n\nexport const main = (): i32 => four() - 4\n`,
      "parts/four.ts": "export const four = (): i32 => 4\n",
    },
  ],
  [
    "imports_std",
    {
      "main.ts": `import { Suite } from "../../../../../std/testing"
import { trim } from "nish/text"

export const main = (): i32 => {
  const suite = new Suite("std")
  suite.eqStr("trim", trim(" a "), "a")
  return suite.done()
}
`,
      "expected.out": "PASS  trim\nstd: 1 passed, 0 failed, 0 skipped\n",
    },
  ],
  [
    "imports_beside",
    {
      "main.ts": `import { half } from "../../shared/half"

export const main = (): i32 => {
  console.log(\`half \${half(8)}\`)
  return 0
}
`,
      "expected.out": "half 4\n",
    },
  ],
]

/** What makes a test stay alone, each with a test that has it and nothing else, and the reason given. */
const STAYS_ALONE = [
  ["no_main", { "lib.ts": RETURNS_0 }, "it has no main.ts"],
  ["a-name", RETURNS_0, "its name cannot end a function's"],
  [
    "net_outbound",
    RETURNS_0,
    "it starts its own program again, which in a shared one would be another test's",
  ],
  ["sqlite_link", RETURNS_0, "it reports a setting of the build that a neighbour with threads changes"],
  [
    "net_relay_soak",
    RETURNS_0,
    "bounds its resident growth per checkpoint interval, and pooled programs beside it change that (#927)",
  ],
  ["par_dst_short", RETURNS_0, "a section reads its output (SECTION_LINKS)"],
  ["crypto_x25519", RETURNS_0, "it is on tests/speed-link.txt"],
  ["refused", { "main.ts": RETURNS_0, "expected.err": "NL0001\n" }, "it is refused"],
  ["has_flags", { "main.ts": RETURNS_0, flags: "--profile release\n" }, "it has a file flags"],
  ["has_ir", { "main.ts": RETURNS_0, "expected.ir": "ret\n" }, "it has a file expected.ir"],
  ["is_strict", { "main.ts": RETURNS_0, strict: "" }, "it has a file strict"],
  [
    "has_packages",
    { "main.ts": RETURNS_0, "node_modules/p/package.json": "{}\n" },
    "it has a file package.json",
  ],
  [
    "prints_its_path",
    { "main.ts": RETURNS_0, "expected.stderr": "at /prints_its_path/main.ts:1\n" },
    "it prints the path of its own source, which a shared program copies",
  ],
  [
    "imports_a_package",
    `import { a } from "left-pad"\n${RETURNS_0}`,
    "it imports left-pad, which is no file of this repository",
  ],
  [
    "exits",
    "export const main = (): i32 => {\n  process.exit(0)\n  return 0\n}\n",
    "OWN/exits/main.ts names process.exit",
  ],
  [
    "reads_argv",
    "export const main = (): i32 => process.argv.length\n",
    "OWN/reads_argv/main.ts names process.argv",
  ],
  [
    "imports_exit",
    `import { exit as stop } from "nish:process"

export const main = (): i32 => {
  stop(0)
  return 0
}
`,
    "OWN/imports_exit/main.ts names process.exit",
  ],
  [
    "sets_raw_mode",
    "export const main = (): i32 => {\n  setRawMode(true)\n  return 0\n}\n",
    "OWN/sets_raw_mode/main.ts names setRawMode",
  ],
  [
    "reads_stdin",
    "export const main = (): i32 => readStdin().length\n",
    "OWN/reads_stdin/main.ts names readStdin",
  ],
  [
    "reads_itself",
    `export const main = (): i32 => "/proc/self/exe".length\n`,
    "OWN/reads_itself/main.ts names /proc/self/exe",
  ],
  [
    "reads_itself_in_a_template",
    `export const main = (): i32 => {
  const n = 1
  return \`\${n}/proc/self/exe\`.length
}
`,
    "OWN/reads_itself_in_a_template/main.ts names /proc/self/exe",
  ],
  [
    "reads_itself_at_the_head",
    `export const main = (): i32 => {
  const n = 1
  return \`/proc/self/exe\${n}\`.length
}
`,
    "OWN/reads_itself_at_the_head/main.ts names /proc/self/exe",
  ],
  // The rule holds for every file the test compiles, not only for its entry.
  [
    "exits_in_another",
    {
      "main.ts": `import { stop } from "./parts/stop"\n${RETURNS_0}`,
      "parts/stop.ts": "export const stop = (): void => {\n  process.exit(0)\n}\n",
    },
    "OWN/exits_in_another/parts/stop.ts names process.exit",
  ],
  [
    "runs_a_statement",
    `console.log("first")\n${RETURNS_0}`,
    "OWN/runs_a_statement/main.ts runs a statement outside every function",
  ],
  [
    "in_a_package",
    `import { inside } from "../../package/inside"\n${RETURNS_0}`,
    "OWN_PACKAGE/inside.ts is in a package of its own",
  ],
  [
    "imports_a_main",
    `import { main as other } from "../returns_code/main"\n\nexport const main = (): i32 => other()\n`,
    "OWN/returns_code/main.ts exports a main of its own",
  ],
  [
    "calls_its_main",
    "export const main = (): i32 => 0\nexport const again = (): i32 => main()\n",
    "its main is not one exported function, named once",
  ],
  ["hides_its_main", "const main = (): i32 => 0\n", "its main is not one exported function, named once"],
  ["is_async", "export const main = async (): Promise<i32> => 0\n", "its main is async"],
  [
    "takes_an_argument",
    "export const main = (n: i32): i32 => n\n",
    "its main is not () => i32, number or void",
  ],
  ["returns_a_string", `export const main = (): string => ""\n`, "its main is not () => i32, number or void"],
]

/** Tests that may each share, and not all with each other: what they export decides. */
const EXPORTERS = [
  ["one_pick", `export const pick = (): i32 => 0\n${RETURNS_0}`],
  [
    "two_pick",
    // nish-function: a declared function exports its name as a const does
    `export function pick(): i32 {\n  return 0\n}\n${RETURNS_0}`,
  ],
  // std/testing exports the class `Suite`, and a class is one for the program.
  ["uses_suite", `import { Suite } from "../../../../../std/testing"\n${RETURNS_0}`],
  ["own_suite", `export interface Suite {\n  n: i32\n}\n${RETURNS_0}`],
  // std/text exports the function `trim`, and a function is its package's.
  ["uses_text", `import { trim } from "nish/text"\n${RETURNS_0}`],
  ["own_text", `export const trim = (): i32 => 0\n${RETURNS_0}`],
  ["lists_pick", `const pick = (): i32 => 0\nexport { pick }\n${RETURNS_0}`],
  ["lists_suite", `class Suite {\n  n: i32 = 0\n}\nexport { Suite }\n${RETURNS_0}`],
  // C has one namespace, and the declares of one name in it have to agree.
  ["declares_abs", `declare function abs(n: i32): i32\n${RETURNS_0}`],
  ["declares_abs_too", `declare function abs(x: i32): i32\n${RETURNS_0}`],
  ["declares_abs_as_u32", `declare function abs(n: u32): i32\n${RETURNS_0}`],
  ["declares_abs_to_u32", `declare function abs(n: i32): u32\n${RETURNS_0}`],
  ["own_abs", `export const abs = (): i32 => 0\n${RETURNS_0}`],
  ["declares_trim", `declare function trim(n: i32): i32\n${RETURNS_0}`],
  // What a program does not hold once by its name.
  ["one_kind", `export type Kind = i32\nexport const LIMIT = 1\nexport enum Way {\n  Up,\n}\n${RETURNS_0}`],
  ["two_kind", `export type Kind = u8\nexport const LIMIT = 2\nexport enum Way {\n  Down,\n}\n${RETURNS_0}`],
]

/** One check over `cases`, each `[name, got, wanted]`, that lists the ones whose answer is not the one wanted. */
const checkCases = (label, cases) => {
  const wrong = cases.flatMap(([name, got, want]) => {
    const [is, should] = [JSON.stringify(got), JSON.stringify(want)]
    return is === should ? [] : [`${name}: ${is}, not ${should}`]
  })
  check(label, wrong.length === 0, wrong.join("\n"))
}

const checkRules = (rules) => {
  const say = (reason) =>
    reason
      ?.replace(path.relative(root, OWN_LINK), "OWN")
      .replace(path.relative(root, path.join(OWN, "package")), "OWN_PACKAGE") ?? null
  checkCases(
    `link groups: ${STAYS_ALONE.length} kinds of test stay alone, each for its own reason`,
    STAYS_ALONE.map(([name, , why]) => [name, say(rules.soloReason(name)), why])
  )
  checkCases(
    "link groups: a plain test may share, whatever its main returns and wherever its imports are",
    [...MAY_SHARE, ...EXPORTERS].map(([name]) => [name, rules.soloReason(name), null])
  )

  const clash = (name, what) => [`${name} in g exports or declares what another member does: ${what}`]
  const many = Array.from({ length: GROUP_MAX + 1 }, () => "returns_code")
  checkCases("link groups: a list that breaks a rule is a problem that names the test", [
    ["a sound list", rules.problems({ g: ["one_pick", "panics"], h: ["two_pick"] }), []],
    ["too many", rules.problems({ g: many })[0], `g holds ${GROUP_MAX + 1} tests, more than ${GROUP_MAX}`],
    ["in two groups", rules.problems({ g: ["panics"], h: ["panics"] }), ["panics is in g and in h"]],
    [
      "may not share",
      rules.problems({ g: ["is_async"] }),
      ["is_async in g may not share: its main is async"],
    ],
    [
      "one function twice",
      rules.problems({ g: ["one_pick", "two_pick"] }),
      clash("two_pick", "symbol pick of root"),
    ],
    [
      "one function, listed",
      rules.problems({ g: ["one_pick", "lists_pick"] }),
      clash("lists_pick", "symbol pick of root"),
    ],
    [
      "a type std/ exports",
      rules.problems({ g: ["uses_suite", "own_suite"] }),
      clash("own_suite", "type Suite"),
    ],
    [
      "one type, listed",
      rules.problems({ g: ["own_suite", "lists_suite"] }),
      clash("lists_suite", "type Suite"),
    ],
    ["one C function, declared alike", rules.problems({ g: ["declares_abs", "declares_abs_too"] }), []],
    ...["declares_abs_as_u32", "declares_abs_to_u32", "own_abs"].map((name) => [
      `a C function, and ${name}`,
      rules.problems({ g: ["declares_abs", name] }),
      clash(name, "symbol abs of root"),
    ]),
    ["a C function std/ exports the name of", rules.problems({ g: ["uses_text", "declares_trim"] }), []],
    ["a function std/ exports", rules.problems({ g: ["uses_text", "own_text"] }), []],
    ["constants, aliases and enums", rules.problems({ g: ["one_kind", "two_kind"] }), []],
    ["one file twice", rules.problems({ g: ["returns_void", "imports_a_test"] }), []],
  ])

  // Every test of a full group has to be there, so that group is written here.
  const full = Array.from({ length: GROUP_MAX }, (_, at) => `full_${at}`)
  for (const name of full) {
    writeTest(name, RETURNS_0)
  }
  checkCases("link groups: --propose adds what is new and moves nothing", [
    [
      "a new test joins",
      rules.propose({ g: ["panics"] }, ["panics", "one_pick"]),
      { g: ["one_pick", "panics"] },
    ],
    [
      "an old one stays, though the first group has room",
      rules.propose({ g: ["panics"], h: ["one_pick"] }, ["one_pick", "panics"]),
      { g: ["panics"], h: ["one_pick"] },
    ],
    [
      "one that may no longer share goes",
      rules.propose({ g: ["is_async", "panics"] }, []),
      { g: ["panics"] },
    ],
    [
      "one that clashes moves on",
      rules.propose({ g: ["one_pick"], h: [] }, ["two_pick"]),
      {
        g: ["one_pick"],
        h: ["two_pick"],
      },
    ],
    [
      "one listed twice is kept once",
      rules.propose({ g: ["panics"], h: ["panics"] }, []),
      {
        g: ["panics"],
        h: [],
      },
    ],
    ["a full group takes no more", Object.keys(rules.propose({ g01: full }, ["panics"])), ["g01", "g02"]],
    [
      "a new group takes a free name",
      rules.propose({ g02: ["one_pick"] }, ["two_pick"]),
      {
        g02: ["one_pick"],
        g03: ["two_pick"],
      },
    ],
  ])

  const five = full.slice(0, SHARE_MIN)
  const plan = (groups, names) => rules.plan(groups, new Set(names)).map(({ members }) => members.join())
  checkCases(`link groups: a run builds a program for ${SHARE_MIN} or more of a group, and only of those`, [
    ["enough", plan({ g: full }, five), [five.join()]],
    ["one too few", plan({ g: full }, five.slice(1)), []],
    ["enough, not in one group", plan({ g: five.slice(1), h: five.slice(0, 1) }, five), []],
    [
      "enough, one of which may not share",
      plan({ g: ["is_async", ...five.slice(1)] }, ["is_async", ...five]),
      [],
    ],
    [
      "enough, one of which clashes",
      plan({ g: ["one_pick", "two_pick", ...five.slice(2)] }, ["one_pick", "two_pick", ...five]),
      [],
    ],
  ])
}

/** The checks of a program's modules that `steps` does not hold, of those this run makes. */
const missingChecks = (steps) => {
  if (DELEGATE_IR_CHECKS) {
    return []
  }
  const wanted = [
    ...(has("llvm-as") ? ["llvm-as accepts main.ll"] : []),
    ...(has("opt") ? ["opt -passes=verify accepts main.ll"] : []),
    "declare(s) match",
    "--emit-panics",
  ]
  return wanted.filter((what) => !steps.some(({ label }) => label?.includes(what)))
}

/** Build one program of every kind of test, and one that does not compile; then break a test of the first. */
const checkSharing = async (rules) => {
  const good = MAY_SHARE.map(([name]) => name)
  const bad = Array.from({ length: SHARE_MIN }, (_, at) => `bad_${at}`)
  for (const name of bad) {
    writeTest(name, `export const main = (): i32 => "${name}"\n`)
  }
  const askedAlone = []
  let aloneOk = true
  const sharing = await openSharing({
    rules,
    groups: { good, bad },
    names: new Set([...good, ...bad]),
    // As deep in the tree as no test is, so that an import kept as it was would find nothing.
    outDir: path.join(OWN, "out", "programs"),
    alone: (name) => {
      askedAlone.push(name)
      const step = { kind: "check", label: "alone", ok: aloneOk, detail: "alone's own output" }
      return Promise.resolve({ steps: [step] })
    },
  })
  const failed = ({ steps }) => steps.filter((step) => step.kind === "check" && !step.ok)
  const [goodBuild, badBuild] = sharing.programs
  if (sharing.tests !== good.length) {
    check("link groups: every kind of test builds in one program", false, JSON.stringify(failed(goodBuild)))
    return
  }
  const runs = await Promise.all(good.map((name) => sharing.run(name)))
  checkCases("link groups: every kind of test builds in one program and runs there as its files say", [
    ["the build", failed(goodBuild), []],
    ["the tests in it", sharing.tests, good.length],
    ["the programs built", sharing.built, 1],
    ["its modules are checked as a test's are", missingChecks(goodBuild.steps), []],
    ["it is a debug build", fs.readFileSync(goodBuild.exe).includes("case_panics"), true],
    ...runs.map((record, at) => [good[at], [record.steps.length > 0, failed(record)], [true, []]]),
    ["no test that passes is built alone", askedAlone, []],
    [
      "a file beside the tests is copied",
      fs.existsSync(path.join(OWN, "out", "programs", "shared", "half.ts")),
      false,
    ],
  ])
  checkCases("link groups: a program that does not build fails once, and its tests are built alone", [
    ["the build", failed(badBuild).map(({ label }) => label), ["link/shared-bad: compiles and links"]],
    ["its tests", bad.filter((name) => sharing.has(name)), []],
  ])

  const breakTest = () => writeTest("returns_void", { "main.ts": "", "expected.out": "43\n" })
  breakTest()
  aloneOk = false
  const both = await sharing.run("returns_void")
  aloneOk = true
  const onlyShared = await sharing.run("returns_void")
  const [said] = failed(onlyShared)
  checkCases("link groups: a failure in a shared program is reported as the test's own result alone", [
    ["it is built alone each time", askedAlone, ["returns_void", "returns_void"]],
    ["the log says why", both.steps[0].text.startsWith("link/returns_void: failed in shared-good"), true],
    ["failed alone too", failed(both).map(({ label }) => label), ["alone"]],
    ["passes alone", failed(onlyShared).length, 1],
    ["passes alone, by name", said?.label, "link/returns_void: passes in shared-good as it does built alone"],
    ["with what was expected", said?.detail.includes("43"), true],
    ["and what it printed", said?.detail.includes("42"), true],
  ])
}

const checkFlag = () => {
  const known = ["a", "b"]
  const read = (...argv) => {
    const { error, share } = shareList(argv, known)
    return error ?? [...share].join()
  }
  const wants = "--share wants a list of names after it, as `--share a,b`"
  checkCases("link groups: --share takes whole names, a * or nothing, and any other value is an error", [
    ["no flag", read("--shard", "1/2"), ""],
    ["two names", read("--links", "a", "--share", "a,b"), "a,b"],
    ["every name", read("--share", "*"), "a,b"],
    ["an empty list", read("--share", ""), ""],
    ["no value", read("--share"), wants],
    ["a flag for a value", read("--share", "--links", "a"), wants],
    ["an = list", read("--share=a"), "--share wants its names after a space, as `--share a,b`"],
    [
      "given twice",
      read("--share", "a", "--share", "b"),
      "--share is given twice; name everything in one list",
    ],
    ["unknown names", read("--share", "a,c,"), '--share: no such name: c, ""'],
    ["the run's other flags", withoutShare(["--shard", "1/2", "--share", "a", "x"]), ["--shard", "1/2", "x"]],
    ["the run's other flags, without it", withoutShare(["x"]), ["x"]],
  ])
  // The run itself, stopped before it builds the compiler, so it takes a moment.
  const stopped = spawnSync(process.execPath, ["tests/run.js", "--share", "no_such_test"], {
    cwd: root,
    encoding: "utf8",
    timeout: 60000,
  })
  checkCases("link groups: a run whose --share names no test exits 2 and says so", [
    ["exit", stopped.status, 2],
    ["stderr", stopped.stderr.trim(), "tests/run.js: --share: no such name: no_such_test"],
  ])
}

export const linkGroupsSections = async () => {
  // Issue #4366: many link tests built as one program. What a shared program
  // could get wrong without failing is a test that should have stayed alone, so
  // each rule has a test here that breaks it and nothing else.
  if (!picks("linkGroups")) {
    return
  }
  if (selects("link-groups")) {
    const listed = openLinkGroups().problems(readGroups())
    check(
      "link groups: every test in tests/link-groups.json may share the program it is in (node tests/link-groups.js --propose)",
      listed.length === 0,
      listed.join("\n")
    )
    fs.rmSync(OWN, { recursive: true, force: true })
    for (const [name, files] of [...MAY_SHARE, ...EXPORTERS, ...STAYS_ALONE]) {
      writeTest(name, files)
    }
    for (const [file, text] of [
      ["shared/half.ts", "export const half = (n: i32): i32 => n >> 1\n"],
      ["package/package.json", '{ "name": "p" }\n'],
      ["package/inside.ts", "export const inside = (): i32 => 0\n"],
    ]) {
      fs.mkdirSync(path.dirname(path.join(OWN, file)), { recursive: true })
      fs.writeFileSync(path.join(OWN, file), text)
    }
    const rules = openLinkGroups({ linkDir: OWN_LINK })
    checkRules(rules)
    checkFlag()
    await checkSharing(rules)
  }
}
