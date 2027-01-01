/**
 * `toUpperCase` and `toLowerCase`, which `std/case.ts` gives, held to the Node
 * that runs the suite: every scalar value, a capital sigma with each of them
 * beside it, and a capital sigma between up to two on either side of the
 * characters `NEIGHBOURS` lists. The section also measures what the tables add
 * to a program that calls either method, and that a program that calls neither
 * links none of them.
 */
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { ALLOW_PANICS } from "../allow-panics.js"
import { NODE_FLAGS as emitTsNodeFlags } from "../differential/emit-ts.js"
import {
  HAS_CLANG,
  NATIVE_RUN_LIMIT,
  buildDir,
  check,
  dealtHere,
  root,
  runUnderPrelude,
  shown,
  skip,
  spawnNish,
  stdModuleFiles,
} from "./harness.js"

/**
 * What stands on either side of the sigma, one or two at a time: letters of
 * each case, characters that are neither, ones a word's end is looked for past
 * (`'`, `.`, a combining accent, a tag), U+02B0 and U+0345, which are cased and
 * passed over too, and U+05D0, a letter with no case.
 */
const NEIGHBOURS = [
  "",
  "A",
  "a",
  " ",
  ".",
  "\u02b0",
  "\u0345",
  "\u0301",
  "1",
  "\u{1f600}",
  "\u{10400}",
  "\u03a3",
  "\u{e0001}",
  "-",
  "'",
  "\u05d0",
]

/** Strings whose length changes, once by more than the space first set aside for them. */
const PHRASES = [
  "\u0390".repeat(10),
  "hello \u00df world \u0149 \ufb03",
  "\u039f\u0394\u039f\u03a3",
  "\u00df",
  "\u03a3",
]

/** The names a module of `std/` declares at its top level as a function or a constant. */
const declaredIn = (text) =>
  [...text.matchAll(/^(?:export )?(?:declare )?(?:const|let|function) (\w+)/gm)].map((found) => found[1])

const escaped = (text) =>
  [...text].map((c) => `\\u{${/** @type {number} */ (c.codePointAt(0)).toString(16)}}`).join("")

/**
 * A sigma with `c` before it and after it, next to a letter and at the end of
 * the word: together the four tell whether `c` is cased and whether a word's
 * end is looked for past it. The spaces keep each from reaching the next.
 */
const besideSigma = (c) => `A${c}\u03a3 ${c}\u03a3 A\u03a3${c} A\u03a3${c}A`

/** The program that prints both answers for every input, with `upper(s)` and `lower(s)` spelled by the caller. */
const everyInput = (imports, upper, lower) => `${imports}
const encoded = (cp: i32): string => {
  const b: u8[] = []
  if (cp < 0x80) {
    b.push(toU8(cp))
  } else if (cp < 0x800) {
    b.push(toU8((cp >> 6) + 0xc0))
    b.push(toU8((cp & 63) + 0x80))
  } else if (cp < 0x10000) {
    b.push(toU8((cp >> 12) + 0xe0))
    b.push(toU8(((cp >> 6) & 63) + 0x80))
    b.push(toU8((cp & 63) + 0x80))
  } else {
    b.push(toU8((cp >> 18) + 0xf0))
    b.push(toU8(((cp >> 12) & 63) + 0x80))
    b.push(toU8(((cp >> 6) & 63) + 0x80))
    b.push(toU8((cp & 63) + 0x80))
  }
  return String.fromBytes(b, 0, b.length)
}
const show = (s: string): void => {
  console.log(${upper} + "|" + ${lower})
}
export const main = (): i32 => {
  for (let cp: i32 = 0; cp < 0x110000; cp += 1) {
    if (cp < 0xd800 || cp >= 0xe000) {
      const c = encoded(cp)
      show(c)
      show("A" + c + "\\u{3a3} " + c + "\\u{3a3} A\\u{3a3}" + c + " A\\u{3a3}" + c + "A")
    }
  }
  const near: string[] = [${NEIGHBOURS.map((s) => `"${escaped(s)}"`).join(", ")}]
  for (const a of near) {
    for (const b of near) {
      for (const c of near) {
        for (const d of near) {
          show(a + b + "\\u{3a3}" + c + d)
        }
      }
    }
  }
${PHRASES.map((s) => `  show("${escaped(s)}")\n`).join("")}  return 0
}
`

