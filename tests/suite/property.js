/**
 * std/property.ts beyond what tests/link/std_property and std_property_fail
 * print: the three environment variables that change a run, valid and
 * malformed, what the trace leaves when a property panics, and the same output
 * under Node.
 */
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import {
  HAS_CLANG,
  NATIVE_RUN_LIMIT,
  buildDir,
  check,
  dealtHere,
  linkProfile,
  root,
  runUnderPrelude,
  shown,
  skip,
  spawnNish,
} from "./harness.js"

/** The two properties every row below runs: one that fails, and one whose name holds the `=` a replay ends a name at. */
const PAIR = `import { Suite } from "nish/testing"
import { Tape, checkProperty } from "nish/property"

export const main = (): i32 => {
  const t = new Suite("pair")
  checkProperty(t, "few are over 50", 100, (tape: Tape): boolean => {
    const n: i32 = tape.int(0, 30)
    let over: i32 = 0
    for (let i: i32 = 0; i < n; i += 1) {
      if (tape.int(0, 100) > 50) {
        over += 1
      }
    }
    return over < 3
  })
  const answered: boolean = checkProperty(t, "a = b", 100, (tape: Tape): boolean => tape.int(0, 9) < 10)
  t.ok("the other one answered true", answered)
  return t.done()
}
`

/** One that panics in the case of seed 2, after one that holds. */
const DIES = `import { Suite } from "nish/testing"
import { Tape, checkProperty } from "nish/property"

class Runs {
  count: i32 = 0
}

export const main = (): i32 => {
  const t = new Suite("dies")
  const xs: i32[] = [7]
  const runs = new Runs()
  checkProperty(t, "fine", 2, (tape: Tape): boolean => tape.int(0, 9) < 10)
  checkProperty(t, "dies", 5, (_tape: Tape): boolean => {
    runs.count += 1
    const at: i32 = runs.count > 2 ? 5 : 0
    return xs[at] === 7
  })
  return t.done()
}
`

/** One that holds, in a program that panics after it. */
const DIES_LATER = `import { Suite } from "nish/testing"
import { Tape, checkProperty } from "nish/property"

export const main = (): i32 => {
  const t = new Suite("later")
  const xs: i32[] = [7]
  checkProperty(t, "fine", 2, (tape: Tape): boolean => tape.int(0, 9) < 10)
  return xs[t.failed + 5]
}
`

/**
 * One that fails while 1,000 of its 3,000 draws are over 50, so no failing
 * tape is short and reducing one runs out of cases before it runs out of
 * draws to lower. It prints how many cases ran.
 */
const LONG = `import { Suite } from "nish/testing"
import { Tape, checkProperty } from "nish/property"

class Runs {
  count: i32 = 0
}

export const main = (): i32 => {
  const t = new Suite("long")
  const runs = new Runs()
  checkProperty(t, "long", 1, (tape: Tape): boolean => {
    runs.count += 1
    let over: i32 = 0
    for (let i: i32 = 0; i < 3000; i += 1) {
      if (tape.int(0, 100) > 50) {
        over += 1
      }
    }
    return over < 1000
  })
  console.log(\`\${runs.count} cases\`)
  return t.done()
}
`

const FAILED = "FAIL  few are over 50\n"
const OTHER = "PASS  the other one answered true\n"
const HELD = `PASS  a = b\n${OTHER}`
const SKIPPED = "NISH_PROPERTY_REPLAY names another property"
const REDUCED = "      values 3, 51, 51, 51\n      replay few are over 50=3.51.51.51\n"
const LAST = "SKIP  a = b (" + SKIPPED + ")\n" + OTHER

/** `Suite.done`'s lines after a run whose first property failed and whose second passed or was skipped. */
const oneFailed = (passed, skipped) =>
  `failed: few are over 50\npair: ${passed} passed, 1 failed, ${skipped} skipped\n`

/** What the failing property prints for a replay of it that is refused. */
const refused = (why) => `${FAILED}      ${why}\n${LAST}${oneFailed(1, 1)}`