/** Every input of `everyInput` in its order, each beside the name a failure gives it. */
const inputs = () => {
  const all = []
  for (let cp = 0; cp < 0x110000; cp += 1) {
    if (cp < 0xd800 || cp >= 0xe000) {
      const c = String.fromCodePoint(cp)
      all.push(c, besideSigma(c))
    }
  }
  for (const a of NEIGHBOURS) {
    for (const b of NEIGHBOURS) {
      for (const c of NEIGHBOURS) {
        for (const d of NEIGHBOURS) {
          all.push(`${a + b}\u03a3${c}${d}`)
        }
      }
    }
  }
  return [...all, ...PHRASES]
}

/** What Node answers for `text`, as `everyInput` prints it. */
const answer = (text) => `${text.toUpperCase()}|${text.toLowerCase()}`

/** The first input `stdout` answers differently from Node, or null when it answers all of them alike. */
const firstDifference = (all, stdout) => {
  let at = 0
  for (const text of all) {
    const want = `${answer(text)}\n`
    if (!stdout.startsWith(want, at)) {
      return `"${escaped(text)}": wanted ${JSON.stringify(want)}, got ${JSON.stringify(stdout.slice(at, at + want.length))}`
    }
    at += want.length
  }
  return at === stdout.length ? null : `${stdout.length - at} characters after the last answer`
}

/**
 * The module's own source run under Node, where strings are UTF-16 and it
 * takes a path of its own: the same inputs, and the lone surrogates that no
 * UTF-8 string holds.
 */
const NODE_WALK = `import { toLowerCase, toUpperCase } from ${JSON.stringify(path.join(root, "std", "case.ts"))}
const besideSigma = ${besideSigma}
export const main = () => {
  let asked = 0
  const wrong = []
  const ask = (text) => {
    asked += 1
    if (toUpperCase(text) !== text.toUpperCase() || toLowerCase(text) !== text.toLowerCase()) {
      wrong.push(JSON.stringify(text))
    }
  }
  for (let cp = 0; cp < 0x110000; cp += 1) {
    const c = String.fromCodePoint(cp)
    ask(c)
    ask(besideSigma(c))
  }
  const near = ${JSON.stringify([...NEIGHBOURS, "\ud800", "\udc00"])}
  for (const a of near) for (const b of near) for (const c of near) for (const d of near) ask(a + b + "\\u03a3" + c + d)
  for (const phrase of ${JSON.stringify(PHRASES)}) ask(phrase)
  console.log(asked + " asked, " + wrong.length + " wrong " + wrong.slice(0, 5).join(" "))
  return wrong.length === 0 ? 0 : 1
}
`

/** The line of `std/case.ts` that asks whether a sigma ends a word, which the mutant answers with no. */
const SIGMA_RULE = "cp === CASE_CAPITAL_SIGMA && sigmaIsFinal("

/** Calls neither method, though a class of its own has one of the name. */
const CALLS_NEITHER = `class Label {
  text: string
  constructor(text: string) {
    this.text = text
  }
  toUpperCase(): string {
    return this.text
  }
}
export const main = (): i32 => {
  console.log(new Label(process.argv[0]).toUpperCase())
  return 0
}
`

/** Prints one answer of each method, and of the module's own function where `imports` names it. */
const emitted = (imports, call) => `${imports}
export const main = (): i32 => {
  console.log("Stra\u00dfe".toUpperCase() + "\u039f\u03a3".toLowerCase() + ${call})
  return 0
}
`