/** What both properties print for a variable neither can use. */
const bothRefused = (why) =>
  `${FAILED}      ${why}\nFAIL  a = b\n      ${why}\nFAIL  the other one answered true\n      expected true, got false\n` +
  "failed: few are over 50, a = b, the other one answered true\npair: 0 passed, 3 failed, 0 skipped\n"

const seeds = (value) => ({ NISH_PROPERTY_SEEDS: value })
const replay = (value) => ({ NISH_PROPERTY_REPLAY: value })
const badSeeds = (value) => bothRefused(`NISH_PROPERTY_SEEDS is not a number from 1 to 100000: ${value}`)
const badDraw = (tape) => refused(`NISH_PROPERTY_REPLAY has a draw that is not a u32: ${tape}`)
const badSeed = (token) => refused(`NISH_PROPERTY_REPLAY names a bad seed: ${token}`)
const REPLAYED = "nish-property: replayed few are over 50\n"
const FEW = "few are over 50="

/** What each run of `PAIR` prints, by the variables it is given. */
const ROWS = [
  {
    what: "no variable: the failure is reduced",
    env: {},
    out: `${FAILED}      seed 0, 18 draws shrunk to 4\n${REDUCED}${HELD}${oneFailed(2, 0)}`,
  },
  {
    what: "the printed draws replay the same values, and are not reduced again",
    env: replay(`${FEW}3.51.51.51`),
    out: `${FAILED}      4 draws replayed\n${REDUCED}${LAST}${oneFailed(1, 1)}`,
    err: REPLAYED,
  },
  {
    what: "a larger tape is replayed as it is",
    env: replay(`${FEW}4.60.70.80.0`),
    out: `${FAILED}      5 draws replayed\n      values 4, 60, 70, 80, 0\n      replay few are over 50=4.60.70.80.0\n${LAST}${oneFailed(1, 1)}`,
    err: REPLAYED,
  },
  {
    what: "a draw too large for its call answers the lowest value",
    env: replay(`${FEW}4.51.51.51.101`),
    out: `${FAILED}      5 draws replayed\n      values 4, 51, 51, 51, 0\n      replay few are over 50=4.51.51.51.101\n${LAST}${oneFailed(1, 1)}`,
    err: REPLAYED,
  },
  {
    what: "a seed replays its case and reduces it",
    env: replay(`${FEW}seed.0`),
    out: `${FAILED}      seed 0, 18 draws shrunk to 4\n${REDUCED}${LAST}${oneFailed(1, 1)}`,
    err: REPLAYED,
  },
  {
    what: "a seed whose case holds passes",
    env: replay("a = b=seed.7"),
    out: `SKIP  few are over 50 (${SKIPPED})\n${HELD}pair: 2 passed, 0 failed, 1 skipped\n`,
    err: "nish-property: replayed a = b\n",
    status: 0,
  },
  {
    what: "an empty tape is every draw at 0",
    env: replay(FEW),
    out: `PASS  few are over 50\n${LAST}pair: 2 passed, 0 failed, 1 skipped\n`,
    err: REPLAYED,
    status: 0,
  },
  {
    what: "the largest draw is read",
    env: replay(`${FEW}4294967295`),
    out: `PASS  few are over 50\n${LAST}pair: 2 passed, 0 failed, 1 skipped\n`,
    err: REPLAYED,
    status: 0,
  },
  {
    what: "a name ends at the last =",
    env: replay("a = b=5"),
    out: `SKIP  few are over 50 (${SKIPPED})\n${HELD}pair: 2 passed, 0 failed, 1 skipped\n`,
    err: "nish-property: replayed a = b\n",
    status: 0,
  },
  {
    what: "a name no property has skips them all and prints no replayed line",
    env: replay("nobody=1"),
    out: `SKIP  few are over 50 (${SKIPPED})\n${LAST}pair: 1 passed, 0 failed, 2 skipped\n`,
    status: 0,
  },
  { what: "an empty draw is refused", env: replay(`${FEW}1..2`), out: badDraw("1..2"), err: REPLAYED },
  {
    what: "a tape that ends in a dot is refused",
    env: replay(`${FEW}1.`),
    out: badDraw("1."),
    err: REPLAYED,
  },
  {
    what: "a draw past u32 is refused",
    env: replay(`${FEW}4294967296`),
    out: badDraw("4294967296"),
    err: REPLAYED,
  },
  { what: "a draw with a sign is refused", env: replay(`${FEW}-1`), out: badDraw("-1"), err: REPLAYED },
  { what: "a seed that is no number", env: replay(`${FEW}seed.x`), out: badSeed("seed.x"), err: REPLAYED },
  { what: "a seed left out", env: replay(`${FEW}seed.`), out: badSeed("seed."), err: REPLAYED },
  {
    what: "a seed past i32",
    env: replay(`${FEW}seed.2147483648`),
    out: badSeed("seed.2147483648"),
    err: REPLAYED,
  },
  {
    what: "a replay with no =",
    env: replay("few"),
    out: bothRefused("NISH_PROPERTY_REPLAY is not <name>=<draws>: few"),
  },
  {
    what: "an empty replay",
    env: replay(""),
    out: bothRefused("NISH_PROPERTY_REPLAY is not <name>=<draws>: "),
  },
  {
    what: "NISH_PROPERTY_SEEDS=1 runs seed 0 alone",
    env: { ...seeds("1"), NISH_PROPERTY_TRACE: "1" },
    out: `${FAILED}      seed 0, 18 draws shrunk to 4\n${REDUCED}${HELD}${oneFailed(2, 0)}`,
    err:
      "nish-property: few are over 50\nnish-property: case 0\nnish-property: shrinking 0\nnish-property: done\n" +
      "nish-property: a = b\nnish-property: case 0\nnish-property: done\n",
  },
  {
    what: "a trace other than 1 is off",
    env: { ...seeds("1"), NISH_PROPERTY_TRACE: "yes" },
    out: `${FAILED}      seed 0, 18 draws shrunk to 4\n${REDUCED}${HELD}${oneFailed(2, 0)}`,
  },
  {
    what: "NISH_PROPERTY_SEEDS=100000 is the most it takes",
    env: seeds("100000"),
    out: `${FAILED}      seed 0, 18 draws shrunk to 4\n${REDUCED}${HELD}${oneFailed(2, 0)}`,
  },
  ...["0", "", "1e3", "100001", " 5"].map((value) => ({
    what: `NISH_PROPERTY_SEEDS=${JSON.stringify(value)} is refused`,
    env: seeds(value),
    out: badSeeds(value),
  })),
  {
    what: "a skipped property ends its trace too",
    env: { ...replay(`${FEW}0`), NISH_PROPERTY_TRACE: "1" },
    out: `PASS  few are over 50\n${LAST}pair: 2 passed, 0 failed, 1 skipped\n`,
    err:
      `nish-property: few are over 50\n${REPLAYED}nish-property: done\n` +
      "nish-property: a = b\nnish-property: done\n",
    status: 0,
  },
]