/** Loads another module of `std/` that decodes a string by its units, and has a method of the same name. */
const beside = (imported, call) => `import { ${imported.name} } from "${imported.from}"
class Word {
  toUpperCase(): string {
    return "own"
  }
}
export const main = (): i32 => {
  console.log(new Word().toUpperCase() + ${call})
  return ${imported.use}
}
`

/**
 * Texts whose bytes are not UTF-8, in hexadecimal, each with its upper and its
 * lower case: a character cut short and one with no start, an encoded
 * surrogate, an overlong `a`, and a sigma whose word such a byte ends.
 */
const MALFORMED = [
  ["61c3", "41c3", "61c3"],
  ["a96142", "a94142", "a96162"],
  ["eda08061", "eda08041", "eda08061"],
  ["c1a141", "c1a141", "c1a161"],
  ["f561e6bc", "f541e6bc", "f561e6bc"],
  ["41cea3c3", "41cea3c3", "61cf82c3"],
  ["c3cea3", "c3cea3", "c3cf83"],
]

const MALFORMED_PROGRAM = `const DIGITS: string = "0123456789abcdef"
const hex = (s: string): string => {
  let out: string = ""
  for (let i: i32 = 0; i < s.length; i += 1) {
    const code = s.charCodeAt(i)
    out = out + DIGITS.substring(code >> 4, (code >> 4) + 1) + DIGITS.substring(code & 15, (code & 15) + 1)
  }
  return out
}
const show = (b: u8[]): void => {
  const s = String.fromBytes(b, 0, b.length)
  console.log(hex(s.toUpperCase()) + " " + hex(s.toLowerCase()))
}
export const main = (): i32 => {
${MALFORMED.map(([text]) => `  show([${text.replace(/../g, "0x$&, ").slice(0, -2)}])\n`).join("")}  return 0
}
`

/**
 * Both methods in the body of each thread form, on text whose answer is longer
 * than the text (`\u00df` is not, `\u0390` and `\u0130` are) and on text it is not.
 */
const IN_PARALLEL = `import { parallelFrom, parallelMap } from "nish/threads"
export const main = (): i32 => {
  const xs: string[] = ["a\u00df", "\u0390", "plain", "\u039f\u0394\u039f\u03a3", "\u0130"]
  console.log(parallelMap(xs, (x: string): string => x.toUpperCase()).join(" "))
  console.log(parallelMap(xs, (x: string): string => x.toLowerCase()).join(" "))
  console.log(parallelFrom(3, (i: i32): string => \`\u0390\${i}\`.toUpperCase()).join(" "))
  console.log(parallelFrom(3, (i: i32): string => \`Q\${i}\u0130\`.toLowerCase()).join(" "))
  return 0
}
`
/** What Node answers for `IN_PARALLEL`. */
const inParallel = () => {
  const xs = ["a\u00df", "\u0390", "plain", "\u039f\u0394\u039f\u03a3", "\u0130"]
  return [
    xs.map((x) => x.toUpperCase()),
    xs.map((x) => x.toLowerCase()),
    [0, 1, 2].map((i) => `\u0390${i}`.toUpperCase()),
    [0, 1, 2].map((i) => `Q${i}\u0130`.toLowerCase()),
  ]
    .map((line) => `${line.join(" ")}\n`)
    .join("")
}

/** A module whose class has a method of the name, so that `std/case.ts` is loaded for it and dropped again. */
const OWN_WORD = `export class Word {
  toUpperCase(): string {
    return "own"
  }
}
export const own = (): string => new Word().toUpperCase()
`

/** Imports `OWN_WORD`'s module, and after it one of `std/` that Windows refuses. */
const LOADED_AFTER = `import { own } from "./w"
import { RELAXED } from "nish/sync/shm"
export const main = (): i32 => {
  console.log(own())
  return RELAXED
}
`