export const stdPropertySections = () => {
  if (dealtHere("stdProperty")) {
    const dir = path.join(buildDir, "std_property.env")
    fs.mkdirSync(dir, { recursive: true })
    // A variable the suite was started with would change every row.
    const clean = Object.fromEntries(
      Object.entries(process.env).filter(([name]) => !name.startsWith("NISH_PROPERTY_"))
    )
    const given = (env) => ({ ...NATIVE_RUN_LIMIT, env: { ...clean, ...env } })
    const write = (name, text) => {
      const entry = path.join(dir, `${name}.ts`)
      fs.writeFileSync(entry, text)
      return entry
    }
    /** The program built, or null once the failed build is recorded. */
    const build = (name, entry, flags) => {
      const exe = path.join(dir, name)
      const built = spawnNish(
        [
          entry,
          "-o",
          path.join(dir, `${name}.ll.d`) + path.sep,
          "--link",
          exe,
          ...flags,
          ...linkProfile("std_property"),
        ],
        { cwd: root, encoding: "utf8", ...NATIVE_RUN_LIMIT }
      )
      return check(`std_property: ${name} builds`, built.status === 0, shown(built)) ? exe : null
    }
    const run = (exe, env) => spawnSync(exe, [], { cwd: root, encoding: "utf8", ...given(env) })
    const answers = (r, row) =>
      r.status === (row.status ?? 1) && r.stdout === row.out && r.stderr === (row.err ?? "")
    const wanted = (r, row) =>
      `${shown(r)}\n--- wanted ${row.status ?? 1}\n${row.out}--- wanted stderr\n${row.err ?? ""}`

    const pair = write("pair", PAIR)
    for (const row of ROWS) {
      const r = runUnderPrelude(pair, [], "main", given(row.env))
      check(`std_property: ${row.what} (Node)`, answers(r, row), wanted(r, row))
    }
    for (const [program, status] of [
      ["std_property", 0],
      ["std_property_fail", 1],
    ]) {
      const at = path.join(root, "tests", "link", program)
      const r = runUnderPrelude(path.join(at, "main.ts"), [], "main", given({}))
      const want = fs.readFileSync(path.join(at, "expected.out"), "utf8")
      check(
        `std_property: Node prints what the native ${program} prints`,
        r.status === status && r.stdout === want,
        shown(r)
      )
    }

    // The case that failed, the 2,000 that reduce it, and the one that reports it.
    const budget = "std_property: reducing a failure stops after 2,000 cases"
    const long = write("long", LONG)
    const slow = runUnderPrelude(long, [], "main", given({}))
    check(`${budget} (Node)`, slow.status === 1 && slow.stdout.includes("\n2002 cases\n"), shown(slow))

    // There is no environment to read in a page or an instance, and the module
    // says so rather than answering as if no variable were set.
    const wasm = spawnNish([pair, "--target", "wasm32", "-o", path.join(dir, "pair.wasm.d") + path.sep], {
      cwd: root,
      encoding: "utf8",
      ...NATIVE_RUN_LIMIT,
    })
    check(
      "std_property: the module is refused on wasm32, by its getenv",
      wasm.status === 1 && wasm.stderr.includes("getenv"),
      shown(wasm)
    )

    if (!HAS_CLANG) {
      skip(
        "skipped: std_property: no clang, so the environment rows and the trace are checked under Node alone"
      )
    } else {
      for (const mode of ["i32", "f64"]) {
        const exe = build(`pair-${mode}`, pair, ["--number-mode", mode])
        for (const row of exe === null ? [] : ROWS) {
          const r = run(exe, row.env)
          check(`std_property: ${row.what} (${mode})`, answers(r, row), wanted(r, row))
        }
      }

      const longExe = build("long", long, ["--allow-panics"])
      if (longExe !== null) {
        const r = run(longExe, {})
        check(`${budget} (native)`, r.status === 1 && r.stdout.includes("\n2002 cases\n"), shown(r))
      }

      // A panic ends the program, so the trace is all that names the case. Its
      // last line has to be the seed that died, and `done` when a property did not.
      const trace = { NISH_PROPERTY_TRACE: "1" }
      const lastTrace = (r) => r.stderr.split("\n").findLast((line) => line.startsWith("nish-property: "))
      const dies = build("dies", write("dies", DIES), ["--allow-panics"])
      if (dies !== null) {
        const r = run(dies, trace)
        check(
          "std_property: a property that panics leaves its seed as the trace's last line",
          r.status !== 0 &&
            r.stderr.includes("nish-property: dies\n") &&
            lastTrace(r) === "nish-property: case 2",
          shown(r)
        )
      }
      const later = build("later", write("later", DIES_LATER), ["--allow-panics"])
      if (later !== null) {
        const r = run(later, trace)
        check(
          "std_property: a panic after a property leaves done as the trace's last line",
          r.status !== 0 && lastTrace(r) === "nish-property: done",
          shown(r)
        )
      }
    }
  }
}