/** Calls no string method of the name, and the module's own function: the module stays though an import of it goes. */
const IMPORTS_ONLY = `import { toLowerCase } from "nish/case"
class W {
  toUpperCase(): string {
    return "own"
  }
}
export const main = (): i32 => {
  console.log(new W().toUpperCase() + toLowerCase("ABC"))
  return 0
}
`

const CALLS_BOTH = `export const main = (): i32 => {
  console.log(process.argv[0].toUpperCase() + process.argv[0].toLowerCase())
  return 0
}
`

/**
 * What a program that calls both methods may grow by, in bytes of the linked
 * file at `--profile speed` (`-O3`) and `--profile size` (`-Oz`). It measured
 * 16,728 and 14,920, of which the tables are 8,367. The linker keeps only the
 * tables a method reads: `toUpperCase` alone adds 8,152 and 7,800, and
 * `toLowerCase` alone, which carries the sigma rule, 12,872 and 11,368.
 */
const CARRIED_BUDGETS = { speed: 17_408, size: 15_872 }

export const caseMappingSections = () => {
  if (dealtHere("caseMapping")) {
    const dir = path.join(buildDir, "case-mapping")
    // A module an earlier run emitted would read as one this run carries.
    fs.rmSync(dir, { recursive: true, force: true })
    fs.mkdirSync(dir, { recursive: true })
    const write = (name, text) => {
      const file = path.join(dir, name)
      fs.writeFileSync(file, text)
      return file
    }
    const source = fs.readFileSync(path.join(root, "std", "case.ts"), "utf8")

    // Node's own answer is the reference, so a Node with another Unicode
    // version would report its new letters as faults of the module.
    const tables =
      /^\/\*\* What `toUpperCase` changes .*\(Unicode (\d+\.\d+)\.\d+\)/m.exec(source)?.[1] ?? "no version"
    const sameUnicode = check(
      "case mapping: the tables and this Node have one Unicode version",
      tables === process.versions.unicode,
      `std/case.ts has Unicode ${tables} and Node ${process.version} has ${process.versions.unicode}: ` +
        "run the Node CI pins, or bring scripts/gen-case-tables.mjs to its version"
    )

    if (sameUnicode) {
      const walked = runUnderPrelude(write("walk.mjs", NODE_WALK), [], "main", NATIVE_RUN_LIMIT)
      check(
        "case mapping: std/case.ts under Node answers as Node for every code point and sigma context",
        walked.status === 0 && walked.stdout.startsWith("2333205 asked, 0 wrong"),
        shown(walked)
      )
    }

    // Under a host the methods are the host's own, so the output holds the
    // table module only where the program imports it by name.
    const forms = [
      { name: "methods", program: emitted("", '"!"'), carries: false, want: "STRASSE\u03bf\u03c2!\n" },
      {
        name: "import",
        program: emitted('import { toUpperCase } from "nish/case"', 'toUpperCase("\u00df")'),
        carries: true,
        want: "STRASSE\u03bf\u03c2SS\n",
      },
      {
        name: "rewritten receiver",
        program: emitted(
          `// \`--emit-ts\` rewrites the division, inside the receiver of the call.
const half = (n: i32): string => \`\${n / 2}x\`.toUpperCase()`,
          "half(7)"
        ),
        carries: false,
        want: "STRASSE\u03bf\u03c23X\n",
      },
    ]
    for (const { name, program, carries, want } of forms) {
      const out = path.join(dir, `ts-${name.replace(" ", "-")}`)
      const wrote = spawnNish([write(`${path.basename(out)}.ts`, program), "--emit-ts", out], {
        cwd: root,
        encoding: "utf8",
        ...NATIVE_RUN_LIMIT,
      })
      check(
        `case mapping: --emit-ts ${carries ? "writes" : "leaves out"} the table module (${name})`,
        wrote.status === 0 && fs.existsSync(path.join(out, "nish", "case.ts")) === carries,
        shown(wrote)
      )
      const ran = spawnSync("node", [...emitTsNodeFlags, path.join(out, "entry.ts")], {
        cwd: root,
        encoding: "utf8",
        ...NATIVE_RUN_LIMIT,
      })
      check(
        `case mapping: the --emit-ts output prints the native answer (${name})`,
        ran.stdout === want,
        shown(ran)
      )
    }

    // The scan for a call is syntax, so the module is loaded and checked here
    // before it is dropped, and what its check warned of has to go with it.
    const neither = write("neither.ts", CALLS_NEITHER)
    const quiet = spawnNish([neither, ALLOW_PANICS, "-o", path.join(dir, "neither.ll")], {
      cwd: root,
      encoding: "utf8",
      ...NATIVE_RUN_LIMIT,
    })
    check(
      "case mapping: a program that calls neither method is told nothing about the module",
      quiet.status === 0 && !quiet.stderr.includes("std/case.ts"),
      shown(quiet)
    )

    // Dropping the module moves every module loaded after it one place down, and
    // an import that still named the old place would be held to another module.
    write("w.ts", OWN_WORD)
    const after = write("after.ts", LOADED_AFTER)
    const windows = ["--target", "x86_64-w64-windows-gnu", "-o", path.join(dir, "after/")]
    const refused = spawnNish([after, ALLOW_PANICS, ...windows], {
      cwd: root,
      encoding: "utf8",
      ...NATIVE_RUN_LIMIT,
    })
    check(
      "case mapping: a module loaded after the dropped one is still the one its import names",
      refused.status === 1 && refused.stderr.includes("POSIX shared memory"),
      shown(refused)
    )

    // `--no-strict-exports` gives all of `std/` one namespace, and a program
    // that only calls a method never chose to load `std/case.ts` into it.
    const ownNames = declaredIn(source)
    const taken = stdModuleFiles()
      .filter((file) => file !== "std/case.ts")
      .flatMap((file) =>
        declaredIn(fs.readFileSync(path.join(root, file), "utf8"))
          .filter((name) => ownNames.includes(name))
          .map((name) => `${name} in ${file}`)
      )
    check(
      "case mapping: std/case.ts shares no function name with another std/ module",
      ownNames.includes("toUpperCase") && taken.length === 0,
      taken.join(", ")
    )
    for (const imported of [
      { from: "nish/collate", name: "collateCompare", use: 'collateCompare("a", "a")' },
      { from: "nish/glob", name: "GLOB_MAX_DEPTH", use: "GLOB_MAX_DEPTH - 32" },
    ]) {
      for (const [which, call] of [
        ["an own method", '"/"'],
        ["the string method", '"\u00df".toUpperCase()'],
      ]) {
        const file = write("beside.ts", beside(imported, call))
        const flags = [ALLOW_PANICS, "--no-strict-exports", "-o", path.join(dir, "beside/")]
        const run = spawnNish([file, ...flags], { cwd: root, encoding: "utf8", ...NATIVE_RUN_LIMIT })
        check(
          `case mapping: a call of ${which} compiles beside ${imported.from} under --no-strict-exports`,
          run.status === 0,
          shown(run)
        )
      }
    }

    if (!HAS_CLANG) {
      skip("skipped: case mapping: no clang, so the native answers and the carried size were not checked")
      return
    }
    const build = (name, file, flags = []) => {
      const exe = path.join(dir, name)
      const run = spawnNish([file, ALLOW_PANICS, "--link", exe, ...flags], {
        cwd: root,
        encoding: "utf8",
        ...NATIVE_RUN_LIMIT,
      })
      return check(`case mapping: the ${name} program links`, run.status === 0, shown(run)) ? exe : null
    }

    const malformed = build("malformed", write("malformed.ts", MALFORMED_PROGRAM))
    if (malformed !== null) {
      const run = spawnSync(malformed, [], { encoding: "utf8", ...NATIVE_RUN_LIMIT })
      check(
        "case mapping: bytes that are not UTF-8 stay as they are, and the letters beside them are mapped",
        run.stdout === MALFORMED.map(([, upper, lower]) => `${upper} ${lower}\n`).join(""),
        shown(run)
      )
    }

    const importsOnly = build("imports-only", write("imports-only.ts", IMPORTS_ONLY))
    if (importsOnly !== null) {
      const run = spawnSync(importsOnly, [], { encoding: "utf8", ...NATIVE_RUN_LIMIT })
      check(
        "case mapping: a program that imports the module keeps it when the method it calls is its own",
        run.stdout === "ownabc\n",
        shown(run)
      )
    }

    const parallel = build("parallel", write("parallel.ts", IN_PARALLEL))
    if (parallel !== null && sameUnicode) {
      const run = spawnSync(parallel, [], { encoding: "utf8", ...NATIVE_RUN_LIMIT })
      check(
        "case mapping: both methods answer as Node in the body of parallelMap and of parallelFrom",
        run.stdout === inParallel(),
        shown(run)
      )
    }

    if (sameUnicode) {
      const all = inputs()
      /** What the program answers first otherwise than Node, null for nothing. */
      const differs = (exe) => {
        const run = spawnSync(exe, [], {
          encoding: "utf8",
          maxBuffer: 256 * 1024 * 1024,
          ...NATIVE_RUN_LIMIT,
        })
        return run.status === 0 ? firstDifference(all, run.stdout) : `exit ${run.status} ${run.stderr}`
      }
      const methods = build(
        "methods",
        write("methods.ts", everyInput("", "s.toUpperCase()", "s.toLowerCase()"))
      )
      if (methods !== null) {
        const difference = differs(methods)
        check(
          "case mapping: the methods answer as Node for every scalar value and sigma context",
          difference === null,
          difference ?? ""
        )
      }

      // The comparison above has to be able to see the final sigma: the same
      // module without its rule answers `σ` where Node answers `ς`.
      const found = source.split(SIGMA_RULE).length - 1
      check("case mapping: the mutant finds the sigma rule once", found === 1, `${found} times`)
      write("mutant-case.ts", source.replace(SIGMA_RULE, `false && ${SIGMA_RULE}`))
      const imports = 'import { toLowerCase, toUpperCase } from "./mutant-case.ts"'
      const mutant = build(
        "mutant",
        write("mutant.ts", everyInput(imports, "toUpperCase(s)", "toLowerCase(s)"))
      )
      if (mutant !== null) {
        const difference = differs(mutant)
        check(
          "case mapping: without the final-sigma rule the comparison fails, on a sigma",
          difference?.includes("\\u{3a3}") === true && difference.includes("\u03c2"),
          difference ?? "the mutant passed"
        )
      }
    }

    const both = write("both.ts", CALLS_BOTH)
    const table = Buffer.from(/UPPER_RUNS: string =\s*"([^"\\]{64})/.exec(source)?.[1] ?? "no table found")
    for (const [profile, budget] of Object.entries(CARRIED_BUDGETS)) {
      const exes = [
        build(`both-${profile}`, both, ["--profile", profile]),
        build(`neither-${profile}`, neither, ["--profile", profile]),
      ]
      if (exes.includes(null)) {
        continue
      }
      const [withTables, without] = exes.map((exe) => fs.readFileSync(exe))
      check(
        `case mapping: a program that calls neither method carries none of the tables (${profile})`,
        withTables.includes(table) &&
          !without.includes(table) &&
          // Only a program of several modules is linked from such a directory.
          !fs.existsSync(`${exes[1]}.modules`),
        `a caller holds them: ${withTables.includes(table)}, the other holds them: ${without.includes(table)}, ` +
          `the other is more than one module: ${fs.existsSync(`${exes[1]}.modules`)}`
      )
      const carried = withTables.length - without.length
      check(
        `case mapping: a program that calls both methods carries at most ${budget} bytes for it (${profile})`,
        carried <= budget,
        `${carried} bytes`
      )
    }
  }
}
