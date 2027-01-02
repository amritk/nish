/**
 * The compiler compiling itself, its performance ratchet, its diagnostics and its TypeScript output.
 */
import { execFileSync, spawnSync } from "node:child_process"
import crypto from "node:crypto"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { parseCodesRegistry } from "../../scripts/codes-registry.js"
import { ALLOW_PANICS, optOutLines, withAllowPanics } from "../allow-panics.js"
import { resolveSeed, spawnSeed } from "../self/seed.js"
import { defaultJobs, pool, run as spawnAsync } from "../pool.js"
import { programs as corpusPrograms, tsUnder } from "../self/corpus.js"
import * as ciScope from "../../scripts/ci-scope.mjs"
import {
  ACCEPTED_ROWS as emitTsAcceptedRows,
  HOST as emitTsHost,
  NODE_FLAGS as emitTsNodeFlags,
  WORK as emitTsWork,
} from "../differential/emit-ts.js"
import { selfCheckDeclarations as fuzzDeclarations } from "../differential/fuzz.js"
import {
  packageRootOf,
  selfCheckDeclarations,
  selfCheckHardening,
  selfCheckNotes,
  selfCheckRoots,
  selfCheckVersions,
  withoutOwnRoot,
} from "../nish-cmp.js"
import { rewrite as arrowify } from "../../scripts/arrowify.mjs"
import { runNishCmpDeclaredChecks } from "../nish-cmp-checks.js"
import {
  DEALT_SECTIONS,
  HAS_CLANG,
  HOST_TRIPLE,
  IS_MACHO,
  NISH,
  buildDir,
  caseArgs,
  caseLl,
  casesDir,
  check,
  ciJob,
  ciYmlText,
  dealtHere,
  delegate,
  diagnosticLine,
  diagnosticsOf,
  has,
  linkDir,
  linkNative,
  llFilesIn,
  notAfter,
  only,
  require,
  root,
  runUnderPrelude,
  seed,
  selects,
  shown,
  skip,
  spawnNish,
  srcModules,
  stdModuleFiles,
  stripHeader,
  picks,
} from "./harness.js"

/** The file suffix of a wasm32 twin, the module a `--target wasm32` build reads in place of its sibling `.ts`. */
const STD_TWIN_SUFFIX = ".wasm32.ts"

/** The file suffix of a Windows twin, the module a `--target x86_64-w64-windows-gnu` build reads in its sibling's place. */
const STD_WINDOWS_TWIN_SUFFIX = ".windows.ts"

/** The file suffix of a macOS twin, the module an `--target aarch64-apple-darwin` build reads in its sibling's place. */
const STD_DARWIN_TWIN_SUFFIX = ".darwin.ts"

/** The twin suffix `module` ends with, or "" for a module that is no twin. */
const stdTwinSuffix = (module) =>
  [STD_TWIN_SUFFIX, STD_WINDOWS_TWIN_SUFFIX, STD_DARWIN_TWIN_SUFFIX].find((suffix) =>
    module.endsWith(suffix)
  ) ?? ""

/** Whether `module` (`std/<path>`) is a twin (`std/gpu/buffer.wasm32.ts` stands in for `std/gpu/buffer.ts`). */
const isStdTwin = (module) => stdTwinSuffix(module) !== ""

export const diagnosticsSections = async () => {
  /**
   * The file that holds a linked program's DWARF line table, which is not the
   * same file on both platforms.
   *
   * On ELF the executable carries `.debug_line` itself. On Mach-O it does not:
   * `clang -g` leaves the DWARF in the object files and the executable keeps only
   * a debug map naming them, so `llvm-dwarfdump --debug-line <exe>` prints the
   * section header with no table under it and says nothing at all about whether
   * `-g` worked. What holds the table is the `.dSYM` bundle `dsymutil` builds out
   * of that map, and the Darwin clang driver runs `dsymutil` itself whenever it
   * compiles and links in one step -- which is every link this suite makes --
   * precisely because the objects the map names are its own temporaries and it is
   * about to delete them.
   *
   * So the bundle beside the binary is the answer, and **running `dsymutil`
   * afterwards is not a fallback.** Measured on `macos-latest`: by then the
   * temporaries are gone, the tool warns `unable to open object file` once per
   * missing object, writes a bundle whose `.debug_line` is empty -- and exits 0.
   * Reaching for it would turn "there is no line table here" into "the line table
   * has no rows", which is the same failure wearing a worse message.
   *
   * Answering with the file rather than branching at each call site is what keeps
   * the two `-g` checks below asserting one property on both platforms: the table
   * names the `.ts` file it was compiled from, and it has at least one row.
   */
  const lineTableOf = (exe) => {
    if (!IS_MACHO) {
      return { file: exe, where: "the linked binary" }
    }
    const bundle = `${exe}.dSYM`
    const inside = path.join(bundle, "Contents", "Resources", "DWARF", path.basename(exe))
    return fs.existsSync(inside)
      ? { file: inside, where: `${path.basename(bundle)}, the bundle beside the linked binary` }
      : { file: exe, where: `the linked binary, since no ${path.basename(bundle)} was written` }
  }

  /** The names of the values a std/ module exports, read from its `export const|function|class|let` lines. */
  const stdValueExports = (module) =>
    [
      ...fs
        .readFileSync(path.join(root, module), "utf8")
        .matchAll(/^export (?:const|function|class|let) ([A-Za-z_]\w*)/gm),
    ].map((m) => m[1])

  /**
   * Writes `file`, a program that imports every value `module` exports and whose
   * `main` does nothing, and returns its path. The checks that compile each std/
   * module as the entry go through it for a module whose exports name a handle
   * class: for wasm32 the entry refuses such an export (NL2827, its host runs no
   * close), while an imported module's exports are built as its importers see them.
   */
  const stdImporter = (module, file) => {
    const names = stdValueExports(module)
    fs.writeFileSync(
      file,
      `import { ${names.join(", ")} } from "${stdSpecifier(module)}"\nexport const main = (): void => {}\n`
    )
    return file
  }

  /**
   * The std/ host modules: each declares, for `--host`, the functions a page
   * gives a wasm32 program, and is read only for its signatures, never compiled
   * as a body. A twin imports one; no native module may. A host module left off
   * this list is still caught: the gates build it natively, and that build fails.
   */
  const STD_HOST_MODULES = ["std/gpu/web.ts"]

  /**
   * The std/ modules whose classes take their meaning from being the library's
   * module: `markAtomicClass` (src/features/parallel/parallel.ts) makes `AtomicI32` and the atomic
   * arrays atomic only when `isThreadsModule` sees `nish/threads`, so the same
   * file built as a program's root is ordinary classes whose bodies have index,
   * overflow and fault sites no importer of `nish/threads` can reach. The panic
   * sweep builds these through an importer, as every caller sees them.
   */
  const STD_IDENTITY_MODULES = ["std/threads.ts"]

  /** Whether `module` builds only for wasm32: a wasm32 twin, or a host module the twins import. */
  const stdWasmOnly = (module) => module.endsWith(STD_TWIN_SUFFIX) || STD_HOST_MODULES.includes(module)

  /** The flags a wasm-only std/ module is built with: the wasm32 target, with every host module's signatures. */
  const STD_WASM_ARGS = ["--target", "wasm32", ...STD_HOST_MODULES.flatMap((host) => ["--host", host])]

  /**
   * The flags `module` is built with: a wasm-only module's, the Windows target
   * for a Windows twin (compiled, never linked: only the windows section's
   * runner has mingw-w64), and none for a native module.
   */
  const stdTargetArgs = (module) => {
    if (stdWasmOnly(module)) {
      return STD_WASM_ARGS
    }
    // A macOS twin is compiled the same way: a link needs Apple's SDK.
    if (module.endsWith(STD_DARWIN_TWIN_SUFFIX)) {
      return ["--target", "aarch64-apple-darwin"]
    }
    return module.endsWith(STD_WINDOWS_TWIN_SUFFIX) ? ["--target", "x86_64-w64-windows-gnu"] : []
  }

  /** Whether `module` builds for one target only, and so always through an importer. */
  const stdTargetOnly = (module) => stdTargetArgs(module).length > 0

  /** The specifier a program imports `module` by: a twin is imported by its sibling's (`nish/gpu/buffer`). */
  const stdSpecifier = (module) =>
    `nish/${module.slice("std/".length, -(stdTwinSuffix(module) || ".ts").length)}`

  /**
   * Whether a `--json` compile was refused, and only for what its entry
   * exports: every error is NL2827 (an export names a handle class, which no
   * JavaScript or wasm host may hold) or NL2733 (an export holds a function
   * reference, a tag only this program's dispatcher reads, which a host could
   * hand back unknown).
   * Both refuse a module only as the program's root, so a program that imports
   * it compiles and reports the module's own sites.
   */
  const refusedOnlyAsRoot = (result) => {
    const errors = diagnosticsOf(result.stdout).filter((d) => d.severity === "error")
    return (
      result.status !== 0 &&
      errors.length > 0 &&
      errors.every((d) => d.code === "NL2827" || d.code === "NL2733")
    )
  }

  // ---- WP10: diagnostics ------------------------------------------------------------
  // Every CompileError prints `file:line:col: error: <msg>` and then a source excerpt:
  // the offending line and a caret line (`^` at the start column, `~` to the node end).
  if (dealtHere("diagnostics")) {
    const mm = spawnNish(
      [path.join(casesDir, "reject_type_mismatch.ts"), "-o", path.join(buildDir, "diag_mismatch.ll")],
      { cwd: root }
    )
    const mmLines = String(mm.stderr).split("\n")
    // `a + true` (8 chars) starts at column 43 of line 1, so the caret sits after 42 spaces.
    check(
      "diagnostics: excerpt shows the offending source line",
      mmLines[1] === "  1 | const f = (a: number): number => { return a + true; };",
      mm.stderr
    )
    check(
      "diagnostics: caret line marks `a + true` under column 43",
      mmLines[2] === "    | " + " ".repeat(42) + "^~~~~~~~",
      mm.stderr
    )

    const synSrc = path.join(buildDir, "diag_syntax.ts")
    // nish-function: a syntax-error source the parser must refuse
    fs.writeFileSync(synSrc, "function f( ; {\n  return 1;\n}\n")
    const syn = spawnNish([synSrc, "-o", path.join(buildDir, "diag_syntax.ll")], { cwd: root })
    const synErr = String(syn.stderr)
    // stage1's parser stops at the `;` that cannot start a parameter, so the
    // excerpt is the first line with the caret under it. (A `{` opens a
    // destructured parameter, which the checker refuses, since WP33 R1.)
    check(
      "diagnostics: syntax errors keep the `syntax error:` prefix and add the excerpt",
      syn.status === 1 &&
        synErr.includes(":1:13: syntax error: ") &&
        synErr.includes("  1 | function f( ; {\n    |             ^"),
      synErr
    )

    // Multi-error reporting: every independent error is printed, in source order, then a count.
    const multiSrc = path.join(casesDir, "reject_multi_error.ts")
    const multi = spawnNish([multiSrc, "-o", path.join(buildDir, "diag_multi.ll")], { cwd: root })
    const multiErr = String(multi.stderr)
    const summaries = multiErr.split("\n").filter((l) => /:\d+:\d+: error: /.test(l))
    check(
      "diagnostics: three independent errors are all reported, in source order, with a `3 errors` line",
      multi.status === 1 &&
        summaries.length === 3 &&
        summaries.map((l) => Number(l.split(":")[1])).join(",") === "2,6,11" &&
        multiErr.trim().endsWith("3 errors"),
      multiErr
    )
    check(
      "diagnostics: a lone error prints no count line (single-error output unchanged)",
      !String(mm.stderr).includes("error\n1 error") && String(mm.stderr).split("\n").length === 4,
      mm.stderr
    )

    // The report stops at 20 errors and says how many more there are.
    const manySrc = path.join(buildDir, "diag_many.ts")
    fs.writeFileSync(
      manySrc,
      Array.from({ length: 25 }, (_, i) => `const f${i} = (a: number): number => { return a + true; };`).join(
        "\n"
      ) + "\n"
    )
    const many = spawnNish([manySrc, "-o", path.join(buildDir, "diag_many.ll")], { cwd: root })
    const manyErr = String(many.stderr)
    check(
      "diagnostics: 25 errors print 20, then `...and 5 more errors` and `25 errors`",
      many.status === 1 &&
        manyErr.split("\n").filter((l) => /:\d+:\d+: error: /.test(l)).length === 20 &&
        manyErr.includes("\n...and 5 more errors\n25 errors"),
      manyErr
    )

    // --json: one object per line on stdout, nothing on stderr, no excerpt, exit code unchanged.
    const js = spawnNish([multiSrc, "-o", path.join(buildDir, "diag_multi.ll"), "--json"], {
      cwd: root,
      encoding: "utf8",
    })
    let objects = []
    try {
      objects = js.stdout
        .trim()
        .split("\n")
        .map((l) => JSON.parse(l))
    } catch {
      objects = []
    }
    check(
      "diagnostics: --json prints one JSON object per error on stdout with file/line/column/endLine/endColumn/severity/message",
      js.status === 1 &&
        js.stderr === "" &&
        objects.length === 3 &&
        objects.every(
          (o) =>
            o.file === multiSrc &&
            o.severity === "error" &&
            typeof o.message === "string" &&
            !o.message.includes("|")
        ) &&
        objects[0].line === 2 &&
        objects[0].column === 10 &&
        objects[0].endLine === 2 &&
        objects[0].endColumn === 18,
      js.stdout + js.stderr
    )
    const jsSyn = spawnNish([synSrc, "-o", path.join(buildDir, "diag_syntax.ll"), "--json"], {
      cwd: root,
      encoding: "utf8",
    })
    check(
      "diagnostics: --json syntax errors carry the `syntax error:` prefix in `message`",
      jsSyn.status === 1 &&
        jsSyn.stdout.startsWith("{") &&
        JSON.parse(jsSyn.stdout.split("\n")[0]).message.startsWith("syntax error: "),
      jsSyn.stdout + jsSyn.stderr
    )

    // ---- stable diagnostic codes ---------------------------------------------
    // `code` is what a tool keys on instead of the prose, so it has to mean the
    // same rule next release. The registry is `src/diagnostics/codes.ts`, and the generator's
    // `--check` is what says it is well formed.
    const codesGen = spawnSync("node", [path.join(root, "scripts", "gen-diagnostic-codes.mjs"), "--check"], {
      cwd: root,
      encoding: "utf8",
    })
    check(
      "codes: scripts/gen-diagnostic-codes.mjs --check accepts the registry",
      codesGen.status === 0,
      codesGen.stdout + codesGen.stderr
    )

    // `tests/cases/union_scale.ts` is 7,891 generated lines, and the generator is
    // its only author: `--check` fails when the file differs from what it writes.
    const unionScaleGen = spawnSync("node", [path.join(root, "scripts", "gen-union-scale.mjs"), "--check"], {
      cwd: root,
      encoding: "utf8",
    })
    check(
      "union_scale: scripts/gen-union-scale.mjs --check matches tests/cases/union_scale.ts",
      unionScaleGen.status === 0,
      unionScaleGen.stdout + unionScaleGen.stderr
    )

    // ---- the security records' scope ---------------------------------------
    // Every file of the attacker-facing surface is in a record's scope or on the
    // index's "Not yet audited" list (CLAUDE.md, "Definition of done").
    const scopeScript = path.join(root, "scripts", "security-scope.mjs")
    const scopeLive = spawnSync("node", [scopeScript], { cwd: root, encoding: "utf8" })
    check(
      "security-scope: every std/net, std/crypto, runtime and runtime/gfx C file is in a record or listed as not yet audited",
      scopeLive.status === 0,
      scopeLive.stdout + scopeLive.stderr
    )
    {
      // A new file in no scope is refused, and so is a listed file now covered.
      const tree = fs.mkdtempSync(path.join(os.tmpdir(), "nish-scope-"))
      const put = (rel, text) => {
        fs.mkdirSync(path.dirname(path.join(tree, rel)), { recursive: true })
        fs.writeFileSync(path.join(tree, rel), text)
      }
      put("std/net/new.ts", "")
      put("std/crypto/listed.ts", "")
      put("runtime/runtime.c", "")
      // `runtime/*.c` stops at the slash, so a graphics shim unit needs its own row.
      put("runtime/gfx/new.c", "")
      put(
        "docs/security/r.md",
        "## Scope\n\n| File | Functions |\n| --- | --- |\n| `runtime/*.c` | all |\n| `std/crypto/listed.ts` | all |\n"
      )
      put(
        "docs/security/README.md",
        "## Areas\n\n| Area | Record | Scope |\n| --- | --- | --- |\n\n## Not yet audited\n\n| File | Why |\n| --- | --- |\n| `std/crypto/listed.ts` | later |\n"
      )
      const scopeBad = spawnSync("node", [scopeScript, "--root", tree], { encoding: "utf8" })
      fs.rmSync(tree, { recursive: true, force: true })
      check(
        "security-scope: refuses a file in no record's scope (std/net, runtime/gfx) and a listed file a record now covers",
        scopeBad.status === 1 &&
          scopeBad.stderr.includes("std/net/new.ts: in no record's scope") &&
          scopeBad.stderr.includes("runtime/gfx/new.c: in no record's scope") &&
          scopeBad.stderr.includes("std/crypto/listed.ts: in a record's scope") &&
          !scopeBad.stderr.includes("runtime/runtime.c"),
        scopeBad.stdout + scopeBad.stderr
      )
    }

    // ...and that it refuses what `codeFor` would misread (issue #107). The live
    // registry is copied with one line broken, and `--check` has to reject each
    // copy and name the table. A stray string with no other half is skipped by
    // the pair reader, so it would pass for well-formed while every later rule
    // took its neighbour's code; a gap in NL9xxx is a performance rule that lost
    // its number.
    const codesLive = fs.readFileSync(path.join(root, "src", "diagnostics/codes.ts"), "utf8")
    const codesStray = '  "a fragment that nobody gave a code to",\n'
    const codesMutations = [
      [
        "a stray fragment in diagnosticRules",
        "diagnosticRules",
        (t) => t.replace("const diagnosticRules = (): string[] => [\n", (open) => open + codesStray),
      ],
      [
        "a stray fragment in performanceRules",
        "performanceRules",
        (t) => t.replace("const performanceRules = (): string[] => [\n", (open) => open + codesStray),
      ],
      ["a gap in the NL9xxx codes", "performanceRules", (t) => t.replace('"NL9010",', '"NL9011",')],
      [
        "a stray fragment in portabilityRules",
        "portabilityRules",
        (t) => t.replace("const portabilityRules = (): string[] => [\n", (open) => open + codesStray),
      ],
      ["a gap in the NL8xxx codes", "portabilityRules", (t) => t.replace('"NL8006",', '"NL8012",')],
      [
        "a stray fragment in deprecationRules",
        "deprecationRules",
        (t) => t.replace("const deprecationRules = (): string[] => [\n", (open) => open + codesStray),
      ],
      ["a gap in the NL7xxx codes", "deprecationRules", (t) => t.replace('"NL7001",', '"NL7002",')],
      [
        "a deprecation code outside deprecationRules",
        "diagnosticRules",
        (t) => t.replace('"NL2186",', '"NL7002",'),
      ],
      [
        "a non-deprecation code inside deprecationRules",
        "deprecationRules",
        (t) => t.replace('"NL7001",', '"NL2186",'),
      ],
      [
        "a portability code outside portabilityRules",
        "diagnosticRules",
        (t) => t.replace('"NL2186",', '"NL8012",'),
      ],
      [
        "a non-portability code inside portabilityRules",
        "portabilityRules",
        (t) => t.replace('"NL8006",', '"NL2395",'),
      ],
    ]
    for (const [i, [what, table, mutate]] of codesMutations.entries()) {
      const copy = path.join(buildDir, `codes-mutation-${i}.ts`)
      const mutated = mutate(codesLive)
      fs.writeFileSync(copy, mutated)
      const r = spawnSync("node", [path.join(root, "scripts", "gen-diagnostic-codes.mjs"), "--check", copy], {
        cwd: root,
        encoding: "utf8",
      })
      check(
        `codes: --check rejects ${what}`,
        mutated !== codesLive && r.status === 1 && r.stderr.includes(`\`${table}\``),
        mutated === codesLive ? "the mutation did not apply" : r.stdout + r.stderr
      )
    }

    // The parse itself is `scripts/codes-registry.js`, shared with the
    // generator and with `tests/diagnostic-coverage.js` -- three copies of one
    // regex is how the first two drifted apart (issue #96), and that module's
    // header is where the story lives. It raises on a registry whose shape has
    // moved, which is caught here rather than left to propagate: a harness that
    // throws on this line proves nothing about the thousand checks after it.
    const registryOf = (text, label) => {
      try {
        return { pairs: parseCodesRegistry(text, label), error: null }
      } catch (err) {
        return { pairs: [], error: err.message }
      }
    }
    const registryText = fs.readFileSync(path.join(root, "src", "diagnostics/codes.ts"), "utf8")
    const registryRead = registryOf(registryText, "src/diagnostics/codes.ts")
    const registryCodes = registryRead.pairs.map((p) => `${p.code} ${JSON.stringify(p.fragment)}`)
    check(
      `codes: src/diagnostics/codes.ts reads as a registry (${registryCodes.length} rules)`,
      registryRead.error === null && registryCodes.length > 0,
      registryRead.error ?? "an empty registry"
    )
    // A number handed out once is never handed to a different rule.
    const dupCodes = registryCodes.map((p) => p.split(" ")[0]).filter((c, i, a) => a.indexOf(c) !== i)
    check("codes: every rule has its own number", dupCodes.length === 0, `reused: ${dupCodes.join(", ")}`)

    // `--json`'s `doc` (`docFor` in `src/diagnostics/diagnostics.ts`) is computed from the
    // code, not looked up, so nothing in the compiler notices a code with no
    // page. These do: every code the registry hands out, and the four fallbacks
    // `src/diagnostics/codes.ts` answers outside it, has its `## NLxxxx` heading on the page
    // `doc` names; and every `doc` a tests/link `expected.json` pins is that
    // spelling of its own code and lands on such a heading.
    const docHeadings = new Map()
    const docTarget = (doc) => {
      const [page, anchor] = doc.split("#")
      if (!docHeadings.has(page)) {
        const file = path.join(root, page)
        const text = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : ""
        docHeadings.set(
          page,
          new Set([...text.matchAll(/^## (NL\d{4,5})$/gm)].map((m) => m[1].toLowerCase()))
        )
      }
      return docHeadings.get(page).has(anchor)
    }
    const docOf = (code) => `docs/reference/diagnostics/nl${code[2]}xxx.md#${code.toLowerCase()}`
    const docCodes = [
      ...new Set(["NL0000", "NL0001", "NL0002", "NL0003", ...registryRead.pairs.map((p) => p.code)]),
    ]
    const docless = docCodes.filter((code) => !docTarget(docOf(code)))
    check(
      `doc: every code src/diagnostics/codes.ts can answer has its heading on the page --json's \`doc\` names (${docCodes.length} codes)`,
      registryRead.pairs.length > 0 && docless.length === 0,
      `no heading: ${docless.join(", ")}`
    )
    const linkDocs = []
    for (const name of fs.readdirSync(path.join(root, "tests", "link"))) {
      const file = path.join(root, "tests", "link", name, "expected.json")
      if (!fs.existsSync(file)) {
        continue
      }
      for (const line of fs.readFileSync(file, "utf8").split("\n")) {
        if (line.startsWith("{")) {
          const d = JSON.parse(line)
          linkDocs.push({ name, code: d.code, doc: d.doc })
        }
      }
    }
    const badDocs = linkDocs.filter((d) => d.doc !== docOf(d.code) || !docTarget(d.doc))
    check(
      `doc: every tests/link expected.json object's \`doc\` names its own code's heading (${linkDocs.length} objects)`,
      linkDocs.length > 0 && badDocs.length === 0,
      badDocs
        .slice(0, 10)
        .map((d) => `${d.name}: ${d.code} -> ${d.doc}`)
        .join("\n")
    )

    // The reader's two promises, demonstrated rather than taken on trust, because
    // both have already failed here: a registry read at the wrong indentation was
    // read as *empty* rather than as changed, and an empty registry then passed
    // for a covered one. The live table is handed to the reader twice more,
    // reindented and then flattened, so both properties are pinned against real
    // data rather than against a fixture that can drift from it.
    const reindented = registryOf(
      registryText.replace(/^ {2}/gm, "    "),
      "src/diagnostics/codes.ts reindented to four spaces"
    )
    check(
      "codes: the registry reader is indentation-agnostic",
      reindented.error === null && reindented.pairs.length === registryCodes.length,
      reindented.error ??
        `${registryCodes.length} rules as written, ${reindented.pairs.length} after reindenting`
    )

    const flattened = registryOf(
      registryText.replace(/^[ \t]+/gm, ""),
      "src/diagnostics/codes.ts with its indentation stripped"
    )
    check(
      "codes: a registry the reader cannot parse raises rather than reading as empty",
      flattened.error !== null,
      `it answered ${flattened.pairs.length} pairs for a table the pattern cannot match; an empty ` +
        "registry must not be able to pass for a covered one"
    )

    const jsCode = JSON.parse(js.stdout.split("\n")[0])
    check(
      `codes: --json carries a code (${jsCode.code}) and the human summary line does not`,
      /^NL\d{4,5}$/.test(jsCode.code) &&
        jsCode.code !== "NL0000" &&
        !manyErr.includes(jsCode.code) &&
        !many.stderr.includes("NL"),
      `${js.stdout.split("\n")[0]}\n---\n${manyErr.split("\n")[0]}`
    )
    check(
      "codes: a syntax error is NL0001, whatever the parser worded it as",
      JSON.parse(jsSyn.stdout.split("\n")[0]).code === "NL0001",
      jsSyn.stdout
    )

    // Coverage over every code in the registry, not only over the ones some
    // rejection happens to reach (WP19 G2.4). `tests/diagnostic-coverage.js`
    // compiles the negatives, the `perf_*` positives and its own
    // `tests/wordings/` corpus, reads the `code` out of every `--json` object,
    // and requires each of the registry's codes to be either provoked or named
    // in one of its registers with a reason. Two outcomes are declared per case
    // rather than in general: `parser_refusals.txt` for the constructs stage1's
    // parser turns down before the phase that owns the rule can word it (§A3),
    // and `stage1_divergence.txt` for the programs whose answer is not yet the
    // one the case pins. `--strict-refusals` is what makes both lists
    // shrink-only: a case that starts agreeing fails until the line naming it
    // is deleted.
    //
    // The uncoded remainder is still the backlog, pinned so it can shrink but not
    // grow: such a message is built entirely out of interpolations and has no
    // literal run long enough to identify a rule. Adding one is a matter of
    // giving the message words of its own, not of editing the table -- which is
    // what took this from 8 to 1 over `tests/cases`: `` `${fn}` expects ${a}, got
    // ${b} `` was eight of them, and now reads `expects an argument of type
    // ${a}`, a run a code can be derived from.
    //
    // None now. The last was the empty statement of
    // `tests/wordings/nl2260_empty_statement`, which stage1 answered with
    // ``Unsupported statement `;` ``, quoting the statement with no words of its
    // own; the statement dispatch's fallback names the syntax kind in NL2260's
    // sentence since #320. It was five until #174 gave the duplicate-symbol
    // wordings -- a duplicate export, the same one reached through an import,
    // and a duplicate internal name -- codes of their own (NL3024, NL3026), and
    // two until WP32 S5 gave an import of a name a module does not export
    // (`tests/link/unknown_export`, `reject_map_extras_unknown_export`) NL2376.
    // A new one is named on stdout by the run, so the answer is a registry
    // entry, or a literal run of its own first.
    const UNCODED_BACKLOG = 0
    const wordings = spawnSync(
      "node",
      [
        path.join(root, "tests", "diagnostic-coverage.js"),
        "--compiler",
        path.relative(root, NISH),
        "--strict-refusals",
        "--require-coverage",
        ...(process.env.UPDATE_GOLDENS === "1" ? ["--update"] : []),
      ],
      { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }
    )
    const wordingsSummary = wordings.stdout.trim().split("\n").pop() ?? ""
    check(
      `codes: every registry code is provoked by a program, declared, or explained (${wordingsSummary})`,
      wordings.status === 0,
      `${wordings.stdout}${wordings.stderr}`
    )
    const uncodedCount = Number(/uncoded=(\d+)/.exec(wordingsSummary)?.[1] ?? Number.NaN)
    check(
      `codes: the uncoded backlog is ${uncodedCount} message(s), and may not grow past ${UNCODED_BACKLOG}`,
      Number.isFinite(uncodedCount) && uncodedCount <= UNCODED_BACKLOG,
      wordings.stdout
    )
    const jsOk = spawnNish(
      [path.join(casesDir, "cf_fib.ts"), "-o", path.join(buildDir, "diag_json_ok.ll"), "--json"],
      { cwd: root, encoding: "utf8" }
    )
    check(
      "diagnostics: --json on a clean program prints nothing on stdout and exits 0",
      jsOk.status === 0 && jsOk.stdout === "",
      jsOk.stdout + jsOk.stderr
    )

    // -g: the IR verifies, and a linked debug binary carries a DWARF line table naming the .ts file.
    // The golden is compiled by the cases loop above, which a `node tests/run.js
    // <sub>` run may have filtered out; verifying a file that was never written
    // reports a failure about the filter rather than about the compiler.
    const dbgLocalsIr = caseLl("dbg_locals")
    if (has("opt") && fs.existsSync(dbgLocalsIr)) {
      const v = spawnSync("opt", ["-passes=verify", "-disable-output", dbgLocalsIr])
      check("dbg_locals: opt -passes=verify accepts the -g IR", v.status === 0, String(v.stderr))
    }
    // A class reached only through an imported class's signatures is described
    // against the file that *declares* it, not against the importer: two
    // `DIFile`s in one module, and the composite naming the second. Before this,
    // `Entry`'s declaration offset was looked up in main.ts's line table and a
    // debugger was sent to a line in the wrong source.
    const reachDir = path.join(buildDir, "dbg_reachable") + path.sep
    fs.rmSync(reachDir, { recursive: true, force: true })
    const reach = spawnNish(
      [path.join(root, "tests", "link", "reachable_struct", "main.ts"), "-o", reachDir, "-g"],
      { cwd: root, encoding: "utf8" }
    )
    const reachIr =
      reach.status === 0 && fs.existsSync(path.join(reachDir, "main.ll"))
        ? fs.readFileSync(path.join(reachDir, "main.ll"), "utf8")
        : ""
    const libFile =
      /^(![0-9]+) = !DIFile\(filename: "[^"]*reachable_struct[/\\]lib\.ts", directory: "\."\)$/m.exec(reachIr)
    check(
      "-g: a class reached through an import is described against the file that declares it",
      libFile !== null && reachIr.includes(`name: "Entry", file: ${libFile[1]}, line: 4,`),
      reach.stderr +
        reachIr
          .split("\n")
          .filter((l) => l.includes("DIFile") || l.includes('name: "Entry"'))
          .join("\n")
    )

    const dbgSrc = path.join(buildDir, "dbg_main.ts")
    fs.writeFileSync(
      dbgSrc,
      "const fib = (n: number): number => {\n  if (n < 2) return n;\n  return fib(n - 1) + fib(n - 2);\n};\n\nexport const main = (): number => {\n  const x = fib(10);\n  return x - 55;\n};\n"
    )
    const exe = path.join(buildDir, "dbg_main")
    const link = spawnNish([dbgSrc, "-g", "--link", exe, "--profile", "debug"], {
      cwd: root,
      encoding: "utf8",
    })
    check(
      "-g --link --profile debug builds a binary that exits 0",
      link.status === 0 && spawnSync(exe).status === 0,
      link.stderr
    )
    if (link.status === 0) {
      // `lineTableOf` is what makes this one check on two object formats: it
      // answers with the file the platform put the table in, and the assertion
      // under it is the same sentence either way.
      const table = lineTableOf(exe)
      const dumpers = [
        ["llvm-dwarfdump", ["--debug-line", table.file]],
        ["objdump", ["--dwarf=decodedline", table.file]],
      ]
      const tool = dumpers.find(([t]) => has(t))
      if (!tool) {
        skip("-g: neither llvm-dwarfdump nor objdump is installed; line table not inspected")
      } else {
        // The table covers every runtime unit linked in, past spawnSync's 1 MiB default.
        const dump = spawnSync(tool[0], tool[1], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 })
        const out = dump.stdout
        // A row of the line table for our file: `<address> <line> <column> ...` (dwarfdump) or `dbg_main.ts <line> <addr>` (objdump).
        const hasRow =
          tool[0] === "llvm-dwarfdump"
            ? /^0x[0-9a-f]+\s+[1-9]\d*\s+\d+/m.test(out)
            : /dbg_main\.ts\s+[1-9]\d*\s+0x/.test(out)
        check(
          `${tool[0]}: the line table names dbg_main.ts and has at least one row (read from ${table.where})`,
          dump.status === 0 && out.includes("dbg_main.ts") && hasRow,
          out.slice(0, 2000) + dump.stderr
        )
      }
    }
    // The speed profile keeps the DWARF too: -g disables the strip step of
    // build.sh. Read through `lineTableOf` for the reason the check above does:
    // on Mach-O the stripping the profile would have done is `-Wl,-x` on the
    // executable, and the table `-g` produced is in the bundle next to it, so
    // looking only at the executable would report every Darwin build as
    // stripped whether or not it was.
    const speed = spawnNish([dbgSrc, "-g", "--link", `${exe}.speed`], {
      cwd: root,
      encoding: "utf8",
    })
    const speedTable = speed.status === 0 ? lineTableOf(`${exe}.speed`) : null
    const symbols =
      speedTable !== null && has("llvm-dwarfdump")
        ? spawnSync("llvm-dwarfdump", ["--debug-line", speedTable.file], {
            encoding: "utf8",
            maxBuffer: 64 * 1024 * 1024,
          }).stdout
        : ""
    check(
      "-g --link (speed profile) is not stripped: the line table survives " +
        `(read from ${speedTable === null ? "the linked binary" : speedTable.where})`,
      speed.status === 0 && (!has("llvm-dwarfdump") || symbols.includes("dbg_main.ts")),
      speed.stderr + symbols.slice(0, 500)
    )
    if (!has("llvm-dwarfdump")) {
      skip("-g --link (speed profile): the line table names its source: llvm-dwarfdump not found")
    }
  }

  // ---- WP15 §8: the `performance` diagnostic class -----------------------------------
  // Warnings, not errors: a program that trips one still compiles and still exits 0.
  // They print `file:line:col: performance: <text>` with the same excerpt an error
  // gets, carry `"severity":"performance"` in `--json`, and `--no-warn-performance`
  // silences the class without changing one byte of the IR. The guard cases matter
  // most: a warning that fires where the compiler already did the right thing is what
  // teaches people to ignore a whole diagnostic class.
  if (dealtHere("performance")) {
    /** Compile one case to its own output file and hand back the whole result. */
    const compile = (name, out, extra = []) =>
      spawnNish([path.join(casesDir, `${name}.ts`), "-o", path.join(buildDir, out), ...extra], {
        cwd: root,
        encoding: "utf8",
      })
    const summaries = (text) => text.split("\n").filter((l) => /:\d+:\d+: performance: /.test(l))
    /** The `line:col` of each summary line, comma-joined -- the shape every check below pins. */
    const positions = (lines) => lines.map((l) => /:(\d+):(\d+): /.exec(l).slice(1, 3).join(":")).join(",")

    // The order of the stream, before any rule in it. The warning list is sorted
    // by file, then by position, then by diagnostic code, and `diag_order` is the
    // case that needs the sort: a generic's body is checked when one of its
    // instantiations is finished, so the walk *finds* the warning at line 26
    // after the one at line 36 and reported them that way until WP15's remainder.
    // The pair at 44:41 is the second key — two analyses at one position, ordered
    // by their code rather than by which of them ran. `--json` is a
    // machine-readable stream, so both are a contract, not a presentation detail.
    const order = compile("diag_order", "diag_order.ll")
    const orderLines = summaries(order.stderr)
    check(
      "performance: the warnings of one file are reported by position and then by code, whatever order the analysis found them in",
      order.status === 0 &&
        orderLines.length === 4 &&
        positions(orderLines) === "26:5,36:5,44:41,44:41" &&
        orderLines[0].includes("performance: `s` is rebuilt from its own value") &&
        orderLines[1].includes("performance: `out` is rebuilt from its own value") &&
        orderLines[2].includes("performance: this `*` is computed in i32 and can overflow it") &&
        orderLines[3].includes("performance: this computes with overflow"),
      order.stderr
    )

    // The key `diag_order` could pin but not falsify: a **pass-1** warning beside
    // pass-2 ones in a file that reads in neither order. A struct's layout is
    // known when its members are collected, so the analysis hands the sink the
    // two padding warnings first -- `Slot` at 26 and `Frame` at 42 -- and only
    // then the two accumulators at 20 and 36. Reported by position they come out
    // 20, 26, 36, 42, which is the file read top to bottom; with the sort removed
    // the padding pair leads, which is what WP15 §8 said blocked the tenth rule
    // until the order was written down.
    const passReport = compile("diag_order_pass1", "diag_order_pass1_report.ll")
    const passLines = summaries(passReport.stderr)
    check(
      "performance: a pass-1 warning is reported at its place in source order, not ahead of every pass-2 warning in its file",
      passReport.status === 0 &&
        passLines.length === 4 &&
        positions(passLines) === "20:5,26:14,36:5,42:14" &&
        passLines[0].includes("performance: `out` is rebuilt from its own value") &&
        passLines[1].includes("performance: `Slot` is 24 bytes and would be 16") &&
        passLines[2].includes("performance: `s` is rebuilt from its own value") &&
        passLines[3].includes("performance: `Frame` is 24 bytes and would be 16"),
      passReport.stderr
    )

    // The tenth rule (NL9010). §8's hint column asks for three things -- the size
    // the struct is, the size the same fields reach in their best order, and that
    // order -- so the whole sentence is the check rather than the words it opens
    // with. A `class` and an `interface` of identical shape, because a layout is a
    // layout and the rule may not be a rule about classes; the interface's hint
    // carries the second half of its rewrite, since reordering an interface alone
    // is what stops an implementer compiling.
    const pad = compile("perf_padding", "perf_padding_report.ll")
    const padLines = summaries(pad.stderr)
    const padSentence = (name, report) =>
      `performance: \`${name}\` is 24 bytes and would be 16 with the same fields in a different order, so 8 bytes ` +
      "of every value are padding the alignment rules insert and nothing reads: declare the fields widest first " +
      `\u2014 \`${report}\``
    const implementersTail =
      " \u2014 here and in any class that `implements` it, since the interface's fields are its implementers' " +
      "first fields"
    check(
      "performance: a struct a reordering would shrink warns once, naming both sizes and the order that reaches the smaller one",
      pad.status === 0 &&
        padLines.length === 2 &&
        positions(padLines) === "14:14,20:18" &&
        padLines[0].endsWith(padSentence("Mixed", "size: f64, count: i32, flag: boolean")) &&
        padLines[1].endsWith(padSentence("Row", "weight: f64, index: i32, live: boolean") + implementersTail),
      pad.stderr
    )

    // A class that `implements` an interface (#108): the interface's fields stay
    // first and only the fields after them are reordered, so the sentence names
    // the prefix it keeps and an order that starts with it. `Tagged` implements
    // two interfaces and the longer one, declared below it, is the prefix.
    const suffix = compile("perf_padding_suffix", "perf_padding_suffix_report.ll")
    const suffixLines = summaries(suffix.stderr)
    const suffixSentence = (name, iface, report) =>
      `performance: \`${name}\` is 40 bytes and would be 32 with the same fields in a different order, so 8 bytes ` +
      "of every value are padding the alignment rules insert and nothing reads: keep the first 2 fields where " +
      `\`implements ${iface}\` puts them and declare the rest in this order \u2014 \`${report}\``
    check(
      "performance: a class that implements an interface warns when reordering only the fields after the interface's shrinks it",
      suffix.status === 0 &&
        suffixLines.length === 2 &&
        positions(suffixLines) === "15:14,31:14" &&
        suffixLines[0].endsWith(suffixSentence("Wide", "Base", "a: i32, b: f64, d: f64, c: i32, e: i32")) &&
        suffixLines[1].endsWith(
          suffixSentence("Tagged", "Late", "id: i32, at: f64, weight: f64, count: i32, flag: boolean")
        ),
      suffix.stderr
    )

    // A prefix that ends off alignment leaves a gap the class's narrow fields can
    // fill, so the best suffix is not widest first. Each sentence names the order
    // that fills the gap and the size that order measures to: 24 for `FourGap` and
    // `OneGap`, which widest first leaves at 32, and 40 for `Mixed`, where widest
    // first reaches only 48. With one field kept the sentence says so in the
    // singular.
    const gap = compile("perf_padding_suffix_gap", "perf_padding_suffix_gap_report.ll")
    const gapLines = summaries(gap.stderr)
    const gapSentence = (name, size, packed, iface, report) =>
      `performance: \`${name}\` is ${size} bytes and would be ${packed} with the same fields in a different order, ` +
      `so ${size - packed} bytes of every value are padding the alignment rules insert and nothing reads: keep the ` +
      `first field where \`implements ${iface}\` puts it and declare the rest in this order \u2014 \`${report}\``
    check(
      "performance: a class whose interface prefix ends off alignment is told the order that fills the gap, and the size it reaches",
      gap.status === 0 &&
        gapLines.length === 3 &&
        positions(gapLines) === "14:14,27:14,42:14" &&
        gapLines[0].endsWith(gapSentence("FourGap", 32, 24, "Four", "a: i32, c: i32, b: f64, d: f64")) &&
        gapLines[1].endsWith(
          gapSentence("OneGap", 32, 24, "One", "a: boolean, c: boolean, d: i32, b: f64, e: f64")
        ) &&
        gapLines[2].endsWith(
          gapSentence(
            "Mixed",
            56,
            40,
            "One",
            "a: boolean, r: u8, u: u16, f: f32, s: string, xs: i32[], n: Item | null, q: i64"
          )
        ),
      gap.stderr
    )

    // WP48: a link of a compact class is a four-byte offset, so the warning
    // measures it as one. `Spill` packs to 16 only with the link beside the
    // `i32`; measured as a pointer no order would shrink it and the warning
    // would say nothing. `Pair` has no gap in any order and stays quiet.
    const compactPad = compile("perf_padding_compact", "perf_padding_compact_report.ll")
    const compactPadLines = summaries(compactPad.stderr)
    check(
      "performance: the padding warning measures a compact class's link as four bytes, and names the order that packs it",
      compactPad.status === 0 &&
        compactPadLines.length === 1 &&
        positions(compactPadLines) === "14:14" &&
        compactPadLines[0].endsWith(padSentence("Spill", "weight: f64, next: Spill | null, count: i32")),
      compactPad.stderr
    )

    const str = compile("perf_str_concat_loop", "perf_str.ll")
    const strLines = summaries(str.stderr)
    // `for`, `while`, a nested loop whose accumulator is declared one level out,
    // and `do` — each is a loop, and a template hole copies as much as `+` does.
    check(
      "performance: every self-accumulating string assignment in a loop warns, naming the variable and the `string[]` + `join` rewrite",
      str.status === 0 &&
        strLines.length === 4 &&
        positions(strLines) === "7:5,14:5,24:7,33:5" &&
        strLines[0].includes(
          "performance: `out` is rebuilt from its own value on every iteration of this loop"
        ) &&
        strLines[1].includes("performance: `tagged` is rebuilt from its own value") &&
        strLines[2].includes("performance: `row` is rebuilt from its own value") &&
        strLines[3].includes("performance: `tail` is rebuilt from its own value") &&
        strLines.every((l) =>
          l.includes("collect the pieces in a `string[]` and `join` them after the loop")
        ) &&
        str.stderr.includes("\n4 performance warnings\n"),
      str.stderr
    )
    check(
      "performance: a warning carries the same caret excerpt an error does",
      str.stderr.includes('  7 |     out = out + "ab";\n    |     ^~~\n'),
      str.stderr
    )

    const alloc = compile("perf_alloc_loop", "perf_alloc.ll")
    const allocLines = summaries(alloc.stderr)
    check(
      "performance: a dynamically sized `new Array<T>(n)` in a loop warns and names the hoist and the arena scope",
      alloc.status === 0 &&
        allocLines.length === 1 &&
        allocLines[0].includes(
          ":10:11: performance: `row` allocates a dynamically sized array on every iteration of this loop"
        ) &&
        allocLines[0].includes(
          "hoist the allocation above the loop and reuse it, or open the loop body with `using a = arena()`"
        ),
      alloc.stderr
    )

    // #2857: the collection patterns whose cost grows with the data. One function
    // per rule, each warned once at its own place, and each message names the
    // rewrite. `--json` carries each one's own code, and the flag silences them all.
    const coll = compile("perf_collections_loop", "perf_collections.ll")
    const collLines = summaries(coll.stderr)
    const collRules = [
      [
        "6:12",
        "`m.has(k)` and then `m.get(k)` hash the key and search the table twice: call `m.get(k)` once",
      ],
      ["11:38", "`filter(...).length` builds an array of the matches only to count them"],
      ["13:42", "`map(...).filter(...)` builds a whole array only for `filter` to walk it once and drop it"],
      ["18:11", "`seen` is a new `Set` on every pass of this loop and nothing keeps it past the pass"],
      ["29:11", "`c` copies all of `xs` on every pass of this loop, and the pass changes neither of them"],
      ["38:5", "`xs.sort` sorts all of `xs` again on every pass of this loop: sort it once after the loop"],
      ["47:18", "this `get` key is a string built on every pass of the loop"],
    ]
    check(
      "performance: has-then-get, filter().length, map().filter(), a Set per pass, a copy per pass, a sort per pass and a built string key each warn once, naming the rewrite",
      coll.status === 0 &&
        collLines.length === collRules.length &&
        positions(collLines) === collRules.map(([at]) => at).join(",") &&
        collRules.every(([, text], i) => collLines[i].includes(text)),
      coll.stderr
    )
    const collJson = compile("perf_collections_loop", "perf_collections_json.ll", ["--json"])
    const collCodes = collJson.stdout
      .trim()
      .split("\n")
      .filter((line) => line.length > 0)
      .map((line) => {
        try {
          return JSON.parse(line).code
        } catch {
          return null
        }
      })
    check(
      "performance: --json gives the seven collection warnings NL9022 to NL9028, in source order",
      collJson.status === 0 && collCodes.join(",") === "NL9022,NL9023,NL9024,NL9025,NL9026,NL9027,NL9028",
      collJson.stdout + collJson.stderr
    )
    const collOff = compile("perf_collections_loop", "perf_collections_off.ll", ["--no-warn-performance"])
    check(
      "performance: --no-warn-performance silences the collection warnings",
      collOff.status === 0 && summaries(collOff.stderr).length === 0,
      collOff.stderr
    )

    // A search of the same array on every pass (NL9033). The quiet functions of
    // the program are the shapes a `Set` could not stand in for.
    const incl = compile("perf_includes_loop", "perf_includes.ll")
    const inclLines = summaries(incl.stderr)
    check(
      "performance: an array `includes` on every pass of a loop warns, and only where a `Set` could answer",
      incl.status === 0 && positions(inclLines) === "9:9,19:10,30:10,99:34,107:12",
      incl.stderr
    )
    check(
      "performance: the `includes` warning names the array and the `Set` to build",
      inclLines.length === 5 &&
        /`xs\.includes` searches `xs` from its first element on every pass of this loop: build a `Set`/.test(
          inclLines[0]
        ) &&
        /`seen\.includes` searches `seen` .*with an `add` beside each `push`/.test(inclLines[1]) &&
        /`xs\.includes` searches `xs`/.test(inclLines[2]),
      incl.stderr
    )
    const inclJson = compile("perf_includes_loop", "perf_includes_json.ll", ["--json"])
    const inclCodes = diagnosticsOf(inclJson.stdout).map((d) => d.code)
    check(
      "performance: --json gives NL9033 for every search",
      inclJson.status === 0 && inclCodes.join(",") === "NL9033,NL9033,NL9033,NL9033,NL9033",
      inclJson.stdout + inclJson.stderr
    )
    const inclOff = compile("perf_includes_loop", "perf_includes_off.ll", ["--no-warn-performance"])
    check(
      "performance: --no-warn-performance silences the `includes` warning",
      inclOff.status === 0 && summaries(inclOff.stderr).length === 0,
      inclOff.stderr
    )

    // Memory that is allocated and then dropped. The function loses its arena
    // scope as well, so both the dropped value and everything else the body
    // allocated live until the program exits.
    const drop = compile("perf_arena_drop", "perf_arena_drop.ll")
    const dropLines = summaries(drop.stderr)
    check(
      "performance: an allocation assigned over an allocation warns once per dropped value, naming both rewrites",
      drop.status === 0 &&
        dropLines.length === 3 &&
        positions(dropLines) === "15:3,17:3,21:3" &&
        dropLines[0].includes(
          "`p` already holds an allocation and this one drops it: nothing can reach the old value from here and " +
            "nothing frees it, and assigning a local is also what stops this function from releasing its arena " +
            "memory at all, so both allocations live until the program exits. Give each value its own `const`, or " +
            "bracket the body in a block that opens with `using a = arena()`"
        ) &&
        dropLines[1].includes("`xs` already holds an allocation") &&
        dropLines[2].includes("`s` already holds an allocation"),
      drop.stderr
    )

    // NL9016: a local declared outside a loop and handed a new allocation on
    // every pass. `last` was declared holding a literal, which NL9003 lets go, so
    // this is the drop nothing reported. The pointer-returning `lastLabel` warns
    // as well, an inner loop warns for a local of the outer one, and `row`, which
    // was declared holding an allocation, is NL9003's alone: one line, one warning.
    const passDrop = compile("perf_arena_pass_drop", "perf_arena_pass_drop_report.ll")
    const passDropLines = summaries(passDrop.stderr)
    check(
      "performance: an allocation dropped on every pass of a loop warns, and a line NL9003 reports stays NL9003's",
      passDrop.status === 0 &&
        passDropLines.length === 4 &&
        positions(passDropLines) === "18:5,26:5,34:7,45:5" &&
        passDropLines[1].includes(
          "`last` is given a new allocation on every pass of this loop and drops the one the pass before gave it: " +
            "nothing can reach that value again and nothing frees it while the loop runs, so memory grows with every " +
            "pass. Declare `last` with `const` inside the loop when only its pass reads it, or keep what the last " +
            "pass needs as numbers and build the value once after the loop"
        ) &&
        passDropLines[0].includes("`label` is given a new allocation on every pass") &&
        passDropLines[2].includes("`at` is given a new allocation on every pass") &&
        passDropLines[3].includes("`row` already holds an allocation and this one drops it"),
      passDrop.stderr
    )

    // NL9019: a function that keeps an allocation on every call, run on every
    // pass of a loop that releases nothing. Each of the three is named at its
    // declaration with the line of the first allocation it holds; `fixed` keeps
    // nothing.
    const kept = compile("perf_kept_memory", "perf_kept_memory_report.ll")
    const keptLines = summaries(kept.stderr)
    check(
      "performance: a function that keeps an allocation per call and runs on every unreleased pass of a loop warns at its declaration",
      kept.status === 0 &&
        keptLines.length === 3 &&
        positions(keptLines) === "9:1,17:1,23:1" &&
        keptLines[0].includes(
          "`relabel` keeps an allocation on every call and runs on every pass of a loop that releases nothing, so " +
            "the memory it keeps grows with every pass: the first allocation it holds is on line 12, where this " +
            "analysis does not prove it dead when the function returns"
        ) &&
        keptLines[1].includes("`choose` keeps an allocation on every call") &&
        keptLines[1].includes("the first allocation it holds is on line 18,") &&
        keptLines[2].includes("`parts` keeps an allocation on every call") &&
        keptLines[2].includes("the first allocation it holds is on line 25,"),
      kept.stderr
    )

    // No guard exempts a direct callee of an unscoped pass, whatever object the
    // call receives. A re-entrancy guard, a negated or compound condition, a
    // counter, a per-item flag and a fresh receiver each pass warn; so do a
    // once-guard cleared elsewhere, directly or through another name, work
    // before the guard, a second way out before the store, a field the loop
    // replaces itself, through a method, through a callee (`prepG`) or through
    // a name for the holder made before the loop (`prepAlias`), and a
    // once-guard on one object the loop never replaces (`warmOnce`), which the
    // rule does not try to prove. This is also the control that fails if the
    // reach walk stops finding loop calls at all.
    const direct = compile("perf_kept_memory_direct", "perf_kept_memory_direct_report.ll")
    const directLines = summaries(direct.stderr)
    const directNames = [
      "guarded",
      "whenReady",
      "untilDone",
      "capped",
      "mark",
      "stamp",
      "armedWork",
      "loadedWork",
      "early",
      "gated",
      "prep",
      "prepNext",
      "prepG",
      "prepAlias",
      "warmOnce",
    ]
    const directFirst = [27, 41, 52, 62, 74, 85, 96, 110, 121, 139, 165, 176, 187, 199, 215]
    check(
      "performance: NL9019 reports every direct callee of an unscoped pass that keeps an allocation, guarded or not",
      direct.status === 0 &&
        directLines.length === 15 &&
        positions(directLines) ===
          "21:1,35:1,46:1,57:1,68:1,79:1,90:1,104:1,119:1,130:1,159:1,170:1,181:1,193:1,209:1" &&
        directLines.every(
          (l, i) =>
            l.includes(`\`${directNames[i]}\` keeps an allocation on every call`) &&
            l.includes(`the first allocation it holds is on line ${directFirst[i]},`)
        ),
      direct.stderr
    )

    // A `let` result handed back after reassignment is the arena stage's own
    // shape: it must stay clear of every retention rule, not only NL9019.
    const reassign = compile("res_let_reassign", "res_let_reassign_report.ll", ["--json"])
    // --json writes one object per warning to stdout; a line that is not one
    // counts as a failure rather than as no warning.
    const reassignCodes = reassign.stdout
      .split("\n")
      .filter((l) => l.trim().length > 0)
      .map((l) => {
        try {
          const o = JSON.parse(l)
          return typeof o.code === "string" ? o.code : null
        } catch {
          return null
        }
      })
    check(
      "performance: res_let_reassign raises no NL9003, NL9016, NL9018 or NL9019",
      reassign.status === 0 &&
        reassignCodes.every((c) => c !== null && !["NL9003", "NL9016", "NL9018", "NL9019"].includes(c)),
      reassign.stdout + reassign.stderr
    )

    // NL9018: a loop that nothing bounds -- a poll, `while (true)` -- keeps what
    // each pass allocates, because each pass stores into a structure older than
    // the loop and so gets no scope. The warning sits on the innermost loop that
    // releases nothing (the counted `for` inside `rounds`, which nothing outside
    // it bounds either), names the first site and counts the rest. A `while` that
    // compares beside a call (`drain`), a `for...of` that pushes onto what it
    // walks (`walk`), a condition that allocates (`probe`), a flag (`flag`), a
    // top-level `||` (`accept`) and a walk whose body passes the array it walks
    // to a call that pushes (`lent`), are unbounded too, and so is a pass that
    // builds a temporary and then `continue`s (`skips`), even when the rest of
    // the body breaks (`flagged`), from an `else` whose `if` breaks (`branches`)
    // or by label (`labelled`). A `return` inside a `switch` still warns
    // (`switched`): the leave walk stops at a `switch`. A walk also counts as
    // unbounded when its array goes through a function reference (`passed`), is
    // written by index (`stores`) or is given another name (`renames`). An
    // unlabelled `break` from a loop inside a polled one ends only its own loop,
    // so the polled loop runs it again: two levels (`nested`) and three, with the
    // `break` in the middle loop (`deep`), both warn.
    // Both cases name a label, so both need the dialect's `labels`, and
    // `--number-mode i32` beside it puts NL9020 at the head of the report.
    const labelFlags = ["--compat=labels", "--number-mode", "i32"]
    const isPricedNote = (line) =>
      line.includes(":1:1: performance: `--number-mode i32` beside the compatibility dialect")
    const unbounded = compile("perf_arena_unbounded_pass", "perf_arena_unbounded_pass_report.ll", labelFlags)
    const [unboundedNote, ...unboundedLines] = summaries(unbounded.stderr)
    check(
      "performance: a loop nothing bounds that keeps what each pass allocates warns once, naming the site and the arena block",
      unbounded.status === 0 &&
        unboundedLines.length === 19 &&
        isPricedNote(unboundedNote) &&
        positions(unboundedLines) ===
          "33:3,49:5,61:3,74:3,84:3,97:3,105:3,117:3,134:3,149:3,165:3,181:3,196:10,209:3,228:3,242:3,254:3,271:5,285:5" &&
        unboundedLines[0].includes(
          "this loop keeps what each pass allocates until the memory of `serve`'s caller is released, because the " +
            "allocation on line 36 is stored into memory, where this analysis stops following it, and nothing bounds " +
            "how many passes it runs, so the string built on line 34 piles up for as long as it runs. Move the " +
            "per-pass work that builds it into a block inside the loop body that opens with `using a = arena()`, " +
            "which the compiler refuses if anything allocated there could outlive the block"
        ) &&
        unboundedLines[1].includes("so the string built on line 50 piles up") &&
        unboundedLines[2].includes("so the string built on line 62 and 1 more allocation pile up") &&
        unboundedLines[3].includes("so the string built on line 75 piles up") &&
        unboundedLines[4].includes("so the string built on line 85 piles up") &&
        unboundedLines[5].includes("so the string built on line 97 piles up") &&
        unboundedLines[6].includes("so the string built on line 106 piles up") &&
        unboundedLines[7].includes("so the string built on line 118 piles up") &&
        unboundedLines[8].includes("so the string built on line 135 piles up") &&
        unboundedLines[9].includes("so the string built on line 153 piles up") &&
        unboundedLines[10].includes("so the string built on line 169 piles up") &&
        unboundedLines[11].includes("so the string built on line 187 piles up") &&
        unboundedLines[12].includes("so the string built on line 199 piles up") &&
        unboundedLines[13].includes("so the string built on line 212 piles up") &&
        unboundedLines[14].includes("so the string built on line 229 piles up") &&
        unboundedLines[15].includes("so the string built on line 243 piles up") &&
        unboundedLines[16].includes("so the string built on line 255 piles up") &&
        unboundedLines[17].includes("so the string built on line 273 piles up") &&
        unboundedLines[18].includes("so the string built on line 287 piles up"),
      unbounded.stderr
    )
    // Silent for the same temporary in a `using a = arena()` block, a counted
    // `for`, ordering comparisons that call nothing (`while (i < n)`,
    // `k < toI32(xs.length)`, `while (j >= 0 && j < n)`), walks whose
    // body calls something that resizes some other array, of a local (`owned`) and
    // of a field (`fielded`), a scoped pass, temporaries from which every path
    // leaves the loop (`finds`), a temporary handed to a callee that keeps it
    // (`posts`), a walk whose array goes to a call that only reads it (`reads`),
    // temporaries left by an `if` with no `else`, by both arms of an `if` and by
    // a labelled `break` (`leaves`), a labelled `break` out of a polled loop
    // from a loop inside it (`exitsLabelled`), a `return` from such a loop
    // (`exitsReturn`), an inner loop whose own passes are scoped (`innerScoped`),
    // and a drop NL9016 already names, with its value on the target's line or the next:
    // two warnings, both NL9016's.
    const unboundedQuiet = compile("perf_arena_unbounded_quiet", "perf_arena_unbounded_quiet.ll", labelFlags)
    const [unboundedQuietNote, ...unboundedQuietLines] = summaries(unboundedQuiet.stderr)
    check(
      "performance: NL9018 is silent for an arena block, a counted loop, a comparison that calls nothing, a walk whose body cannot extend what it walks, a scoped pass, a pass that leaves the loop or keeps what it builds, and a line NL9016 reports",
      unboundedQuiet.status === 0 &&
        unboundedQuietLines.length === 2 &&
        isPricedNote(unboundedQuietNote) &&
        positions(unboundedQuietLines) === "57:5,69:5" &&
        unboundedQuietLines.every((l) => l.includes("`last` is given a new allocation on every pass")),
      unboundedQuiet.stderr
    )

    // The arithmetic rules. These are not advice about speed: each one is a
    // program that does not compute what it was written to compute, and the
    // message has to name the rewrite all the same.
    const over = compile("perf_overflow", "perf_overflow.ll")
    const overLines = summaries(over.stderr)
    check(
      "performance: `toI64(a * b)` and a shift count at the operand width both warn, each naming its rewrite",
      over.status === 0 &&
        overLines.length === 2 &&
        overLines[0].includes(
          "this `*` is computed in i32 and can overflow it before `toI64` widens the result, so the conversion " +
            "never sees the product the line was written for: convert the operands first, as `toI64(a) * toI64(b)`"
        ) &&
        overLines[1].includes(
          "the shift count 32 is at or beyond the 32 bits of the operand, so it is masked to 0 and this shifts by that instead"
        ),
      over.stderr
    )

    // #2931: a `u64` literal count at or above 2^63 reads below zero as an
    // `i64`, so the count is read by its bits: it warns as any count past the
    // width does, quoted as the source spells it and masked to its low six bits.
    const wideShift = compile("perf_shift_u64", "perf_shift_u64.ll")
    const wideShiftLines = summaries(wideShift.stderr)
    check(
      "performance: a u64 shift count at or above 2^63 warns as past the width, quoted unsigned",
      wideShift.status === 0 &&
        wideShiftLines.length === 1 &&
        wideShiftLines[0].includes(
          "the shift count 9223372036854775871 is at or beyond the 64 bits of the operand, so it is masked to 63 " +
            "and this shifts by that instead"
        ),
      wideShift.stderr
    )

    // Reported on the innermost expression that overflows: the third constant
    // here is `100000 * 100000 + 1`, and only the `*` is named, because the `+`
    // merely inherits a value that has already gone wrong.
    const consts = compile("perf_overflow_const", "perf_overflow_const.ll")
    const constLines = summaries(consts.stderr)
    check(
      "performance: a constant that does not fit its i32 warns once per innermost overflow, naming the value and the range",
      consts.status === 0 &&
        constLines.length === 3 &&
        positions(constLines) === "8:15,9:19,12:18" &&
        constLines[0].includes(
          "this computes with overflow: the result 2147483648 does not fit in i32 (the range is -2147483648 to " +
            "2147483647), and signed overflow panics when it runs rather than wrapping: widen the operands with " +
            "`toI64` first, or call `wrappingAdd`, `wrappingSub` or `wrappingMul` from `nish:unsafe` for two's-complement arithmetic"
        ) &&
        constLines[2].includes("the result 10000000000 does not fit in i32"),
      consts.stderr
    )

    // WP15 §2: a bounds check the proof could not remove. The three shapes are the
    // three ways a fact dies — a second array with its own length, a call that may
    // move `len`, and a cursor that walks down — and each message names the guard
    // that would prove both ends.
    const bounds = compile("perf_bounds_loop", "perf_bounds_loop.ll")
    const boundsLines = summaries(bounds.stderr)
    check(
      "performance: a bounds check that survived the proof warns once per access, naming the guard",
      bounds.status === 0 &&
        boundsLines.length === 3 &&
        positions(boundsLines) === "12:24,20:36,28:24" &&
        boundsLines[0].includes(
          "`i` is not proven to be in range for `ys` here, so this access keeps its bounds check"
        ) &&
        boundsLines[1].includes("`j` is not proven to be in range for `zs`") &&
        boundsLines[2].includes("`k` is not proven to be in range for `ws`") &&
        boundsLines.every((l) =>
          l.includes("proves both ends, and an unsigned index needs only the upper one")
        ),
      bounds.stderr
    )

    // An offset index that keeps its check warns too, and names a guard on the
    // sum: `ys[i + 1]` under a loop bounded by `xs` warns, and `xs[i + 1]`, which
    // the loop condition proves, is quiet.
    const offsets = compile("perf_bounds_offset", "perf_bounds_offset.ll")
    const offsetLines = summaries(offsets.stderr)
    check(
      "performance: an offset index that survived the proof warns, naming a guard on the sum",
      offsets.status === 0 &&
        offsetLines.length === 1 &&
        positions(offsetLines) === "11:36" &&
        offsetLines[0].includes("`i + 1` is not proven to be in range for `ys` here") &&
        offsetLines[0].includes("`if (i >= 0 && i + 1 < ys.length)` proves both ends"),
      offsets.stderr
    )

    // Router perf S2: a `while` loop takes its pass bound from any conjunct of its
    // condition, and a counter raised at most once a pass is bounded by its entry
    // value plus the passes. Each function's overflow sites are read from
    // `--emit-panics`: the proven cases keep none, and a counter raised twice a
    // pass keeps all three of its checks. `Scan` keeps the shapes of the
    // `descend` and `staticRoute` scans in std/net/router.ts.
    /** The `kind line:col` of each unproven site of `fn` in the case's `--emit-panics` report. */
    const unproven = (name, fn) => {
      const json = path.join(buildDir, `${name}_panics.json`)
      const run = compile(name, `${name}_panics.ll`, ["--allow-panics", "--emit-panics", json])
      if (run.status !== 0 || !fs.existsSync(json)) {
        return `exit ${run.status}: ${run.stderr}`
      }
      const found = JSON.parse(fs.readFileSync(json, "utf8")).functions.find((f) => f.name === fn)
      return found === undefined
        ? `no function ${fn}`
        : found.panics
            .filter((p) => !p.proven)
            .map((p) => `${p.kind} ${p.line}:${p.column}`)
            .join(",")
    }
    for (const [name, fn] of [
      ["arr_bounds_while_conj", "countPositive"],
      ["arr_bounds_while_conj", "firstHundred"],
      ["arr_bounds_counter_per_pass", "slashes"],
      ["arr_bounds_counter_per_pass", "decoded"],
      ["arr_bounds_while_router", "Scan.descend"],
      ["arr_bounds_while_router", "Scan.staticRoute"],
    ]) {
      const sites = unproven(name, fn)
      check(`perf_bounds_loop_carried: \`${fn}\` in ${name} keeps no panic site`, sites === "", sites)
    }
    const twice = unproven("arr_bounds_counter_twice", "twice")
    check(
      "perf_bounds_loop_carried: a counter raised twice a pass keeps its three overflow checks",
      twice === "overflow 13:15,overflow 14:15,overflow 18:10",
      twice
    )
    // Each guard that keeps the pass bound sound has a case that fails without
    // it: a `continue` that skips the step, an `if` that steps in one arm only, a
    // counter set back, a counter lowered, and a bound the body raises. Every
    // `+ 1` the proof must not reach keeps its check.
    for (const [name, fn, sites] of [
      ["arr_bounds_while_continue", "skipped", "overflow 13:14,overflow 18:10"],
      ["arr_bounds_while_then_step", "halfStepped", "overflow 15:12,overflow 17:10"],
      ["arr_bounds_counter_reset", "restarted", "overflow 16:12,overflow 18:10"],
      ["arr_bounds_counter_lowered", "lowered", "overflow 16:12,overflow 18:10"],
      ["arr_bounds_while_bound_moves", "widened", "overflow 17:10"],
    ]) {
      const found = unproven(name, fn)
      check(
        `perf_bounds_loop_carried: \`${fn}\` in ${name} keeps its overflow checks`,
        found === sites,
        found
      )
    }

    // Router perf S3 (WP15 §2.4, #2223): a private method or module-local
    // function whose every return leaves a fact on a field or parameter it
    // writes or tests hands that fact to its caller. `Window.at` takes `fits`'s
    // `true` side, `Window.third` takes `grow`'s fact on every exit, and `pick`
    // takes `inRange`'s `true` side; the seed keeps all three checks.
    // arr_bounds_exit_fact_exported's `Window` is exported: a private method's
    // sig is then marked exported, and its facts still reach `Window.at`.
    for (const [name, fn] of [
      ["arr_bounds_exit_fact", "Window.at"],
      ["arr_bounds_exit_fact", "Window.third"],
      ["arr_bounds_exit_fact", "pick"],
      ["arr_bounds_exit_fact_exported", "Window.at"],
      ["arr_bounds_exit_fact_recursive", "pick"],
    ]) {
      const sites = unproven(name, fn)
      check(`perf_bounds_exit_fact: \`${fn}\` in ${name} keeps no panic site`, sites === "", sites)
    }
    // Each guard has its case: a return path that leaves no fact (an unguarded
    // `true`, an early return, a `||` that answers true untested, an
    // `orReturn()` as a statement or inside a `return`, a recursive return that
    // alone carries the bound), a callee that is public or exported or has
    // `private` only in a comment, and a call through a function reference.
    // Every access keeps its check.
    for (const [name, fn, sites] of [
      ["arr_bounds_exit_fact_broken", "Window.at", "index 36:14"],
      ["arr_bounds_exit_fact_broken", "Window.third", "index 46:12"],
      ["arr_bounds_exit_fact_broken", "pick", "index 54:12"],
      ["arr_bounds_exit_fact_orreturn", "use", "call 21:13,overflow 22:10,index 22:10"],
      ["arr_bounds_exit_fact_orreturn", "pick", "call 30:13,overflow 31:10,index 31:10"],
      ["arr_bounds_exit_fact_public", "Window.at", "index 23:14"],
      ["arr_bounds_exit_fact_public", "pick", "index 33:12"],
      ["arr_bounds_exit_fact_recursive", "reach", "index 34:12"],
      ["arr_bounds_exit_fact_refs", "Window.at", "index 23:14"],
      ["arr_bounds_exit_fact_refs", "pick<inRange>", "index 33:12"],
    ]) {
      const found = unproven(name, fn)
      check(`perf_bounds_exit_fact: \`${fn}\` in ${name} keeps its bounds check`, found === sites, found)
    }

    // WP15 §4/§8: a `substring` bound the proof could not place in [0, s.length]
    // keeps JavaScript's clamp, and is reported once per bound -- so the one call
    // here, with neither end proven, warns twice and names each bound.
    const clamp = compile("perf_clamp", "perf_clamp.ll")
    const clampLines = summaries(clamp.stderr)
    check(
      "performance: an unfolded `substring` clamp warns once per bound, naming the bound and the guard",
      clamp.status === 0 &&
        clampLines.length === 2 &&
        positions(clampLines) === "25:33,25:39" &&
        clampLines[0].includes(
          "`from` is not provably within `s`, so this `substring` bound keeps the clamp"
        ) &&
        clampLines[1].includes("`to` is not provably within `s`") &&
        clampLines.every((l) => l.includes("or use `slice`, which has no clamp at all")),
      clamp.stderr
    )

    // The proof is worth an instruction count, not just a quieter build: the two
    // proven calls in perf_clamp_quiet lose a clamp pair each -- four pairs, so
    // eight of the twenty-four calls -- and the two shapes with nothing to prove
    // keep all six of theirs. Compiled here rather than read off the goldens
    // section, so that `node tests/run.js performance` stands on its own.
    const clampQuietCompile = compile("perf_clamp_quiet", "perf_clamp_quiet.ll")
    const clampQuietLl = path.join(buildDir, "perf_clamp_quiet.ll")
    const clampQuietIr = clampQuietCompile.status === 0 ? fs.readFileSync(clampQuietLl, "utf8") : ""
    const clampCalls = (clampQuietIr.match(/call i64 @llvm\.(smin|smax)\.i64/g) ?? []).length
    check(
      "performance: a proven substring bound emits no clamp at all (8 of 24 intrinsic calls left out)",
      clampQuietCompile.status === 0 && clampCalls === 16,
      `llvm.smin/smax calls in perf_clamp_quiet.ll: ${clampCalls}, expected 16\n${clampQuietCompile.stderr}`
    )

    // WP15 §8: --no-strict-exports keeps a non-exported function an external
    // symbol. Reported at the call and only inside a loop; the exported callee
    // and the call outside the loop in the same file must stay silent.
    const inline = compile("perf_inline", "perf_inline.ll", ["--no-strict-exports"])
    const inlineLines = summaries(inline.stderr)
    check(
      "performance: --no-strict-exports warns at a call in a loop to a function the module does not export",
      inline.status === 0 &&
        inlineLines.length === 1 &&
        inlineLines[0].includes(
          "`step` is called here inside a loop and `--no-strict-exports` keeps it an"
        ) &&
        inlineLines[0].includes("drop `--no-strict-exports`, and a function this module does not export is"),
      inline.stderr
    )

    // The default is the rewrite the message names, so it must say nothing.
    const inlineDefault = compile("perf_inline", "perf_inline_default.ll")
    check(
      "performance: the default (--strict-exports) is the rewrite, so the same file reports nothing",
      inlineDefault.status === 0 && summaries(inlineDefault.stderr).length === 0,
      inlineDefault.stderr
    )

    // The guards, with the flag given, so what is tested is the guards.
    const inlineQuiet = compile("perf_inline_quiet", "perf_inline_quiet.ll", ["--no-strict-exports"])
    check(
      "performance: perf_inline_quiet takes no slow path with a faster form to name, so nothing is reported",
      inlineQuiet.status === 0 && summaries(inlineQuiet.stderr).length === 0,
      inlineQuiet.stderr
    )

    // The foreign shape is the one the `exported` test alone got wrong, and a
    // count of zero above cannot say the shape was still in the file. `abs` is
    // `declare`d rather than defined, so the `declare` line is what proves this
    // case still carries it -- a silent case that stopped containing the shape
    // it guards is the failure mode a zero-warning assertion has.
    // A `declare function` is external because C defines it, not because this
    // module withheld an `export` -- and `exported` is always false for one, so
    // testing it alone reported a C call in a loop and named two rewrites that
    // were both impossible. `perf_inline_foreign` holds the foreign call and an
    // ordinary non-exported call in the *same* loop, so the one surviving
    // diagnostic is what says the `foreign` guard is not too wide.
    const inlineForeign = compile("perf_inline_foreign", "perf_inline_foreign.ll", ["--no-strict-exports"])
    const foreignLines = summaries(inlineForeign.stderr)
    check(
      "performance: a `declare function` in a loop is silent, and the ordinary call beside it still warns",
      inlineForeign.status === 0 &&
        foreignLines.length === 1 &&
        foreignLines[0].includes("`step` is called here inside a loop and `--no-strict-exports` keeps it an"),
      inlineForeign.stderr
    )

    // And *why* it must be silent, rather than only that it is: the flag has no
    // linkage to withdraw from a `declare`, so every `declare` line the emitter
    // writes is the same under the flag as under the default. There is nothing
    // for the message's two rewrites to change, which is what makes a warning
    // here a warning about a cost nobody is paying.
    const foreignDefault = compile("perf_inline_foreign", "perf_inline_foreign_default.ll")
    // The foreign ones: the runtime's and LLVM's own declarations follow what the
    // module calls, and under the flag an exported function proves less of its
    // arithmetic, so more of it is checked (src/analysis/ranges.ts takes no entry facts in
    // an open build).
    const declaresIn = (f) =>
      (fs.readFileSync(path.join(buildDir, f), "utf8").match(/^declare .*$/gm) ?? [])
        .filter((line) => !/@(llvm\.|nish_)/.test(line))
        .join("\n")
    check(
      "performance: --no-strict-exports leaves a `declare function` byte for byte as the default emits it",
      inlineForeign.status === 0 &&
        foreignDefault.status === 0 &&
        declaresIn("perf_inline_foreign.ll") === declaresIn("perf_inline_foreign_default.ll") &&
        /^declare i32 @abs\(i32\)$/m.test(declaresIn("perf_inline_foreign.ll")),
      `flagged:\n${declaresIn("perf_inline_foreign.ll")}\ndefault:\n${declaresIn("perf_inline_foreign_default.ll")}`
    )

    // The false-positive guards. Each of these compiles loops that concatenate or
    // allocate where the faster form is already what the compiler emits, or where the
    // program genuinely asked for the memory, so it must say nothing at all.
    for (const name of [
      "perf_str_concat_quiet",
      "perf_alloc_quiet",
      "perf_overflow_quiet",
      "perf_arena_quiet",
      // A search loop, a value kept in an array or in the node that replaces it,
      // a local of the pass, an assignment of no allocation and a loop that runs
      // once: none of them drops a value on every pass, so NL9016 is silent.
      "perf_arena_pass_quiet",
      // A function that keeps nothing past its call, one whose arena block
      // releases it, one run only where each pass, block or scoped caller
      // releases it, one no loop calls directly (two deep, behind a callee that
      // answers memory, silent by design), a `getenv` result only handed to a
      // callee, and a template handed on as an element of an array or object
      // literal or joined in place: NL9019 is silent on each.
      "perf_kept_memory_quiet",
      // Every index proven, so no check survives and nothing is reported.
      "perf_bounds_quiet",
      // Every index proven through a hoisted `toI32(w.length)`, the spelling that
      // compiles in both number modes; the `_f64` twin runs under its `.args`.
      "perf_bounds_toi32",
      "perf_bounds_toi32_f64",
      // Literal spellings neither compiler folds: normalising them in stage0 would
      // fold exactly what stage1 refuses, and only one of the two would warn.
      "perf_overflow_spelling",
      // Every `substring` bound either proven -- in which case the clamp is gone
      // from the IR, not merely quiet -- or with no guard anybody could write.
      "perf_clamp_quiet",
      // Structs that are already as small as their fields make them, a class
      // whose only padding is in the interface prefix it may not permute, and a
      // generic instantiation, whose order is not the author's to choose.
      "perf_padding_quiet",
      // A class whose padding is all inside its interface prefix, with the
      // fields it adds already widest first: nothing the author may reorder.
      "perf_padding_suffix_quiet",
      // #2857: a search over a Set, one `get` tested with `!== undefined`, a
      // counting loop, a Set cleared per pass or kept past it, a copy the pass
      // mutates, a copy of a captured array the pass takes from, a sort after the
      // loop, a sort of an array the loop assigns, a
      // `has` and `get` with a write of the key's receiver, a call to another
      // function or to a method that reaches the table through `this`, a `set`
      // or a `get` first between them, a filtered array kept in a local,
      // partial and pass-local copies, a key the same every pass and a packed
      // numeric key.
      "perf_collections_quiet",
    ]) {
      const quiet = compile(name, `${name}.ll`, caseArgs(name))
      check(
        `performance: ${name} takes no slow path with a faster form to name, so nothing is reported`,
        quiet.status === 0 && summaries(quiet.stderr).length === 0,
        quiet.stderr
      )
    }

    // #216: the arena-loop warning (NL9011) names the loops that neither a scope
    // around each pass nor one around the function reclaims, in a function of any
    // return type, and names what refused both. `tally` stores into memory on
    // every pass, and `collect`, which returns a pointer, grows an array older
    // than the pass; `quiet`'s passes are scoped and say nothing.
    const arenaLoop = compile("perf_arena_loop", "perf_arena_loop_report.ll")
    const arenaLoopLines = summaries(arenaLoop.stderr)
    check(
      "mem_loop_scope: NL9011 names each loop no scope reclaims, and what refused its passes and its function",
      arenaLoop.status === 0 &&
        arenaLoopLines.length === 2 &&
        positions(arenaLoopLines) === "24:14,33:18" &&
        arenaLoopLines[0].includes(
          "`makeList` leaves arena memory behind on every pass of this loop, which cannot release it after each " +
            "pass because the allocation on line 25 is stored into memory, where this analysis stops following it, " +
            "and neither can `tally` when it returns, so all of it lives as long as the caller's memory does"
        ) &&
        arenaLoopLines[1].includes(
          "because line 33 grows `lengths`, an array older than the pass, and `collect` cannot release it when it " +
            "returns because it returns a value that is not a number, a boolean, an enum or nothing"
        ),
      arenaLoop.stderr
    )
    // A call inside a `using a = arena()` block leaves nothing behind once the
    // block releases, whatever refused the pass and the function their scopes.
    const arenaUsing = compile("perf_arena_using", "perf_arena_using_report.ll")
    check(
      "mem_loop_scope: no NL9011 for a call inside a `using a = arena()` block",
      arenaUsing.status === 0 && summaries(arenaUsing.stderr).length === 0,
      arenaUsing.stderr
    )

    // #216's acceptance, as a peak resident set rather than as `Arena.used()`:
    // `mem_loop_scope_chunk`'s pointer-returning loop allocates more than an
    // arena chunk on every pass, so every release frees a chunk through
    // `nish_arena_release` rather than rewinding `off`. Kept, 2000 passes are
    // about 160 MB; released, the peak at 2000 is the peak at 20. The bound is a
    // ratio rather than a size, so the runtime's own footprint can move freely.
    if (has("clang")) {
      const chunk = compile("mem_loop_scope_chunk", "mem_loop_scope_chunk_rss.ll")
      const exe = path.join(buildDir, "mem_loop_scope_chunk")
      const rssExe = path.join(buildDir, "rss")
      const cc =
        chunk.status === 0 ? linkNative(exe, path.join(buildDir, "mem_loop_scope_chunk_rss.ll")) : chunk
      const rc = spawnSync("clang", ["-O2", path.join(root, "bench", "rss.c"), "-o", rssExe], {
        encoding: "utf8",
      })
      const peak = (rounds) => {
        const r = spawnSync(rssExe, [exe, String(rounds)], { encoding: "utf8" })
        return r.status === 0 ? Number(r.stdout.trim()) : -1
      }
      const few = cc.status === 0 && rc.status === 0 ? peak(20) : -1
      const many = cc.status === 0 && rc.status === 0 ? peak(2000) : -1
      check(
        "mem_loop_scope: a pass that pushes an arena chunk frees it, so 2000 passes peak where 20 do",
        few > 0 && many > 0 && many < few * 2,
        `peak at 20 passes: ${few}, at 2000: ${many}\n${cc.stderr}${rc.stderr}`
      )
    } else {
      skip("mem_loop_scope: the peak resident set run needs clang")
    }

    // Only the length converts to a length: the conversion of anything else
    // leaves the check, and the warning, where they were.
    const toI32Loop = compile("perf_bounds_toi32_loop", "perf_bounds_toi32_loop_report.ll")
    const toI32LoopLines = summaries(toI32Loop.stderr)
    check(
      "performance: `toI32` of something that is not a length proves nothing, and each access warns",
      toI32Loop.status === 0 &&
        toI32LoopLines.length === 2 &&
        positions(toI32LoopLines) === "14:33,23:17" &&
        toI32LoopLines[0].includes("`i` is not proven to be in range for `s` here") &&
        toI32LoopLines[1].includes("`j` is not proven to be in range for `xs` here"),
      toI32Loop.stderr
    )

    // A user function named `toI32` wins over the builtin and answers what it
    // likes, here one past the length. The warning says the check stayed, and
    // the run says it had to: the last pass panics instead of reading past `s`.
    const toI32User = compile("perf_bounds_toi32_user", "perf_bounds_toi32_user_report.ll")
    const toI32UserLines = summaries(toI32User.stderr)
    check(
      "performance: a user function named `toI32` is not trusted as the length, so the access warns",
      toI32User.status === 0 &&
        toI32UserLines.length === 1 &&
        positions(toI32UserLines) === "14:30" &&
        toI32UserLines[0].includes("`i` is not proven to be in range for `s` here"),
      toI32User.stderr
    )
    if (has("clang") && toI32User.status === 0) {
      const exe = path.join(buildDir, "perf_bounds_toi32_user")
      const cc = linkNative(exe, path.join(buildDir, "perf_bounds_toi32_user_report.ll"))
      const run = cc.status === 0 ? spawnSync(exe, { encoding: "utf8" }) : null
      check(
        "perf_bounds_toi32_user: the kept check stops the pass past the end — exits 1 with `index out of range: 3 >= 3`",
        run !== null &&
          run.status === 1 &&
          run.stderr.includes("index out of range: 3 >= 3") &&
          run.stdout === "97\n98\n99\n",
        run ? `exit ${run.status}\nstdout: ${run.stdout}\nstderr: ${run.stderr}` : cc.stderr
      )
    } else {
      skip("perf_bounds_toi32_user: the panic run needs clang")
    }

    // `charCodeAt` reads one byte, so under `--deny-panics` its `+ 1` is at most
    // 256: an `add nsw` with no overflow check. Byte 0xFF is the top of that
    // range and only a native run has it as one byte (`--emit-ts` writes
    // `fromCharCode(255)` as two UTF-8 bytes), so the program is written here,
    // outside the emit-ts corpus; `tests/cases/deny_panics_charcode` is the
    // cross-target case.
    const charTopSrc = path.join(buildDir, "deny_panics_charcode_top.ts")
    fs.writeFileSync(
      charTopSrc,
      [
        "const next = (t: string, i: i32): i32 => {",
        "  if (i < 0 || i >= toI32(t.length)) return 0;",
        "  return toI32(t.charCodeAt(i)) + 1;",
        "};",
        "export const main = (): number => {",
        "  const t = String.fromCharCode(255);",
        "  console.log(toI32(t.length));",
        "  console.log(next(t, 0));",
        "  return 0;",
        "};",
        "",
      ].join("\n")
    )
    const charTopLl = path.join(buildDir, "deny_panics_charcode_top.ll")
    const charTop = spawnNish([charTopSrc, "-o", charTopLl, "--deny-panics"], { cwd: root, encoding: "utf8" })
    const charTopIr = charTop.status === 0 ? fs.readFileSync(charTopLl, "utf8") : ""
    const charTopNext = /define[^\n]*@next\([\s\S]*?\n}\n/.exec(charTopIr)?.[0] ?? ""
    check(
      "deny-panics: `charCodeAt(i) + 1` checks under --deny-panics as an `add nsw` with no overflow check",
      charTop.status === 0 &&
        /add nsw i32 %\d+, 1\b/.test(charTopNext) &&
        !charTopNext.includes("with.overflow") &&
        !charTopNext.includes("nish_panic"),
      charTop.status === 0 ? charTopNext : charTop.stderr
    )
    if (has("clang") && charTop.status === 0) {
      const exe = path.join(buildDir, "deny_panics_charcode_top")
      const cc = linkNative(exe, charTopLl)
      const run = cc.status === 0 ? spawnSync(exe, { encoding: "utf8" }) : null
      check(
        "deny-panics: a native string holding byte 0xFF is one byte long, and `charCodeAt(0) + 1` prints 256",
        run !== null && run.status === 0 && run.stdout === "1\n256\n",
        run ? `exit ${run.status}\nstdout: ${run.stdout}\nstderr: ${run.stderr}` : cc.stderr
      )
    } else {
      skip("deny-panics: the byte-0xFF run needs clang")
    }

    // `std/text` is imported into every program that reads lines, so a warning
    // from inside it is a warning about code the user cannot change. A program
    // importing every export — read off the module, so a new one is covered the
    // day it lands — must compile silent from `std/text.ts` in both number
    // modes: the checks are proven away, which is not the same as silenced.
    const textExports = [
      ...fs.readFileSync(path.join(root, "std", "text.ts"), "utf8").matchAll(/^export const (\w+)/gm),
    ].map((m) => m[1])
    const textUser = path.join(buildDir, "std_text_importer.ts")
    fs.writeFileSync(
      textUser,
      `import { ${textExports.join(", ")} } from "nish/text";\n\nexport const main = (): i32 => 0;\n`
    )
    for (const mode of ["i32", "f64"]) {
      const outDir = path.join(buildDir, `std_text_importer_${mode}`)
      const run = spawnNish([textUser, "-o", `${outDir}/`, "--number-mode", mode], {
        cwd: root,
        encoding: "utf8",
      })
      const fromText = summaries(run.stderr).filter((l) => l.includes("std/text.ts:"))
      check(
        `performance: a program importing all ${textExports.length} exports of nish/text compiles with no warning from std/text.ts (--number-mode ${mode})`,
        run.status === 0 &&
          textExports.length > 0 &&
          fs.existsSync(path.join(outDir, "text.ll")) &&
          fromText.length === 0 &&
          !run.stderr.includes("more performance warnings"),
        run.stderr
      )
    }

    // The zero gate. What ships is held to no performance warning at all: every
    // module of the standard library, which is compiled into each program that
    // imports it, and every example, which is what a reader copies. Both are
    // discovered from their directories, so a module or an example added later
    // is gated the day it lands without anybody editing a list, and each is
    // compiled in both number modes, because a warning can be one mode's alone.
    // The warnings are read from `--json` by their `severity` and `code`, never
    // from the report, whose wording may change and whose length is capped
    // (`.claude/testing.md`). A check proven away is what clears this; there is
    // no `--no-warn-performance` anywhere in it, and none in the gated sources.
    //
    // A few programs are written for one number mode and do not compile in the
    // other at all. Each is named with the diagnostic code that refuses it, so a
    // refusal for any other reason still fails, and a listed program that starts
    // compiling fails too, until it comes off the list and the gate holds it.
    const PERF_GATE_REFUSED = new Map([
      ["examples/argv.ts f64", "NL2236"], // `main` answers an i32, and `args.length - 1` is f64 there
      ["examples/arrays.ts f64", "NL2100"], // `squares`' `i` is f64 there, and its bound `len` an i32
      ["examples/nbody.ts i32", "NL2071"], // written for f64 (its `// smoke: args` line): `365.24` is no i32
      // Not written for one number mode: an f64 prover gap. Under f64 fetch reaches std/array.ts:122, which
      // the prover discharges only under i32, so this drops the example's f64 gate until #3307.
      ["examples/http-get-json.ts f64", "NL2458"],
    ])
    // The walker the gate reads `std/` through reaches a module in a subdirectory,
    // proven on a tree of its own so the claim does not wait for one to exist.
    {
      const fixture = fs.mkdtempSync(path.join(os.tmpdir(), "nish-std-walk-"))
      fs.mkdirSync(path.join(fixture, "crypto", "hash"), { recursive: true })
      for (const file of [
        "top.ts",
        "crypto/inner.ts",
        "crypto/hash/deep.ts",
        "crypto/notes.md",
        "README.md",
      ]) {
        fs.writeFileSync(path.join(fixture, file), "")
      }
      fs.mkdirSync(path.join(fixture, "looks.ts"))
      const found = stdModuleFiles(fixture)
      const want = ["std/crypto/hash/deep.ts", "std/crypto/inner.ts", "std/top.ts"]
      fs.rmSync(fixture, { recursive: true, force: true })
      check(
        "performance gate: the std/ walker finds a module at every depth, and nothing that is not one",
        JSON.stringify(found) === JSON.stringify(want),
        `found ${JSON.stringify(found)}, wanted ${JSON.stringify(want)}`
      )
    }
    // The wasm-only modules the gate builds for wasm32 are found by their
    // suffix and by STD_HOST_MODULES. A twin with no sibling would be a module
    // no native program has, and a host module a native module imported, or no
    // twin imported, would mean the list no longer says which modules are
    // wasm-only; the native build of a host module the list missed fails the
    // gate below.
    {
      const files = stdModuleFiles()
      const importsOf = (module) =>
        [...fs.readFileSync(path.join(root, module), "utf8").matchAll(/^import[^"]*"(nish\/[^"]+)"/gm)].map(
          (m) => m[1]
        )
      const orphans = files.filter(
        (f) => isStdTwin(f) && !files.includes(f.slice(0, -stdTwinSuffix(f).length) + ".ts")
      )
      const hostIssues = STD_HOST_MODULES.flatMap((host) => {
        const spec = stdSpecifier(host)
        const importers = files.filter((f) => f !== host && importsOf(f).includes(spec))
        return [
          ...(files.includes(host) ? [] : [`${host} is not a std/ module`]),
          ...(importers.some((f) => f.endsWith(STD_TWIN_SUFFIX)) ? [] : [`no twin imports ${host}`]),
          ...importers.filter((f) => !stdWasmOnly(f)).map((f) => `native ${f} imports ${host}`),
        ]
      })
      check(
        "performance gate: every std/ twin (wasm32 or Windows) has a sibling, and every host module is imported by a twin and by no native module",
        orphans.length === 0 && hostIssues.length === 0,
        [...orphans.map((f) => `${f} has no sibling .ts`), ...hostIssues].join("\n")
      )
    }
    const gateSources = [
      ...stdModuleFiles(),
      // The corpus's own discovery, which already reads a directory with a
      // `main.ts` as one program (`examples/multi/`).
      ...corpusPrograms()
        .map((file) => path.relative(root, file).split(path.sep).join("/"))
        .filter((file) => file.startsWith("examples/")),
    ].sort()
    const gateRuns = gateSources.flatMap((source) => ["i32", "f64"].map((mode) => ({ source, mode })))
    // A std/ module whose exports name a handle class cannot be a wasm32 entry
    // (NL2827), so it is gated through a program that imports its exports, and
    // its own warnings are still the ones read. A wasm-only module (a twin, or
    // a host module) is built for wasm32, as the programs that reach it are,
    // and always through an importer: a twin is reached by its sibling's
    // specifier, and a host module is read only under `--host`.
    const gateResults = await pool(gateRuns, defaultJobs(), async ({ source, mode }) => {
      const out = path.join(buildDir, "perf_gate", mode, source.replace(/[/.]/g, "_"))
      const target = stdTargetArgs(source)
      const compileEntry = (entry) =>
        spawnAsync(
          NISH,
          withAllowPanics(NISH, [entry, ...target, "-o", `${out}/`, "--number-mode", mode, "--json"]),
          { cwd: root, encoding: "utf8" }
        )
      if (stdTargetOnly(source)) {
        fs.mkdirSync(out, { recursive: true })
        return compileEntry(stdImporter(source, path.join(out, "importer.ts")))
      }
      const directly = await compileEntry(source)
      if (!source.startsWith("std/") || !refusedOnlyAsRoot(directly)) {
        return directly
      }
      fs.mkdirSync(out, { recursive: true })
      return compileEntry(stdImporter(source, path.join(out, "importer.ts")))
    })
    for (const [at, { source, mode }] of gateRuns.entries()) {
      const result = gateResults[at]
      const diagnostics = diagnosticsOf(result.stdout)
      const refusedBy = PERF_GATE_REFUSED.get(`${source} ${mode}`)
      if (refusedBy !== undefined) {
        const codes = diagnostics.filter((d) => d.severity === "error").map((d) => d.code)
        check(
          `performance gate: ${source} is written for the other number mode and does not compile under --number-mode ${mode} (${refusedBy}, as recorded)`,
          result.status === 1 && codes.includes(refusedBy),
          result.status === 0
            ? `it compiles now: take "${source} ${mode}" out of PERF_GATE_REFUSED in tests/run.js so the gate holds it`
            : `refused for another reason than ${refusedBy}:\n${diagnostics.map(diagnosticLine).join("\n")}${result.stderr}`
        )
        continue
      }
      const warnings = diagnostics.filter((d) => d.severity === "performance")
      check(
        `performance gate: ${source} compiles with no performance warning (--number-mode ${mode})`,
        result.status === 0 && warnings.length === 0,
        result.status !== 0
          ? `it does not compile:\n${diagnostics.map(diagnosticLine).join("\n")}${result.stderr}`
          : `${warnings.length} performance warning(s); prove each check away rather than silencing it ` +
              `(.claude/testing.md, "The performance gate"):\n${warnings.map(diagnosticLine).join("\n")}`
      )
    }

    // No example opts out of the no-panic default: its header, its smoke line,
    // its build script and its README are what a user copies. Every file under
    // `examples/` that git tracks or would add is read, so no build's output is.
    {
      const read = execFileSync(
        "git",
        ["ls-files", "--cached", "--others", "--exclude-standard", "-z", "--", "examples"],
        { cwd: root, encoding: "utf8" }
      )
        .split("\0")
        .filter((f) => f !== "" && fs.statSync(path.join(root, f), { throwIfNoEntry: false })?.isFile())
      const optOuts = read.flatMap((file) =>
        optOutLines(file, fs.readFileSync(path.join(root, file), "utf8"))
      )
      check(
        "performance gate: no example opts out of the no-panic default with --allow-panics",
        read.includes("examples/hello.ts") && optOuts.length === 0,
        `${optOuts.join("\n")}\nfix the refusal: prove the site or answer a Result (AGENTS.md)`
      )

      // The guard's own test: each form an example has opted out in, and the
      // two that only talk about the flag, the second the real `--help`.
      // strict: it prints the help, and compiles nothing.
      const help = spawnSync(NISH, ["--help"], {
        encoding: "utf8",
        env: { ...process.env, NO_COLOR: "1" },
      }).stdout
      const missed = [
        ["x.ts", `// Opt-out (\`${ALLOW_PANICS}\`): the \`Map\` calls reach panic sites in`],
        ["x/README.md", `**Opt-out** (\`${ALLOW_PANICS}\`): the \`Map\` calls reach panic sites.`],
        ["x.ts", `// smoke: args ${ALLOW_PANICS}`],
        ["x.ts", `// smoke: args --number-mode f64 ${ALLOW_PANICS}`],
        ["x.ts", ` *     nish examples/x.ts ${ALLOW_PANICS} --link x`],
        ["x.ts", ` *       ${ALLOW_PANICS} --link x`],
        ["x/args", ALLOW_PANICS],
        ["x/build.mjs", `run(nish, ["main.ts", "${ALLOW_PANICS}", "--link", out])`],
        ["x/build.mjs", `run(nish, ["main.ts", \`${ALLOW_PANICS}\`, "--link", out])`],
        ["x/build.mjs", `/* note */ run(nish, ["main.ts", \`${ALLOW_PANICS}\`])`],
        ["x/build.mjs", `*/ run(nish, ["main.ts", \`${ALLOW_PANICS}\`])`],
        ["x/build.mjs", "run(nish, withAllowPanics(nish, args))"],
        ["x/package.json", `"build": "nish main.ts ${ALLOW_PANICS} --link app"`],
        ["x/README.md", `nish examples/x/main.ts ${ALLOW_PANICS} --link x`],
        ["x/README.md", `Build it with \`nish main.ts ${ALLOW_PANICS}\`.`],
      ].filter(([file, line]) => optOutLines(file, `\n${line}\n`).length !== 1)
      const falseAlarms = [
        ["x.ts", ` * \`RING_CORRUPT\`, so the rings need no\n * \`${ALLOW_PANICS}\`; the callers`],
        ["x.ts", " * opt-out. Inside, every byte the window covers is proven"],
        ["x/README.md", `It needs no \`${ALLOW_PANICS}\`.`],
        ["x/help.ts", help],
        ["x/help.ts", `export const HELP: string = ${JSON.stringify(help)}`],
      ].flatMap(([file, text]) => optOutLines(file, text))
      check(
        "performance gate: the opt-out guard flags each form of an opt-out, and neither prose nor the compiler's --help",
        help.includes(ALLOW_PANICS) && missed.length === 0 && falseAlarms.length === 0,
        `not flagged:\n${missed.map((form) => form.join(": ")).join("\n")}\nflagged:\n${falseAlarms.join("\n")}`
      )
    }

    // What ships calls nothing deprecated either: a deprecation in `std/` would
    // reach every program that imports the module, and one in an example is
    // what a reader copies.
    const deprecated = gateRuns.flatMap(({ source, mode }, at) =>
      diagnosticsOf(gateResults[at].stdout)
        .filter((d) => d.severity === "deprecation")
        .map((d) => `${diagnosticLine(d)} (--number-mode ${mode}, ${source})`)
    )
    check(
      `performance gate: none of the ${gateSources.length} std/ modules and examples calls anything deprecated`,
      gateSources.length > 0 && deprecated.length === 0,
      deprecated.join("\n")
    )

    // The flag decides what is printed and nothing else.
    const off = compile("perf_str_concat_loop", "perf_str_off.ll", ["--no-warn-performance"])
    check(
      "performance: --no-warn-performance silences the class and leaves the IR byte-identical",
      off.status === 0 &&
        summaries(off.stderr).length === 0 &&
        stripHeader(fs.readFileSync(path.join(buildDir, "perf_str_off.ll"), "utf8")) ===
          stripHeader(fs.readFileSync(path.join(buildDir, "perf_str.ll"), "utf8")),
      off.stderr
    )

    // --json: one object per warning on stdout, with a severity a tool can filter on.
    const js = compile("perf_alloc_loop", "perf_alloc_json.ll", ["--json"])
    const jsLines = js.stdout.trim().length > 0 ? js.stdout.trim().split("\n") : []
    let jsObj = null
    try {
      jsObj = JSON.parse(jsLines[0])
    } catch {
      jsObj = null
    }
    check(
      'performance: --json prints one object per warning on stdout with "severity":"performance", and exits 0',
      js.status === 0 &&
        jsLines.length === 1 &&
        jsObj !== null &&
        jsObj.severity === "performance" &&
        jsObj.line === 10 &&
        jsObj.column === 11 &&
        !jsObj.message.includes("|"),
      js.stdout + js.stderr
    )

    // An error report is never diluted with advice about code that is about to change.
    const mixedSrc = path.join(buildDir, "perf_mixed.ts")
    fs.writeFileSync(
      mixedSrc,
      'export const test = (): number => {\n  let s = "";\n  for (let i = 0; i < 2; i = i + 1) {\n    s = s + "x";\n  }\n  return s;\n};\n'
    )
    const mixed = spawnNish([mixedSrc, "-o", path.join(buildDir, "perf_mixed.ll")], {
      cwd: root,
      encoding: "utf8",
    })
    check(
      "performance: a compilation that failed prints its errors and none of its warnings",
      mixed.status === 1 && mixed.stderr.includes(": error: ") && summaries(mixed.stderr).length === 0,
      mixed.stderr
    )

    // The report is capped exactly where the error report is.
    const manySrc = path.join(buildDir, "perf_many.ts")
    fs.writeFileSync(
      manySrc,
      Array.from(
        { length: 25 },
        (_, i) =>
          `export const f${i} = (): number => {\n  let s = "";\n  for (let j = 0; j < 2; j = j + 1) {\n    s = s + "x";\n  }\n  return s.length;\n};`
      ).join("\n") + "\n"
    )
    const many = spawnNish([manySrc, "-o", path.join(buildDir, "perf_many.ll")], {
      cwd: root,
      encoding: "utf8",
    })
    check(
      "performance: 25 warnings print 20, then `...and 5 more performance warnings` and `25 performance warnings`",
      many.status === 0 &&
        summaries(many.stderr).length === 20 &&
        many.stderr.includes("\n...and 5 more performance warnings\n25 performance warnings"),
      many.stderr
    )

    // --- nish/gfx/stream: no function allocates, natively or on wasm32 ---
    // A program feeds the stream every frame, so an allocation in any of its calls
    // grows the arena for as long as sound plays. This reads the IR of each of the two
    // files the module is (`stream.ts`, and `stream.wasm32.ts` for a wasm32 target):
    // every function called there must be an LLVM intrinsic, one the file defines, or
    // one of the four C calls that are the native backend. An allocation is a call
    // into the rest of the runtime, so it fails this by name.
    //
    // What this does not read: the C behind the four `nishgfx_stream_*` calls, an array
    // of fixed length (the compiler keeps one on the stack), and the two arrays each
    // file makes once when the program starts.
    const streamCalls = [
      "gfxStreamNeeds",
      "gfxStreamPush",
      "gfxStreamLead",
      "gfxStreamUnderruns",
      "gfxStreamRefused",
      "gfxStreamClose",
    ]
    const streamEnds = [
      {
        end: "natively",
        file: "stream.ts",
        flags: [],
        runtime: ["open", "push", "queued", "close"].map((name) => `nishgfx_stream_${name}`),
      },
      { end: "on wasm32", file: "stream.wasm32.ts", flags: ["--target", "wasm32"], runtime: [] },
    ]
    const streamProgram = (from) =>
      `import { ${streamCalls.join(", ")} } from "${from}"

export const main = (): i32 => {
  const samples = new Float32Array(256)
  const pushed = gfxStreamNeeds() > 0 && gfxStreamPush(samples, 128) === 128
  const counted = gfxStreamLead() > 0 && gfxStreamUnderruns() === 0 && gfxStreamRefused() === 0
  gfxStreamClose()
  return pushed && counted ? 0 : 1
}
`
    // Compiles `main` in `dir` and reads `ll`, the stream module's IR: the exports of
    // `source` it does not define, and the calls that leave it.
    const streamAllocs = (dir, source, ll, prefix, { flags, runtime }) => {
      const out = path.join(dir, "out") + path.sep
      const built = spawnNish([path.join(dir, "main.ts"), ...flags, "--deny-panics", "-o", out], {
        cwd: root,
        encoding: "utf8",
      })
      const file = path.join(out, ll)
      const ir = built.status === 0 && fs.existsSync(file) ? fs.readFileSync(file, "utf8") : ""
      const defined = new Set([...ir.matchAll(/^define [^@]*@"?([\w.$]+)"?\(/gm)].map((m) => m[1]))
      const called = [...new Set([...ir.matchAll(/\bcall\b[^@\n]*@"?([\w.$]+)"?\(/g)].map((m) => m[1]))]
      const outside = called.filter(
        (name) => !name.startsWith("llvm.") && !defined.has(name) && !runtime.includes(name)
      )
      const exported = [...source.matchAll(/^export const (\w+) = \(/gm)].map((m) => m[1])
      const missing = exported.filter((name) => !defined.has(prefix + name))
      return {
        read: ir !== "" && exported.length >= streamCalls.length && missing.length === 0 && called.length > 0,
        outside,
        detail:
          ir === ""
            ? `no ${ll}: ${built.stdout}${built.stderr}`
            : `${exported.length} exports; not defined in ${ll}: ${missing.join(", ") || "none"}; calls that leave the module: ${outside.join(", ") || "none"}`,
      }
    }
    for (const streamEnd of streamEnds) {
      const { end, file } = streamEnd
      const dir = path.join(buildDir, "gfx_stream_alloc", file)
      fs.rmSync(dir, { recursive: true, force: true })
      const source = fs.readFileSync(path.join(root, "std", "gfx", file), "utf8")
      const real = path.join(dir, "real")
      fs.mkdirSync(real, { recursive: true })
      fs.writeFileSync(path.join(real, "main.ts"), streamProgram("nish/gfx/stream"))
      const calls = streamAllocs(real, source, file.replace(/ts$/, "ll"), "nish.", streamEnd)
      check(
        `performance: no function of nish/gfx/stream allocates ${end}`,
        calls.read && calls.outside.length === 0,
        calls.detail
      )

      // The rule is seen to refuse: a copy whose push makes an array as long as the
      // block it was given, which is the allocation a mixer's caller would write.
      const mutant = path.join(dir, "mutant")
      fs.mkdirSync(mutant, { recursive: true })
      fs.writeFileSync(path.join(mutant, "main.ts"), streamProgram("./stream"))
      const pushed = "  GFX_STREAM[3] = 1.0\n  return frames\n"
      const grown = source.replace(
        pushed,
        "  const copy = new Float32Array(frames)\n  copy.fill(1.0)\n  GFX_STREAM[3] = toF64(copy.length)\n  return frames\n"
      )
      fs.writeFileSync(path.join(mutant, "stream.ts"), grown)
      const refused = streamAllocs(mutant, grown, "stream.ll", "", streamEnd)
      check(
        `performance: an array made in gfxStreamPush ${end} is refused, by the name of the call`,
        grown !== source && refused.read && refused.outside.includes("nish_arena_grow"),
        refused.detail
      )
    }
  }

  // ---- std-panics: the ratchet on std/'s panic sites --------------------------------
  //
  // Every git-tracked `std/` module is compiled as a root with `--allow-panics
  // --emit-panics`, and the sites the report does not discharge are counted: not
  // `proven` (the prover removed the check), not `allowed` (a `noPanic` site the
  // caller's flag lets through), and not of kind `call` (the callee's own sites,
  // counted where they are), `oom` (allocation failure, which every program
  // shares) or `unchecked` (the `nish:unsafe` opt-in, counted by its own rule).
  // A site reached from more than one root is one site: they are keyed by
  // `module:line:col:kind`. `tests/std-panics.json` holds the count per module
  // and per kind, and the count may only fall: a rise fails and names the sites
  // of that module and kind, a module that gains its first site fails, and a
  // fall fails until the baseline is rewritten to it
  // (`node tests/run.js std-panics --update-std-panics`), so a fixed site cannot
  // be traded for a new one. Its `kept` list names the explicit `panic(...)`
  // sites that stay, by function, with the reason (`docs/LANGUAGE.md`, "Panics
  // the standard library keeps"); the explicit sites of every other function
  // are the ones still to fix, and both counts are pinned.
  //
  // Its `residual` list names, by module, function and kind, the sites of other
  // kinds that stay, with the reason and the docs/security record that gives it
  // (WP83 S5's cipher sites: an `array-length` the prover cannot bound, a
  // constant-time copy's first read, where an early return would be a branch).
  // In a module with an entry the counted sites must equal the entries, function
  // by function and kind by kind, so a site that moves to another function, or
  // one fixed without its entry going, fails; each record must exist and name
  // its function.
  //
  // A `panic` the report marks `"obligation": true` (WP96 S3) is a guard's own
  // check, in a caller contract's leading test or a window or fault guard's
  // branch. A call into a window or fault guard is a `window` or `fault` site
  // its caller must prove, and so is a call into a contract every call holds; a
  // caller that leaves the contract unproven reaches the `panic` through a plain
  // `call` site (src/analysis/panics.ts drops its `contract` site). Either way the panic
  // is counted once, here, and not in `modules`, `kept` or `toFix`: the
  // `obligations` map counts those by module and function, and is
  // compared exactly, as `residual` is: an obligation added or removed fails
  // until the file is rewritten, so every new contract shows in the diff.
  const UPDATE_STD_PANICS = process.argv.includes("--update-std-panics")
  /**
   * The baseline `--update-std-panics` writes: the new counts and obligations,
   * `residual` as it was, and `kept` less each function `explicitSites` (the
   * counted `panic` sites) no longer has a site in.
   */
  const rewrittenStdPanics = (baseline, total, explicit, modules, obligations, explicitSites) => ({
    ...baseline,
    total,
    explicit,
    modules,
    obligations,
    kept: baseline.kept.filter((k) => hasCountedPanic(k, explicitSites)),
    residual: baseline.residual ?? [],
  })
  /** Whether the `kept` entry `k` names a function with a site among `explicitSites`. */
  const hasCountedPanic = (k, explicitSites) =>
    explicitSites.some((site) => site.module === k.module && site.function === k.function)
  /**
   * The counted sites of `--emit-panics` reports, each `{functions}`: those
   * not proven, not allowed (bar `map-seed`) and not of kind `call`, `oom` or `unchecked`, keyed
   * by `module:line:col:kind` so a site several roots reach is one site, in
   * `sites`, or in `obligations` when the report marks it `"obligation": true`.
   */
  const stdPanicSites = (reports) => {
    const sites = new Map()
    const obligations = new Map()
    for (const report of reports) {
      for (const fn of report.functions) {
        for (const site of fn.panics) {
          // `map-seed` is allowed but counted: its exit stays (#2594), and the
          // count is the standard library's share of it.
          const allowed = site.allowed && site.kind !== "map-seed"
          if (site.proven || allowed || ["call", "oom", "unchecked"].includes(site.kind)) {
            continue
          }
          const key = `${fn.module}:${site.line}:${site.column}:${site.kind}`
          const into = site.obligation ? obligations : sites
          if (!into.has(key)) {
            into.set(key, { key, module: fn.module, function: fn.name, kind: site.kind })
          }
        }
      }
    }
    return { sites, obligations }
  }
  /** The `obligations` map of `sites`: module, then function, to its count, both sorted. */
  const obligationCounts = (sites) => {
    const out = {}
    for (const site of [...sites].sort(
      (a, b) => a.module.localeCompare(b.module) || a.function.localeCompare(b.function)
    )) {
      out[site.module] ??= {}
      out[site.module][site.function] = (out[site.module][site.function] ?? 0) + 1
    }
    return out
  }
  /** The differences between two `obligations` maps: one line per module and function whose counts differ. */
  const obligationMismatches = (got, want) => {
    const flat = (map) =>
      new Map(
        Object.entries(map).flatMap(([module, fns]) =>
          Object.entries(fns).map(([fn, n]) => [`${module} ${fn}`, n])
        )
      )
    const g = flat(got)
    const w = flat(want)
    return [...new Set([...g.keys(), ...w.keys()])]
      .sort()
      .filter((k) => (g.get(k) ?? 0) !== (w.get(k) ?? 0))
      .map((k) => `${k}: ${g.get(k) ?? 0} counted, ${w.get(k) ?? 0} listed as obligations`)
  }
  /**
   * The differences between the counted non-`panic` sites and the `residual`
   * entries, in each module that has an entry: one line per module, function
   * and kind whose counts differ.
   */
  const residualMismatches = (sites, residual) => {
    const key = (module, fn, kind) => `${module} ${fn} ${kind}`
    const owned = new Set(residual.map((r) => r.module))
    const got = new Map()
    for (const site of sites) {
      if (site.kind !== "panic" && owned.has(site.module)) {
        const k = key(site.module, site.function, site.kind)
        got.set(k, (got.get(k) ?? 0) + 1)
      }
    }
    const want = new Map()
    for (const r of residual) {
      for (const [kind, n] of Object.entries(r.sites)) {
        const k = key(r.module, r.function, kind)
        want.set(k, (want.get(k) ?? 0) + n)
      }
    }
    return [...new Set([...got.keys(), ...want.keys()])]
      .sort()
      .filter((k) => (got.get(k) ?? 0) !== (want.get(k) ?? 0))
      .map((k) => `${k}: ${got.get(k) ?? 0} counted, ${want.get(k) ?? 0} listed as residual`)
  }
  /**
   * How each module's counted sites differ from the per-module, per-kind
   * ceiling `want`: `rises` (a kind past its ceiling, naming the sites),
   * `fresh` (a module with no ceiling that has a site) and `falls` (a kind
   * below its ceiling), one line each. `sites` are `stdPanicSites` values.
   */
  const panicCountDrift = (want, sites) => {
    const counts = {}
    for (const site of sites) {
      counts[site.module] ??= {}
      counts[site.module][site.kind] = (counts[site.module][site.kind] ?? 0) + 1
    }
    const rises = []
    const fresh = []
    const falls = []
    for (const module of [...new Set([...Object.keys(want), ...Object.keys(counts)])].sort()) {
      const ceiling = want[module]
      const got = counts[module] ?? {}
      if (ceiling === undefined) {
        const named = sites.filter((site) => site.module === module).map((site) => `        ${site.key}`)
        fresh.push(
          `${module}: ${named.length} site(s), and std/ admits no new module with one:\n${named.join("\n")}`
        )
        continue
      }
      for (const kind of [...new Set([...Object.keys(ceiling), ...Object.keys(got)])].sort()) {
        const allowed = ceiling[kind] ?? 0
        const count = got[kind] ?? 0
        if (count > allowed) {
          const named = sites
            .filter((site) => site.module === module && site.kind === kind)
            .map((site) => `        ${site.key} (${site.function})`)
          rises.push(
            `${module} ${kind}: ${count}, the baseline allows ${allowed}; one of these is new:\n${named.join("\n")}`
          )
        } else if (count < allowed) {
          falls.push(`${module} ${kind}: ${count}, the baseline says ${allowed}`)
        }
      }
    }
    return { counts, rises, fresh, falls }
  }
  /**
   * The sites the `--emit-panics` report at `report` leaves open: not `oom`,
   * not `unchecked` and not `proven`, a `call` included, each keyed by
   * `module:line:col kind function` and its callee. Two builds of one program
   * compare by these keys (#2539).
   */
  const reportOpenSites = (report) => {
    const keys = new Set()
    for (const fn of JSON.parse(fs.readFileSync(report, "utf8")).functions) {
      for (const site of fn.panics) {
        if (site.kind !== "oom" && site.kind !== "unchecked" && site.proven !== true) {
          keys.add(
            `${fn.module}:${site.line}:${site.column} ${site.kind} ${fn.name}${site.callee === undefined ? "" : ` -> ${site.callee}`}`
          )
        }
      }
    }
    return keys
  }
  /** The keys of `closed` not in `open`, sorted: sites a `--link` build leaves open that the open-world build of the same program proves or never reaches. */
  const weakerUnderLink = (open, closed) => [...closed].filter((key) => !open.has(key)).sort()
  if (dealtHere("stdPanics")) {
    /** How many `.ts` files git tracks under each of `dirs`, as the tree-scanning scripts report it. */
    const trackedCounts = (dirs) =>
      dirs.map(
        (d) =>
          `${
            spawnSync("git", ["ls-files", "--", `${d}/*.ts`], { cwd: root, encoding: "utf8" })
              .stdout.split("\n")
              .filter((f) => f.endsWith(".ts")).length
          } ${d}/`
      )
    /** A copy of `dirs` under `build/<name>`, to plant in, and `script --root` run on it. */
    const scannedCopy = (script, name, dirs) => {
      const dir = path.join(buildDir, name)
      fs.rmSync(dir, { recursive: true, force: true })
      for (const d of dirs) {
        fs.cpSync(path.join(root, d), path.join(dir, d), { recursive: true })
      }
      const scanCopy = () =>
        spawnSync(process.execPath, [script, "--root", dir], { cwd: root, encoding: "utf8" })
      return { dir, scanCopy }
    }
    // ---- std-panics: no hand-made mask in std/crypto/ or std/net/tls/ -------------
    //
    // scripts/secret-masks.mjs (in `npm run lint`) refuses a mask made from a
    // sign bit or a negation there, unless ctSelect or ctEq hides it or the
    // script lists the line with why it is no mask on a secret. This runs it
    // on the tree, then on copies with one mask of each shape planted, and on
    // one whose listed line is gone: each must fail, or the check is no guard.
    {
      const secretMasks = path.join(root, "scripts", "secret-masks.mjs")
      const live = spawnSync(process.execPath, [secretMasks], { cwd: root, encoding: "utf8" })
      const tracked = trackedCounts(["std/crypto", "std/net/tls"])
      check(
        "std-panics: scripts/secret-masks.mjs passes the tree, with no hand-made mask in std/crypto/ or std/net/tls/",
        live.status === 0 &&
          live.stdout.includes(`no hand-made mask in ${tracked.join(", ")} files`) &&
          !tracked.some((t) => t.startsWith("0 ")),
        shown(live)
      )
      const { dir, scanCopy } = scannedCopy(secretMasks, "secret_masks", ["std/crypto", "std/net/tls"])
      const same = scanCopy()
      const changed = (file, edit) => {
        const at = path.join(dir, file)
        const before = fs.readFileSync(at, "utf8")
        fs.writeFileSync(at, edit(before))
        const run = scanCopy()
        fs.writeFileSync(at, before)
        return run
      }
      const planted = [
        ["std/net/tls/record.ts", "(b: i32, x: i32): i32 => x & ((0 - b) >>\n    31)"],
        ["std/crypto/x25519.ts", "(b: u64, x: u64): u64 => x & (toU64(0) - b)"],
        ["std/crypto/mlkem.ts", "(b: u32, x: u32): u32 => x & ((b >>> 31) - 1)"],
        ["std/crypto/mlkem.ts", "(b: u32, x: u32): u32 => x & ((b & 1) - 1)"],
        ["std/crypto/mlkem.ts", "(b: u32, x: u32): u32 => x & (~b + 1)"],
        ["std/crypto/mlkem.ts", "(b: i32, x: i32): i32 => x & -b"],
        ["std/crypto/mlkem.ts", "(b: i32, x: i32): i32 => x & (b >> 0x1f)"],
        [
          "std/crypto/mlkem.ts",
          "(b: i32, x: i32): i32 => {\n  let m: i32 = b\n  m >>= 31\n  return x & m\n}",
        ],
        ["std/crypto/mlkem.ts", "(b: i32, x: i32): i32 => x & (b >> 0b11111)"],
        ["std/crypto/mlkem.ts", "(b: u32, x: u32): u32 => x & (1 + ~b)"],
        ["std/crypto/mlkem.ts", "(b: i32, x: i32): i32 => x & - b"],
        ["std/crypto/mlkem.ts", "(b: u32, x: u32): u32 => x & wrappingSub(toU32(0), b)"],
        ["std/crypto/mlkem.ts", "(v: i32): i32 => -v"],
        ["std/crypto/mlkem.ts", "(v: u32): i32 => -toI32(v)"],
        ["std/crypto/mlkem.ts", "(b: i32, x: i32): i32 => x & ((26 - b) >> 8)"],
        // The zero and the 31 may be a const of the file, under any name.
        ["std/crypto/mlkem.ts", "(b: u32, x: u32): u32 => x & (none - b)\nconst none: u32 = toU32(0)"],
        ["std/crypto/mlkem.ts", "(b: i32, x: i32): i32 => x & (b >> last)\nconst last: i32 = 31"],
        // ctSelect sees it only after it was applied, so the optimizer saw it first.
        ["std/crypto/mlkem.ts", "(b: u32, x: u32): u32 => ctSelect(x & (toU32(0) - b), 1, 0)"],
        ["std/crypto/mlkem.ts", "(b: u32, x: u32): u32 => ctSelect((toU32(0) - b) >> 5, x, 0)"],
        ["std/crypto/mlkem.ts", "(b: u32, x: u32): u32 => ctSelect((toU32(0) - b) + x, x, 0)"],
        // Two uses of a const mask, one of them in the open.
        [
          "std/crypto/mlkem.ts",
          "(b: u32, x: u32): u32 => {\n  const m: u32 = toU32(0) - b\n  return ctSelect(m, x, 0) ^ (x & m)\n}",
        ],
        // A line `known` lists for another function is not listed for this one.
        [
          "std/crypto/rsa.ts",
          "(v: u64): u64 => {\n  let carry: u64 = 0\n  carry = v >> 31\n  return carry\n}",
        ],
      ].map(([file, fn]) => ({
        file,
        run: changed(file, (text) => `${text}\nexport const plantedMask = ${fn}\n`),
      }))
      const hidden = changed(
        "std/crypto/mlkem.ts",
        (text) =>
          `${text}\nexport const plantedMask = (b: u32, x: u32): u32 => {\n  const m: u32 = toU32(0) - b\n  return ctSelect(m, x, 0) + ctSelect(toU32(0) - b, x, 0)\n}\n`
      )
      check(
        "std-panics: scripts/secret-masks.mjs --root passes a mask that only ctSelect sees, in place or through a const",
        hidden.status === 0,
        shown(hidden)
      )
      check(
        "std-panics: scripts/secret-masks.mjs --root fails on each shape of mask planted in std/net/tls/ or std/crypto/, and passes the unplanted copy",
        same.status === 0 && planted.every(({ file, run }) => run.status === 1 && run.stderr.includes(file)),
        [same, ...planted.map((p) => p.run)].map(shown).join("\n")
      )
      const stale = changed("std/crypto/rsa.ts", (text) =>
        text.replace("carry = v >> 31", "carry = v / 2147483648")
      )
      check(
        "std-panics: scripts/secret-masks.mjs refuses a listed line that is gone from the source",
        stale.status === 1 && stale.stderr.includes("no longer in the source"),
        shown(stale)
      )
    }
    // ---- std-panics: no cast wrap in std/, src/ or examples/ ----------------------
    //
    // CLAUDE.md's "A wrap is spelled, never cast": scripts/wrap-casts.mjs (in
    // `npm run lint`) finds each `toI32(...)` with a `toU32(...)` operand of
    // `+`, `-` or `*` (and the `toI64`/`toU64` form) in every std/, src/ and
    // examples/ file and fails on any, with no baseline: WP91 took every file
    // to none. This runs the script on the tree, then on copies with one cast
    // planted in std/compress/deflate.ts, src/ or examples/: each copy must
    // fail, by the script's exit status, or the check is no guard. A baseline
    // file, or an `--update` that writes one, must not come back.
    {
      const wrapCasts = path.join(root, "scripts", "wrap-casts.mjs")
      const live = spawnSync(process.execPath, [wrapCasts], { cwd: root, encoding: "utf8" })
      // The live run lists the tree with git, which no planted copy exercises: the count it reports per
      // directory must match git's own, so a listing that found nothing cannot pass the tree.
      const tracked = trackedCounts(["std", "src", "examples"])
      check(
        "std-panics: scripts/wrap-casts.mjs passes the tree, with no cast wrap in std/, src/ or examples/",
        live.status === 0 &&
          live.stdout.includes(`no cast wrap in ${tracked.join(", ")} files`) &&
          !tracked.some((t) => t.startsWith("0 ")),
        shown(live)
      )
      const update = spawnSync(process.execPath, [wrapCasts, "--update"], { cwd: root, encoding: "utf8" })
      check(
        "std-panics: scripts/wrap-casts.mjs refuses the count-lowering flag it dropped, and no count file sits beside it",
        update.status === 2 && !fs.existsSync(path.join(root, "scripts", "wrap-casts.txt")),
        shown(update)
      )
      // One copy of the scanned tree under build/; each cast is planted in it, scanned and taken out again.
      const { dir, scanCopy } = scannedCopy(wrapCasts, "wrap_casts", ["std", "src", "examples"])
      const same = scanCopy()
      const plantedIn = [
        "std/compress/deflate.ts",
        "src/wrap-casts-planted.ts",
        "examples/wrap-casts-planted.ts",
      ]
      const planted = plantedIn.map((file) => {
        const at = path.join(dir, file)
        const before = fs.existsSync(at) ? fs.readFileSync(at) : undefined
        fs.appendFileSync(
          at,
          "\nexport const plantedWrap = (a: u32, b: u32): i32 =>\n  toI32(toU32(a) +\n    toU32(b))\n"
        )
        const run = scanCopy()
        if (before === undefined) {
          fs.rmSync(at)
        } else {
          fs.writeFileSync(at, before)
        }
        return run
      })
      check(
        "std-panics: scripts/wrap-casts.mjs --root fails on a cast wrap planted in std/compress/deflate.ts, src/ or examples/, and passes the unplanted copy",
        same.status === 0 && planted.every((r, at) => r.status === 1 && r.stderr.includes(plantedIn[at])),
        [same, ...planted].map(shown).join("\n")
      )
    }
    // ---- std-panics: no unlisted `number` in std/ or src/ -------------------------
    //
    // scripts/bare-number.mjs (in `npm run lint`) refuses a `number` type in
    // src/, one in std/ its `kept` list does not name, and a listed one that
    // is gone. This runs it on the tree, then on a copy with one of each
    // planted: it must fail and name all three.
    {
      const bareNumber = path.join(root, "scripts", "bare-number.mjs")
      const live = spawnSync(process.execPath, [bareNumber], { cwd: root, encoding: "utf8" })
      const tracked = trackedCounts(["std", "src"])
      check(
        "std-panics: scripts/bare-number.mjs passes the tree, with no unlisted `number` in std/ or src/",
        live.status === 0 &&
          live.stdout.includes(`in ${tracked.join(", ")} files`) &&
          !tracked.some((t) => t.startsWith("0 ")),
        shown(live)
      )
      const { dir, scanCopy } = scannedCopy(bareNumber, "bare_number", ["std", "src"])
      const plant = (file, edit) => {
        const at = path.join(dir, file)
        fs.writeFileSync(at, edit(fs.readFileSync(at, "utf8")))
      }
      // The word where it is no type, then one of each refusal: a run reports them all.
      plant("src/syntax/lexer.ts", (s) => `${s}\n// a number: number\nexport const kind = ": number"\n`)
      const same = scanCopy()
      plant("src/syntax/lexer.ts", (s) => `${s}\nexport const planted = (n: number): i32 => 0\n`)
      plant("std/array.ts", (s) => `${s}\nexport const planted = (): number => 0\n`)
      plant("std/map.ts", (s) => s.replace("_n: number", "_n: i32"))
      const refused = scanCopy()
      check(
        "std-panics: scripts/bare-number.mjs --root fails on a `number` planted in src/ or unlisted in std/ and on a listed one that is gone, and passes a comment or a string",
        same.status === 0 &&
          refused.status === 1 &&
          /^ {2}src\/syntax\/lexer\.ts:\d+: planted\.n$/m.test(refused.stderr) &&
          /^ {2}std\/array\.ts:\d+: planted$/m.test(refused.stderr) &&
          /^ {2}std\/map\.ts reserve\._n$/m.test(refused.stderr),
        [same, refused].map(shown).join("\n")
      )
      fs.rmSync(path.join(dir, "src"), { recursive: true })
      const partial = scanCopy()
      check(
        "std-panics: scripts/bare-number.mjs --root refuses a copy with no src/, rather than passing it unread",
        partial.status === 2 && partial.stderr.includes("has no src/ directory"),
        shown(partial)
      )
    }
    const baselineName = "tests/std-panics.json"
    const baselineFile = path.join(root, baselineName)
    const rewrite = "node tests/run.js std-panics --update-std-panics"
    const modules = execFileSync("git", ["ls-files", "--", "std/*.ts", "std/**/*.ts"], {
      cwd: root,
      encoding: "utf8",
    })
      .split("\n")
      .filter((f) => f.endsWith(".ts") && !f.endsWith(".d.ts") && fs.existsSync(path.join(root, f)))
    const sweepDir = path.join(buildDir, "std_panics")
    fs.rmSync(sweepDir, { recursive: true, force: true })
    const runs = await pool(modules, defaultJobs(), async (module, at) => {
      const out = path.join(sweepDir, String(at))
      fs.mkdirSync(out, { recursive: true })
      // --allow-panics: the sweep counts sites, so it must build the module that has them.
      // A wasm-only module (a twin, or a host module) is built for wasm32, and a
      // Windows twin for Windows, the one target that reaches it, and always
      // through an importer.
      const target = stdTargetArgs(module)
      const compile = (entry) =>
        spawnAsync(
          NISH,
          withAllowPanics(NISH, [
            entry,
            ...target,
            "--emit-panics",
            path.join(out, "panics.json"),
            "-o",
            `${out}/`,
            "--json",
          ]),
          { cwd: root, encoding: "utf8" }
        )
      if (stdTargetOnly(module) || STD_IDENTITY_MODULES.includes(module)) {
        return compile(stdImporter(module, path.join(out, "importer.ts")))
      }
      const direct = await compile(module)
      // A module whose exports name a handle class (NL2827 for wasm32) or hold a
      // function reference (NL2733) cannot be the entry; a program that imports its
      // exports reports the module's own sites.
      return refusedOnlyAsRoot(direct) ? compile(stdImporter(module, path.join(out, "importer.ts"))) : direct
    })
    const unreported = []
    const reports = []
    for (const [at, module] of modules.entries()) {
      const report = path.join(sweepDir, String(at), "panics.json")
      if (runs[at].status !== 0 || !fs.existsSync(report)) {
        unreported.push(`${module}: exit ${runs[at].status}\n${runs[at].stderr}${runs[at].stdout}`)
        continue
      }
      reports.push(JSON.parse(fs.readFileSync(report, "utf8")))
    }
    const { sites, obligations: obligationSites } = stdPanicSites(reports)
    const obligations = obligationCounts(obligationSites.values())
    check(
      `std-panics: each of the ${modules.length} git-tracked std/ modules compiles as a root (one whose exports name a handle class, through a program that imports them) and reports its panic sites`,
      modules.length > 0 && unreported.length === 0,
      unreported.join("\n")
    )
    const { counts } = panicCountDrift({}, [...sites.values()])
    const baseline = fs.existsSync(baselineFile)
      ? JSON.parse(fs.readFileSync(baselineFile, "utf8"))
      : { about: "", total: 0, explicit: { kept: 0, toFix: 0 }, modules: {}, obligations: {}, kept: [] }
    const keptOf = (site) =>
      site.kind === "panic" &&
      baseline.kept.some((k) => k.module === site.module && k.function === site.function)
    const explicitSites = [...sites.values()].filter((site) => site.kind === "panic")
    const explicit = {
      kept: explicitSites.filter(keptOf).length,
      toFix: explicitSites.filter((site) => !keptOf(site)).length,
    }
    const sorted = (object) =>
      Object.fromEntries(Object.entries(object).sort(([a], [b]) => a.localeCompare(b)))
    if (UPDATE_STD_PANICS && unreported.length === 0) {
      const modulesOut = {}
      for (const module of Object.keys(counts).sort()) {
        modulesOut[module] = sorted(counts[module])
      }
      const next = rewrittenStdPanics(baseline, sites.size, explicit, modulesOut, obligations, explicitSites)
      fs.writeFileSync(baselineFile, `${JSON.stringify(next, null, 2)}\n`)
      console.log(`std-panics: rewrote ${baselineName} (${sites.size} sites)`)
      Object.assign(baseline, next)
    }
    const kinds = {}
    for (const site of sites.values()) {
      kinds[site.kind] = (kinds[site.kind] ?? 0) + 1
    }
    const perKind = Object.entries(kinds)
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([kind, n]) => `${kind} ${n}`)
      .join(", ")
    const { rises, fresh, falls } = panicCountDrift(baseline.modules, [...sites.values()])
    check(
      `std-panics: no std/ module has more panic sites of a kind than ${baselineName} allows (${sites.size} today: ${perKind})`,
      unreported.length === 0 && rises.length === 0,
      `${rises.join("\n")}\nProve the new site away, or return a Result where the failure is real (docs/LANGUAGE.md, "Panics the standard library keeps").`
    )
    check(
      "std-panics: no std/ module gains its first panic site",
      unreported.length === 0 && fresh.length === 0,
      fresh.join("\n")
    )
    // fetch's read and write windows and `FetchPool`'s probe are refused by
    // guards no caller reaches (docs/security/fetch.md, "Untested"): each guard
    // is what proves the slice after it, so removing one leaves an unproven site
    // in its function, which this names.
    const fetchWindowFunctions = ["FetchPool.take", "httpClientReadRawAsync", "httpClientWriteRawAsync"]
    const fetchWindows = reports
      .flatMap((report) => report.functions)
      .filter((fn) => fn.module === "std/net/fetch.ts" && fetchWindowFunctions.includes(fn.name))
    const fetchWindowGaps = fetchWindows.flatMap((fn) =>
      fn.panics
        .filter((site) => ["index", "slice", "overflow"].includes(site.kind) && !site.proven)
        .map(
          (site) => `${fn.name}: ${site.kind} at std/net/fetch.ts:${site.line}:${site.column} is not proven`
        )
    )
    check(
      `std-panics: fetch's read and write window guards and FetchPool's probe guard prove every slice in ${fetchWindowFunctions.join(", ")}`,
      fetchWindowFunctions.every((name) =>
        fetchWindows.some((fn) => fn.name === name && fn.panics.some((site) => site.kind === "slice"))
      ) && fetchWindowGaps.length === 0,
      fetchWindowGaps.length > 0
        ? fetchWindowGaps.join("\n")
        : `a function of ${fetchWindowFunctions.join(", ")} is missing from std/net/fetch.ts's report, or has no slice site`
    )
    check(
      `std-panics: ${baselineName} is lowered wherever a count fell`,
      unreported.length === 0 && falls.length === 0,
      `${falls.join("\n")}\nA site removed is progress; write the baseline down to it with: ${rewrite}`
    )
    const keptGone = baseline.kept.filter((k) => !hasCountedPanic(k, explicitSites))
    check(
      `std-panics: every kept panic in ${baselineName} (${baseline.kept.length} functions) still has its site, and says why`,
      unreported.length === 0 &&
        keptGone.length === 0 &&
        baseline.kept.every((k) => typeof k.reason === "string" && k.reason.length > 0),
      [
        ...keptGone.map(
          (k) => `${k.module} ${k.function}: no explicit panic left; take it off the kept list`
        ),
        ...baseline.kept.filter((k) => !k.reason).map((k) => `${k.module} ${k.function}: no reason`),
      ].join("\n")
    )
    const residual = baseline.residual ?? []
    const residualModules = [...new Set(residual.map((r) => r.module))]
    const mismatches = residualMismatches(sites.values(), residual)
    check(
      "std-panics: in every module with a residual entry, the counted sites are its entries, by function and kind",
      unreported.length === 0 && mismatches.length === 0,
      `${residual.length} entries in ${residualModules.length} modules\n${mismatches.join("\n")}\nA site fixed takes its entry off; a site left gets one, with its reason and record.`
    )
    // The comparison itself fails both ways: on a site its entries do not list
    // (one fabricated extra site in the first entry's function), and on an entry
    // that lists one site more than the code has (the first entry's first kind
    // counted one too high). With no entry left (S7b cleared std/crypto/aes.ts,
    // the last module that had one), the entries are made up from the counted
    // sites of the first module with a site of another kind than panic, so the
    // comparison is still run both ways.
    const fixtureModule = [...sites.values()].find((site) => site.kind !== "panic")?.module
    const fixtureSites = {}
    for (const site of sites.values()) {
      if (site.kind !== "panic" && site.module === fixtureModule) {
        fixtureSites[site.function] ??= {}
        fixtureSites[site.function][site.kind] = (fixtureSites[site.function][site.kind] ?? 0) + 1
      }
    }
    const entries =
      residual.length > 0
        ? residual
        : Object.entries(fixtureSites).map(([fn, siteKinds]) => ({
            module: fixtureModule,
            function: fn,
            sites: siteKinds,
          }))
    const extra =
      entries.length > 0 ? { module: entries[0].module, function: entries[0].function, kind: "index" } : null
    check(
      "std-panics: the residual comparison fails on one site its entries do not list",
      extra !== null &&
        residualMismatches(sites.values(), entries).length === 0 &&
        residualMismatches([...sites.values(), extra], entries).length === 1,
      "residualMismatches did not report a fabricated extra site"
    )
    const [overKind, overCount] = Object.entries(entries[0]?.sites ?? {})[0] ?? []
    const overListed =
      overKind === undefined
        ? null
        : [{ ...entries[0], sites: { ...entries[0].sites, [overKind]: overCount + 1 } }, ...entries.slice(1)]
    check(
      "std-panics: the residual comparison fails on an entry that lists one site more than the code has",
      overListed !== null && residualMismatches(sites.values(), overListed).length === 1,
      "residualMismatches did not report a fabricated over-listed entry"
    )
    // Each record read once, however many entries cite it; null when missing.
    const recordText = new Map()
    const readRecord = (record) => {
      if (!recordText.has(record)) {
        const file = path.join(root, record)
        recordText.set(record, fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null)
      }
      return recordText.get(record)
    }
    // A record names a residual function only as a backticked name in a table
    // row, so a short name such as `chacha20` that appears elsewhere in the
    // file does not count once its row is gone.
    const namesInRow = (text, fn) =>
      text !== null && text.split("\n").some((line) => line.startsWith("|") && line.includes(`\`${fn}\``))
    const badRecords = residual.filter(
      (r) =>
        typeof r.reason !== "string" ||
        r.reason.length === 0 ||
        !r.record?.startsWith("docs/security/") ||
        !namesInRow(readRecord(r.record), r.function)
    )
    check(
      "std-panics: every residual entry says why, and its docs/security record exists and names its function",
      badRecords.length === 0,
      badRecords
        .map((r) => `${r.module} ${r.function}: no reason, or ${r.record} is missing or does not name it`)
        .join("\n")
    )
    const wantObligations = baseline.obligations ?? {}
    const obligationDiff = obligationMismatches(obligations, wantObligations)
    check(
      `std-panics: the obligations in ${baselineName} are the guard panics the reports mark, by module and function (${obligationSites.size} today)`,
      unreported.length === 0 && obligationDiff.length === 0,
      `${obligationDiff.join("\n")}\nA contract added or removed moves its guard's panic here; rewrite the file with: ${rewrite}`
    )
    // The comparison fails both ways, as residual's does: on an obligation the
    // file does not list, and on a listed count higher than the reports have.
    check(
      "std-panics: the obligations comparison fails on one obligation the file does not list, and on one it lists too many",
      obligationMismatches({ m: { f: 1 } }, { m: { f: 1 } }).length === 0 &&
        obligationMismatches({ m: { f: 1, g: 1 } }, { m: { f: 1 } }).length === 1 &&
        obligationMismatches({ m: { f: 1 } }, { m: { f: 2 } }).length === 1,
      "obligationMismatches did not report an unlisted or over-listed obligation"
    )
    // A planted module, compiled as the sweep compiles a std/ module: a caller
    // contract's, a window guard's and a fault guard's panic are obligations, and a panic
    // after the function's first statement is counted as any panic is.
    const plantedDir = path.join(sweepDir, "planted")
    fs.mkdirSync(path.join(plantedDir, "std"), { recursive: true })
    const plantedModule = path.join(plantedDir, "std", "planted.ts")
    fs.writeFileSync(
      plantedModule,
      [
        "export const span = (xs: i32[], start: i32, end: i32): i32 => {",
        "  if (start < 0 || end < start || end > toI32(xs.length)) {",
        '    panic("span: the range is outside the array")',
        "  }",
        "  return end - start",
        "}",
        "export const window = (b: readonly u8[], off: i32, len: i32): void => {",
        "  const size: i32 = toI32(b.length)",
        "  if (off < 0 || len < 0 || off > size || len > size - off) {",
        '    panic("window: outside the bytes")',
        "  }",
        "}",
        "const sizeFault = (n: i32): string => {",
        "  if (n < 0) {",
        '    return "size: negative"',
        "  }",
        '  return ""',
        "}",
        "export const checkSize = (n: i32): void => {",
        "  const fault: string = sizeFault(n)",
        "  if (fault.length > 0) {",
        "    panic(fault)",
        "  }",
        "}",
        "export const pick = (xs: i32[]): i32 => {",
        "  const n = toI32(xs.length)",
        "  if (n === 0) {",
        '    panic("pick: empty")',
        "  }",
        "  return n",
        "}",
        "",
      ].join("\n")
    )
    const plantedReport = path.join(plantedDir, "panics.json")
    const planted = spawnNish(["std/planted.ts", "--emit-panics", plantedReport, "-o", `${plantedDir}/`], {
      cwd: plantedDir,
      encoding: "utf8",
    })
    const plantedSites =
      planted.status === 0 && fs.existsSync(plantedReport)
        ? stdPanicSites([JSON.parse(fs.readFileSync(plantedReport, "utf8"))])
        : null
    const plantedFns = (map) =>
      [...(map?.values() ?? [])].map((site) => `${site.function} ${site.kind}`).sort()
    check(
      `std-panics: a planted caller contract's, window guard's and fault guard's panic land in obligations, and a plain panic in the counts`,
      JSON.stringify(plantedFns(plantedSites?.obligations)) ===
        JSON.stringify(["checkSize panic", "span panic", "window panic"]) &&
        JSON.stringify(plantedFns(plantedSites?.sites)) === JSON.stringify(["pick panic"]),
      `exit ${planted.status}\n${planted.stderr}\nobligations: ${plantedFns(plantedSites?.obligations)}\ncounted: ${plantedFns(plantedSites?.sites)}`
    )
    // A literal baseline: `f` keeps a counted panic, `g` has none left, and the
    // old obligations differ from the measured ones the rewrite must take.
    const keptF = { module: "std/a.ts", function: "f", reason: "a caller contract" }
    const keptG = { module: "std/a.ts", function: "g", reason: "a caller contract" }
    const residualA = [
      { module: "std/a.ts", function: "h", kind: "array-length", record: "docs/security/a.md" },
    ]
    const rewriteMeasured = { "std/a.ts": { span: 1 } }
    const rewrittenLiteral = rewrittenStdPanics(
      { kept: [keptF, keptG], residual: residualA, obligations: { "std/a.ts": { gone: 2 } } },
      1,
      { kept: 1, toFix: 0 },
      { "std/a.ts": { panic: 1 } },
      rewriteMeasured,
      [{ module: "std/a.ts", function: "f", kind: "panic" }]
    )
    check(
      "std-panics: --update-std-panics keeps the residual list and every kept entry with a counted panic, drops one with none, and takes the measured obligations",
      JSON.stringify(rewrittenLiteral.kept) === JSON.stringify([keptF]) &&
        JSON.stringify(rewrittenLiteral.residual) === JSON.stringify(residualA) &&
        JSON.stringify(rewrittenLiteral.obligations) === JSON.stringify({ "std/a.ts": { span: 1 } }),
      JSON.stringify(rewrittenLiteral)
    )
    check(
      `std-panics: ${baselineName} counts ${explicit.kept} kept explicit panics and ${explicit.toFix} still to fix`,
      unreported.length === 0 &&
        baseline.explicit.kept === explicit.kept &&
        baseline.explicit.toFix === explicit.toFix &&
        baseline.total === sites.size,
      `the baseline says ${baseline.explicit.kept} kept, ${baseline.explicit.toFix} to fix and ${baseline.total} in all; rewrite it with: ${rewrite}`
    )

    // ---- std-panics: the same modules under a closed-world link -------------------
    //
    // A `--link` build is closed-world (src/checker/visibility.ts): an export takes its
    // entry facts from its call sites, and one no call reaches is entered as an
    // open-world root (#2539). A downstream program links, so the counts above,
    // taken from open-world builds, are not what it sees (amritk/vector reported
    // std/crypto/chacha20poly1305.ts sites that the open-world counts had at 0).
    // A std/ module cannot be the entry of a link, so each one is imported by a
    // generated program that names every value it exports and whose `main` does
    // nothing; that program is built with `--link` and without it. The linked
    // build's counted sites (as above, std/ modules only, a module path the
    // report gives absolute made relative) are held to their own ceiling,
    // `closedWorld` in tests/std-panics.json, with the same rise, first-site and
    // fall checks; `--update-std-panics` rewrites it. Each module's linked build
    // must also leave open no site its open-world build proves, compared as
    // #2539's closed-world check compares its two programs. A module no program
    // can import and link (no value export, a builtin module, a foreign library
    // the runner lacks) is listed in `closedWorld.unmeasured` with the reason,
    // and that list must match what fails.
    {
      const closedWorld = baseline.closedWorld ?? { note: [], total: 0, modules: {}, unmeasured: [] }
      const unmeasured = new Map(closedWorld.unmeasured.map((u) => [u.module, u.reason]))
      const closedDir = path.join(sweepDir, "closed")
      fs.mkdirSync(closedDir, { recursive: true })
      const wrappers = modules.map((module, at) => {
        const names = stdValueExports(module)
        const main =
          names.length === 0
            ? path.join(closedDir, `${at}.ts`)
            : stdImporter(module, path.join(closedDir, `${at}.ts`))
        return { module, at, main, names }
      })
      const builds = wrappers.flatMap((w) => ["open", "closed"].map((mode) => ({ ...w, mode })))
      const built = await pool(builds, defaultJobs(), ({ module, at, main, mode, names }) => {
        if (names.length === 0) {
          return Promise.resolve({ status: "no value export", stdout: "", stderr: "" })
        }
        // A Windows twin is never linked here: a link needs mingw-w64, which
        // only the windows section's runner has, so it is in
        // `closedWorld.unmeasured` and the windows section links its importers.
        if (mode === "closed" && module.endsWith(STD_WINDOWS_TWIN_SUFFIX)) {
          return Promise.resolve({
            status: "a Windows twin, linked only by the windows section",
            stdout: "",
            stderr: "",
          })
        }
        // Nor is a macOS twin, on any host: only the macos-keychain job links one.
        if (mode === "closed" && module.endsWith(STD_DARWIN_TWIN_SUFFIX)) {
          return Promise.resolve({
            status: "a macOS twin, linked only by the keychain-roots section",
            stdout: "",
            stderr: "",
          })
        }
        const out = path.join(closedDir, `${at}-${mode}`)
        // A wasm-only module links for wasm32, the one target that reaches it.
        const link = mode === "closed" ? ["--link", path.join(out, "exe")] : []
        const target = stdTargetArgs(module)
        // --allow-panics: the sweep counts sites, so it must build the module that has them
        return spawnAsync(
          NISH,
          withAllowPanics(NISH, [
            main,
            ...target,
            "--emit-panics",
            `${out}.panics.json`,
            "-o",
            `${out}/`,
            ...link,
          ]),
          {
            cwd: root,
            encoding: "utf8",
            timeout: 600_000,
          }
        )
      })
      const reportOf = (w, mode) => path.join(closedDir, `${w.at}-${mode}.panics.json`)
      const measured = (w) =>
        ["open", "closed"].every(
          (mode) =>
            built[builds.findIndex((b) => b.at === w.at && b.mode === mode)].status === 0 &&
            fs.existsSync(reportOf(w, mode))
        )
      const failedUnlisted = wrappers
        .filter((w) => !measured(w) && !unmeasured.has(w.module))
        .map((w) => {
          const modeRuns = ["open", "closed"].map(
            (mode) => built[builds.findIndex((b) => b.at === w.at && b.mode === mode)]
          )
          return `${w.module}: ${modeRuns.map((r) => `exit ${r.status}`).join(", ")}\n${modeRuns.map((r) => `${r.stderr}${r.stdout}`).join("")}`
        })
      const listedMeasured = wrappers
        .filter((w) => measured(w) && unmeasured.has(w.module))
        .map((w) => w.module)
      const listedGone = [...unmeasured.keys()].filter((module) => !modules.includes(module))
      const unreasoned = closedWorld.unmeasured
        .filter((u) => typeof u.reason !== "string" || u.reason.length === 0)
        .map((u) => u.module)
      check(
        `std-panics: every std/ module builds under --link from a program that imports its exports, but the ${unmeasured.size} modules ${baselineName} lists as unmeasured, each with a reason`,
        failedUnlisted.length === 0 &&
          listedMeasured.length === 0 &&
          listedGone.length === 0 &&
          unreasoned.length === 0,
        [
          ...failedUnlisted,
          ...listedMeasured.map((m) => `${m}: builds under --link now; take it off closedWorld.unmeasured`),
          ...listedGone.map((m) => `${m}: not a git-tracked std/ module; take it off closedWorld.unmeasured`),
          ...unreasoned.map((m) => `${m}: unmeasured with no reason`),
        ].join("\n")
      )
      const relative = (report) => ({
        functions: report.functions.map((fn) => ({
          ...fn,
          module: path.relative(root, path.resolve(root, fn.module)),
        })),
      })
      const linked = wrappers.filter(measured)
      const closedSites = [
        ...stdPanicSites(
          linked.map((w) => relative(JSON.parse(fs.readFileSync(reportOf(w, "closed"), "utf8"))))
        ).sites.values(),
      ].filter((site) => site.module.startsWith("std/"))
      const complete = failedUnlisted.length === 0
      if (UPDATE_STD_PANICS && complete) {
        const { counts: closedCounts } = panicCountDrift({}, closedSites)
        const modulesOut = {}
        for (const module of Object.keys(closedCounts).sort()) {
          modulesOut[module] = sorted(closedCounts[module])
        }
        closedWorld.total = closedSites.length
        closedWorld.modules = modulesOut
        baseline.closedWorld = closedWorld
        fs.writeFileSync(baselineFile, `${JSON.stringify(baseline, null, 2)}\n`)
        console.log(`std-panics: rewrote ${baselineName}'s closedWorld (${closedSites.length} sites)`)
      }
      const drift = panicCountDrift(closedWorld.modules, closedSites)
      check(
        `std-panics: under --link, no std/ module has more panic sites of a kind than ${baselineName}'s closedWorld allows (${closedSites.length} today)`,
        complete && drift.rises.length === 0,
        `${drift.rises.join("\n")}\nA site open only in a linked build is one a downstream program sees; prove it away.`
      )
      check(
        "std-panics: under --link, no std/ module gains its first panic site",
        complete && drift.fresh.length === 0,
        drift.fresh.join("\n")
      )
      check(
        `std-panics: ${baselineName}'s closedWorld is lowered wherever a count fell, and its total is the count`,
        complete && drift.falls.length === 0 && closedWorld.total === closedSites.length,
        `${drift.falls.join("\n")}\ntotal ${closedWorld.total}, counted ${closedSites.length}; rewrite it with: ${rewrite}`
      )
      // The drift fails each way on the measured counts: one fabricated site
      // more in a module that has one, one in a module that has none, and a
      // ceiling one higher than the code has.
      const { counts: measuredCounts } = panicCountDrift({}, closedSites)
      const first = closedSites[0]
      const overCeiling =
        first === undefined
          ? null
          : {
              ...measuredCounts,
              [first.module]: {
                ...measuredCounts[first.module],
                [first.kind]: measuredCounts[first.module][first.kind] + 1,
              },
            }
      const fabricated = (module) => ({
        key: `${module}:1:1:index`,
        module,
        function: "fabricated",
        kind: first?.kind ?? "index",
      })
      const exact = panicCountDrift(measuredCounts, closedSites)
      const extraDrift =
        first === undefined
          ? null
          : panicCountDrift(measuredCounts, [...closedSites, fabricated(first.module)])
      const newModule = panicCountDrift(measuredCounts, [...closedSites, fabricated("std/fabricated.ts")])
      const over = overCeiling === null ? null : panicCountDrift(overCeiling, closedSites)
      check(
        "std-panics: the closed-world count fails on one fabricated extra site, on a first site in a module, and on a ceiling one higher than the code has",
        exact.rises.length + exact.fresh.length + exact.falls.length === 0 &&
          extraDrift?.rises.length === 1 &&
          newModule.fresh.length === 1 &&
          over?.falls.length === 1,
        "panicCountDrift did not report a fabricated rise, first site or over-listed ceiling"
      )
      const weaker = linked.flatMap((w) =>
        weakerUnderLink(reportOpenSites(reportOf(w, "open")), reportOpenSites(reportOf(w, "closed"))).map(
          (key) => `${w.module}: ${key}`
        )
      )
      check(
        `std-panics: no std/ module's --link build leaves open a site the open-world build of the same program proves (${linked.length} modules)`,
        complete && weaker.length === 0,
        weaker.map((s) => `open under --link, proven open-world: ${s}`).join("\n")
      )
      // The comparison fails on one site open under --link alone: the first
      // linked module's open-world sites, less one.
      const sample = linked.map((w) => reportOpenSites(reportOf(w, "closed"))).find((keys) => keys.size > 0)
      const dropped = sample === undefined ? null : new Set([...sample].slice(1))
      check(
        "std-panics: the closed-world comparison fails on a site open under --link that the open-world build proves",
        dropped !== null &&
          weakerUnderLink(sample, sample).length === 0 &&
          weakerUnderLink(dropped, sample).length === 1,
        "weakerUnderLink did not report a site missing from the open-world build"
      )
    }
  }

  // ---- downstream-report: a downstream program's --emit-panics report -------------------
  //
  // tests/downstream-report/main.ts uses std the way amritk/vector's src/main.ts
  // does (cli-args, json, text, bytes, array, sha256) and calls each export
  // NL2458 once refused (adler32, adler32Range, crc32, hkdfExtractSha256,
  // hkdfExpandSha256, base64Encode, deflateCompress, deflateDecompress),
  // checking each answer. It is built under the default rule with
  // `--emit-panics --json` and linked, and the check fails on a nonzero exit of
  // the build or the binary, on any NL2458, and on any std/ site the report
  // leaves open: not `oom`, not `unchecked` and not `proven`, a `misuse` site
  // included. The report lists every function of every module the program
  // compiles, reached or not, which is what a downstream `no-panic` job counts. The open sites std still holds
  // are pinned in tests/downstream-report/known.json, one entry per site (its
  // `module:line:col`, kind and function, a call's callee and route, and the
  // `owner` that clears it), and
  // the report's open sites must equal it: a new one fails, and so does a fixed
  // one until its entry goes, so the list only shrinks to empty.
  if (dealtHere("downstreamReport")) {
    const dir = path.join(buildDir, "downstream_report")
    fs.rmSync(dir, { recursive: true, force: true })
    fs.mkdirSync(dir, { recursive: true })
    const report = path.join(dir, "panics.json")
    const exe = path.join(dir, "demo")
    // strict: the check pins what std leaves open under the default panic rule
    const built = await spawnAsync(
      NISH,
      [
        path.join("tests", "downstream-report", "main.ts"),
        "--emit-panics",
        report,
        "--json",
        "-o",
        `${dir}/`,
        "--link",
        exe,
      ],
      {
        cwd: root,
        encoding: "utf8",
        timeout: 600_000,
      }
    )
    // A truncated diagnostic line fails the check by name instead of crashing the run.
    const unparsed = []
    const diagnostics = built.stdout
      .split("\n")
      .filter((line) => line.startsWith("{"))
      .flatMap((line) => {
        try {
          return [JSON.parse(line)]
        } catch {
          unparsed.push(line)
          return []
        }
      })
    const refused = diagnostics.filter((d) => d.code === "NL2458")
    const errors = diagnostics
      .filter((d) => d.severity === "error")
      .map((d) => `${d.file}:${d.line}:${d.column} ${d.code}`)
    // A site is open unless it is proven or of a kind that cannot panic: `oom`
    // (a failed allocation) or `unchecked` (a `nish:unsafe` read, which
    // LANGUAGE.md lists as allowed because it cannot panic). `allowed` is not
    // read, so a `misuse` site is open. `map-seed` (the startup seed a string,
    // integer, boolean or enum Map or Set key needs, which exits only when the
    // OS gives no randomness) is not open here:
    // no std/ change can prove it away, and the std-panics check already
    // counts and pins every std/ map-seed site in tests/std-panics.json.
    const open = (site) =>
      site.kind !== "oom" && site.kind !== "unchecked" && site.kind !== "map-seed" && site.proven !== true
    // Two route-fallback calls in one function share the callee declaration's
    // position, so a call's key carries its callee and route as well.
    const key = (site, kind, fn, callee, via) =>
      `${site} ${kind} ${fn}${callee === undefined ? "" : ` -> ${callee}`}${via === undefined ? "" : ` via ${via}`}`
    const reportedCounts = []
    if (fs.existsSync(report)) {
      for (const fn of JSON.parse(fs.readFileSync(report, "utf8")).functions) {
        for (const site of fn.panics) {
          if (fn.module.startsWith("std/") && open(site)) {
            reportedCounts.push(
              key(`${fn.module}:${site.line}:${site.column}`, site.kind, fn.name, site.callee, site.via)
            )
          }
        }
      }
    }
    const sites = new Set(reportedCounts)
    const entries = JSON.parse(
      fs.readFileSync(path.join(root, "tests", "downstream-report", "known.json"), "utf8")
    ).open
    const known = entries.map((e) => key(e.site, e.kind, e.function, e.callee, e.via))
    const twice = (keys) => keys.filter((k, i) => keys.indexOf(k) !== i)
    const duplicated = [
      ...twice(reportedCounts).map((k) => `report: ${k}`),
      ...twice(known).map((k) => `known.json: ${k}`),
    ]
    // Each entry names who clears it, and an unowned one says why none does.
    const unowned = entries
      .filter(
        (e) =>
          !["#2493", "#2500", "#2501", "unowned"].includes(e.owner) || (e.owner === "unowned" && !e.reason)
      )
      .map(
        (e) =>
          `${key(e.site, e.kind, e.function, e.callee, e.via)} owner ${e.owner}${e.reason ? "" : ", no reason"}`
      )
    const added = [...sites].filter((s) => !known.includes(s)).sort()
    const fixed = fs.existsSync(report) ? known.filter((s) => !sites.has(s)) : []
    // A hang fails the check instead of holding the shard.
    const ran = built.status === 0 ? spawnSync(exe, [], { encoding: "utf8", timeout: 30_000 }) : undefined
    check(
      "std: a downstream program's --emit-panics report holds no unproven non-oom std site",
      built.status === 0 &&
        fs.existsSync(report) &&
        refused.length === 0 &&
        added.length === 0 &&
        fixed.length === 0 &&
        unowned.length === 0 &&
        duplicated.length === 0 &&
        unparsed.length === 0 &&
        ran?.status === 0,
      [
        `build exit ${built.status}, ${refused.length} NL2458, ${fs.existsSync(report) ? "report written" : "no report"}`,
        ...errors,
        ...unparsed.map((line) => `not JSON, in the build's --json output: ${line}`),
        ...added.map((s) => `open, not in tests/downstream-report/known.json: ${s}`),
        ...fixed.map((s) => `fixed, drop it from tests/downstream-report/known.json: ${s}`),
        ...unowned.map((s) => `no valid owner in tests/downstream-report/known.json: ${s}`),
        ...duplicated.map((s) => `the same key twice, in ${s}`),
        ran === undefined ? "not run" : `run ${shown(ran)}`,
        built.stderr,
      ].join("\n")
    )
  }

  // A `--link` build is closed-world (src/checker/visibility.ts), so its exported
  // functions take entry facts from their call sites; it must prove at least
  // what the same program's open-world build proves (#2525). An export no call
  // reaches was left unreached, and the private callees only it calls were
  // walked knowing nothing: the jsonField program's three std/bytes.ts sites
  // and tests/downstream-report/main.ts's fifteen json ones were open under
  // `--link` alone. Each program is built both ways with --emit-panics, and a
  // site open in the closed-world report and proven (or absent) in the
  // open-world one fails, whatever module it is in.
  if (dealtHere("downstreamReport")) {
    const dir = path.join(buildDir, "closed_world")
    fs.rmSync(dir, { recursive: true, force: true })
    fs.mkdirSync(dir, { recursive: true })
    const programs = [
      ["json-field", path.join("tests", "link", "std_json_field_closed_world", "main.ts")],
      ["downstream-report", path.join("tests", "downstream-report", "main.ts")],
    ]
    const builds = programs.flatMap(([name, main]) =>
      ["open", "closed"].map(async (mode) => {
        const out = path.join(dir, `${name}-${mode}`)
        const report = `${out}.panics.json`
        const link = mode === "closed" ? ["--link", path.join(out, "exe")] : []
        // strict: a refused build is a site left open in that mode, which is what the check compares
        const built = await spawnAsync(
          NISH,
          [main, "--emit-panics", report, "--json", "-o", `${out}/`, ...link],
          {
            cwd: root,
            encoding: "utf8",
            timeout: 600_000,
          }
        )
        return { name, mode, built, report }
      })
    )
    const done = await Promise.all(builds)
    for (const [name] of programs) {
      const [opened, closed] = ["open", "closed"].map((mode) =>
        done.find((b) => b.name === name && b.mode === mode)
      )
      const ok = [opened, closed].every((b) => b.built.status === 0 && fs.existsSync(b.report))
      const weaker = ok ? weakerUnderLink(reportOpenSites(opened.report), reportOpenSites(closed.report)) : []
      check(
        `closed-world: ${name}'s --link build leaves open no site its open-world build proves`,
        ok && weaker.length === 0,
        [
          ...[opened, closed].map(
            (b) =>
              `${b.mode}-world build exit ${b.built.status}${fs.existsSync(b.report) ? "" : ", no report"}`
          ),
          ...weaker.map((s) => `open under --link, proven open-world: ${s}`),
          ok ? "" : [opened, closed].map((b) => `${b.built.stdout}${b.built.stderr}`).join("\n"),
        ].join("\n")
      )
    }
  }
}

export const portabilitySections = () => {
  // ---- WP33: the `portability` diagnostic class --------------------------------------
  // Warnings about the program's TypeScript reading rather than about this build:
  // where the same source, run under Node, runs to the end and answers
  // differently. Off by default and turned on with `--warn-portability`; printed
  // `file:line:col: portability: <text>` with the usual excerpt, or with
  // `"severity":"portability"` under `--json`, after the performance warnings and
  // on the same streams. The rows themselves are pinned by the `port_*` cases'
  // `.portability` goldens; what is checked here is the class.
  if (picks("portability") && (!only || "portability".includes(only) || only.startsWith("port_"))) {
    const compile = (source, out, extra = []) =>
      spawnNish([source, "-o", path.join(buildDir, out), ...extra], { cwd: root, encoding: "utf8" })
    const summaries = (text) => text.split("\n").filter((l) => /:\d+:\d+: portability: /.test(l))
    const objects = (stdout) => stdout.split("\n").filter((l) => l.startsWith("{"))
    const zeroFill = path.join(casesDir, "port_array_zero_fill.ts")

    // Off by default: without the flag the case says nothing, in either form.
    // (That it costs the IR nothing is checked per `port_*` case, beside its golden.)
    const plain = compile(zeroFill, "port_class_plain.ll")
    const plainJson = compile(zeroFill, "port_class_plain_json.ll", ["--json"])
    const warned = compile(zeroFill, "port_class_warned.ll", ["--warn-portability"])
    check(
      "portability: off by default -- port_array_zero_fill says nothing without --warn-portability, in either form",
      plain.status === 0 &&
        summaries(plain.stderr).length === 0 &&
        plainJson.status === 0 &&
        objects(plainJson.stdout).length === 0,
      plain.stderr + plainJson.stdout
    )

    // The human form: the summary line, the excerpt under it, and the count, and
    // a warned program still exits 0.
    const warnedLines = warned.stderr.split("\n")
    check(
      "portability: the human report is `file:line:col: portability: <text>`, an excerpt, and a count, and exits 0",
      warned.status === 0 &&
        summaries(warned.stderr).length === 6 &&
        warnedLines[0] ===
          `${zeroFill}:10:18: portability: \`new Array<i32>(side * side)\` is filled with zeros here, and with holes in TypeScript, which read back as \`undefined\`` &&
        warnedLines[1] === "  10 |     this.cells = new Array<i32>(side * side);" &&
        warnedLines[2] === "     |                  ^~~~~~~~~~~~~~~~~~~~~~~~~~~" &&
        warned.stderr.includes("\n6 portability warnings\n"),
      warned.stderr
    )

    // A program with an error gets the error report and nothing else: advice
    // about code that does not compile is noise.
    const brokenSrc = path.join(buildDir, "port_class_error.ts")
    fs.writeFileSync(
      brokenSrc,
      "export const main = (): number => {\n  const xs = new Array<f64>(3);\n  return xs.length + true;\n};\n"
    )
    const broken = compile(brokenSrc, "port_class_error.ll", ["--warn-portability"])
    const brokenJson = compile(brokenSrc, "port_class_error_json.ll", ["--warn-portability", "--json"])
    check(
      "portability: a program with an error prints no portability warning, in either form",
      broken.status === 1 &&
        broken.stderr.includes(": error: ") &&
        !broken.stderr.includes("portability") &&
        brokenJson.status === 1 &&
        objects(brokenJson.stdout).length > 0 &&
        objects(brokenJson.stdout).every((l) => JSON.parse(l).severity === "error"),
      broken.stderr + brokenJson.stdout
    )

    // The two warning classes are independent in both directions, and when both
    // print, performance comes first. The program has one of each: a string
    // rebuilt in a loop (NL9002) and a zero-filled array (NL8005).
    const bothSrc = path.join(buildDir, "port_class_both.ts")
    fs.writeFileSync(
      bothSrc,
      'export const main = (): i32 => {\n  let s = "";\n  for (let i = 0; i < 3; i = i + 1) {\n    s = s + "x";\n  }\n  const xs = new Array<f64>(3);\n  return s.length + xs.length;\n};\n'
    )
    const both = compile(bothSrc, "port_class_both.ll", ["--warn-portability"])
    const bothJson = compile(bothSrc, "port_class_both_json.ll", ["--warn-portability", "--json"])
    const quietPerf = compile(bothSrc, "port_class_quiet_perf.ll", [
      "--warn-portability",
      "--no-warn-performance",
    ])
    const perfOnly = compile(bothSrc, "port_class_perf_only.ll")
    const severities = objects(bothJson.stdout).map((l) => `${JSON.parse(l).severity} ${JSON.parse(l).code}`)
    check(
      "portability: printed after the performance warnings, on stderr, and as objects on stdout under --json",
      both.status === 0 &&
        both.stderr.indexOf(": performance: ") >= 0 &&
        both.stderr.indexOf(": performance: ") < both.stderr.indexOf(": portability: ") &&
        bothJson.status === 0 &&
        severities.join(",") === "performance NL9002,portability NL8005",
      both.stderr + bothJson.stdout + bothJson.stderr
    )
    check(
      "portability: --no-warn-performance does not silence it, and it does not bring performance back",
      quietPerf.status === 0 &&
        summaries(quietPerf.stderr).length === 1 &&
        !quietPerf.stderr.includes(": performance: "),
      quietPerf.stderr
    )
    check(
      "portability: without the flag the performance warning alone prints",
      perfOnly.status === 0 &&
        perfOnly.stderr.includes(": performance: ") &&
        !perfOnly.stderr.includes("portability"),
      perfOnly.stderr
    )

    // The cap the performance report has, with the class's own words.
    const manySrc = path.join(buildDir, "port_class_many.ts")
    fs.writeFileSync(
      manySrc,
      Array.from(
        { length: 25 },
        (_, i) => `export const f${i} = (n: i32): i32 => new Array<i32>(n).length;`
      ).join("\n") + "\n"
    )
    const many = compile(manySrc, "port_class_many.ll", ["--warn-portability"])
    check(
      "portability: 25 warnings print 20, then `...and 5 more portability warnings` and `25 portability warnings`",
      many.status === 0 &&
        summaries(many.stderr).length === 20 &&
        many.stderr.includes("\n...and 5 more portability warnings\n25 portability warnings"),
      many.stderr
    )

    // WP33 R5's review tier, one `--json` line per row it covers. An NL8006
    // whose rewrite compiles to the same IR carries `review` after `message`, in
    // `fix`'s edit shape; NL8007 and NL8008 have no such rewrite (their
    // conversions saturate under Node, or add an instruction here), so their
    // lines are what they were before the tier, byte for byte.
    const reviewSrc = path.join(buildDir, "port_class_review.ts")
    fs.writeFileSync(
      reviewSrc,
      "const half = (a: i32): i32 => a / 2;\n" +
        "const twice = (b: u8): u8 => b + b;\n" +
        "const shifted = (k: i32, n: i32): i32 => k >>> n;\n\n" +
        "export const main = (): i32 => {\n" +
        "  console.log(half(7) + toI32(twice(250)) + shifted(-8, 0));\n" +
        "  return 0;\n" +
        "};\n"
    )
    const review = compile(reviewSrc, "port_class_review.ll", ["--warn-portability", "--json"])
    const head = `{"file":${JSON.stringify(reviewSrc)},`
    check(
      "portability: --json carries `review` on NL8006 alone, after `message`, and NL8007 and NL8008 lines are unchanged",
      review.status === 0 &&
        objects(review.stdout).join("\n") ===
          [
            `${head}"line":1,"column":31,"endLine":1,"endColumn":36,"severity":"portability","code":"NL8006","doc":"docs/reference/diagnostics/nl8xxx.md#nl8006","message":"this \`/\` on i32 truncates here, and TypeScript divides exactly","review":[{"line":1,"column":31,"endLine":1,"endColumn":31,"text":"toI32("},{"line":1,"column":36,"endLine":1,"endColumn":36,"text":")"}]}`,
            `${head}"line":2,"column":30,"endLine":2,"endColumn":35,"severity":"portability","code":"NL8007","doc":"docs/reference/diagnostics/nl8xxx.md#nl8007","message":"this \`+\` on u8 wraps here, and TypeScript keeps counting past the range"}`,
            `${head}"line":3,"column":42,"endLine":3,"endColumn":49,"severity":"portability","code":"NL8008","doc":"docs/reference/diagnostics/nl8xxx.md#nl8008","message":"this \`>>>\` on i32 reads back signed here, and unsigned in TypeScript"}`,
          ].join("\n"),
      review.stdout + review.stderr
    )
  }

  // ---- WP33 R4: `--emit-ts` ------------------------------------------------------------
  // The program written back out as TypeScript (src/emit-ts/emit-ts.ts). Each fixture in
  // tests/emit-ts/<group>/ with a `.out` is an entry: it is written out, the
  // `entry.ts` run under Node and the program run natively, and both must print
  // the `.out` and exit 0 — or, where a `<name>.err` sits beside it, write that
  // to stderr and exit 1, or exit with the status a `<name>.code` holds. Beside it, `<name>.files` lists every path the output holds, and
  // `<name>.expected.ts` (and `<name>.entry.expected.ts`, where there is one) is
  // the module as written; in `identity/` there is no `.expected.ts`, because a
  // class-A module's golden is its own source, byte for byte. `UPDATE_GOLDENS=1`
  // rewrites the generated ones. Then the flag's usage errors, the two refusals,
  // which write nothing, and the whole corpus against native
  // (tests/differential/emit-ts.js, with its known list). It is dealt
  // (`DEALT_SECTIONS`) rather than run by every shard, which cost each of them
  // about 90 s.
  if (dealtHere("emitTs")) {
    const fixtures = path.join(root, "tests", "emit-ts")
    const work = path.join(buildDir, "emit-ts")
    const update = process.env.UPDATE_GOLDENS === "1"
    fs.rmSync(work, { recursive: true, force: true })
    fs.mkdirSync(work, { recursive: true })
    /** Every file under `dir`, as `/`-separated paths relative to it, sorted. */
    const filesUnder = (dir) =>
      fs
        .readdirSync(dir, { recursive: true, withFileTypes: true })
        .filter((e) => e.isFile())
        .map((e) => path.relative(dir, path.join(e.parentPath, e.name)).split(path.sep).join("/"))
        .sort()
    /** Compare `actual` with the golden at `file`, or write it under UPDATE_GOLDENS=1. */
    const golden = (name, file, actual) => {
      if (update) {
        fs.writeFileSync(file, actual)
      }
      const want = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null
      check(
        name,
        want === actual,
        want === null ? `no ${path.relative(root, file)} (run with UPDATE_GOLDENS=1 to create)` : actual
      )
    }
    for (const group of fs.readdirSync(fixtures, { withFileTypes: true }).filter((e) => e.isDirectory())) {
      const dir = path.join(fixtures, group.name)
      const entries = fs
        .readdirSync(dir)
        .filter((f) => f.endsWith(".out"))
        .map((f) => f.slice(0, -4))
        .sort()
      for (const name of entries) {
        const label = `${group.name}/${name}`
        const src = path.join(dir, `${name}.ts`)
        const out = path.join(work, group.name, name)
        const emitted = spawnNish([src, "--emit-ts", out], { cwd: root, encoding: "utf8" })
        if (!check(`emit-ts: ${label} is written out`, emitted.status === 0, emitted.stderr)) {
          continue
        }
        golden(
          `emit-ts: ${label} writes the paths in ${name}.files`,
          path.join(dir, `${name}.files`),
          filesUnder(out).join("\n") + "\n"
        )
        const written = fs.readFileSync(path.join(out, `${name}.ts`), "utf8")
        if (group.name === "identity") {
          check(
            `emit-ts: a class-A module is written byte for byte (${label})`,
            written === fs.readFileSync(src, "utf8"),
            written
          )
        } else {
          golden(
            `emit-ts: ${label} is written as ${name}.expected.ts`,
            path.join(dir, `${name}.expected.ts`),
            written
          )
        }
        const entryGolden = path.join(dir, `${name}.entry.expected.ts`)
        if (fs.existsSync(entryGolden) || (update && group.name !== "identity")) {
          golden(
            `emit-ts: ${label}'s launcher is ${name}.entry.expected.ts`,
            entryGolden,
            fs.readFileSync(path.join(out, "entry.ts"), "utf8")
          )
        }
        const want = fs.readFileSync(path.join(dir, `${name}.out`), "utf8")
        // A fixture with a `.err` panics: that stderr, exit 1, on both sides. A
        // `.code` holds the exit status `main` answers, where it is not 0.
        const errFile = path.join(dir, `${name}.err`)
        const wantErr = fs.existsSync(errFile) ? fs.readFileSync(errFile, "utf8") : null
        const codeFile = path.join(dir, `${name}.code`)
        const noFileStatus = wantErr === null ? 0 : 1
        const wantStatus = fs.existsSync(codeFile) ? Number(fs.readFileSync(codeFile, "utf8")) : noFileStatus
        const ends = (r) =>
          r.status === wantStatus && r.stdout === want && (wantErr === null || r.stderr === wantErr)
        const node = spawnSync("node", [...emitTsNodeFlags, path.join(out, "entry.ts")], {
          cwd: root,
          encoding: "utf8",
        })
        check(
          `emit-ts: ${label} under Node prints ${name}.out and exits ${wantStatus}`,
          ends(node),
          `exit ${node.status}\n${node.stdout}${node.stderr}`
        )
        const exe = path.join(work, group.name, `${name}.exe`)
        const linked = spawnNish(
          [src, "-o", path.join(work, group.name, `${name}-ll`) + path.sep, "--link", exe],
          {
            cwd: root,
            encoding: "utf8",
          }
        )
        const native = linked.status === 0 ? spawnSync(exe, [], { cwd: root, encoding: "utf8" }) : linked
        check(
          `emit-ts: ${label} natively prints ${name}.out and exits ${wantStatus}`,
          linked.status === 0 && ends(native),
          `exit ${native.status}\n${native.stdout}${native.stderr}`
        )
      }
    }

    // WP67 S1: the `nish/failure` module a program's errors are written with
    // extends the platform's `Error` (`failureClassRow` in
    // src/emit-ts/failure.ts), so a `Failure` is an `instanceof Error`, carries
    // a native stack, and its chain is the native `cause` a tool reads; a text
    // cause a generic instance hands over becomes a `PlainError` link.
    const failureModule = path.join(work, "records", "failure-uncalled", "nish", "failure.ts")
    const native = spawnSync(
      "node",
      [
        ...emitTsNodeFlags,
        "--input-type=module",
        "-e",
        `const f = await import(${JSON.stringify(failureModule)});
const inner = f.newError("inner", null);
const head = f.failureWrap(inner, f.FailureCode.Internal, "head", false, "here");
const text = f.newError("outer", "a text");
console.log([
  inner instanceof globalThis.Error,
  head instanceof globalThis.Error,
  typeof head.stack === "string" && head.stack.includes("head"),
  head.cause === inner,
  globalThis.Error.prototype.toString.call(head) === "Failure: head",
  text.cause instanceof globalThis.Error && text.cause.message === "a text" && text.cause.cause === null,
].join(" "));`,
      ],
      { cwd: root, encoding: "utf8" }
    )
    check(
      "emit-ts: nish/failure's Error and Failure extend the platform's Error with its native cause",
      native.status === 0 && native.stdout === "true true true true true true\n",
      shown(native)
    )

    // WP67 S2: `findCause` writes its target's tag and code texts inline, and
    // one generic body serves every instance. A generic whose `Failure<K>`
    // target is `A` at one instance and `B` at another is refused (NL4013),
    // never written for one of them nor stopped by the instances ICE.
    {
      const dir = path.join(work, "find-cause-instances")
      fs.mkdirSync(dir, { recursive: true })
      const src = path.join(dir, "main.ts")
      fs.writeFileSync(
        src,
        `enum A { X = "AX" }
enum B { Y = "BY" }
const pick = <K>(e: Error, _k: K): string => {
  const f: Failure<K> | null = findCause(e)
  return f === null ? "none" : f.message
}
export const main = (): i32 => {
  const a = Failure.internal(A.X, "a-fail")
  console.log(pick(a, A.X))
  console.log(pick(a, B.Y))
  return 0
}
`
      )
      const out = path.join(dir, "out")
      const r = spawnNish([src, "--json", "--emit-ts", out], { cwd: root, encoding: "utf8" })
      check(
        "emit-ts: a findCause whose Failure<K> target differs between a generic's instances is refused (NL4013) and writes nothing",
        r.status === 1 &&
          r.stdout.includes('"code":"NL4013"') &&
          r.stdout.includes('"line":4,') &&
          !fs.existsSync(out),
        shown(r)
      )
    }

    // The CRLF fixture is only a CRLF case while its line ends survive checkout;
    // a checkout that turned them into LF would leave the group passing on LF.
    check(
      "emit-ts: identity/text.ts still has CRLF line ends",
      fs.readFileSync(path.join(fixtures, "identity", "text.ts"), "utf8").includes("\r\n"),
      "tests/emit-ts/identity/text.ts holds no \\r\\n"
    )

    // Usage errors exit 2 and write nothing: `-o` (the output is not IR), a
    // missing directory, and another `--emit-*`.
    const comments = path.join(fixtures, "identity", "comments.ts")
    const usage = (args) => {
      const dir = path.join(work, "usage")
      fs.rmSync(dir, { recursive: true, force: true })
      const r = spawnNish([comments, ...args.map((a) => (a === "<dir>" ? dir : a))], {
        cwd: root,
        encoding: "utf8",
      })
      return { status: r.status, stderr: r.stderr, wrote: fs.existsSync(dir) }
    }
    const withO = usage(["--emit-ts", "<dir>", "-o", path.join(work, "usage.ll")])
    check(
      "emit-ts: -o with --emit-ts exits 2 and writes nothing",
      withO.status === 2 && withO.stderr.includes("`-o` cannot be used with --emit-ts") && !withO.wrote,
      withO.stderr
    )
    const bare = usage(["--emit-ts"])
    check(
      "emit-ts: --emit-ts without a directory exits 2",
      bare.status === 2 && bare.stderr.includes("--emit-ts needs a directory"),
      bare.stderr
    )
    const empty = usage(["--emit-ts", ""])
    check(
      "emit-ts: an empty --emit-ts directory exits 2 rather than compiling natively",
      empty.status === 2 && empty.stderr.includes("--emit-ts needs a directory"),
      `exit ${empty.status}\n${empty.stderr}`
    )
    const withDts = usage(["--emit-ts", "<dir>", "--emit-dts", path.join(work, "usage.d.ts")])
    check(
      "emit-ts: --emit-ts with --emit-dts exits 2 and writes nothing",
      withDts.status === 2 && withDts.stderr.includes("--emit-dts") && !withDts.wrote,
      withDts.stderr
    )

    // A program that cannot be laid out under one directory is a usage error,
    // exit 2, with nothing written: a module above the others' directory, which
    // would land outside the output, and a module of the root package at
    // `nish/pair.ts` beside the standard library's `nish/pair`, which would
    // overwrite each other.
    const layout = (name, files, entry) => {
      const tree = path.join(work, name)
      fs.rmSync(tree, { recursive: true, force: true })
      for (const [file, text] of Object.entries(files)) {
        fs.mkdirSync(path.dirname(path.join(tree, file)), { recursive: true })
        fs.writeFileSync(path.join(tree, file), text)
      }
      const cwd = path.join(tree, path.dirname(entry))
      const r = spawnNish([path.basename(entry), "--emit-ts", "out"], { cwd, encoding: "utf8" })
      return { status: r.status, stderr: r.stderr, wrote: fs.existsSync(path.join(cwd, "out")) }
    }
    const above = layout(
      "above",
      {
        "app/main.ts": 'import { two } from "../shared/s"\nexport const main = (): number => two() - 2\n',
        "shared/s.ts": "export const two = (): number => 2\n",
      },
      "app/main.ts"
    )
    check(
      "emit-ts: a module above the program's directory exits 2 and writes nothing",
      above.status === 2 && above.stderr.includes("lies above the directory") && !above.wrote,
      `exit ${above.status}\n${above.stderr}`
    )
    const clash = layout(
      "clash",
      {
        "main.ts":
          'import { Pair } from "nish/pair"\nimport { mine } from "./nish/pair"\nexport const main = (): number => {\n  const p: Pair<number, number> = { first: mine(), second: 0 }\n  return p.first\n}\n',
        "nish/pair.ts": "export const mine = (): number => 0\n",
      },
      "main.ts"
    )
    check(
      "emit-ts: two modules written to one path exit 2 and write nothing",
      clash.status === 2 && clash.stderr.includes("over another file at nish/pair.ts") && !clash.wrote,
      `exit ${clash.status}\n${clash.stderr}`
    )
    // An output directory that holds the program's own sources would be written
    // over: `--emit-ts .` beside them exits 2 and leaves them as they were. The
    // `i32` makes the emitted module import the runtime, so an overwrite would
    // change its bytes.
    const selfTree = path.join(work, "self")
    const selfSource = "const zero: i32 = 0\nexport const main = (): number => zero\n"
    fs.rmSync(selfTree, { recursive: true, force: true })
    fs.mkdirSync(selfTree, { recursive: true })
    fs.writeFileSync(path.join(selfTree, "main.ts"), selfSource)
    const self = spawnNish(["main.ts", "--emit-ts", "."], { cwd: selfTree, encoding: "utf8" })
    check(
      "emit-ts: an output directory holding the program's sources exits 2 and writes nothing",
      self.status === 2 &&
        self.stderr.includes("would write over main.ts") &&
        fs.readFileSync(path.join(selfTree, "main.ts"), "utf8") === selfSource &&
        !fs.existsSync(path.join(selfTree, "entry.ts")),
      `exit ${self.status}\n${self.stderr}`
    )

    // The refusals: a finding about the program, exit 1, under its code, with
    // not one file written -- the output is all or nothing. A line, where given,
    // is where the finding points: NL4013 at the node whose instances differ,
    // NL4014 at the copy or zero, not the whole generic.
    for (const [code, name, line] of [
      ["NL4010", "reject_emit_ts_ffi"],
      ["NL4011", "reject_emit_ts_net"],
      ["NL4011", "reject_emit_ts_net_global"],
      ["NL4011", "reject_emit_ts_signal"],
      ["NL4012", "reject_emit_ts_compound"],
      ["NL4013", "reject_emit_ts_instances", 10],
      ["NL4013", "reject_emit_ts_instances_literal", 4],
      ["NL4013", "reject_emit_ts_instances_zero", 5],
      ["NL4013", "reject_emit_ts_instances_zero_string", 5],
      ["NL4014", "refused/uncalled-zero", 4],
      ["NL4014", "refused/uncalled-copy", 9],
      ["NL4014", "refused/uncalled-ctor-zero", 6],
      ["NL4014", "refused/uncalled-field-zero", 7],
      ["NL4014", "refused/uncalled-wide-zero", 5],
      ["NL4017", "async/refused-readable", 8],
      ["NL4018", "async/refused-cancel", 7],
      ["NL4018", "async/refused-outcome", 4],
      ["NL4018", "async/refused-await-all", 24],
      ["NL4018", "async/refused-race-all", 12],
      ["NL4018", "async/refused-generic-await-all", 12],
      ["NL4018", "async/refused-generic-await-all-swapped", 12],
      ["NL4012", "refused/generic-compound", 16],
      ["NL4012", "refused/generic-compound-swapped", 16],
    ]) {
      // A `refused/` or `async/` name is a program under tests/emit-ts, which
      // has no `.out` and so is no fixture.
      const dir = path.join(work, name.replace("/", "-"))
      const src = name.includes("/") ? path.join(fixtures, `${name}.ts`) : path.join(casesDir, `${name}.ts`)
      const r = spawnNish([src, "--json", "--emit-ts", dir], {
        cwd: root,
        encoding: "utf8",
      })
      check(
        `emit-ts: ${name} is refused with ${code}${line === undefined ? "" : ` at line ${line}`}, exit 1, and nothing written`,
        r.status === 1 &&
          r.stdout
            .split("\n")
            .some(
              (l) => l.includes(`"code":"${code}"`) && (line === undefined || l.includes(`"line":${line},`))
            ) &&
          !fs.existsSync(dir),
        `exit ${r.status}\n${r.stdout}${r.stderr}`
      )
    }

    // A stub is warned about only where it is the reader's (NL8012): in the
    // program's own module, each by name and line, with exit 0 and the files
    // written; the standard library's stubs, `insertAt` under identity/maps and
    // `nish/threads`' under records/threads-inline, stay silent.
    const stubWarning = (name, line) => [
      `"line":${line},`,
      `"code":"NL8012","doc":"docs/reference/diagnostics/nl8xxx.md#nl8012","message":"\`${name}\` is never instantiated, and its body needs the checker's types to translate: --emit-ts writes it as a stub that throws"`,
    ]
    for (const [name, expected] of [
      [
        "records/generic-uncalled",
        [
          stubWarning("first", 10),
          stubWarning("wide", 14),
          stubWarning("put", 18),
          stubWarning("size", 22),
          stubWarning("Box.constructor", 28),
          stubWarning("Counter.constructor", 38),
          stubWarning("Tally.n", 44),
          stubWarning("Tally.empty", 45),
          stubWarning("Bag.pick", 55),
          stubWarning("drain", 70),
        ],
      ],
      ["identity/maps", []],
      ["records/threads-inline", []],
    ]) {
      const dir = path.join(work, `stub-${name.replace("/", "-")}`)
      const r = spawnNish([path.join(fixtures, `${name}.ts`), "--json", "--emit-ts", dir], {
        cwd: root,
        encoding: "utf8",
      })
      const stubs = r.stdout.split("\n").filter((l) => l.includes('"code":"NL8012"'))
      const stubbed =
        fs.existsSync(dir) &&
        /a generic no instance reaches/.test(
          fs
            .readdirSync(dir, { recursive: true })
            .filter((f) => f.endsWith(".ts"))
            .map((f) => fs.readFileSync(path.join(dir, f), "utf8"))
            .join("")
        )
      check(
        `emit-ts: ${name} writes a throwing stub and ${expected.length === 0 ? "warns about none of the standard library's" : `warns about each of its ${expected.length} under NL8012`}`,
        r.status === 0 &&
          stubbed &&
          stubs.length === expected.length &&
          expected.every((parts, i) => parts.every((part) => stubs[i].includes(part))),
        `exit ${r.status}\n${r.stdout}${r.stderr}`
      )
    }

    // The corpus: every whole program under --emit-ts against its native run,
    // failing on a disagreement the known list does not name and on a listed
    // program that now agrees.
    const corpus = spawnSync(
      "node",
      [path.join(root, "tests", "differential", "emit-ts.js"), "--compiler", NISH],
      {
        cwd: root,
        encoding: "utf8",
        maxBuffer: 64 * 1024 * 1024,
      }
    )
    const tally = /^(\d+)\/(\d+) programs agree under --emit-ts \((\d+) known/m.exec(corpus.stdout)
    check(
      `emit-ts: the corpus under --emit-ts agrees with native (${tally ? `${tally[2]} programs, ${tally[3]} known` : "no tally"})`,
      corpus.status === 0 && tally !== null,
      corpus.stdout + corpus.stderr
    )

    // The corpus runs in parallel, and its programs write by relative path, so
    // what keeps one from reading a file another just truncated is that each
    // side of each program runs in a working directory of its own (`scratchRoot`
    // in tests/differential/emit-ts.js). This fails every run the isolation is
    // gone, because the file below then lands somewhere other than its own
    // run's directory. `io_spawn_to_inherit` writes a relative path; it was the
    // frozen differential's last such program until #2981 changed its source.
    const astray = ["native", "node"]
      .map((side) =>
        path.join(emitTsWork, "cases_io_spawn_to_inherit", `${side}-cwd`, "build", "io_spawn_to_inherit.err")
      )
      .filter((file) => !fs.existsSync(file))
    check(
      "emit-ts: each program runs in a working directory of its own",
      tally !== null && astray.length === 0,
      `not written where its own run should have put it:\n${astray.join("\n")}`
    )

    // What the corpus run just wrote, every program at once, under `tsc
    // --strict` (tests/emit-ts/tsconfig.json): the output is TypeScript a user
    // type-checks, not only text Node strips, and the runtime's `.d.ts` files are
    // read with it. There is no allow-list; an error is a translation to fix.
    const tsc = spawnSync(
      process.execPath,
      [
        path.join(root, "node_modules", "typescript", "bin", "tsc"),
        "-p",
        path.join(root, "tests", "emit-ts", "tsconfig.json"),
      ],
      { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }
    )
    const tscErrors = (tsc.stdout.match(/error TS\d+/g) ?? []).length
    check(
      `emit-ts: the emitted corpus type-checks under tsc --strict${tscErrors > 0 ? ` (${tscErrors} errors)` : ""}`,
      tally !== null && tsc.status === 0,
      tsc.stdout.split("\n").slice(0, 40).join("\n") + tsc.stderr
    )

    // The known list is a ratchet, not a parking lot (wp33 §4.2): a program may
    // stay on it only under a row that names what TypeScript under Node cannot
    // say — libm's last bit, C behind `declare`, a refusal, the host, or a range
    // check `--emit-ts` writes nothing for — and a host line only for an API in
    // emit-ts.js's fixed HOST list, whose evidence the differential matched.
    const knownLines = fs
      .readFileSync(path.join(root, "tests", "differential", "emit-ts-known.txt"), "utf8")
      .split("\n")
      .filter((l) => l.trim().length > 0 && !l.trim().startsWith("#"))
    const hostApis = emitTsHost.map((entry) => entry[0])
    /** What is wrong with each of `lines`, one string per line the pin refuses. */
    const knownStrays = (lines) => {
      const strays = []
      for (const line of lines) {
        const [name, row] = line.split("#")[0].trim().split(/\s+/)
        const api = /\[([^\]]+)\]\s*$/.exec(line)
        if (!emitTsAcceptedRows.includes(row)) {
          strays.push(`${name}: row "${row}" is not one of ${emitTsAcceptedRows.join(", ")}`)
        } else if (row === "host" && (api === null || !hostApis.includes(api[1]))) {
          strays.push(
            `${name}: host entry names ${api === null ? "no API" : `"${api[1]}"`}, not one of ${hostApis.join(", ")}`
          )
        }
      }
      return strays
    }
    const strays = knownStrays(knownLines)
    check(
      `emit-ts: the known list holds only accepted rows (${knownLines.length} entries)`,
      strays.length === 0,
      strays.join("\n")
    )
    // The pin's own mutation test: each kind of line it must refuse, added to
    // the real list, is refused, and is the only line that is.
    for (const [what, bad] of [
      ["a row still to land", "cases_x numbers # 3c3"],
      ["a host row with no API", "cases_x host # exit 1"],
      ["a host API outside HOST", "cases_x host # exit 1 [fetch]"],
    ]) {
      const caught = knownStrays([...knownLines, bad])
      check(
        `emit-ts: the known-list pin refuses ${what}`,
        caught.length === strays.length + 1 && caught[caught.length - 1].startsWith("cases_x: "),
        caught.join("\n")
      )
    }

    // runtime/core/strings.mjs encodes a string once while it stays in use, not
    // once per byte read: a single-slot cache re-encoded the document on every
    // read of a loop that alternates it with a needle, quadratic in its length.
    // tests/emit-ts/encodes/count.mjs counts `TextEncoder` calls. The unit half
    // runs that loop over the runtime's helpers and answers by its exit status;
    // the end-to-end half loads about 100 KB of YAML in a program written out
    // with `--emit-ts`, one scalar not ASCII, and reads the count it leaves.
    const encodes = path.join(fixtures, "encodes")
    const unit = spawnSync("node", [path.join(encodes, "unit.mjs")], { cwd: root, encoding: "utf8" })
    check(
      "emit-ts: strings.mjs encodes a document once over a loop that alternates it with two short strings",
      unit.status === 0,
      `exit ${unit.status}\n${unit.stdout}${unit.stderr}`
    )
    // The cache's own cases: ASCII read through its units, the `""` each slot
    // starts as, eviction past eight strings, lone surrogates, a NaN cut.
    const cache = spawnSync(
      "node",
      ["--import", path.join(encodes, "count.mjs"), path.join(encodes, "cache.mjs")],
      {
        cwd: root,
        encoding: "utf8",
      }
    )
    check(
      "emit-ts: strings.mjs's cache keeps ASCII unencoded, evicts past eight strings and reads lone surrogates as U+FFFD",
      cache.status === 0,
      `exit ${cache.status}\n${cache.stdout}${cache.stderr}`
    )
    const yamlOut = path.join(work, "encodes", "yaml")
    fs.rmSync(yamlOut, { recursive: true, force: true })
    const yamlTs = spawnNish([path.join(encodes, "yaml.ts"), "--allow-panics", "--emit-ts", yamlOut], {
      cwd: root,
      encoding: "utf8",
    })
    const countFile = path.join(yamlOut, "encodes.txt")
    const yamlRun =
      yamlTs.status === 0
        ? spawnSync(
            "node",
            ["--import", path.join(encodes, "count.mjs"), ...emitTsNodeFlags, path.join(yamlOut, "entry.ts")],
            {
              cwd: root,
              encoding: "utf8",
              env: { ...process.env, NISH_ENCODES_TO: countFile },
            }
          )
        : yamlTs
    const yamlUnits = yamlRun.status === 0 ? Number(yamlRun.stdout.split(" ")[0]) : 0
    const yamlEncodes =
      yamlRun.status === 0 && fs.existsSync(countFile)
        ? Number(fs.readFileSync(countFile, "utf8"))
        : Number.POSITIVE_INFINITY
    check(
      "emit-ts: a YAML load of 100 KB or more under --emit-ts encodes under one string per thousand UTF-16 units",
      yamlUnits >= 100_000 && yamlEncodes * 1000 < yamlUnits,
      `${yamlEncodes} encodes for ${yamlUnits} units; exit ${yamlRun.status}\n${yamlRun.stdout}${yamlRun.stderr}`
    )
  }

  // ---- Removed before 1.0: `Arena.release` and `Arena.reset` --------------------------
  // Both were deprecated (NL7001) for an undefined behaviour `using a = arena()`
  // replaces with a check, and are gone: a call to either is the unknown-builtin
  // error (NL2244), whose list of what is supported no longer names them, while
  // `Arena.mark` and `Arena.used`, which read the arena and free nothing, stay.
  if (picks("arenaRemoved") && (!only || "arena_removed".includes(only))) {
    const source = path.join(buildDir, "arena_removed.ts")
    fs.writeFileSync(
      source,
      "export const main = (): i32 => {\n  const m = Arena.mark();\n  Arena.release(m);\n  Arena.reset();\n  return toI32(Arena.used() - m);\n};\n"
    )
    const r = spawnNish([source, "--json", "-o", path.join(buildDir, "arena_removed.ll")], {
      cwd: root,
      encoding: "utf8",
    })
    const found = diagnosticsOf(r.stdout)
    check(
      "arena_removed: Arena.release and Arena.reset are each an unknown builtin (NL2244), and Arena.mark and Arena.used are not",
      r.status === 1 &&
        found.map((d) => `${d.code} ${d.line}:${d.column}`).join(",") === "NL2244 3:3,NL2244 4:3" &&
        found[0].message.startsWith("Unknown builtin `Arena.release` (supported: ") &&
        found[1].message.startsWith("Unknown builtin `Arena.reset` (supported: ") &&
        found[0].message.includes("Arena.mark, Arena.used,") &&
        !found[0].message.includes("Arena.release,"),
      r.stdout + r.stderr
    )
  }

  // ---- Machine-applicable fixes: tests/fix/ --------------------------------------------
  // A diagnostic may carry `fix`, a list of edits that `nish --fix` applies
  // (`src/diagnostics/fix.ts`, AGENTS.md "Machine-readable surfaces"). Each case runs on a copy
  // in a directory of its own, because `--fix` rewrites the file it is given:
  // `<name>.ts` must come out as `<name>.fixed.ts` byte for byte and that must
  // compile clean, and `<name>.nofix.ts` must be reported with no `fix` key and
  // come out untouched. A directory is a case with more than one file, for what
  // the command line decides: which files are named, and which may be rewritten.
  // `tests/fix/README.md` is the table.
  if (dealtHere("fix")) {
    // A case's sidecar, trimmed, or `fallback` when it has none.
    const sidecar = (file, fallback) =>
      fs.existsSync(file) ? fs.readFileSync(file, "utf8").trim() : fallback
    // A plain run exits 1 on an error and 0 on a program whose only diagnostics
    // are warnings, so a warning's fix names its plain status in `plain-exit`.
    const plainExit = (file) => Number(sidecar(file, "1"))
    // `code` names the diagnostic a case is about, so a case whose diagnostic
    // stopped firing fails rather than passing for having nothing to fix.
    // After the fix it is checked the other way: a fixed program no longer
    // reports it, so a fix that leaves its own diagnostic standing fails.
    const codeCheck = (name, file, run, present = true) => {
      const code = sidecar(file, "")
      if (code.length > 0) {
        check(
          present
            ? `fix ${name}: reports ${code}`
            : `fix ${name}: the fixed program no longer reports ${code}`,
          diagnosticsOf(run.stdout).some((d) => d.code === code) === present,
          shown(run)
        )
      }
    }
    const fixDir = path.join(root, "tests", "fix")
    // Every file of a directory case, as paths relative to it, depth first.
    const filesUnder = (dir, prefix = "") =>
      fs
        .readdirSync(path.join(dir, prefix), { withFileTypes: true })
        .flatMap((e) =>
          e.isDirectory() ? filesUnder(dir, path.join(prefix, e.name)) : [path.join(prefix, e.name)]
        )
        .sort()
    // A case's `node-modules/` is its `node_modules/`, renamed so git keeps it.
    const workPath = (rel) => rel.replace(/^node-modules(?=\/)/, "node_modules")
    const CONTROL = new Set(["argv", "code", "exit", "plain-exit", "rewrites", "same-as-plain"])
    for (const name of fs.readdirSync(fixDir).sort()) {
      const caseDir = path.join(fixDir, name)
      if (!fs.statSync(caseDir).isDirectory() || (only && !name.includes(only) && !"fix".includes(only))) {
        continue
      }
      const work = fs.mkdtempSync(path.join(os.tmpdir(), "nish-fix-"))
      const sources = filesUnder(caseDir).filter((f) => f.endsWith(".ts") && !f.endsWith(".fixed.ts"))
      for (const rel of filesUnder(caseDir).filter((f) => !CONTROL.has(f) && !f.endsWith(".fixed.ts"))) {
        fs.mkdirSync(path.dirname(path.join(work, workPath(rel))), { recursive: true })
        fs.copyFileSync(path.join(caseDir, rel), path.join(work, workPath(rel)))
      }
      const argv = fs.readFileSync(path.join(caseDir, "argv"), "utf8").trim().split(/\s+/)
      const exitFile = path.join(caseDir, "exit")
      const wantExit = fs.existsSync(exitFile) ? Number(fs.readFileSync(exitFile, "utf8").trim()) : 0
      // `same-as-plain`: what --fix finally reports is what a plain run reports
      // about the files it leaves, byte for byte, which a plain run that stops at
      // its first refused root may say before it reaches any fix.
      const samePlain = fs.existsSync(path.join(caseDir, "same-as-plain"))
      if (!samePlain) {
        const plain = spawnNish(["--json", ...argv, "-o", "plain/"], { cwd: work, encoding: "utf8" })
        check(
          `fix ${name}: --json carries a \`fix\``,
          plain.status === plainExit(path.join(caseDir, "plain-exit")) &&
            diagnosticsOf(plain.stdout).some((d) => Array.isArray(d.fix) && d.fix.length > 0),
          shown(plain)
        )
        codeCheck(name, path.join(caseDir, "code"), plain)
      }
      const fixed = spawnNish(["--fix", "--json", ...argv], { cwd: work, encoding: "utf8" })
      // Each source comes out as its `.fixed.ts`, or byte-identical when it has none.
      const wrong = sources.filter((rel) => {
        const expectedFile = path.join(caseDir, rel.replace(/\.ts$/, ".fixed.ts"))
        const expected = fs.readFileSync(fs.existsSync(expectedFile) ? expectedFile : path.join(caseDir, rel))
        return !fs.readFileSync(path.join(work, workPath(rel))).equals(expected)
      })
      check(
        `fix ${name}: --fix exits ${wantExit}, rewrites each file with a .fixed.ts to it and leaves every other byte-identical`,
        fixed.status === wantExit && wrong.length === 0,
        `${shown(fixed)}\nnot as expected: ${wrong.join(", ")}`
      )
      const rewritesFile = path.join(caseDir, "rewrites")
      if (fs.existsSync(rewritesFile)) {
        const want = Number(fs.readFileSync(rewritesFile, "utf8").trim())
        const rewrites = fixed.stderr.split("\n").filter((l) => l.startsWith("fixed ")).length
        check(`fix ${name}: --fix rewrites a file ${want} times`, rewrites === want, shown(fixed))
      }
      if (samePlain) {
        const plainJson = spawnNish(["--json", ...argv, "-o", "plain/"], { cwd: work, encoding: "utf8" })
        check(
          `fix ${name}: --fix --json reports what a plain --json run reports about the result, byte for byte`,
          fixed.status === plainJson.status && fixed.stdout === plainJson.stdout,
          `--fix:\n${shown(fixed)}\nplain:\n${shown(plainJson)}`
        )
        codeCheck(name, path.join(caseDir, "code"), plainJson)
        // The human report too, from a second --fix with nothing left to apply.
        const again = spawnNish(["--fix", ...argv], { cwd: work, encoding: "utf8" })
        const plainHuman = spawnNish([...argv, "-o", "plain/"], { cwd: work, encoding: "utf8" })
        check(
          `fix ${name}: --fix reports what a plain run reports about the result, byte for byte`,
          again.status === plainHuman.status &&
            again.stdout === plainHuman.stdout &&
            again.stderr === plainHuman.stderr,
          `--fix:\n${shown(again)}\nplain:\n${shown(plainHuman)}`
        )
      } else if (wantExit === 0) {
        const clean = spawnNish(["--json", ...argv, "-o", "clean/"], { cwd: work, encoding: "utf8" })
        check(
          `fix ${name}: the fixed program compiles with no error and nothing left to fix`,
          clean.status === 0 &&
            diagnosticsOf(clean.stdout).every((d) => d.severity !== "error" && !("fix" in d)),
          shown(clean)
        )
        codeCheck(name, path.join(caseDir, "code"), clean, false)
      } else {
        // What --fix may not apply is still reported, fix and all.
        check(
          `fix ${name}: the fix --fix may not apply is still reported with it`,
          diagnosticsOf(fixed.stdout).some((d) => Array.isArray(d.fix) && d.fix.length > 0),
          shown(fixed)
        )
      }
      fs.rmSync(work, { recursive: true, force: true })
    }
    // `review` edits (WP33 R5) applied to `text` the way an agent would: each
    // placed by line and UTF-16 column, end exclusive, applied from the end.
    const applyReview = (text, objects) => {
      const starts = [0]
      for (let i = 0; i < text.length; i++) {
        if (text[i] === "\n") {
          starts.push(i + 1)
        }
      }
      const at = (line, column) => starts[line - 1] + column - 1
      const edits = objects
        .flatMap((d) => d.review ?? [])
        .map((e) => [at(e.line, e.column), at(e.endLine, e.endColumn), e.text])
        .sort((a, b) => b[0] - a[0] || b[1] - a[1])
      let out = text
      for (const [start, end, insert] of edits) {
        out = out.slice(0, start) + insert + out.slice(end)
      }
      return out
    }
    const inputs = fs
      .readdirSync(fixDir)
      .filter((f) => f.endsWith(".ts") && !f.endsWith(".fixed.ts") && !f.endsWith(".reviewed.ts"))
      .sort()
    for (const file of inputs) {
      const noFix = file.endsWith(".nofix.ts")
      const name = file.slice(0, -(noFix ? ".nofix.ts" : ".ts").length)
      if (only && !name.includes(only) && !"fix".includes(only)) {
        continue
      }
      // A `port-` case is a portability row's: every run is under
      // `--warn-portability`, and its plain run, whose diagnostics are all
      // warnings, exits 0 unless `plain-exit` says otherwise.
      const portability = name.startsWith("port-")
      const flags = portability ? ["--warn-portability"] : []
      const work = fs.mkdtempSync(path.join(os.tmpdir(), "nish-fix-"))
      const input = fs.readFileSync(path.join(fixDir, file))
      fs.writeFileSync(path.join(work, file), input)
      const plain = spawnNish([...flags, "--json", file, "-o", "plain.ll"], { cwd: work, encoding: "utf8" })
      const plainObjects = diagnosticsOf(plain.stdout)
      const fixed = spawnNish([...flags, "--fix", "--json", file], { cwd: work, encoding: "utf8" })
      const after = fs.readFileSync(path.join(work, file))
      const wantPlain = Number(sidecar(path.join(fixDir, `${name}.plain-exit`), portability ? "0" : "1"))
      codeCheck(name, path.join(fixDir, `${name}.code`), plain)
      const reviewedFile = path.join(fixDir, `${name}.reviewed.ts`)
      if (!noFix && fs.existsSync(reviewedFile)) {
        // The `review` tier: edits a reader approves, which `--fix` never
        // applies. Applied by hand they give `.reviewed.ts`, which compiles to
        // the input's IR byte for byte with the warning gone, and which runs
        // under Node to print what the input prints natively.
        const reviewed = fs.readFileSync(reviewedFile, "utf8")
        // Checked per site: each diagnostic of the case's `code` carries a
        // `review` unless `.reviewed-keeps` names its `line:column`, and the
        // reviewed file reports that code at exactly those sites.
        const code = sidecar(path.join(fixDir, `${name}.code`), "")
        const keepSites = sidecar(path.join(fixDir, `${name}.reviewed-keeps`), "")
          .split("\n")
          .map((l) => l.trim())
          .filter((l) => l.length > 0)
          .sort()
        const siteOf = (d) => `${d.line}:${d.column}`
        const sitesOf = (objects) =>
          objects
            .filter((d) => d.code === code)
            .map(siteOf)
            .sort()
        check(
          `fix ${name}: --json carries \`review\` at every ${code} site but ${keepSites.join(", ") || "none"}, and no \`fix\``,
          plain.status === wantPlain &&
            plainObjects.some((d) => d.code === code) &&
            plainObjects
              .filter((d) => d.code === code)
              .every(
                (d) => (Array.isArray(d.review) && d.review.length > 0) !== keepSites.includes(siteOf(d))
              ) &&
            plainObjects.every((d) => !("fix" in d)),
          shown(plain)
        )
        check(
          `fix ${name}: the review edits make ${name}.reviewed.ts byte for byte`,
          applyReview(input.toString("utf8"), plainObjects) === reviewed,
          `got:\n${applyReview(input.toString("utf8"), plainObjects)}`
        )
        check(
          `fix ${name}: --fix applies no review edit and leaves the file byte-identical`,
          fixed.status === plain.status && after.equals(input),
          shown(fixed)
        )
        // The same file name in a directory of its own, so the IR's
        // `source_filename` and debug names match.
        fs.mkdirSync(path.join(work, "reviewed"))
        fs.writeFileSync(path.join(work, "reviewed", file), reviewed)
        const clean = spawnNish([...flags, "--json", file, "-o", "plain.ll"], {
          cwd: path.join(work, "reviewed"),
          encoding: "utf8",
        })
        check(
          `fix ${name}: ${name}.reviewed.ts compiles with nothing left to review`,
          clean.status === 0 &&
            diagnosticsOf(clean.stdout).every(
              (d) => d.severity !== "error" && !("review" in d) && !("fix" in d)
            ),
          shown(clean)
        )
        // A warning whose own edit was declined stands in the reviewed file (a
        // `/=` around a reviewed `/`), at the site `.reviewed-keeps` names, with
        // no `review` of its own, which the check above already holds.
        check(
          `fix ${name}: ${name}.reviewed.ts reports ${code} at ${keepSites.join(", ") || "no site"}`,
          JSON.stringify(sitesOf(diagnosticsOf(clean.stdout))) === JSON.stringify(keepSites),
          shown(clean)
        )
        const ll = path.join(work, "plain.ll")
        const reviewedLl = path.join(work, "reviewed", "plain.ll")
        check(
          `fix ${name}: ${name}.reviewed.ts compiles to the input's IR byte for byte`,
          fs.existsSync(ll) &&
            fs.existsSync(reviewedLl) &&
            fs.readFileSync(ll).equals(fs.readFileSync(reviewedLl)),
          "the two .ll files differ"
        )
        // `.ll-lacks` names, one `<function> <text>` per line, a check the
        // input's IR must not hold in that function's body: a case about the
        // edit keeping a proof lists the checks the proof drops.
        const lacks = sidecar(path.join(fixDir, `${name}.ll-lacks`), "")
        const irText = fs.existsSync(ll) ? fs.readFileSync(ll, "utf8") : ""
        for (const line of lacks === "" ? [] : lacks.split("\n")) {
          const [fn, needle] = line.split(" ")
          const head = irText.indexOf(` @${fn}(`)
          const body = head === -1 ? "" : irText.slice(head, irText.indexOf("\n}\n", head))
          check(
            `fix ${name}: the input's IR for ${fn} holds no \`${needle}\``,
            body !== "" && !body.includes(needle),
            body || `no @${fn} in plain.ll`
          )
        }
        const want = fs.readFileSync(path.join(fixDir, `${name}.stdout`), "utf8")
        if (HAS_CLANG) {
          const exe = path.join(work, "native")
          const built = spawnNish([file, "-o", `${exe}.ll`, "--link", exe], { cwd: work, encoding: "utf8" })
          const ran = built.status === 0 ? spawnSync(exe, [], { encoding: "utf8" }) : built
          check(
            `fix ${name}: the input prints ${name}.stdout natively`,
            ran.status === 0 && ran.stdout === want,
            shown(ran)
          )
        } else {
          skip(`fix ${name}: the native run needs clang`)
        }
        const node = runUnderPrelude(path.join(work, "reviewed", file), [])
        check(
          `fix ${name}: ${name}.reviewed.ts prints ${name}.stdout under Node`,
          node.status === 0 && node.stdout === want,
          shown(node)
        )
      } else if (noFix) {
        // A refused shape must name the diagnostic it was written for: with
        // nothing to apply, a case whose diagnostic stopped firing, or that
        // another diagnostic now stops first, would otherwise pass for having
        // no fix.
        check(
          `fix ${name}: ${name}.code names the diagnostic the refused shape is about`,
          sidecar(path.join(fixDir, `${name}.code`), "").length > 0
        )
        check(
          `fix ${name}: reported with no \`fix\` or \`review\` key`,
          plain.status === wantPlain &&
            plainObjects.length > 0 &&
            plainObjects.every((d) => !("fix" in d) && !("review" in d)),
          shown(plain)
        )
        check(
          `fix ${name}: --fix leaves the file byte-identical and exits as the plain compile does`,
          fixed.status === plain.status && after.equals(input) && fixed.stdout === plain.stdout,
          shown(fixed)
        )
      } else {
        const expected = fs.readFileSync(path.join(fixDir, `${name}.fixed.ts`))
        check(
          `fix ${name}: --json carries a \`fix\``,
          plain.status === wantPlain && plainObjects.some((d) => Array.isArray(d.fix) && d.fix.length > 0),
          shown(plain)
        )
        check(
          `fix ${name}: --fix exits 0 and writes ${name}.fixed.ts byte for byte`,
          fixed.status === 0 && after.equals(expected),
          `${shown(fixed)}\nwrote:\n${after}`
        )
        const roundsFile = path.join(fixDir, `${name}.rounds`)
        if (fs.existsSync(roundsFile)) {
          const want = Number(fs.readFileSync(roundsFile, "utf8").trim())
          const rounds = fixed.stderr.split("\n").filter((l) => l.startsWith(`fixed ${file} `)).length
          check(`fix ${name}: --fix takes ${want} rounds`, rounds === want, shown(fixed))
        }
        fs.writeFileSync(path.join(work, `${name}.fixed.ts`), expected)
        // A directory, so a fixed program that imports a module (`nish/threads`) is
        // written as one `.ll` per module rather than refused for being several.
        const clean = spawnNish(["--json", `${name}.fixed.ts`, "-o", "fixed/"], {
          cwd: work,
          encoding: "utf8",
        })
        check(
          `fix ${name}: ${name}.fixed.ts compiles with no error and nothing left to fix`,
          clean.status === 0 &&
            diagnosticsOf(clean.stdout).every((d) => d.severity !== "error" && !("fix" in d)),
          shown(clean)
        )
        codeCheck(name, path.join(fixDir, `${name}.code`), clean, false)
        // `<name>.stdout`: the fix changes nothing the program does. The input
        // and its `.fixed.ts` are linked and run, and both print this and exit
        // with `<name>.run-exit` (default 0), which for an index out of range is
        // the runtime's index error before the fix and the guard's panic after.
        const stdoutFile = path.join(fixDir, `${name}.stdout`)
        if (fs.existsSync(stdoutFile) && !HAS_CLANG) {
          skip(`fix ${name}: the round trip needs clang`)
        } else if (fs.existsSync(stdoutFile)) {
          const want = fs.readFileSync(stdoutFile, "utf8")
          const wantRun = Number(sidecar(path.join(fixDir, `${name}.run-exit`), "0"))
          fs.writeFileSync(path.join(work, `${name}.orig.ts`), input)
          for (const source of [`${name}.orig.ts`, `${name}.fixed.ts`]) {
            const exe = path.join(work, source.replace(/\.ts$/, ""))
            const built = spawnNish([source, "-o", `${exe}.ll`, "--link", exe], {
              cwd: work,
              encoding: "utf8",
            })
            const ran = built.status === 0 ? spawnSync(exe, [], { encoding: "utf8" }) : built
            check(
              `fix ${name}: ${source} prints ${name}.stdout and exits ${wantRun}`,
              built.status === 0 && ran.status === wantRun && ran.stdout === want,
              shown(ran)
            )
          }
        }
      }
      fs.rmSync(work, { recursive: true, force: true })
    }
    if (!only || "fix hygiene".includes(only) || only.includes("hygiene")) {
      // The hygiene rules' edits round-trip: --fix applies the NL2714 and NL2713
      // fixes and the program then compiles clean, and the NL2712 review edits
      // of tests/link/hygiene_unread_review, applied by hand, do the same.
      const work = fs.mkdtempSync(path.join(os.tmpdir(), "nish-fix-hygiene-"))
      const source = [
        "export const main = (): void => {",
        "  let x = 1",
        "  let y = 2",
        "  console.log(`${y}`)",
        "  x = x",
        "  x < y",
        "  console.log(`${x} ${y}`); x > y",
        "}",
        "",
      ].join("\n")
      const want = [
        "export const main = (): void => {",
        "  let x = 1",
        "  let y = 2",
        "  console.log(`${y}`)",
        "  console.log(`${x} ${y}`);",
        "}",
        "",
      ].join("\n")
      fs.writeFileSync(path.join(work, "main.ts"), source)
      const fixed = spawnNish(["--fix", "--json", "main.ts"], { cwd: work, encoding: "utf8" })
      const after = fs.readFileSync(path.join(work, "main.ts"), "utf8")
      check(
        "fix hygiene: --fix deletes the NL2713 statements and the NL2714 self-assignments and exits 0",
        fixed.status === 0 && after === want,
        `${shown(fixed)}\nwrote:\n${after}`
      )
      const clean = spawnNish(["--json", "main.ts", "-o", "main.ll"], { cwd: work, encoding: "utf8" })
      check(
        "fix hygiene: the --fix output compiles with no diagnostic",
        clean.status === 0 && diagnosticsOf(clean.stdout).length === 0,
        shown(clean)
      )
      const unread = path.join(root, "tests", "link", "hygiene_unread_review", "main.ts")
      const plain = spawnNish(["--json", unread, "-o", path.join(work, "unread.ll")], { encoding: "utf8" })
      fs.writeFileSync(
        path.join(work, "unread.ts"),
        applyReview(fs.readFileSync(unread, "utf8"), diagnosticsOf(plain.stdout))
      )
      const reviewed = spawnNish(["--json", "unread.ts", "-o", "unread.ll"], { cwd: work, encoding: "utf8" })
      check(
        "fix hygiene: hygiene_unread_review with its NL2712 review edits applied compiles with no diagnostic",
        plain.status === 1 && reviewed.status === 0 && diagnosticsOf(reviewed.stdout).length === 0,
        `${shown(plain)}\n${shown(reviewed)}`
      )
      // A deletion that would hold a local's only read is a review edit, so
      // --fix leaves it and adds no NL2712: it deletes `c = c` alone, and what
      // is left reports the two statements it kept, still with no `fix`.
      const onlyRead = path.join(root, "tests", "link", "hygiene_fix_only_read", "main.ts")
      fs.copyFileSync(onlyRead, path.join(work, "only.ts"))
      const onlyFixed = spawnNish(["--fix", "--json", "only.ts"], { cwd: work, encoding: "utf8" })
      const onlyAfter = fs.readFileSync(path.join(work, "only.ts"), "utf8")
      const onlyLeft = spawnNish(["--json", "only.ts", "-o", "only.ll"], { cwd: work, encoding: "utf8" })
      const left = diagnosticsOf(onlyLeft.stdout)
      check(
        "fix hygiene: --fix keeps a hygiene deletion that holds a local's only read, and adds no NL2712",
        onlyAfter === fs.readFileSync(onlyRead, "utf8").replace("  c = c\n", "") &&
          left.map((d) => d.code).join(",") === "NL2713,NL2714" &&
          left.every((d) => d.fix === undefined && d.review !== undefined),
        `${shown(onlyFixed)}\nwrote:\n${onlyAfter}\n${shown(onlyLeft)}`
      )
      // `--fix` applies a round's fixes together, so two deletions that share
      // a local's only reads (`a + 1; a + 2`, `x = x` twice) must not each
      // count on the other to keep it read: --fix leaves all four, and what is
      // left reports them still, with no NL2712.
      const shared = path.join(root, "tests", "link", "hygiene_fix_shared_read", "main.ts")
      fs.copyFileSync(shared, path.join(work, "shared.ts"))
      const sharedFixed = spawnNish(["--fix", "--json", "shared.ts"], { cwd: work, encoding: "utf8" })
      const sharedAfter = fs.readFileSync(path.join(work, "shared.ts"), "utf8")
      const sharedLeft = spawnNish(["--json", "shared.ts", "-o", "shared.ll"], {
        cwd: work,
        encoding: "utf8",
      })
      const sharedCodes = diagnosticsOf(sharedLeft.stdout)
      check(
        "fix hygiene: --fix keeps two hygiene deletions that share a local's only reads, and adds no NL2712",
        sharedAfter === fs.readFileSync(shared, "utf8") &&
          sharedCodes.map((d) => d.code).join(",") === "NL2713,NL2713,NL2714,NL2714" &&
          sharedCodes.every((d) => d.fix === undefined && d.review !== undefined),
        `${shown(sharedFixed)}\nwrote:\n${sharedAfter}\n${shown(sharedLeft)}`
      )
      fs.rmSync(work, { recursive: true, force: true })
    }
  }
}

export const selfHostingSections = async () => {
  /** `-g` end to end: the linked binary is read with the dumper when there is one. */
  const HAS_LLVM_DWARFDUMP = has("llvm-dwarfdump")
  /** The seed as the tools this suite drives are handed it (`--seed <spec>`). */
  const seedSpec = seed.label

  // ---- WP14: self-hosting ---------------------------------------------------------------
  // `src/` is the compiler written in Nish (docs/wp14-selfhost.md), and the
  // compiler every other section of this file runs. It is checked here rather than
  // in tests/cases because it is a program, not a construct: the floor is that it
  // compiles every module of itself cleanly, and above that stand the oracles that
  // hold each phase to something outside it and the bootstrap's fixed point. It
  // is dealt like the link programs (`DEALT_SECTIONS`): it runs in the shard
  // `sectionShard("selfHosting")` names, before the point where every shard but
  // 1 stops, and reads nothing the sections after it write.
  if (dealtHere("selfHosting")) {
    const selfDir = path.join(root, "src")
    const modules = fs.existsSync(selfDir) ? srcModules() : []
    check("src/ has at least one module", modules.length > 0, `${modules.length} modules`)
    // The property is "the compiler accepts every module of src/", and one root per
    // module proved it at the price of 58 process starts and 58 walks of the
    // module graph -- about a minute of every run. Named together they are one
    // walk and prove the same thing, so the batch is the fast path and the loop
    // below is the fallback that says *which* module failed: a green batch is
    // reported as the same 58 checks under the same names, and a red one is
    // re-run module by module so the failure is attributed rather than dumped.
    //
    // The entry points are compiled apart from the rest because only the entry
    // module may declare `export const main`, so naming two of them in one
    // command produces that diagnostic instead of a build. They are found the
    // way scripts/smoke.sh finds them, and for the same reason: both spellings
    // are legal (docs/wp22-arrow-functions.md).
    const out = path.join(buildDir, "self")
    fs.mkdirSync(out, { recursive: true })
    // `src/compile.ts` is compiled under `--json`, which moves its report to
    // stdout as one object per diagnostic: the performance ratchet below counts
    // that compile's warnings, so the count costs no compile of its own.
    const RATCHETED = "compile.ts"
    let ratchetedRun = null
    const compileSelf = (names) => {
      const ratcheted = names.length === 1 && names[0] === RATCHETED
      const r = spawnNish(
        [...names.map((m) => path.join(selfDir, m)), "-o", `${out}/`, ...(ratcheted ? ["--json"] : [])],
        { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }
      )
      if (ratcheted) {
        ratchetedRun = r
      }
      return r
    }
    const declaresMain = (m) =>
      /^export (function main\b|const main\s*=)/m.test(fs.readFileSync(path.join(selfDir, m), "utf8"))
    const entries = modules.filter(declaresMain)
    const groups = [modules.filter((m) => !declaresMain(m)), ...entries.map((m) => [m])]
    const batched = groups.every((g) => g.length === 0 || compileSelf(g).status === 0)
    for (const m of modules) {
      // `batched` is the whole answer when it is true; when it is false one of
      // the groups failed and every module is compiled alone to find out which.
      const r = batched ? null : compileSelf([m])
      check(`src/${m} compiles`, batched || r.status === 0, batched ? "" : `${r.stderr}${r.stdout}`)
    }

    // The performance ratchet. `std/` and `examples/` are held to zero warnings
    // (the performance gate above); the compiler's own source is not there yet,
    // so it is held to the count it has, per file and per code, in
    // tests/perf-baseline.json, and the count may only fall. A warning more than
    // the baseline fails and names the warnings of that file and code, among
    // which the new one is. A warning fewer fails too, asking for the baseline to
    // come down to the new count, because a cap that is never lowered lets the
    // next warning in for free. Counted from `--json` by `code`, never from the
    // report, which stops printing at 20 (`.claude/testing.md`).
    if (ratchetedRun === null) {
      check(`performance ratchet: src/${RATCHETED} was compiled, so its warnings can be counted`, false)
    } else {
      const baselineFile = path.join(root, "tests", "perf-baseline.json")
      const baseline = JSON.parse(fs.readFileSync(baselineFile, "utf8")).counts
      const warnings = diagnosticsOf(ratchetedRun.stdout)
        .filter((d) => d.severity === "performance")
        // The modules were named by absolute path, and a diagnostic names its
        // file the way it was reached; the baseline is keyed by the repository's
        // own spelling so it reads the same on every checkout.
        .map((d) => ({
          ...d,
          file: path.relative(root, path.resolve(root, d.file)).split(path.sep).join("/"),
        }))
      const actual = {}
      for (const d of warnings) {
        actual[d.file] ??= {}
        actual[d.file][d.code] = (actual[d.file][d.code] ?? 0) + 1
      }
      const over = []
      const under = []
      for (const file of [...new Set([...Object.keys(baseline), ...Object.keys(actual)])].sort()) {
        const want = baseline[file] ?? {}
        const got = actual[file] ?? {}
        for (const code of [...new Set([...Object.keys(want), ...Object.keys(got)])].sort()) {
          const allowed = want[code] ?? 0
          const count = got[code] ?? 0
          if (count > allowed) {
            const named = warnings
              .filter((d) => d.file === file && d.code === code)
              .map((d) => `        ${diagnosticLine(d)}`)
            over.push(
              `${file} ${code}: ${count}, the baseline allows ${allowed}; one of these is new:\n${named.join("\n")}`
            )
          } else if (count < allowed) {
            const edit = count === 0 ? "remove it from" : `set it to ${count} in`
            under.push(
              `${file} ${code}: ${count}, the baseline says ${allowed}; ${edit} tests/perf-baseline.json`
            )
          }
        }
      }
      const total = warnings.length
      check(
        `performance ratchet: src/${RATCHETED} has no performance warning past tests/perf-baseline.json (${total} today)`,
        ratchetedRun.status === 0 && over.length === 0,
        ratchetedRun.status !== 0 ? `${ratchetedRun.stdout}${ratchetedRun.stderr}` : over.join("\n")
      )
      check(
        `performance ratchet: tests/perf-baseline.json is lowered to src/${RATCHETED}'s count wherever the count fell`,
        ratchetedRun.status === 0 && under.length === 0,
        `${under.join("\n")}\nA warning proven away is progress; the baseline comes down with it so it cannot come back.`
      )
    }
    // Module constants are the reason `src/` can name its token kinds at all: if
    // one ever became a global, every kind would cost a load on the lexer's hot path.
    // `src/dump/tokens.ts` shares the basename and is compiled last as an entry,
    // so its `tokens.ll` is the dumper and the lexer's module is `syntax_tokens.ll`.
    const tokensLl = path.join(buildDir, "self", "syntax_tokens.ll")
    if (
      check(
        "src/syntax/tokens.ts has its own .ll (syntax_tokens.ll)",
        !batched || fs.existsSync(tokensLl),
        tokensLl
      ) &&
      fs.existsSync(tokensLl)
    ) {
      const ir = fs.readFileSync(tokensLl, "utf8")
      check(
        "src/syntax/tokens.ts emits no global for its token kinds",
        !/^@(?!\.str\.)/m.test(ir),
        ir
          .split("\n")
          .filter((l) => l.startsWith("@"))
          .join(" | ")
      )
    }

    // The DWARF `producer` string is "nish <version>", and stage1 cannot read
    // package.json to find the version, so it is a constant in `src/driver/branding.ts`.
    // This is what stops that constant going stale: a disagreement here is a
    // `--version` and a byte of every `-g` module that name the wrong release.
    const brandingTs = path.join(root, "src", "driver/branding.ts")
    if (fs.existsSync(brandingTs)) {
      const branding = fs.readFileSync(brandingTs, "utf8")
      const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"))
      check(
        `src/driver/branding.ts names the CLI and the version package.json does (nish ${pkg.version})`,
        branding.includes(`export const CLI: string = "nish"`) &&
          branding.includes(`export const VERSION: string = "${pkg.version}"`),
        branding
          .split("\n")
          .filter((l) => l.startsWith("export const"))
          .join(" | ")
      )
    }

    // stage1 cannot read `std/` to list it: `src/` has to compile under the last
    // *released* compiler (the WP19 G2 gate), and `readdirSync` is newer than
    // that release, so `src/checker/std-modules.ts` carries the list as a literal. This
    // is what stops the literal going stale: a module added to `std/` at any
    // depth and not to the list would be one the "not part of the standard
    // library" diagnostic leaves out, and no golden triggers that by chance.
    // Each module is listed by its specifier tail, `std/crypto/sha256.ts` as
    // `crypto/sha256`. A wasm32 twin (`gpu/buffer.wasm32.ts`) is not a module
    // of its own: it is its sibling's, under the same name, and the gate above
    // fails on a twin with no sibling.
    {
      const actual = stdModuleFiles()
        .filter((f) => !isStdTwin(f))
        .map((f) => f.slice("std/".length, -".ts".length))
        .sort()
        .join(", ")
      const stage1 = fs.readFileSync(path.join(root, "src", "checker/std-modules.ts"), "utf8")
      // The formatter may break the arrow before a long literal, so the literal
      // is read from the declaration wherever it wrapped.
      const listed = /stdModuleNames = \(\): string =>\s*"([^"]*)"/.exec(stage1)
      check(
        `src/checker/std-modules.ts lists the modules std/ actually has (${actual})`,
        listed !== null && listed[1] === actual,
        listed === null
          ? 'no `stdModuleNames = (): string => "..."` in src/checker/std-modules.ts'
          : `it lists: ${listed[1]}`
      )

      // And the third party to that contract, added 2026-09-20: the release
      // tarball's presence gate. `std/` was not staged at all for four releases,
      // and the gate that exists to catch exactly that listed seven paths and
      // none of them under `std/`. Each gate named every module by hand until
      // the gates took them from `scripts/std-module-paths.mjs`, which reads the
      // literal above in the commit being released -- three hand lists that agree
      // until one is edited is the defect `.github/seed-targets.json` exists to
      // prevent one level up, and a new module no longer edits a workflow.
      //
      // All THREE gates, not the first one found: release.yml has one per artefact
      // -- the release tarball, the per-platform npm package, and the main npm
      // package. Each must assign the script's answer on the line before its loop
      // (an assignment fails the step under `bash -e`; `for f in $(...)` would
      // not), loop over `$std`, and spell no std module itself, so the script is
      // the one list. Its answer must be every module, a nested one
      // (`std/crypto/sha256.ts`) included. A wasm32 twin ships with the `std/`
      // tree it is staged in, and the gates name each module by its sibling.
      const releaseYmlLines = fs
        .readFileSync(path.join(root, ".github", "workflows", "release.yml"), "utf8")
        .split("\n")
      const gateAt = releaseYmlLines.flatMap((l, i) => (/^\s*for f in \S+ /.test(l) ? [i] : []))
      const scriptPaths = spawnSync("node", [path.join(root, "scripts", "std-module-paths.mjs")], {
        cwd: root,
        encoding: "utf8",
      })
      const expectedPaths = stdModuleFiles()
        .filter((f) => !isStdTwin(f))
        .join("\n")
      const printedPaths = scriptPaths.stdout.trim().split("\n").sort().join("\n")
      const assign = 'std="$(node scripts/std-module-paths.mjs)"'
      const faults = [
        ...(scriptPaths.status === 0 && printedPaths === expectedPaths
          ? []
          : [
              `scripts/std-module-paths.mjs exited ${scriptPaths.status} and printed:\n${scriptPaths.stdout}${scriptPaths.stderr}\nexpected:\n${expectedPaths}`,
            ]),
        ...(gateAt.length === 3
          ? []
          : [`expected 3 \`for f in ...\` gates in release.yml, found ${gateAt.length}`]),
      ]
      for (const i of gateAt) {
        const line = releaseYmlLines[i].trim()
        if (releaseYmlLines[i - 1].trim() !== assign) {
          faults.push(`the line before it is not ${assign}: ${line}`)
        }
        if (!line.endsWith(" $std; do")) {
          faults.push(`it does not loop over $std: ${line}`)
        }
        for (const t of line.split(/\s+/).filter((word) => /^std\/.*\.ts$/.test(word))) {
          faults.push(`it spells ${t} by hand: ${line}`)
        }
      }
      check(
        `release.yml's ${gateAt.length} presence gates take every std module, nested ones included, from scripts/std-module-paths.mjs, whose answer is what std/ has`,
        faults.length === 0,
        faults.join("\n")
      )
    }

    // S1: the lexer, built by the seed, runs natively, and its token stream agrees
    // with the `typescript` scanner's over the whole corpus. The oracle links a
    // binary, so it needs clang; without one this is skipped like every other
    // toolchain-dependent check.
    const oracle = spawnSync("node", [path.join(root, "tests", "lexer-oracle.js"), "--seed", seedSpec], {
      cwd: root,
      encoding: "utf8",
    })
    const summary = oracle.stdout.trim().split("\n").pop() ?? ""
    check(
      `src/syntax/lexer.ts agrees with the typescript scanner (${summary})`,
      oracle.status === 0,
      `${oracle.stdout}${oracle.stderr}`
    )

    // The one thing the oracle cannot judge: the scanner recovers from a
    // lexical error and this lexer stops, so the message and the position it
    // stops at are a golden of their own.
    const dumper = path.join(buildDir, "self", "dump_tokens")
    const built = spawnNish([path.join(selfDir, "dump", "tokens.ts"), "--link", dumper], {
      cwd: root,
      encoding: "utf8",
    })
    if (check("src/dump/tokens.ts links", built.status === 0, built.stderr)) {
      const errorsTs = path.join(root, "tests", "lexer", "errors.ts")
      const run = spawnSync(dumper, [errorsTs], { cwd: root, encoding: "utf8" })
      const want = fs.readFileSync(path.join(root, "tests", "lexer", "errors.out"), "utf8")
      check(
        "src/syntax/lexer.ts stops at a lexical error with its message and position",
        run.stdout === want && run.status === 1,
        `exit ${run.status}\n${run.stdout}`
      )
    }

    // The editor's lexer (`std/ui/editor/tokens.ts`) against the compiler's, over every
    // program that is in this repository, the refused ones too. The files with what the
    // comparison lets through are pinned, because a division that the editor coloured as a
    // regular expression would be let through as one.
    const differ = path.join(buildDir, "self", "editor_lexer_diff")
    const linked = spawnNish(
      [path.join(root, "tests", "self", "editor-lexer-diff.ts"), "--link", differ, "--allow-panics"],
      { cwd: root, encoding: "utf8" }
    )
    if (check("tests/self/editor-lexer-diff.ts links", linked.status === 0, linked.stderr)) {
      const programs = ["tests/cases", "std", "src"].flatMap((dir) =>
        fs
          .readdirSync(path.join(root, dir), { recursive: true })
          .filter((name) => name.endsWith(".ts"))
          .map((name) => `${dir}/${name}`)
      )
      const run = spawnSync(differ, programs, { cwd: root, encoding: "utf8" })
      const [regExps = "", mistakes = "", total = ""] = run.stdout.trim().split("\n").slice(-3)
      check(
        `std/ui/editor/tokens.ts agrees with src/syntax/lexer.ts (${total})`,
        run.status === 0 && programs.length > 5000,
        `${run.stdout}${run.stderr}`
      )
      const refused = regExps.split(" ").slice(2)
      check(
        "std/ui/editor/tokens.ts reads a regular expression only in the cases that are refused for one",
        refused.sort().join(" ") === "tests/cases/reject_regex.ts tests/cases/reject_regex_class.ts",
        regExps
      )
      const others = mistakes
        .split(" ")
        .slice(1)
        .filter((name) => !/^tests\/cases\/reject_(leading_zero|separator|surrogate_escape)_/.test(name))
      check(
        "a literal the compiler splits is in a case that is refused for it",
        others.length === 0,
        others.join("\n")
      )
    }

    // S2: the same shape one level up. Every positive program in the corpus
    // must parse to the tree the `typescript` parser builds, span for span;
    // the files the oracle skips are the forbidden constructs Nish-0 has
    // no grammar for yet, and that count is the S2 gate's own measurement.
    const parserOracle = spawnSync(
      "node",
      [path.join(root, "tests", "parser-oracle.js"), "--seed", seedSpec],
      {
        cwd: root,
        encoding: "utf8",
      }
    )
    const parserSummary = parserOracle.stdout.trim().split("\n").pop() ?? ""
    check(
      `src/syntax/parser.ts agrees with the typescript parser (${parserSummary})`,
      parserOracle.status === 0,
      `${parserOracle.stdout}${parserOracle.stderr}`
    )

    // And the half of the parser the oracle cannot see: recovery. A failed
    // parse is a `NodeKind.Error` node and a diagnostic, and the declaration after
    // it still parses (docs/wp14-selfhost.md §3a D1).
    const astDumper = path.join(buildDir, "self", "dump_ast")
    const builtAst = spawnNish([path.join(selfDir, "dump", "ast.ts"), "--link", astDumper], {
      cwd: root,
      encoding: "utf8",
    })
    if (check("src/dump/ast.ts links", builtAst.status === 0, builtAst.stderr)) {
      // Relative, because the diagnostics quote the path they were given and
      // the golden cannot hold this machine's checkout directory.
      // strict: the AST dumper parses the file, it builds nothing
      const recovery = spawnSync(astDumper, ["tests/parser/recovery.ts"], { cwd: root, encoding: "utf8" })
      const wantOut = fs.readFileSync(path.join(root, "tests", "parser", "recovery.out"), "utf8")
      const wantErr = fs.readFileSync(path.join(root, "tests", "parser", "recovery.err"), "utf8")
      check(
        "src/syntax/parser.ts reports a syntax error and keeps parsing what follows",
        recovery.stdout === wantOut && recovery.stderr === wantErr && recovery.status === 1,
        `exit ${recovery.status}\n${recovery.stdout}${recovery.stderr}`
      )
    }

    // WP33 R1 parses `with (…)`, `try { }` and `var x` for Phase 0 to refuse,
    // and each word is still a name wherever it cannot open the statement:
    // `tests/parser/names.ts` compiled before R1 and has to go on compiling,
    // with `with(n)` a call rather than a refused `with` statement, and
    // `finally()` and `catch(1)` after a `try`-named block calls rather than
    // handlers.
    const namesLl = path.join(buildDir, "parser_names.ll")
    const namesRun = spawnNish(["tests/parser/names.ts", "-o", namesLl], { cwd: root, encoding: "utf8" })
    const namesIr = namesRun.status === 0 ? fs.readFileSync(namesLl, "utf8") : ""
    check(
      "src/syntax/parser.ts reads `with`, `try` and `var` as names where they cannot open a statement",
      namesRun.status === 0 &&
        namesIr.includes("call i32 @with(i32 %1)") &&
        namesIr.includes("call i32 @finally()") &&
        namesIr.includes("call i32 @catch(i32 1)") &&
        namesIr.includes("%try.addr = alloca i32"),
      `exit ${namesRun.status}\n${namesRun.stdout}${namesRun.stderr}`
    )
    // A literal argument is not a catch binding, so `catch([1, 2])` and
    // `catch({ first: 1, second: 2 })` after a `try`-named block stay calls;
    // each needs a `catch` of its own type, hence a file each.
    for (const literal of ["names-catch-array", "names-catch-object"]) {
      const literalLl = path.join(buildDir, `parser_${literal}.ll`)
      const literalRun = spawnNish([`tests/parser/${literal}.ts`, "-o", literalLl], {
        cwd: root,
        encoding: "utf8",
      })
      const literalIr = literalRun.status === 0 ? fs.readFileSync(literalLl, "utf8") : ""
      check(
        `src/syntax/parser.ts reads \`catch(<literal>)\` after a \`try\`-named block as a call (tests/parser/${literal}.ts)`,
        literalRun.status === 0 && literalIr.includes("call i32 @catch("),
        `exit ${literalRun.status}\n${literalRun.stdout}${literalRun.stderr}`
      )
    }

    // Three of the files below read a store as a value (`n = yield++`), which the
    // parser accepts and the checker refuses. So each is compiled twice: as it
    // stands, where every error must be that refusal and name the word, and as a
    // copy with the store on a line of its own, whose IR shows the slots.
    const compileStoresApart = (file, stores, ll) => {
      const asWritten = spawnNish([file, "-o", ll], { cwd: root, encoding: "utf8" })
      const errors = asWritten.stderr.split("\n").filter((line) => line.includes(": error: "))
      const source = fs.readFileSync(path.join(root, file), "utf8")
      const refused =
        asWritten.status === 1 &&
        errors.length === stores.length &&
        stores.every(
          ([line, , store], i) =>
            source.split(line).length === 2 &&
            errors[i].includes(`: error: \`${store}\` is a statement, not a value: `)
        )
      const copy = path.join(buildDir, path.basename(file))
      fs.writeFileSync(
        copy,
        stores.reduce((text, [line, apart]) => text.replace(line, apart), source)
      )
      const run = spawnNish([copy, "-o", ll], { cwd: root, encoding: "utf8" })
      return { run, refused, output: `${asWritten.stderr}${run.stdout}${run.stderr}` }
    }

    // The operators of the second stage are words too: `typeof`, `delete`,
    // `void`, `await` and `yield` before an operand, `in`, `instanceof`, `as`
    // and `satisfies` after one. `tests/parser/names-operators.ts` uses each, and
    // `of`, as a variable, a parameter and a field in every position a name can
    // stand, and compiled before the operators were read; each local survives as
    // its own slot. `names-operator-calls.ts` calls a function of each name,
    // `typeof(n)` and `void (0)` among them, and every call survives as a call.
    const operatorWords = [
      "typeof",
      "delete",
      "void",
      "instanceof",
      "in",
      "yield",
      "await",
      "satisfies",
      "as",
      "of",
    ]
    const wordsLl = path.join(buildDir, "parser_names_operators.ll")
    const {
      run: wordsRun,
      refused: wordsRunRefused,
      output: wordsRunOutput,
    } = compileStoresApart(
      "tests/parser/names-operators.ts",
      [
        ["  n = yield++\n", "  n = yield\n  yield++\n", "yield++"],
        ["  n = --satisfies\n", "  --satisfies\n  n = satisfies\n", "--satisfies"],
      ],
      wordsLl
    )
    const wordsIr = wordsRun.status === 0 ? fs.readFileSync(wordsLl, "utf8") : ""
    const missingLocals = operatorWords.filter((word) => !wordsIr.includes(`%${word}.addr = alloca i32`))
    check(
      "src/syntax/parser.ts reads the operator words as names where an operator cannot stand (tests/parser/names-operators.ts)",
      wordsRunRefused && wordsRun.status === 0 && missingLocals.length === 0,
      `exit ${wordsRun.status}, no slot for ${missingLocals.join(", ")}\n${wordsRunOutput}`
    )
    const callsLl = path.join(buildDir, "parser_names_operator_calls.ll")
    const callsRun = spawnNish(["tests/parser/names-operator-calls.ts", "-o", callsLl], {
      cwd: root,
      encoding: "utf8",
    })
    const callsIr = callsRun.status === 0 ? fs.readFileSync(callsLl, "utf8") : ""
    // How many times each function is called in the source, the one in
    // `through` included, so a call read as an operator is one fewer.
    const wantCalls = {
      typeof: 5,
      delete: 2,
      void: 3,
      instanceof: 3,
      in: 4,
      yield: 2,
      await: 3,
      satisfies: 2,
      as: 3,
      of: 1,
    }
    const wrongCalls = operatorWords.filter(
      (word) => callsIr.split(`call i32 @${word}(`).length - 1 !== wantCalls[word]
    )
    check(
      "src/syntax/parser.ts reads a call of a function named like an operator as the call (tests/parser/names-operator-calls.ts)",
      callsRun.status === 0 && wrongCalls.length === 0,
      `exit ${callsRun.status}, wrong call count for ${wrongCalls.join(", ")}\n${callsRun.stdout}${callsRun.stderr}`
    )

    // The third stage's words open declarations: `async` a function, a method
    // or an arrow, `namespace` and `module` a block, `declare` a `global` or a
    // namespace, `keyof` a type operator. `tests/parser/names-declarations.ts`
    // uses each as a variable, a parameter, a field and a method, and `keyof`
    // as a class; `names-declaration-calls.ts` calls a function of each name,
    // `async (n)` and `async` before a parenthesis on the next line among them.
    const declarationWords = ["async", "namespace", "module", "declare", "global", "type"]
    const declsLl = path.join(buildDir, "parser_names_declarations.ll")
    const {
      run: declsRun,
      refused: declsRunRefused,
      output: declsRunOutput,
    } = compileStoresApart(
      "tests/parser/names-declarations.ts",
      [
        ["  n = async++\n", "  n = async\n  async++\n", "async++"],
        ["  n = --namespace\n", "  --namespace\n  n = namespace\n", "--namespace"],
      ],
      declsLl
    )
    const declsIr = declsRun.status === 0 ? fs.readFileSync(declsLl, "utf8") : ""
    const missingDeclLocals = declarationWords.filter(
      (word) => !declsIr.includes(`%${word}.addr = alloca i32`)
    )
    check(
      "src/syntax/parser.ts reads the declaration words as names where a declaration cannot start (tests/parser/names-declarations.ts)",
      declsRunRefused &&
        declsRun.status === 0 &&
        missingDeclLocals.length === 0 &&
        declsIr.includes("%struct.keyof = type"),
      `exit ${declsRun.status}, no slot for ${missingDeclLocals.join(", ")}\n${declsRunOutput}`
    )
    const declCallsLl = path.join(buildDir, "parser_names_declaration_calls.ll")
    const declCallsRun = spawnNish(["tests/parser/names-declaration-calls.ts", "-o", declCallsLl], {
      cwd: root,
      encoding: "utf8",
    })
    const declCallsIr = declCallsRun.status === 0 ? fs.readFileSync(declCallsLl, "utf8") : ""
    // As above, the calls in `through`, in the instance of `apply` and in the
    // template included.
    const wantDeclCalls = { async: 9, namespace: 2, module: 4, declare: 2, global: 2, keyof: 1, type: 2 }
    const wrongDeclCalls = Object.keys(wantDeclCalls).filter(
      (word) => declCallsIr.split(`call i32 @${word}(`).length - 1 !== wantDeclCalls[word]
    )
    check(
      "src/syntax/parser.ts reads a call of a function named like a declaration word as the call (tests/parser/names-declaration-calls.ts)",
      declCallsRun.status === 0 && wrongDeclCalls.length === 0,
      `exit ${declCallsRun.status}, wrong call count for ${wrongDeclCalls.join(", ")}\n${declCallsRun.stdout}${declCallsRun.stderr}`
    )

    // The fourth stage's forms open at `get`, `set`, `{`, `[`, `...`, `=` and
    // `,` where a syntax error used to be, and `tests/parser/names-bindings.ts`
    // holds the programs beside each that already compiled: `get` and `set` as
    // class fields, methods and locals and as interface fields, `get` before a
    // method's parameters or a field's type on the next line, a body on the line after its signature, and parenthesised
    // assignments and literals where an arrow's parameters could open.
    const bindingsLl = path.join(buildDir, "parser_names_bindings.ll")
    const {
      run: bindingsRun,
      refused: bindingsRunRefused,
      output: bindingsRunOutput,
    } = compileStoresApart(
      "tests/parser/names-bindings.ts",
      [["  const y = (x = 2)\n", "  x = 2\n  const y = x\n", "x = ..."]],
      bindingsLl
    )
    const bindingsIr = bindingsRun.status === 0 ? fs.readFileSync(bindingsLl, "utf8") : ""
    const wantBindings = [
      "%struct.Accessors = type { i32, i32, i32 }",
      "%struct.Pair = type { i32, i32 }",
      "%struct.Wrapped = type { i32, i32 }",
      "@GetSet.get(",
      "@GetSet.set(",
      "@LineBreaks.get(",
      "@body(",
      "@twice(",
    ]
    const missingBindings = wantBindings.filter((want) => !bindingsIr.includes(want))
    check(
      "src/syntax/parser.ts keeps the readings beside the function and binding forms (tests/parser/names-bindings.ts)",
      bindingsRunRefused && bindingsRun.status === 0 && missingBindings.length === 0,
      `exit ${bindingsRun.status}, missing ${missingBindings.join(", ")}\n${bindingsRunOutput}`
    )

    // The fifth stage's forms open at `abstract`, `declare`, `static`, the
    // accessibility words, a string or number member name, `[`, `(`, `new`,
    // `extends` and `class` where a syntax error used to be, and
    // `tests/parser/names-classes.ts` holds the programs beside each that already
    // compiled: the words as fields, methods, parameters, locals, functions and
    // object keys, alone on their line before a member's type or parameters,
    // and a body on the line after its signature.
    const classesLl = path.join(buildDir, "parser_names_classes.ll")
    const classesRun = spawnNish(["tests/parser/names-classes.ts", "-o", classesLl], {
      cwd: root,
      encoding: "utf8",
    })
    const classesIr = classesRun.status === 0 ? fs.readFileSync(classesLl, "utf8") : ""
    const wantClasses = [
      "%struct.Words = type { i32, i32, i32, i32, i32, i32, i32 }",
      "%struct.Lines = type { i32, i32 }",
      "%struct.Keys = type { i32, i32, i32, i32, i32, i32, i32 }",
      "@Lines.static(",
      "@Lines.declare(",
      "@Params.abstract(",
      "@Params.constructor(",
      "@declare(",
      "@abstract(",
    ]
    const missingClasses = wantClasses.filter((want) => !classesIr.includes(want))
    check(
      "src/syntax/parser.ts keeps the readings beside the class, interface and enum forms (tests/parser/names-classes.ts)",
      classesRun.status === 0 && missingClasses.length === 0,
      `exit ${classesRun.status}, missing ${missingClasses.join(", ")}\n${classesRun.stdout}${classesRun.stderr}`
    )

    // Wave C: the support library the checker and the emitter are written
    // over (docs/wp14-selfhost.md §3). It has no counterpart in stage0's `src/` to
    // diff phase by phase, so each function is matched with something that
    // already exists — stage0's IR escape and f64 hex, recorded in a golden
    // while it was in the tree, `node:path` for
    // the module-identity hazard of §3a D3, and `JSON.stringify` / `Map` for
    // the rest.
    const supportOracle = spawnSync(
      "node",
      [path.join(root, "tests", "self", "support-oracle.js"), "--seed", seedSpec],
      {
        cwd: root,
        encoding: "utf8",
      }
    )
    const supportSummary = supportOracle.stdout.trim().split("\n").pop() ?? ""
    check(
      `src/ support library agrees with node and stage0's recorded answers (${supportSummary})`,
      supportOracle.status === 0,
      `${supportOracle.stdout}${supportOracle.stderr}`
    )

    // WP19 G2.4: the four comparisons that held stage1 against stage0 --
    // the type model, the diagnostics, the scope chain and the checker's whole
    // dump -- written down. They were green when they were retired, so stage1's
    // output *is* the agreed behaviour; `tests/self/goldens/` is that output
    // checked in, and `goldens.js` compares stage1's live answer against it.
    //
    // The seed is `seedSpec` above, passed in rather than looked up, so the tool
    // builds with the seed the rest of the run was built with.
    const goldens = spawnSync(
      "node",
      [
        path.join(root, "tests", "self", "goldens.js"),
        ...(process.env.UPDATE_GOLDENS === "1" ? ["--update"] : []),
        "--seed",
        seedSpec,
      ],
      { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }
    )
    const goldensSummary = goldens.stdout.trim().split("\n").pop() ?? ""
    check(
      `src/ prints what tests/self/goldens/ records, with no stage0 in it (${goldensSummary})`,
      goldens.status === 0,
      `${goldens.stdout}${goldens.stderr}`
    )

    // The other half of milestone S3: refusing the programs it should, for the
    // reason each case names. A dump comparison cannot see that, so every
    // `reject_*` case and every `tests/link/` negative is run through
    // `src/dump/checked.ts` and its own expected fragments are required of the
    // output -- the assertion section A makes of the driver, made of the checker
    // on its own.
    const rejectOracle = spawnSync(
      "node",
      [path.join(root, "tests", "self", "reject-oracle.js"), "--seed", seedSpec],
      {
        cwd: root,
        encoding: "utf8",
        maxBuffer: 64 * 1024 * 1024,
      }
    )
    const rejectSummary = rejectOracle.stdout.trim().split("\n").pop() ?? ""
    check(
      `src/ refuses every negative case with the message it pins (${rejectSummary})`,
      rejectOracle.status === 0,
      `${rejectOracle.stdout}${rejectOracle.stderr}`
    )

    // WP19 G2.1: the successor to the IR and interop oracles, which held stage1
    // against stage0 and retired with it (`docs/wp19-stage0-retirement.md` §2B).
    // `nish-cmp` compares the **last released** `nish` with HEAD over the same
    // corpus, byte for byte — Go's `toolstash -cmp` — and a difference has to
    // be named in `CHANGELOG.md` before it goes green.
    //
    // It needs a released `nish` to compare with, so without `NISH_BOOTSTRAP`
    // it skips rather than runs, and the skip is counted and says why: a
    // comparison against nothing that reported PASS would be exactly the
    // green-run-proving-less problem the summary at the bottom of this file
    // exists to expose. Set `NISH_BOOTSTRAP` to the seed -- the variable
    // `scripts/bootstrap.sh` reads -- and it runs. Budget about three minutes
    // for it when it does: it is the whole corpus twice.
    // The gate's own comparison logic, driven here because the gate itself
    // skips on any machine with no seed -- which is most of them -- so nothing
    // else would exercise it. It is
    // the one piece of that tool that can make two DIFFERING files look equal,
    // so it is the piece worth a stand-in (`reject-oracle.js`'s `selfCheck` and
    // `scripts/verify-binaries.sh` are the precedent).
    //
    // Why the tool needs it at all: two compilers are never installed in one
    // directory, and a module reached as `nish/<name>` is named by the path the
    // compiler found it at, so the seed writes its own unpacked path where HEAD
    // writes `std/text.ts`. Measured against the v0.5.0 seed, that is four
    // undeclared differences over two programs and nothing else -- a red gate
    // for a property no cross-install comparison can have.
    check(
      "nish-cmp: its own package-root normalisation is right (stand-in inputs, not the corpus)",
      selfCheckRoots() === null,
      String(selfCheckRoots())
    )
    check(
      "nish-cmp: a compiler's own root is derived the way the compiler derives it",
      packageRootOf(NISH) === root && packageRootOf(path.join(root, "build", "self", "compile")) === root,
      `build/nish-test -> ${packageRootOf(NISH)}, ` +
        `build/self/compile -> ${packageRootOf(path.join(root, "build", "self", "compile"))}, root is ${root}`
    )
    check(
      "nish-cmp: removing a root leaves the module path, and a sibling directory alone",
      withoutOwnRoot("; ModuleID = '/opt/nish/std/text.ts'", "/opt/nish") === "; ModuleID = 'std/text.ts'" &&
        withoutOwnRoot("/opt/nish-old/std/a.ts", "/opt/nish") === "/opt/nish-old/std/a.ts",
      `${withoutOwnRoot("; ModuleID = '/opt/nish/std/text.ts'", "/opt/nish")} | ` +
        `${withoutOwnRoot("/opt/nish-old/std/a.ts", "/opt/nish")}`
    )
    // The other thing two releases cannot agree about: a `-g` build records
    // `producer: "nish <version>"`, and the reference is the last release while
    // HEAD carries the next number from the commit that bumps it. Measured
    // against the v0.6.0 seed on the 0.7.0 bump, that is seven undeclared
    // differences, one line each, all in `dbg_*` cases -- the same digits
    // `normaliseProducer` lets go for the goldens.
    check(
      "nish-cmp: its own producer-version normalisation is right (stand-in inputs, not the corpus)",
      selfCheckVersions() === null,
      String(selfCheckVersions())
    )
    // The one rewrite a declaration may apply to the candidate: the binary
    // hardening's module flags and attribute, removed and nothing else.
    check(
      "nish-cmp: its hardening undo removes the hardening and nothing else (stand-in inputs, not the corpus)",
      selfCheckHardening() === null,
      String(selfCheckHardening())
    )
    // And the lookup that decides whether a declared difference is excused: its
    // words may be in CHANGELOG.md or in the section scripts/changelog-gen.mjs
    // would render for the commits not yet released, and a pending section that
    // could not be read excuses nothing.
    check(
      "nish-cmp: a declaration's words are found in CHANGELOG.md or the pending release notes, and nowhere else (stand-in inputs)",
      selfCheckNotes() === null,
      String(selfCheckNotes())
    )
    // And the declarations themselves, in the shared list and in every file of
    // tests/nish-cmp/: an entry naming no program, file or undo matches every
    // difference in every program, so with one declared nish-cmp passes whatever
    // HEAD emits.
    check(
      "nish-cmp: every declaration names a program, a file or an undo, and TWO_STDS excuses only its one refusal (stand-in inputs, DECLARED and tests/nish-cmp/)",
      selfCheckDeclarations() === null,
      String(selfCheckDeclarations())
    )
    await runNishCmpDeclaredChecks({ check, root })

    // The fuzz run's declarations, by the same argument: an intended change to
    // the IR is accepted only where an entry names the function and both
    // attribute groups, and an entry nothing uses fails, but the run that
    // applies them needs a seed. #438 is what an undeclared one costs: #427's
    // CG-8 moved `nish_str_concat`'s group, and every seeded `npm test` went red.
    for (const [label, failure] of fuzzDeclarations()) {
      check(`fuzz --stage1: ${label} (fabricated modules)`, failure === null, String(failure))
    }

    // The same equality on programs nobody wrote. The corpus is checked in and
    // therefore finite and adapted-to; the WP13 fuzzer generates random
    // straight-line programs, and here the released `nish` and HEAD are each
    // asked for the IR of every one and the texts compared byte for byte,
    // module set included (`fuzz.js --stage1`, docs/wp13-differential.md "The
    // fuzzer"). Sixteen programs from one fixed seed, which is a time budget
    // rather than a coverage judgement -- about a third of a second each, plus
    // one link. A failure reproduces from the summary line.
    // Both need the released compiler, so both wait for the same variable and
    // share one counted skip without it.
    if (!process.env.NISH_BOOTSTRAP) {
      skip(
        "NISH_BOOTSTRAP is unset: there is no released nish to compare HEAD against, so " +
          "tests/nish-cmp.js (WP19 G2) and tests/differential/fuzz.js --stage1 did not run"
      )
    } else {
      // `cmpSince` in .github/seed-targets.json names the first release this gate
      // may be asked about, and CI's `seeds` job gives nish-cmp no row for an
      // older one; the same rule here, read from the same field, so a run seeded
      // with such a release reports a counted skip rather than a red it was
      // told in advance to expect. The note beside the field says why.
      const cmpSince = JSON.parse(
        fs.readFileSync(path.join(root, ".github", "seed-targets.json"), "utf8")
      ).cmpSince
      const released = resolveSeed(process.env.NISH_BOOTSTRAP)
      const seedVersion =
        released.error === undefined
          ? /^nish (\S+)$/m.exec(spawnSeed(released, ["--version"]).stdout ?? "")?.[1]
          : undefined
      if (seedVersion !== undefined && !notAfter(cmpSince, seedVersion)) {
        skip(
          `NISH_BOOTSTRAP is nish ${seedVersion}, older than cmpSince ${cmpSince} in .github/seed-targets.json, ` +
            "so tests/nish-cmp.js (WP19 G2) and tests/differential/fuzz.js --stage1 did not run"
        )
      } else {
        const nishCmp = spawnSync("node", [path.join(root, "tests", "nish-cmp.js")], {
          cwd: root,
          encoding: "utf8",
          maxBuffer: 64 * 1024 * 1024,
        })
        const nishCmpSummary = nishCmp.stdout.trim().split("\n").pop() ?? ""
        check(
          `the released nish and HEAD write the same bytes (${nishCmpSummary})`,
          nishCmp.status === 0,
          `${nishCmp.stdout}${nishCmp.stderr}`
        )

        // The window starts where the last fuzz.js declaration (the arena scope
        // a returned argument gives its caller) needed it, at 20261008, whose
        // window holds 20261008, 20261010 and 20261011, three programs whose
        // `main` gains one; a new entry no program in the run uses fails as
        // stale, so it moves with the next one. Any 16 programs are as random.
        const stage1FuzzSeed = 20261008
        const stage1Fuzz = spawnSync(
          "node",
          [
            path.join(root, "tests", "differential", "fuzz.js"),
            "--stage1",
            "--seed",
            String(stage1FuzzSeed),
            "--count",
            "16",
          ],
          { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }
        )
        const stage1FuzzSummary =
          stage1Fuzz.stdout
            .trim()
            .split("\n")
            .filter((l) => l.startsWith("fuzz: stage1 seed="))
            .pop() ?? ""
        check(
          `the released nish and HEAD emit the same IR for random programs (${stage1FuzzSummary || `seed=${stage1FuzzSeed}`})`,
          stage1Fuzz.status === 0,
          `${stage1Fuzz.stdout}${stage1Fuzz.stderr}`
        )
      }
    }

    // S5, and the claim the work package exists for: `src/` compiles `src/`.
    // stage1 is `src/` built by the seed, stage2 is `src/` built by stage1,
    // stage3 is `src/` built by stage2. `IR(stage1) == IR(stage2)` is the
    // fixed point -- nothing about the seed leaks into the result any more --
    // and stage3 must be byte-identical to stage2 so the binaries are compared
    // as well as the text. Three links, so it is the slowest check here.
    //
    // It is also a check CI was running twice. ci.yml's
    // `bootstrap` job has a row per seed the last release attaches, and its
    // x86_64-linux row runs `scripts/bootstrap.sh --verify` on the runner the
    // `test` job uses, with the seed the `test` job fetches -- `seeds` reads the
    // newest release and scripts/fetch-seed.sh the latest one, which are the
    // same tag unless a prerelease heads the list, and .github/seed-matrix.sh
    // turns red on a newest tag that is not a plain version.
    // `--verify` asserts these two equalities, byte for byte, with the speed
    // profile this check uses (the profile changes the link, not the IR). About
    // eighty seconds of the `test` job, the critical path, bought nothing the
    // run did not already have in parallel.
    //
    // So the `test` job passes `--delegate-fixed-point`, and when the request is
    // honest the check is delegated to that row rather than run here: counted as
    // delegated, not as passed, and not as a skip -- a skip says "unproven", and
    // this is proved, by a job the summary names. What makes the request honest:
    //
    //   * It is a GitHub Actions run. The flag is a claim about the workflow this
    //     run is part of; from a terminal it names a job that is not running, and
    //     the check runs here as it always has. A local `npm test` pays for the
    //     fixed point, and is the only place outside CI that proves it.
    //   * This host has a seed row, which is to say a `bootstrap` row: the job is
    //     named from .github/seed-targets.json by this host's triple, the way the
    //     `seeds` job names it. A host with no seed target has no row to hand the
    //     check to, and it runs here.
    //   * That row exists whenever this job can go green. x86_64-linux has been
    //     due since 0.1.1, so a release that does not carry its seed turns
    //     `seeds` red (.github/seed-matrix.sh); and with no release at all
    //     scripts/fetch-seed.sh has nothing to fetch and this job is red before
    //     it gets here. release.yml runs this whole workflow through
    //     `workflow_call` and its `release` job is `needs: ci`, so a red row
    //     stops a release as a red check here would.
    //   * The workflow still says so. The check after this one reads ci.yml and
    //     fails if the `test` job asks for the delegation while the `bootstrap`
    //     job has stopped running `scripts/bootstrap.sh --verify`, and the one
    //     after that holds `--verify` to asserting both equalities.
    //
    // Nothing reads what this check builds: tests/self/bootstrap.js deletes its
    // stages on the way out, and the checks below build their own. And the
    // equalities are not absent from the `test` job even so -- the perturbed-seed
    // check below runs `--verify` over three debug-profile stages and requires
    // both to hold.
    const fixedPointName = "src/ compiles src/: the bootstrap reaches a fixed point"
    const hostSeedTarget = JSON.parse(
      fs.readFileSync(path.join(root, ".github", "seed-targets.json"), "utf8")
    ).targets.find((t) => t.triple === HOST_TRIPLE)
    if (
      process.argv.includes("--delegate-fixed-point") &&
      process.env.GITHUB_ACTIONS === "true" &&
      hostSeedTarget !== undefined
    ) {
      delegate(
        fixedPointName,
        `ci.yml's \`bootstrap (${hostSeedTarget.asset})\` job, which runs scripts/bootstrap.sh --verify with the same seed`
      )
    } else {
      const bootstrap = spawnSync(
        "node",
        [path.join(root, "tests", "self", "bootstrap.js"), "--seed", seedSpec],
        {
          cwd: root,
          encoding: "utf8",
          maxBuffer: 64 * 1024 * 1024,
        }
      )
      const bootstrapSummary = bootstrap.stdout.trim().split("\n").pop() ?? ""
      check(
        `${fixedPointName} (${bootstrapSummary})`,
        bootstrap.status === 0,
        `${bootstrap.stdout}${bootstrap.stderr}`
      )
    }

    // The delegation above is a claim about ci.yml, read for it on every run
    // with the sanitizers' twin, under "ci.yml: the `test` job delegates the
    // fixed point" below: cheaply, and outside this section, which builds.

    // A sharded job runs `--shard "$SHARD/<n>"` over a `shard:` list,
    // and the two numbers are written apart. A list shorter than `n` is a green
    // run in which the missing shard's programs ran nowhere; a longer one is a
    // shard the suite refuses. So the list's length is held to `n`, for the
    // Nish runner's and the macOS `net_` job's. The suite's own list and flags
    // are the ones `scope` writes, held to one another below.
    for (const job of ["runner", "runtime-net"]) {
      const text = ciJob(ciYmlText, job)
      const list = /^\s+shard: \[([\d, ]+)\]$/m.exec(text)
      const flag = /^\s+SHARD: \$\{\{ matrix\.shard \}\}$/m.test(text)
        ? /--shard "\$SHARD\/(\d+)"/.exec(text)
        : null
      const shards = list ? list[1].split(",").map((n) => Number(n.trim())) : []
      check(
        `ci.yml: the \`${job}\` job's shard list is 1..n for the n its --shard names`,
        flag !== null && shards.length === Number(flag[1]) && shards.every((n, i) => n === i + 1),
        `shard list: ${list ? list[1] : "(none)"}, --shard .../${flag ? flag[1] : "(none)"}`
      )
    }

    {
      const { suite, lanes } = ciScope.decide({ event: "push" })
      const { shards, plan } = ciScope.planTests(suite, lanes)
      const flags = shards.map((n) => plan[`s${n}`].args)
      check(
        "ci.yml: the `test` job's shard list is 1..n for the n its --shard names",
        /^\s+shard: \$\{\{ fromJSON\(needs\.scope\.outputs\.shards\) \}\}$/m.test(ciJob(ciYmlText, "test")) &&
          shards.length > 1 &&
          shards.every((n, i) => n === i + 1 && flags[i] === `--shard ${n}/${shards.length}`),
        `${shards.join()}: ${flags.join(", ")}`
      )
    }

    // A step of the `test` job that serves one section runs in the shard that
    // has the section, which `scope` says by a need (`NEEDS`). In a full run
    // that is the shard the harness pins the section to.
    const needing = (need) =>
      `contains(fromJSON(needs.moved.outputs.plan || needs.scope.outputs.plan)[format('s{0}', matrix.shard)].needs, '${need}')`
    const pinnedAs = (need, key) =>
      ciScope.NEEDS[need].sections.includes(key) && ciScope.NEEDS[need].shard === DEALT_SECTIONS[key].pinned

    // The steps after the suite that read the `simd` group's binaries
    // (build/test/simd/) or its kernels' lines run where the group does, or
    // they read a file no step there wrote.
    const testJobText = ciJob(ciYmlText, "test")
    const simdSteps = testJobText
      .split(/\n(?= {6}- name: )/)
      .filter((step) => /build\/test\/simd\/|(aes|sha256|chacha20|crc32|adler32) kernel: /.test(step))
    const strayed = simdSteps.filter((step) => !step.includes(`if: ${needing("simd")}\n`))
    check(
      `ci.yml: the \`test\` job's ${simdSteps.length} steps that read the simd group run in its shard`,
      simdSteps.length > 0 && pinnedAs("simd", "simd") && strayed.length === 0,
      strayed.map((step) => step.split("\n")[0]).join("\n")
    )

    // The step that installs mingw-w64 and Wine runs in the shard that has the
    // `sqliteLink` group, the windows section, or that section is a counted
    // skip in every shard and nothing goes red.
    {
      const wineSteps = ciJob(ciYmlText, "test")
        .split(/\n(?= {6}- name: )/)
        .filter((step) => /packages: .*\bwine64\b/.test(step))
      check(
        `ci.yml: the \`test\` job installs Wine in one step, in the windows section's shard`,
        pinnedAs("wine", "sqliteLink") &&
          wineSteps.length === 1 &&
          wineSteps[0].includes(`if: runner.os == 'Linux' && ${needing("wine")}\n`),
        wineSteps.map((step) => step.split("\n")[0]).join("\n") || "no step installs wine64"
      )
      // The step that uploads build/windows-exe/ for the windows-native job runs
      // there too: no other shard links a Windows program, and an upload from
      // one would fail on its missing directory.
      const uploadSteps = ciJob(ciYmlText, "test")
        .split(/\n(?= {6}- name: )/)
        .filter((step) => step.includes("build/windows-exe/"))
      check(
        `ci.yml: the \`test\` job uploads build/windows-exe/ in one step, in the windows section's shard`,
        pinnedAs("wine", "sqliteLink") &&
          uploadSteps.length === 1 &&
          uploadSteps[0].includes(`if: \${{ !cancelled() && ${needing("wine")} }}\n`) &&
          uploadSteps[0].includes("name: windows-exe\n") &&
          ciJob(ciYmlText, "windows-native").includes("name: windows-exe\n"),
        uploadSteps.map((step) => step.split("\n")[0]).join("\n") || "no step uploads build/windows-exe/"
      )
      // Git for Windows refuses to check out any tree holding a reserved device
      // name (tests/link/ffi_nul_guarded/nul.ts), sparse cone or not, so the
      // windows-native job checks nothing out and the artifact carries every
      // fixture directory its programs read.
      const nativeJob = ciJob(ciYmlText, "windows-native")
      const fixtureDirs = [
        "tests/cases/",
        "tests/fuzz/corpus/json-value/",
        "tests/json-conformance/",
        "tests/json-schema-suite/",
        "tests/json-schema-suite-format/",
        "tests/json-suite/",
        "tests/yaml-suite/",
      ]
      const missingFixtures = fixtureDirs.filter(
        (d) => !(uploadSteps[0] ?? "").includes(`            ${d}\n`)
      )
      check(
        "ci.yml: the windows-native job checks nothing out, and the windows-exe artifact carries the fixture directories its programs read",
        !/actions\/checkout@/.test(nativeJob) &&
          missingFixtures.length === 0 &&
          nativeJob.includes("working-directory: ${{ runner.temp }}/windows-exe\n"),
        [
          /actions\/checkout@/.test(nativeJob) ? "windows-native has an actions/checkout step" : "",
          ...missingFixtures.map((d) => `the upload step does not carry ${d}`),
        ]
          .filter(Boolean)
          .join("\n") || "the run step does not run from the artifact's root"
      )
      // `actions/download-artifact` opens every entry's file at once, and Node on
      // Windows holds at most 8,192 open files. The artifact has more entries
      // than that, so the action must leave it zipped for tar (#4389).
      const downloadStep = nativeJob
        .split(/\n(?= {6}- )/)
        .filter((step) => /uses: actions\/download-artifact@/.test(step))
      check(
        "ci.yml: the windows-native job unpacks the windows-exe artifact with tar, not in the download action",
        downloadStep.length === 1 &&
          /^ {10}skip-decompress: true$/m.test(downloadStep[0]) &&
          /^ +"\$SYSTEMROOT\/System32\/tar\.exe" -xf windows-exe-zip\/windows-exe\.zip -C windows-exe$/m.test(
            nativeJob
          ),
        "the download step lacks `skip-decompress: true`, or no step unpacks its zip with tar"
      )
      // The shards upload the artifact, and a red `quick` skips them. A shard that
      // failed may still have uploaded it, so only a skipped `test` keeps the job off.
      const nativeIf = /^ {4}if: (.*)$/m.exec(nativeJob)?.[1] ?? ""
      check(
        "ci.yml: the windows-native job does not start when the shards that link its programs were skipped",
        / && needs\.test\.result != 'skipped' /.test(nativeIf) &&
          /^ {4}needs: \[(?:.*, )?test(?:, .*)?\]$/m.test(nativeJob),
        nativeIf
      )
    }

    // WP19 G3: which equalities `scripts/bootstrap.sh --verify` asserts, and
    // this check is what stops that from drifting.
    //
    // `IR(seed) == IR(stage1)` asks whether codegen has changed since the seed
    // was released, which forbids every improvement a release cycle exists to
    // carry and says nothing about the bootstrap, so it is reported and not
    // asserted. (While stage0 was a seed the same comparison was diverse
    // double-compiling, and was asserted; that went with stage0's `src/`.)
    // `IR(stage1) == IR(stage2)` and `stage3 == stage2` are properties of the
    // working tree alone and are asserted for every seed.
    //
    // The run uses the debug profile, where three stages cost about eight
    // seconds rather than the speed profile's minutes; what is under test is
    // the decision, not the code the linker produced.
    const seedWork = (name) => path.join(buildDir, "seed-equality", name)
    const runBootstrap = (name, env) =>
      spawnSync(
        "bash",
        [
          path.join(root, "scripts", "bootstrap.sh"),
          "--verify",
          "--profile",
          "debug",
          "--work",
          seedWork(name),
          "-o",
          path.join(seedWork(name), "nish"),
        ],
        { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024, env: { ...process.env, ...env } }
      )

    // A seed guaranteed to differ: the seed this run was built with, wrapped so
    // that it emits `--no-stack-alloc`, which moves every stack value to the
    // heap in the IR it writes for `src/` -- the
    // same shape of difference a codegen improvement makes, and the shape that
    // broke this run when the first one landed. A released seed differs from
    // HEAD already, but by however much codegen moved since that release, which
    // may be nothing; the wrapper is what makes the difference certain. It still
    // builds a working stage1, so the fixed point is untouched and stays
    // asserted.
    //
    // The difference has to actually be there: a run where nothing differs
    // would pass this check while proving nothing, so the count is read out of
    // the note and required to be non-zero.
    const perturbedSeed = seedWork("seed-heap.mjs")
    fs.mkdirSync(path.dirname(perturbedSeed), { recursive: true })
    fs.writeFileSync(
      perturbedSeed,
      "// Generated by tests/run.js: the seed, emitting IR with nothing on the stack.\n" +
        `import { spawnSync } from "node:child_process";\n` +
        "const args = process.argv.slice(2);\n" +
        `const asking = args.includes("--version") || args.includes("--help");\n` +
        `const r = spawnSync(${JSON.stringify(seed.cmd)}, [...${JSON.stringify(seed.prefix)}, ...args,` +
        ` ...(asking ? [] : ["--no-stack-alloc"])], { stdio: "inherit" });\n` +
        "process.exit(r.status === null ? 70 : r.status);\n"
    )
    const released = runBootstrap("released", { NISH_BOOTSTRAP: perturbedSeed })
    const note = /note: IR\(seed\) vs IR\(stage1\): (\d+) of (\d+) modules differ/.exec(released.stdout)
    check(
      `a seed that emits different IR has the difference reported and not asserted (${
        note ? `${note[1]} of ${note[2]} modules` : "no note printed"
      })`,
      released.status === 0 &&
        note !== null &&
        Number(note[1]) > 0 &&
        released.stdout.includes("Not a bootstrap failure") &&
        /IR\(stage1\) == IR\(stage2\): \d+ modules identical/.test(released.stdout) &&
        released.stdout.includes("stage3 == stage2: byte-identical binaries"),
      `${released.status}:\n${released.stdout}${released.stderr}`
    )

    // The deployment path (docs/wp14-selfhost.md §7). The check above proves
    // the fixed point and then deletes every compiler it built; this one
    // proves the artifact: `scripts/bootstrap.sh` builds a compiler you can
    // keep, and that compiler is the whole command line — the output planning,
    // the directory creation and the link step included, which is D4 reversed
    // (§7a). Everything below runs the binary itself, with no wrapper in the
    // way. One stage rather than three, because what is under test here is the
    // recipe and the driver, not the equalities.
    const shipDir = path.join(buildDir, "selfhost")
    fs.rmSync(shipDir, { recursive: true, force: true })
    const compiler = path.join(shipDir, "nish")
    const shipped = spawnSync(
      "bash",
      [
        path.join(root, "scripts", "bootstrap.sh"),
        "--stages",
        "1",
        "--profile",
        "debug",
        "--work",
        shipDir,
        "-o",
        compiler,
        "--quiet",
      ],
      {
        cwd: root,
        encoding: "utf8",
        maxBuffer: 64 * 1024 * 1024,
        env: { ...process.env, NISH_BOOTSTRAP: seedSpec },
      }
    )
    if (
      check(
        "scripts/bootstrap.sh builds the self-hosted compiler from source",
        shipped.status === 0 && fs.existsSync(compiler),
        `${shipped.stdout}${shipped.stderr}`
      )
    ) {
      // One module: the IR lands next to the binary as `<exe>.ll`, which is
      // where stage0's `--link` puts it too.
      const hello = path.join(shipDir, "hello")
      const one = spawnSync(
        compiler,
        withAllowPanics(compiler, ["examples/hello.ts", "--link", hello, "--profile", "debug"]),
        {
          cwd: root,
          encoding: "utf8",
        }
      )
      const ranHello = one.status === 0 ? spawnSync(hello, [], { encoding: "utf8" }) : null
      check(
        "the self-hosted compiler: the self-hosted compiler links and runs examples/hello.ts",
        one.status === 0 &&
          fs.existsSync(`${hello}.ll`) &&
          ranHello !== null &&
          ranHello.status === 0 &&
          ranHello.stdout === "hello from Nish\n",
        `${one.stdout}${one.stderr}${ranHello ? `ran: ${ranHello.status} ${JSON.stringify(ranHello.stdout)}` : ""}`
      )

      // Two modules: the compiler makes the `<exe>.modules/` directory itself
      // now, and `main()` returns the exit code.
      const multi = path.join(shipDir, "multi")
      const many = spawnSync(
        compiler,
        withAllowPanics(compiler, ["examples/multi/main.ts", "--link", multi, "--profile", "debug"]),
        {
          cwd: root,
          encoding: "utf8",
        }
      )
      const ranMulti = many.status === 0 ? spawnSync(multi, [], { encoding: "utf8" }) : null
      const emitted = fs.existsSync(`${multi}.modules`)
        ? fs
            .readdirSync(`${multi}.modules`)
            .filter((f) => f.endsWith(".ll"))
            .sort()
        : []
      check(
        "the self-hosted compiler: a program with imports links from <exe>.modules/ and exits 49",
        many.status === 0 &&
          emitted.join(",") === "main.ll,math.ll" &&
          ranMulti !== null &&
          ranMulti.status === 49,
        `${many.stdout}${many.stderr}modules: ${emitted.join(",")}${ranMulti ? ` exit ${ranMulti.status}` : ""}`
      )

      // `-g` reaches both halves: the compiler puts the DWARF in the `.ll` and
      // hands `-g` to
      // scripts/build.sh, so the DWARF in the .ll survives the link instead of
      // being stripped with the profile. A `.debug_info` section in the linked
      // binary is the end-to-end proof; the metadata in the IR is what the
      // oracle compares byte for byte.
      const dbgExe = path.join(shipDir, "hello-g")
      const withG = spawnSync(
        compiler,
        withAllowPanics(compiler, ["examples/hello.ts", "--link", dbgExe, "--profile", "debug", "-g"]),
        {
          cwd: root,
          encoding: "utf8",
        }
      )
      const dbgIr = fs.existsSync(`${dbgExe}.ll`) ? fs.readFileSync(`${dbgExe}.ll`, "utf8") : ""
      const dwarf =
        withG.status === 0 && HAS_LLVM_DWARFDUMP
          ? spawnSync("llvm-dwarfdump", ["--debug-info", dbgExe], {
              encoding: "utf8",
              maxBuffer: 64 * 1024 * 1024,
            })
          : null
      // Without llvm-dwarfdump, read the section table clang already wrote.
      const hasDwarf = dwarf
        ? dwarf.status === 0 && dwarf.stdout.includes("DW_TAG_compile_unit")
        : withG.status === 0 && fs.readFileSync(dbgExe).includes("debug_info")
      check(
        "the self-hosted compiler: -g reaches the compiler and the linked program carries DWARF",
        withG.status === 0 &&
          dbgIr.includes("!llvm.dbg.cu") &&
          dbgIr.includes('distinct !DISubprogram(name: "main"') &&
          hasDwarf,
        `${withG.status}: ${withG.stdout}${withG.stderr}${dwarf ? dwarf.stdout.slice(0, 400) : ""}`
      )
      if (!HAS_LLVM_DWARFDUMP) {
        skip("the self-hosted compiler: -g names a compile unit: llvm-dwarfdump not found")
      }

      // stage1 answers `--version` itself: `src/driver/branding.ts` carries the
      // version as a constant because stage1 cannot read `package.json`, so
      // this is what catches the two drifting apart at the next release bump.
      const ourVersion = spawnSync(compiler, withAllowPanics(compiler, ["--version"]), {
        cwd: root,
        encoding: "utf8",
      })
      check(
        "the self-hosted compiler: --version names the release package.json does",
        ourVersion.status === 0 &&
          ourVersion.stdout ===
            `nish ${JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8")).version}\n`,
        JSON.stringify(ourVersion.stdout)
      )

      // `--json` is the editor-facing diagnostic shape: the objects, their
      // order and their spans. A multi-error program is the case worth
      // pinning, because it is also the one that proves stage1 collected every
      // error rather than stopping at the first.
      //
      // The `.err` sidecars cannot see a whole span on their own -- they are
      // matched as substrings, so the caret run they pin fixes a start column
      // but not an end one, and the two compilers once printed the same
      // sentence for `reject_ffi_pointer_array` while spanning it on `CPtr[]`
      // and on `CPtr` respectively (WP27 S2). A case joins this list when its
      // span is the property under test, and the spans are written out here,
      // `line:column-endLine:endColumn` per object, because they were agreed
      // between the two compilers before stage0 retired and nothing else pins
      // them now.
      const jsonCases = [
        ["reject_multi_error", ["2:10-2:18 NL2231", "6:19-6:20 NL2185", "11:10-11:16 NL2231"]],
        ["reject_ffi_pointer_array", ["21:18-21:22 NL2323"]],
        ["reject_ffi_pointer_type_argument_fn", ["22:13-22:18 NL2323"]],
        // WP33 R1: Phase 0 ends a module at its first refusal, and the pass 1
        // `for...of` sweep recovers per declaration; a `.err` cannot count.
        ["reject_stmt_forms_together", ["8:3-9:4 NL1056"]],
        ["reject_for_of_heads_together", ["4:3-6:4 NL2133", "12:8-12:9 NL2135"]],
        // The expression forms: Phase 0's end the module the same way, and the
        // checker's pass 1 sweep reports once per declaration, ahead of the
        // declaration's own collection.
        ["reject_expr_forms_together", ["6:50-6:56 NL1047"]],
        ["reject_expr_sweep_together", ["6:18-6:26 NL2210", "8:40-8:51 NL2254", "10:35-10:41 NL2237"]],
        // The declaration forms, the same two ways.
        ["reject_decl_forms_together", ["5:1-7:2 NL1044"]],
        ["reject_decl_sweep_together", ["12:18-12:19 NL2292", "17:8-17:15 NL2038", "20:23-20:24 NL2292"]],
        ["reject_type_keyof_constraint", ["14:32-14:41 NL2038", "16:28-16:37 NL2038", "21:20-21:29 NL2038"]],
        // A type parameter list that repeats a name: one diagnostic, on the
        // first repeat, however many there are.
        ["reject_generic_duplicate_type_parameter_triple", ["5:19-5:20 NL2302"]],
        // The function and binding forms, all the checker's: one per
        // declaration, the first in source order.
        [
          "reject_fn_sweep_together",
          [
            "18:22-18:38 NL2192",
            "20:14-20:19 NL2096",
            "22:14-22:20 NL2254",
            "24:23-24:30 NL2605",
            "26:10-26:19 NL2096",
            "28:24-28:30 NL2254",
            "30:1-30:33 NL2084",
          ],
        ],
        // The class, interface and enum forms: one per declaration, the first
        // in source order, and a member header the collector refuses first.
        [
          "reject_cls_sweep_together",
          [
            "4:3-4:22 NL2027",
            "7:3-7:19 NL2116",
            "10:3-10:12 NL2090",
            "14:15-14:28 NL2234",
            "16:1-18:2 NL2168",
            "20:3-20:28 NL2116",
            "23:3-23:19 NL2213",
            "26:17-26:31 NL2215",
            "29:19-29:40 NL2258",
            "30:1-30:24 NL2286",
            "31:1-33:2 NL2018",
          ],
        ],
      ]
      for (const [jsonName, spans] of jsonCases) {
        const jsonCase = path.join("tests", "cases", `${jsonName}.ts`)
        const ourJson = spawnSync(compiler, withAllowPanics(compiler, [jsonCase, "--json"]), {
          cwd: root,
          encoding: "utf8",
        })
        let got = []
        try {
          got = ourJson.stdout
            .split("\n")
            .filter(Boolean)
            .map((line) => JSON.parse(line))
            .map((o) => `${o.line}:${o.column}-${o.endLine}:${o.endColumn} ${o.code}`)
        } catch {
          got = ["(stdout is not one JSON object per line)"]
        }
        check(
          `the self-hosted compiler: ${jsonName}'s --json diagnostics carry the spans they are pinned to`,
          ourJson.status === 1 && ourJson.stderr === "" && got.join(", ") === spans.join(", "),
          `wanted ${spans.join(", ")}\ngot ${got.join(", ")}\n${ourJson.stdout}${ourJson.stderr}`
        )
      }

      // WP21 S2: the walk up to `node_modules` has to reach the directories
      // Node reaches, and the working directory is what makes that hard.
      // `tests/link/package_above` installs the package *above* the directory
      // the compiler is run in -- `proj/node_modules` beside `proj/src/main.ts`,
      // which is what npm produces -- and is compiled the way that program is
      // compiled, `nish main.ts` from stage0's `src/`. stage1 has no `process.cwd()`
      // (WP19 §A3) and climbs past `.` by spelling `..`, so a stage1 that
      // stopped where `dirname` stops answered `` Cannot find package
      // `pkg_above` `` for a program that resolves. The two modules are the
      // entry and the package it found.
      const aboveSrc = path.join(root, "tests", "link", "package_above", "src")
      if (fs.existsSync(path.join(aboveSrc, "main.ts"))) {
        const ourDir = path.join(shipDir, "package_above-stage1") + path.sep
        fs.rmSync(ourDir, { recursive: true, force: true })
        const ourAbove = spawnSync(compiler, withAllowPanics(compiler, ["main.ts", "-o", ourDir]), {
          cwd: aboveSrc,
          encoding: "utf8",
        })
        const ourModules = llFilesIn(ourDir)
        check(
          "the self-hosted compiler: a package above the working directory resolves",
          ourAbove.status === 0 && ourModules.join(",") === "index.ll,main.ll",
          `stage1 ${ourAbove.status}: ${ourAbove.stdout}${ourAbove.stderr}modules [${ourModules.join(" ")}]`
        )
      }

      // WP21 S2, the other half of that walk: an ancestor the module's own name
      // does not spell. `tests/link/package_doubled` installs the package one
      // `node_modules` inside another and is compiled from inside
      // `node_modules/app`, so the ancestor is `..` -- a directory named without
      // being named. Node steps over a `node_modules` ancestor and so does the
      // compiler wherever the name spells one, but `..` spells nothing, and the
      // compiler has no way to learn what it is: stage1 has no `process.cwd()`
      // (WP19 §A3) and the language has no `statSync`, which is what naming a
      // directory from below would take. So it searches it, and finds the
      // package, which is the answer stage0 gave too while there was one.
      const doubledSrc = path.join(root, "tests", "link", "package_doubled", "node_modules", "app")
      if (fs.existsSync(path.join(doubledSrc, "main.ts"))) {
        const ourDir = path.join(shipDir, "package_doubled-stage1") + path.sep
        fs.rmSync(ourDir, { recursive: true, force: true })
        const ourDoubled = spawnSync(compiler, withAllowPanics(compiler, ["main.ts", "-o", ourDir]), {
          cwd: doubledSrc,
          encoding: "utf8",
        })
        const ourDoubledModules = llFilesIn(ourDir)
        check(
          "the self-hosted compiler: a `node_modules` ancestor no name spells is searched",
          ourDoubled.status === 0 && ourDoubledModules.join(",") === "index.ll,main.ll",
          `stage1 ${ourDoubled.status}: ${ourDoubled.stdout}${ourDoubled.stderr}` +
            `modules [${ourDoubledModules.join(" ")}]`
        )

        // The same tree named from its root, where the compiler *can* read the
        // ancestor's name and steps over it: the package is not found, and the
        // refusal says where it looked.
        const doubledRoot = path.join(root, "tests", "link", "package_doubled")
        const doubledEntry = path.join("node_modules", "app", "main.ts")
        const ourNamed = spawnSync(compiler, withAllowPanics(compiler, [doubledEntry, "-o", ourDir]), {
          cwd: doubledRoot,
          encoding: "utf8",
        })
        check(
          "the self-hosted compiler: a `node_modules` ancestor the name spells is stepped over",
          ourNamed.status === 1 &&
            ourNamed.stderr.includes(
              "error: Cannot find package `@nish-absent/zed`; no `node_modules` directory above the importing module has it"
            ),
          `stage1 ${ourNamed.status}: ${ourNamed.stderr}`
        )
      }

      // WP21 S3 and #198: a package is its real directory. `package_symlink` is
      // pnpm's layout, one package reached a second time through a link, which
      // is one package: `@shared.val` is defined once. `package_workspace` is a
      // workspace link to a directory outside any `node_modules`, whose own
      // relative import stays in that package rather than joining the root
      // package: `foo`'s `helper` is `@foo.helper` beside the program's
      // `@helper`, where it used to clash with it. Both are compiled the way a
      // user compiles them, `nish main.ts` from the fixture; the link loop above
      // runs them.
      for (const [workspaceName, wantDefines] of [
        ["package_symlink", ["@app2.twice(", "@shared.val("]],
        ["package_workspace", ["@foo.foo(", "@foo.helper(", "@helper("]],
      ]) {
        const ourDir = path.join(shipDir, `${workspaceName}-stage1`) + path.sep
        fs.rmSync(ourDir, { recursive: true, force: true })
        const ourBuild = spawnSync(compiler, withAllowPanics(compiler, ["main.ts", "-o", ourDir]), {
          cwd: path.join(root, "tests", "link", workspaceName),
          encoding: "utf8",
        })
        const defines = llFilesIn(ourDir)
          .flatMap((file) => fs.readFileSync(path.join(ourDir, file), "utf8").split("\n"))
          .filter(
            (line) => line.startsWith("define ") && !line.includes("@main(") && !line.includes("@nish_main(")
          )
          .map((line) => /@[\w.$]+\(/.exec(line)?.[0] ?? line)
          .sort()
        check(
          `the self-hosted compiler: ${workspaceName} is one package per real directory (${wantDefines.join(" ")})`,
          ourBuild.status === 0 && defines.join(" ") === wantDefines.join(" "),
          `stage1 ${ourBuild.status}: ${ourBuild.stdout}${ourBuild.stderr}defines [${defines.join(" ")}]`
        )
      }

      // WP15 §8 through the driver (WP19 G1). The analysis is pinned by the
      // performance section and the checked goldens already; what this pins is
      // the half that is the driver's -- that it prints the warnings at all,
      // on stderr, as JSON objects on stdout under `--json`, and not at all
      // under `--no-warn-performance`. A warning changes no exit code, so the
      // compile that carries it is a successful one. `wrote <file>` is dropped:
      // it names a path in a temporary directory.
      const perfCase = path.join("tests", "cases", "perf_str_concat_loop.ts")
      const perfOut = (dir) => path.join(shipDir, dir, "perf.ll")
      const withoutWrote = (text) =>
        text
          .split("\n")
          .filter((line) => !line.startsWith("wrote "))
          .join("\n")
      const ourPerf = spawnSync(compiler, withAllowPanics(compiler, [perfCase, "-o", perfOut("perf1")]), {
        cwd: root,
        encoding: "utf8",
      })
      const ourPerfJson = spawnSync(
        compiler,
        withAllowPanics(compiler, [perfCase, "-o", perfOut("perf1j"), "--json"]),
        {
          cwd: root,
          encoding: "utf8",
        }
      )
      const ourPerfOff = spawnSync(
        compiler,
        withAllowPanics(compiler, [perfCase, "-o", perfOut("perf1q"), "--no-warn-performance"]),
        {
          cwd: root,
          encoding: "utf8",
        }
      )
      check(
        "the self-hosted compiler: the performance warnings are printed, and --no-warn-performance silences them",
        ourPerf.status === 0 &&
          ourPerf.stderr.includes("performance: `out` is rebuilt") &&
          withoutWrote(ourPerf.stderr).trimEnd().endsWith("4 performance warnings") &&
          ourPerfJson.status === 0 &&
          ourPerfJson.stdout.split("\n").filter(Boolean).length === 4 &&
          ourPerfJson.stdout
            .split("\n")
            .filter(Boolean)
            .every((line) => JSON.parse(line).severity === "performance") &&
          ourPerfOff.status === 0 &&
          withoutWrote(ourPerfOff.stderr).trim() === "",
        `ours:\n${ourPerf.stderr}\nours --json:\n${ourPerfJson.stdout}\nours --no-warn-performance:\n${ourPerfOff.stderr}`
      )

      // `--emit-checked` through the driver, rather than through the
      // `dump_checked` entry `tests/self/goldens.js` spawns: the same text has
      // to come out of both, which is why one `src/dump/dump.ts` writes it for
      // both, and the entry's is the one the goldens hold. A whole program is
      // dumped module by module, the entry named as one.
      const dumpCase = path.join("examples", "multi", "main.ts")
      const ourDump = spawnSync(compiler, withAllowPanics(compiler, [dumpCase, "--emit-checked"]), {
        cwd: root,
        encoding: "utf8",
      })
      const dumpEntry = path.join(shipDir, "dump_checked")
      const dumpBuilt = spawnSync(
        compiler,
        withAllowPanics(compiler, ["src/dump/checked.ts", "--link", dumpEntry, "--profile", "debug"]),
        {
          cwd: root,
          encoding: "utf8",
        }
      )
      const viaEntry =
        dumpBuilt.status === 0
          ? spawnSync(dumpEntry, [dumpCase], { cwd: root, encoding: "utf8" })
          : {
              status: dumpBuilt.status,
              stdout: "",
              stderr: `could not link src/dump/checked.ts:\n${dumpBuilt.stderr}`,
            }
      check(
        "the self-hosted compiler: --emit-checked dumps a whole program as the dump entry does",
        ourDump.status === 0 &&
          viaEntry.status === 0 &&
          ourDump.stdout === viaEntry.stdout &&
          ourDump.stdout.includes("module examples/multi/main.ts (entry)") &&
          ourDump.stdout.includes("module examples/multi/math.ts"),
        `driver:\n${ourDump.stdout}${ourDump.stderr}\ndump entry ${viaEntry.status}:\n${viaEntry.stdout}${viaEntry.stderr}`
      )

      // No flag is stage0's by name any more (`--emit-ast` was the last, WP19
      // R1), so what this pins is the property the refusal was really about: a
      // flag the compiler does not know is refused rather than quietly
      // dropped, because a build that asked for something must not come out
      // without it and without being told. It answers exit 2, which is the
      // usage-error code the CLI contract fixes.
      const refused = spawnSync(
        compiler,
        withAllowPanics(compiler, ["examples/hello.ts", "--emit-sidecar"]),
        {
          cwd: root,
          encoding: "utf8",
        }
      )
      check(
        "the self-hosted compiler: an unknown flag is refused, not ignored",
        refused.status === 2 && refused.stderr.includes("--emit-sidecar"),
        `stage1 ${refused.status}: ${refused.stdout}${refused.stderr}`
      )

      // The `--help` contract: a request that succeeded goes to stdout with
      // exit 0, a refusal to stderr with exit 2. It is the shape that is pinned
      // here; the WP12 block pins the text.
      // Plain and a person's, whatever colour or agent the runner's shell says.
      const plainHelpEnv = { ...process.env, NO_COLOR: "1", NISH_AGENT: "0" }
      const ourHelp = spawnSync(compiler, withAllowPanics(compiler, ["--help"]), {
        cwd: root,
        encoding: "utf8",
        env: plainHelpEnv,
      })
      const ourRefusal = spawnSync(compiler, withAllowPanics(compiler, []), {
        cwd: root,
        encoding: "utf8",
        env: plainHelpEnv,
      })
      check(
        "the self-hosted compiler: --help answers on stdout with exit 0, and a usage error on stderr with exit 2",
        ourHelp.status === 0 &&
          ourHelp.stdout.includes("usage:") &&
          ourHelp.stderr === "" &&
          ourRefusal.status === 2 &&
          ourRefusal.stderr.includes("usage:") &&
          ourRefusal.stdout === "",
        `help ${ourHelp.status}:\n${ourHelp.stdout}${ourHelp.stderr}\nrefusal ${ourRefusal.status}:\n${ourRefusal.stdout}${ourRefusal.stderr}`
      )

      // The interop sidecars, and the directory each one needs. The bytes
      // themselves are the WP8 section's business.
      const sidecarDir = path.join(shipDir, "interop")
      const sidecarFiles = ["add.h", "add.d.ts", "add.mjs", "add.napi.c"]
      const sidecars = spawnSync(
        compiler,
        withAllowPanics(compiler, [
          "examples/add.ts",
          "-o",
          path.join(shipDir, "add.ll"),
          "--emit-header",
          path.join(sidecarDir, "add.h"),
          "--emit-dts",
          path.join(sidecarDir, "add.d.ts"),
          "--emit-napi",
          path.join(sidecarDir, "add.napi.c"),
        ]),
        { cwd: root, encoding: "utf8" }
      )
      const wrote = sidecarFiles.filter((f) => fs.existsSync(path.join(sidecarDir, f)))
      const selfHeader = wrote.includes("add.h")
        ? fs.readFileSync(path.join(sidecarDir, "add.h"), "utf8")
        : ""
      check(
        "the self-hosted compiler: the interop sidecars are passed through and their directory made",
        sidecars.status === 0 &&
          wrote.length === sidecarFiles.length &&
          selfHeader.includes("nish_result_i32_i32_word add(int32_t a, int32_t b);"),
        `${sidecars.status}: ${sidecars.stdout}${sidecars.stderr}wrote: ${wrote.join(",")}`
      )

      // ---- The command line answers the way stage0's did, not merely close
      // to it. Each of these was a silent divergence while there were two
      // compilers to compare: a flag stage1 accepted and ignored, an input it
      // dropped, a stream it wrote the wrong way down.

      // An unknown `--number-mode` refused rather than quietly meaning i32:
      // the failure mode is a program that compiles, in the other arithmetic.
      const badMode = spawnSync(
        compiler,
        withAllowPanics(compiler, [
          "examples/hello.ts",
          "--number-mode",
          "f32",
          "-o",
          path.join(shipDir, "unused.ll"),
        ]),
        { cwd: root, encoding: "utf8" }
      )
      check(
        "the self-hosted compiler: an unknown --number-mode is refused",
        badMode.status === 2 && !fs.existsSync(path.join(shipDir, "unused.ll")),
        `stage1 ${badMode.status}: ${badMode.stderr}`
      )

      // Every positional is a root, as it is for stage0. Before this the last
      // one won and the others were compiled into nothing.
      const rootsDir = path.join(shipDir, "roots")
      const roots = spawnSync(
        compiler,
        withAllowPanics(compiler, ["examples/hello.ts", "examples/add.ts", "-o", `${rootsDir}/`]),
        {
          cwd: root,
          encoding: "utf8",
        }
      )
      const rootsWrote = fs.existsSync(rootsDir) ? fs.readdirSync(rootsDir).sort() : []
      check(
        "the self-hosted compiler: every file named on the command line is a root",
        roots.status === 0 && rootsWrote.join(",") === "add.ll,hello.ll",
        `${roots.status}: ${roots.stdout}${roots.stderr}wrote: ${rootsWrote.join(",")}`
      )

      // stdout carries the IR and the `--json` diagnostics and nothing else,
      // so `wrote <file>` goes to stderr. A build script that pipes the IR
      // somewhere must not find chatter mixed into it.
      const chatterDir = path.join(shipDir, "chatter")
      const chatter = spawnSync(
        compiler,
        withAllowPanics(compiler, ["examples/hello.ts", "-o", `${chatterDir}/`]),
        {
          cwd: root,
          encoding: "utf8",
        }
      )
      check(
        "the self-hosted compiler: `wrote <file>` goes to stderr",
        chatter.status === 0 && chatter.stdout === "" && chatter.stderr.includes("wrote "),
        `stage1 out=${JSON.stringify(chatter.stdout)} err=${JSON.stringify(chatter.stderr)}`
      )

      // A root that cannot be opened is a driver failure, not a diagnostic
      // with a span: stage0 answers exit 1 with `error: ...` on stderr, and
      // one flat object on stdout under `--json`. The errno itself stays
      // stage0's — Node names it and the runtime's read does not.
      const missing = spawnSync(
        compiler,
        withAllowPanics(compiler, [
          path.join(shipDir, "no_such_file.ts"),
          "-o",
          path.join(shipDir, "nope.ll"),
        ]),
        { cwd: root, encoding: "utf8" }
      )
      const missingJson = spawnSync(
        compiler,
        withAllowPanics(compiler, [
          path.join(shipDir, "no_such_file.ts"),
          "--json",
          "-o",
          path.join(shipDir, "nope.ll"),
        ]),
        { cwd: root, encoding: "utf8" }
      )
      let missingObject = null
      try {
        missingObject = JSON.parse(missingJson.stdout.trim())
      } catch {
        // Not JSON: missingObject stays null and the check below fails on it.
      }
      check(
        "the self-hosted compiler: an unreadable root exits 1 and --json makes it an object",
        missing.status === 1 &&
          missing.stderr.startsWith("error: cannot open ") &&
          missingJson.status === 1 &&
          missingObject !== null &&
          missingObject.severity === "error" &&
          missingObject.message.startsWith("cannot open "),
        `${missing.status}: ${missing.stderr}json ${missingJson.status}: ${missingJson.stdout}`
      )

      // `--link` on a program with no entry point: stage0 refuses it before it
      // emits anything, with exit 1 and a message naming what to declare.
      // Reaching clang instead costs a link and answers `undefined reference
      // to main` with exit 3.
      const noMain = spawnSync(
        compiler,
        withAllowPanics(compiler, [
          "tests/link/no_main/main.ts",
          "--link",
          path.join(shipDir, "no_main"),
          "--profile",
          "debug",
        ]),
        { cwd: root, encoding: "utf8" }
      )
      check(
        "the self-hosted compiler: --link without `export const main` is refused before anything is linked",
        noMain.status === 1 && noMain.stderr.includes("export const main"),
        `stage1 ${noMain.status}: ${noMain.stderr}`
      )

      // An unknown profile refused before the compile rather than after it, as
      // stage0 validates `PROFILES` before it reads a file.
      const badProfile = spawnSync(
        compiler,
        withAllowPanics(compiler, [
          "examples/hello.ts",
          "--link",
          path.join(shipDir, "bad"),
          "--profile",
          "turbo",
        ]),
        { cwd: root, encoding: "utf8" }
      )
      check(
        "the self-hosted compiler: an unknown --profile is refused before anything is compiled",
        badProfile.status === 2 && badProfile.stderr.includes("unknown profile"),
        `${badProfile.status}: ${badProfile.stdout}${badProfile.stderr}`
      )

      // `-o <dir>/` writes into the directory it was given; it does not empty
      // it first: `-o build/` must not take the rest of `build/` with it.
      const keepDir = path.join(shipDir, "keep")
      fs.mkdirSync(keepDir, { recursive: true })
      fs.writeFileSync(path.join(keepDir, "keep.txt"), "not the compiler's\n")
      const keep = spawnSync(
        compiler,
        withAllowPanics(compiler, ["examples/hello.ts", "-o", `${keepDir}/`]),
        {
          cwd: root,
          encoding: "utf8",
        }
      )
      check(
        "the self-hosted compiler: -o <dir>/ writes into the directory, it does not clear it",
        keep.status === 0 &&
          fs.existsSync(path.join(keepDir, "keep.txt")) &&
          fs.existsSync(path.join(keepDir, "hello.ll")),
        `${keep.status}: ${keep.stdout}${keep.stderr}`
      )

      // ---- The three things §7a listed as still stage0's, closed. -----------

      // `-o <dir>` for a directory that is already there, without the trailing
      // slash: stage0 stats the path, and so does this now (`isDirectorySync`,
      // WP14 §7a). The slash still names a directory that does not exist yet,
      // so both spellings are checked, and a name that is *not* a directory
      // must still be taken as a file.
      const statDir = path.join(shipDir, "stat")
      fs.mkdirSync(statDir, { recursive: true })
      const intoDir = spawnSync(compiler, withAllowPanics(compiler, ["examples/hello.ts", "-o", statDir]), {
        cwd: root,
        encoding: "utf8",
      })
      const asFile = path.join(shipDir, "stat_file.ll")
      const intoFile = spawnSync(compiler, withAllowPanics(compiler, ["examples/hello.ts", "-o", asFile]), {
        cwd: root,
        encoding: "utf8",
      })
      check(
        "the self-hosted compiler: -o <existing dir> without the slash is the directory, as stage0 stats it",
        intoDir.status === 0 &&
          fs.existsSync(path.join(statDir, "hello.ll")) &&
          intoFile.status === 0 &&
          fs.existsSync(asFile),
        `dir ${intoDir.status}: ${intoDir.stderr}file ${intoFile.status}: ${intoFile.stderr}`
      )

      // `--target host`: the machine answers, through `process.platform` and
      // `process.arch`, and `src/codegen/target.ts` composes the triple from them. The
      // module it writes has to be the one naming that triple outright writes --
      // the whole module rather than the triple line, which keeps the check
      // honest about the layout string too. A host with no triple of its own is
      // refused with the list, and the WP9 block pins which one that is.
      const hostTripleHere = HOST_TRIPLE
      const ourHost = path.join(shipDir, "host.ll")
      const namedHost = path.join(shipDir, "host_named.ll")
      const hostOurs = spawnSync(
        compiler,
        withAllowPanics(compiler, ["examples/hello.ts", "--target", "host", "-o", ourHost]),
        {
          cwd: root,
          encoding: "utf8",
        }
      )
      const hostNamed = hostTripleHere
        ? spawnSync(
            compiler,
            withAllowPanics(compiler, ["examples/hello.ts", "--target", hostTripleHere, "-o", namedHost]),
            {
              cwd: root,
              encoding: "utf8",
            }
          )
        : null
      check(
        hostNamed !== null
          ? `the self-hosted compiler: --target host writes the module --target ${hostTripleHere} writes`
          : "the self-hosted compiler: --target host is refused on a host with no triple, naming the supported ones",
        hostNamed !== null
          ? hostOurs.status === 0 &&
              hostNamed.status === 0 &&
              stripHeader(fs.readFileSync(ourHost, "utf8")) ===
                stripHeader(fs.readFileSync(namedHost, "utf8"))
          : hostOurs.status === 2 && hostOurs.stderr.includes("supported: host,"),
        `host ${hostOurs.status}: ${hostOurs.stderr}` +
          (hostNamed !== null ? `named ${hostNamed.status}: ${hostNamed.stderr}` : "")
      )

      // `--emit-ast`, the last flag that was stage0's by name (WP19 R1, §2A).
      // What it prints is deliberately *not* stage0's output: stage0 dumps the
      // `typescript` package's node names and 1-based line:column spans, and
      // this dumps the flattened vocabulary of `src/syntax/nodes.ts` with byte
      // offsets, because that is the tree this compiler actually has. So there
      // is no oracle between the two — there is a golden per compiler, over
      // the same input file, and this is stage1's. The check is that the flag
      // is answered (exit 0, no IR written) and that the tree is the one
      // `tests/self/dump-ast.golden` records.
      const astOut = path.join(shipDir, "ast")
      fs.mkdirSync(astOut, { recursive: true })
      const astRun = spawnSync(
        compiler,
        withAllowPanics(compiler, ["tests/cases/dump_ast.ts", "--emit-ast", "-o", `${astOut}/`]),
        {
          cwd: root,
          encoding: "utf8",
        }
      )
      const astGoldenFile = path.join(root, "tests", "self", "dump-ast.golden")
      const astGolden = fs.existsSync(astGoldenFile) ? fs.readFileSync(astGoldenFile, "utf8") : ""
      if (process.env.UPDATE_GOLDENS === "1" && astRun.status === 0 && astRun.stdout !== astGolden) {
        fs.writeFileSync(astGoldenFile, astRun.stdout)
      }
      check(
        "the self-hosted compiler: --emit-ast prints its own tree and writes no IR",
        astRun.status === 0 &&
          astRun.stdout === fs.readFileSync(astGoldenFile, "utf8") &&
          fs.readdirSync(astOut).length === 0,
        `${astRun.status}: ${astRun.stderr}--- stdout\n${astRun.stdout}`
      )

      // A broken invariant answers 70 (`EX_SOFTWARE`) and stage0's report,
      // less the two halves a self-hosted compiler honestly has not got: the
      // input files, which live in a `process.argv` that only a program with
      // an entry `main` may read, and the stack, which needs the `try`/`catch`
      // the language does not have. `tests/self/ice.ts` calls the report
      // directly, because an invariant nothing reaches cannot be provoked from
      // a command line, and stage1 builds it, so what prints this is stage1's
      // code compiled by stage1.
      const iceVersion = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8")).version
      const iceExe = path.join(shipDir, "ice")
      const iceBuild = spawnSync(
        compiler,
        withAllowPanics(compiler, ["tests/self/ice.ts", "--link", iceExe, "--profile", "debug"]),
        {
          cwd: root,
          encoding: "utf8",
        }
      )
      const ice = iceBuild.status === 0 ? spawnSync(iceExe, [], { cwd: root, encoding: "utf8" }) : null
      check(
        "the self-hosted compiler: an internal error exits 70 and says what it cannot show",
        ice !== null &&
          ice.status === 70 &&
          ice.stderr.startsWith(`nish ${iceVersion}: internal compiler error\n`) &&
          ice.stderr.includes("  emitter: no callee recorded for `f`\n") &&
          ice.stderr.includes("NISH_DEBUG=1 adds nothing") &&
          ice.stderr.includes("This is a bug in nish, not in your program."),
        `${iceBuild.status}: ${iceBuild.stderr}${ice ? `ran ${ice.status}: ${ice.stderr}` : ""}`
      )
    }
  }
}

export const differentialSections = () => {
  // ---- WP13: differential -------------------------------------------------------------
  // Every whole program in tests/cases and tests/differential/corpus is compiled by the
  // compiler under test, linked, and run natively, and its JavaScript -- the frozen
  // rewrite in tests/differential/goldens/, typed when it was frozen by the checker of the
  // day -- is run under Node with runtime/shim.mjs; stdout and exit status must agree byte
  // for byte. Discrepancies listed in known-failures.txt are reported but do not fail.
  if (dealtHere("differential")) {
    const diffRunner = path.join(import.meta.dirname, "..", "differential", "run.js")
    const compilerArgs = ["--compiler", path.relative(root, NISH)]
    const d = spawnSync("node", [diffRunner, "--quick", "--frozen", ...compilerArgs], {
      cwd: root,
      encoding: "utf8",
    })
    // `run.js`'s first line is `native: <compiler>    node: <live|frozen rewrite>`,
    // and it belongs in the check name: after R6 the same summary line is printed
    // whether the reference was today's rewrite or a recording of it, and a check
    // that cannot tell the reader which proved less than the line suggests.
    const mode = (d.stdout.split("\n").find((l) => l.startsWith("native:")) ?? "").trim()
    const summary = (
      d.stdout
        .trim()
        .split("\n")
        .filter((l) => l.includes("programs agree with Node"))
        .pop() ?? ""
    ).trim()
    check(
      `differential: native and Node agree on every corpus program not in known-failures.txt (${mode ? `${mode}; ` : ""}${summary || "no summary"})`,
      d.status === 0,
      d.stdout + d.stderr
    )

    // Whether each frozen run has a working directory of its own (`cwdFor` in
    // tests/differential/lib.js) is checked no longer here: since #2981 refused
    // `io_spawn_to_inherit`'s bare `mkdirSync`, no frozen program writes a file,
    // and no rewriter is left to freeze one. The same isolation in the
    // `--emit-ts` runner, which still runs it, is checked in that section.

    // The smaller, unrewritten claim beside it: an f64-mode program run as the
    // TypeScript it is, under `node --experimental-strip-types` with
    // runtime/nish.mjs supplying the globals Node lacks. Nothing is
    // rewritten, so only the divergences listed in the runner may differ — they
    // live in the operators and the object model, where a prelude cannot reach.
    // docs/RUN_UNDER_NODE.md states the overlap.
    const u = spawnSync(
      "node",
      [path.join(import.meta.dirname, "..", "differential", "unmodified.js"), ...compilerArgs],
      {
        cwd: root,
        encoding: "utf8",
      }
    )
    check(
      `differential: f64 programs agree with unmodified Node (${u.stdout.trim() || "no summary"})`,
      u.status === 0,
      u.stdout + u.stderr
    )
  }
}

export const faultEvalSections = async () => {
  if (dealtHere("faultEval")) {
    // ---- fault-eval: a guard's check run at compile time, against the native run -------
    //
    // WP96 S2: the compiler proves a call into a fault guard whose argument is a
    // literal by running the guard's check on it itself (`src/contracts/fault-eval.ts`) and
    // getting the empty string. The answer the compiler gives is the site's
    // `proven` in `--emit-panics`; the answer the program gives is the check's
    // output when it runs natively. Each literal is used twice: a call of the
    // guard in `probe.ts`, which is only compiled, and a print of the check in
    // `main.ts`, which runs. Since S4 a call whose check faults is a compile
    // error (NL2829) that quotes the fault, so the probe must be refused on
    // exactly the lines whose native answer is not empty, with that answer, and
    // the probe of the remaining calls must prove every one: a call the compiler
    // accepts whose check faults is a panic it hid, and an unproven one whose
    // check passes is a literal the evaluator should reach and did not. Every
    // literal here is in its reach.
    if (selects("fault-eval")) {
      if (!HAS_CLANG) {
        skip("fault-eval: the checks are run natively, and this host has no clang")
      } else {
        const dir = path.join(buildDir, "fault_eval")
        fs.rmSync(dir, { recursive: true, force: true })
        fs.mkdirSync(dir, { recursive: true })
        const guard = (name, param, type) =>
          `export const check${name} = (${param}: ${type}): void => {\n` +
          `  const fault: string = ${name.toLowerCase()}Fault(${param})\n` +
          "  if (fault.length > 0) {\n    panic(fault)\n  }\n}\n"
        fs.writeFileSync(
          path.join(dir, "checks.ts"),
          [
            "export const slotsFault = (slots: i32): string => {",
            "  if (slots < 1 || slots > 1024) {",
            "    return `slots ${slots} is not in 1..1024`",
            "  }",
            '  return slots % 2 === 0 ? "" : `slots ${slots} is odd`',
            "}",
            guard("Slots", "slots", "i32"),
            "export const arityFault = (pattern: string): string => {",
            "  let count: i32 = 0",
            "  for (let i: i32 = 0; i < pattern.length; i++) {",
            "    if (pattern.charCodeAt(i) === 58) {",
            "      count++",
            "    }",
            "  }",
            '  return count === 1 ? "" : `${pattern} has ${count} parameters`',
            "}",
            guard("Arity", "pattern", "string"),
            'export const flagFault = (on: boolean): string => (on ? "" : "off")',
            guard("Flag", "on", "boolean"),
            "export const wideFault = (n: i64): string => {",
            "  const square: i64 = n * n",
            '  return square < toI64(1000000) ? "" : `${n} squared is too wide`',
            "}",
            guard("Wide", "n", "i64"),
            "",
          ].join("\n")
        )
        const rewriteCases = [
          ["Slots", "slots", ["1", "2", "0", "-4", "1024", "1025", "7", "-2147483647", "2147483647"]],
          ["Arity", "arity", ['"/users/:id"', '"/users"', '"/:a/:b"', '""', '":"', '"/x/:y/z"']],
          ["Flag", "flag", ["true", "false"]],
          ["Wide", "wide", ["0", "999", "1000", "-1000", "-999"]],
        ]
        const probe = [
          "import { " +
            rewriteCases
              .map(([g]) => `check${g}`)
              .sort()
              .join(", ") +
            ' } from "./checks"',
          "export const main = (): i32 => {",
        ]
        const main = ["export const main = (): i32 => {"]
        const sites = []
        for (const [guardName, f, literals] of rewriteCases) {
          for (const literal of literals) {
            probe.push(`  check${guardName}(${literal})`)
            main.push(`  console.log(\`[\${${f}Fault(${literal})}]\`)`)
            sites.push({ call: `check${guardName}(${literal})`, line: probe.length })
          }
        }
        probe.push("  return 0", "}", "")
        main.push("  return 0", "}")
        const imports = rewriteCases.map(([, f]) => `${f}Fault`).sort()
        fs.writeFileSync(
          path.join(dir, "main.ts"),
          [`import { ${imports.join(", ")} } from "./checks"`, ...main, ""].join("\n")
        )
        fs.writeFileSync(path.join(dir, "probe.ts"), probe.join("\n"))
        const exe = path.join(dir, "main")
        const built = spawnNish([path.join(dir, "main.ts"), "--link", exe], { cwd: root, encoding: "utf8" })
        const ran = built.status === 0 ? spawnSync(exe, [], { encoding: "utf8", timeout: 60000 }) : null
        if (built.status !== 0 || ran === null || ran.status !== 0) {
          check(
            "fault-eval: the program of checks compiles, links and runs",
            false,
            ran === null ? shown(built) : shown(ran)
          )
        } else {
          const answers = ran.stdout.split("\n").slice(0, sites.length)
          const at = sites.map((site, i) => ({ ...site, answer: answers[i] }))
          // A call whose check faults is refused (NL2829, docs/LANGUAGE.md,
          // "Contracts a call must meet"), quoting the fault; the probe of every
          // call names exactly those lines, and the probe of the rest proves each.
          const refused = spawnNish([path.join(dir, "probe.ts"), "-o", path.join(dir, "probe") + "/"], {
            cwd: root,
            encoding: "utf8",
          })
          const named = new Map()
          for (const m of (refused.stderr ?? "").matchAll(
            /probe\.ts:(\d+):\d+: error: `check\w+` refuses this argument: (.*)/g
          )) {
            named.set(Number(m[1]), m[2])
          }
          const passing = at.filter((site) => site.answer === "[]")
          const kept = probe.filter(
            (_line, i) => !at.some((site) => site.line === i + 1 && site.answer !== "[]")
          )
          fs.writeFileSync(path.join(dir, "passing.ts"), kept.join("\n"))
          const listFile = path.join(dir, "panics.json")
          const proved = spawnNish(
            [path.join(dir, "passing.ts"), "--emit-panics", listFile, "-o", path.join(dir, "passing") + "/"],
            {
              cwd: root,
              encoding: "utf8",
            }
          )
          const probed =
            proved.status === 0 && fs.existsSync(listFile)
              ? JSON.parse(fs.readFileSync(listFile, "utf8")).functions.find((fn) => fn.name === "main")
              : null
          const faults = (probed?.panics ?? []).filter((p) => p.kind === "fault")
          // A site with no native answer (the run printed too few lines) is wrong
          // before its answer is read.
          const wrong = at.filter(
            (site) =>
              site.answer === undefined ||
              (site.answer === "[]"
                ? named.has(site.line)
                : named.get(site.line) !== site.answer.slice(1, -1))
          )
          check(
            `fault-eval: each of ${sites.length} guard calls on a literal is refused exactly when its check, run natively, faults, and the error quotes that fault`,
            sites.length === answers.length &&
              refused.status === 1 &&
              passing.length > 0 &&
              passing.length < sites.length &&
              wrong.length === 0,
            wrong
              .map(
                (site) =>
                  `${site.call} (line ${site.line}): native ${site.answer}, refused with ${named.get(site.line) ?? "nothing"}`
              )
              .join("\n") || shown(refused)
          )
          check(
            "fault-eval: each guard call whose check passes natively is proven in --emit-panics",
            faults.length === passing.length && faults.every((p) => p.proven === true),
            proved.status === 0 ? JSON.stringify(faults) : shown(proved)
          )
        }

        // WP96 S1 (#2514): every answer the evaluator gives while compiling the
        // tests/link cases that can reach a fault guard and every std module,
        // against the compiled F on the same argument. The hidden
        // `--emit-fault-evals <file>` flag has `evaluateFault` append one record
        // per answer, so a new caller of it is swept with no edit here. Each
        // record's module is copied into a scratch tree with an exported probe
        // that returns F(argument); a driver prints every probe natively, and each
        // known answer must equal that text. One planted record with a wrong
        // answer must be flagged, and the sweep must reach the std guards it names.
        const sweep = path.join(dir, "sweep")
        const readText = (file) => fs.readFileSync(path.join(root, file), "utf8")
        const guarded = new Set(
          stdModuleFiles()
            .filter((file) => /\bconst \w+Fault = \(/.test(readText(file)))
            .map((file) => `nish/${file.slice(4, -3)}`)
        )
        const reaching = new Map()
        const reaches = (spec) => {
          if (!reaching.has(spec)) {
            reaching.set(spec, guarded.has(spec))
            const file = `std/${spec.slice(5)}.ts`
            if (!guarded.has(spec) && fs.existsSync(path.join(root, file))) {
              reaching.set(
                spec,
                [...readText(file).matchAll(/from "(nish\/[^"]+)"/g)].some((m) => reaches(m[1]))
              )
            }
          }
          return reaching.get(spec)
        }
        const swept = fs
          .readdirSync(linkDir)
          .filter((name) => fs.existsSync(path.join(linkDir, name, "main.ts")))
          .filter((name) =>
            tsUnder(path.join(linkDir, name)).some((f) => {
              const text = fs.readFileSync(path.join(linkDir, name, f), "utf8")
              return (
                /Fault\b/.test(text) || [...text.matchAll(/from "(nish\/[^"]+)"/g)].some((m) => reaches(m[1]))
              )
            })
          )
        // No corpus program hands routerLimitsFault or quicWorkerFault a literal
        // in its own module, and a caller elsewhere answers unknown, so each is
        // reached by a copy of its module with calls appended. handlerLimitsFault
        // has no compile-time answer at all: its argument is a
        // `new HandlerLimits()`, which the evaluator does not read
        // (docs/wp96-fault-eval.md).
        const seedDir = path.join(dir, "seed")
        // The evaluator reads the two i32 fields, and its record spells no
        // argument, for the i64 and array fields have no literal it writes back.
        // So each copy makes one call, and the native probe is given its argument.
        const quicSeed = (index, count) => {
          const argument =
            "{ certificateChain: [new Array<u8>(0)], alpn: ['h3'], signatureScheme: 0, retry: false, congestion: 0, " +
            "maxData: toI64(0), maxStreamData: toI64(0), maxStreamsBidi: toI64(0), maxStreamsUni: toI64(0), " +
            "localStreams: toI64(0), maxDatagramFrameSize: toI64(0), maxIdleTimeout: toI64(0), " +
            "activeConnectionIdLimit: toI64(0), retryTokenLifetime: toI64(0), statelessResetKey: new Array<u8>(0), " +
            `retryTokenKey: new Array<u8>(0), workerIndex: ${index}, workerCount: ${count} }`
          return { file: "std/net/quic.ts", calls: [`quicWorkerCheck(${argument})`], argument }
        }
        const seeds = [
          quicSeed(1, 4),
          quicSeed(4, 4),
          {
            file: "std/net/router.ts",
            calls: [
              "routerCheckLimits({ maxPatternBytes: 1024, maxSegments: 32, maxParams: 16, maxRoutes: 4096, maxMethods: 16 })",
              "routerCheckLimits({ maxPatternBytes: 1024, maxSegments: 0, maxParams: 16, maxRoutes: 4096, maxMethods: 16 })",
            ],
            argument: "",
          },
        ]
        const origin = new Map()
        for (const [i, planted] of seeds.entries()) {
          const copy = path.join(seedDir, `s${i}`, path.basename(planted.file))
          fs.mkdirSync(path.dirname(copy), { recursive: true })
          fs.writeFileSync(
            copy,
            `${readText(planted.file)}\nexport const faultEvalSeed = (): void => {\n${planted.calls.map((c) => `  ${c}\n`).join("")}}\n`
          )
          origin.set(path.relative(root, copy), planted)
        }
        const jobs = [
          ...swept.map((name) => {
            const argsFile = path.join(linkDir, name, "args")
            const args = fs.existsSync(argsFile)
              ? fs.readFileSync(argsFile, "utf8").trim().split(/\s+/).filter(Boolean)
              : []
            return { entry: `tests/link/${name}/main.ts`, args }
          }),
          ...stdModuleFiles().map((entry) => ({ entry, args: [] })),
          ...[...origin.keys()].map((entry) => ({ entry, args: [] })),
        ]
        fs.mkdirSync(sweep, { recursive: true })
        const records = new Map()
        await pool(jobs, defaultJobs(), async ({ entry, args }, i) => {
          const file = path.join(sweep, `${i}.jsonl`)
          await spawnAsync(
            NISH,
            withAllowPanics(NISH, [
              entry,
              "--emit-fault-evals",
              file,
              "-o",
              path.join(sweep, `${i}`) + "/",
              ...args,
            ]),
            { cwd: root }
          )
          const lines = fs.existsSync(file) ? fs.readFileSync(file, "utf8").split("\n").filter(Boolean) : []
          for (const line of lines) {
            const record = JSON.parse(line)
            const planted = origin.get(record.module)
            record.module = planted?.file ?? record.module
            record.argument = record.argument || (planted?.argument ?? "")
            // The answer and known bit are part of the key: two compiles that answer
            // one call differently both stay, and at most one can match natively.
            records.set(
              JSON.stringify([
                record.module,
                record.function,
                record.argument,
                record.f64,
                record.known,
                record.answer,
              ]),
              record
            )
          }
        })
        const known = [...records.values()].filter((r) => r.known)
        const planted =
          known.length > 0 ? { ...known[0], answer: `${known[0].answer} (planted)`, planted: true } : null
        const probed = planted === null ? known : [...known, planted]
        // One probe tree per module and number mode: a tests/link module is copied
        // with its case and every sibling case it imports by `../`, a std module
        // alone (its imports are `nish/...`).
        const groups = new Map()
        for (const record of probed) {
          const key = `${record.module}|${record.f64}`
          groups.set(key, [...(groups.get(key) ?? []), record])
        }
        const probeRoot = path.join(dir, "probe")
        const results = await pool([...groups.values()], defaultJobs(), async (group, g) => {
          const tree = path.join(probeRoot, `p${g}`)
          const source = path.resolve(root, group[0].module)
          const text = fs.readFileSync(source, "utf8")
          let copy = path.join(tree, path.basename(source))
          // An exported std F is called through its `nish/` name: a copy elsewhere
          // loses what only its own path may declare (`std/threads.ts`'s
          // `[Symbol.iterator]`).
          const direct =
            group[0].module.startsWith("std/") &&
            group.every((r) => new RegExp(`^export const ${r.function} = `, "m").test(text))
          if (direct) {
            fs.mkdirSync(tree, { recursive: true })
            copy = path.join(tree, "direct.ts")
            const names = [...new Set(group.map((r) => r.function))].sort()
            fs.writeFileSync(
              copy,
              `import { ${names.join(", ")} } from "nish/${group[0].module.slice(4, -3)}"\n`
            )
          } else if (source.startsWith(linkDir + path.sep)) {
            const [name, ...rest] = path.relative(linkDir, source).split(path.sep)
            const pending = [name]
            const copied = new Set()
            while (pending.length > 0) {
              const next = pending.pop()
              if (!copied.has(next) && fs.existsSync(path.join(linkDir, next))) {
                copied.add(next)
                fs.cpSync(path.join(linkDir, next), path.join(tree, next), { recursive: true })
                for (const f of tsUnder(path.join(linkDir, next))) {
                  for (const m of fs
                    .readFileSync(path.join(linkDir, next, f), "utf8")
                    .matchAll(/from "\.\.\/([^/"]+)\//g)) {
                    pending.push(m[1])
                  }
                }
              }
            }
            copy = path.join(tree, name, ...rest)
          } else {
            fs.mkdirSync(tree, { recursive: true })
            fs.copyFileSync(source, copy)
          }
          // Only the driver may declare `main`, so a copied entry's is dropped, up
          // to its closing brace at the start of a line: the calls it makes are
          // the ones under test, and one the compiler refuses would refuse the copy.
          fs.writeFileSync(
            copy,
            fs.readFileSync(copy, "utf8").replace(/^export const main = [\s\S]*?^\};?$/m, "")
          )
          fs.appendFileSync(
            copy,
            group
              .map(
                (r, k) => `\nexport const faultEvalProbe${k} = (): string => ${r.function}(${r.argument})\n`
              )
              .join("")
          )
          const driver = path.join(path.dirname(copy), "fault_eval_driver.ts")
          fs.writeFileSync(
            driver,
            [
              `import { ${group.map((_, k) => `faultEvalProbe${k}`).join(", ")} } from "./${path.basename(copy, ".ts")}"`,
              "export const main = (): i32 => {",
              ...group.map(
                (_, k) => `  console.log("[fault-eval ${k}]")\n  console.log(faultEvalProbe${k}())`
              ),
              "  return 0",
              "}",
              "",
            ].join("\n")
          )
          const driverExe = path.join(tree, "driver")
          const mode = group[0].f64 ? ["--number-mode", "f64"] : []
          const driverBuilt = await spawnAsync(
            NISH,
            withAllowPanics(NISH, [driver, "--link", driverExe, ...mode]),
            { cwd: root, encoding: "utf8" }
          )
          const driverRan =
            driverBuilt.status === 0
              ? await spawnAsync(driverExe, [], { encoding: "utf8", timeout: 60000 })
              : null
          const printed = (driverRan?.stdout ?? "")
            .split(/^\[fault-eval \d+\]\n/m)
            .slice(1)
            .map((t) => t.replace(/\n$/, ""))
          const failure = driverBuilt.status !== 0 ? driverBuilt : driverRan
          return group.map((record, k) => ({
            record,
            native: printed[k],
            why: failure.status !== 0 ? shown(failure) : "",
          }))
        })
        const compared = results.flat()
        const wrong = compared.filter((c) => c.native !== c.record.answer)
        const names = [
          ...new Set(
            compared
              .filter((c) => !c.record.planted && c.native === c.record.answer)
              .map((c) => c.record.function)
          ),
        ].sort()
        const required = [
          "routerLimitsFault",
          "atomicArrayLengthFault",
          "httpBodyDecoderFault",
          "quicWorkerFault",
        ]
        check(
          `fault-eval: each of ${known.length} known compile-time fault answers from ${jobs.length} compiles equals the compiled F run natively on the same argument`,
          known.length > 0 && wrong.length === 1 && wrong[0].record.planted === true,
          wrong
            .filter((c) => !c.record.planted)
            .map(
              (c) =>
                `${c.record.module} ${c.record.function}(${c.record.argument}): compiler [${c.record.answer}], native ${c.native === undefined ? `none\n${c.why}` : `[${c.native}]`}`
            )
            .join("\n") || "the planted wrong answer was not flagged"
        )
        check(
          `fault-eval: the answer sweep compares ${names.length} distinct F (${names.join(", ")}), among them ${required.join(", ")}`,
          required.every((name) => names.includes(name)),
          `not compared: ${required.filter((name) => !names.includes(name)).join(", ")}`
        )
      }
    }
  }
}

export const arrowCorpusSections = () => {
  if (!picks("arrowCorpus")) {
    return
  }
  // ---- WP22 stage C: the test corpus spells functions as arrows ----------------
  //
  // Biome reads `src/`, `std/` and `examples/`, not `tests/`, so its WP22 rule
  // cannot keep the test corpus arrow-spelled. This check does. A tests/**/*.ts
  // file that holds a top-level definition `scripts/arrowify.mjs` would rewrite
  // fails unless `tests/function-spelling-allowlist.txt` lists it with a reason,
  // and a listed file that no longer holds one fails too, so the list only
  // shrinks. A file the codemod cannot parse counts as holding one: the check
  // fails closed. The forms the codemod refuses by design (`declare function`,
  // `function*`, `export default`, a bodiless signature) are not definitions here, the same as `node scripts/arrowify.mjs --check`; but a
  // "bodiless" signature whose line does not end in `;` counts, because that is
  // the codemod misreading a body (`function made(): keyof {`).
  if (selects("arrow-corpus")) {
    const allowlistName = "tests/function-spelling-allowlist.txt"
    // Every problem with `files` (paths relative to `base`) against the allowlist
    // text, one line each; empty means the corpus passes.
    const arrowCorpusProblems = (base, files, allowlistText) => {
      const problems = []
      const listed = new Set()
      allowlistText.split("\n").forEach((raw, i) => {
        const line = raw.trim()
        if (line === "" || line.startsWith("#")) {
          return
        }
        const hash = line.indexOf("#")
        const file = (hash < 0 ? line : line.slice(0, hash)).trim()
        if (hash < 0 || line.slice(hash + 1).trim() === "") {
          problems.push(`${allowlistName}:${i + 1}: ${file} has no \`#\` reason`)
        }
        if (listed.has(file)) {
          problems.push(`${allowlistName}:${i + 1}: ${file} is listed twice`)
        }
        listed.add(file)
      })
      const holds = (file) => {
        const text = fs.readFileSync(path.join(base, file), "utf8")
        if (!/\bfunction\b/.test(text)) {
          return false
        }
        try {
          const { changed, skipped: left } = arrowify(text, file)
          const lines = text.split("\n")
          return (
            changed > 0 ||
            left.some((s) => s.reason.startsWith("no body") && !/;\s*$/.test(lines[s.line - 1] ?? ""))
          )
        } catch {
          return true
        }
      }
      const holders = new Set(files.filter(holds))
      for (const file of [...holders].sort()) {
        if (!listed.has(file)) {
          problems.push(
            `${file} holds a top-level \`function\` definition: rewrite it with ` +
              `\`node scripts/arrowify.mjs ${file}\`, or list it in ${allowlistName} with a reason`
          )
        }
      }
      for (const file of [...listed].sort()) {
        if (!fs.existsSync(path.join(base, file))) {
          problems.push(`${allowlistName} lists ${file}, which does not exist`)
        } else if (!holders.has(file)) {
          problems.push(
            `${allowlistName} lists ${file}, which no longer holds a \`function\` definition: drop its line`
          )
        }
      }
      return problems
    }

    const corpus = execFileSync(
      "git",
      ["ls-files", "--cached", "--others", "--exclude-standard", "--", "tests/*.ts"],
      { cwd: root, encoding: "utf8" }
    )
      .split("\n")
      .filter((f) => f !== "" && fs.existsSync(path.join(root, f)))
    const corpusProblems = arrowCorpusProblems(
      root,
      corpus,
      fs.readFileSync(path.join(root, allowlistName), "utf8")
    )
    check(
      `WP22 arrow-corpus: no unlisted top-level \`function\` definition in ${corpus.length} test files`,
      corpus.length > 1000 && corpusProblems.length === 0,
      corpusProblems.join("\n") || `only ${corpus.length} files found`
    )

    // The negative proof, on a scratch tree: the check passes, fails on an
    // unlisted definition and names it, passes again once it is gone, fails on
    // a stale listing, and counts a file the codemod cannot parse, or reads as a
    // bodiless signature though the line opens a body, as a holder.
    const scratch = fs.mkdtempSync(path.join(buildDir, "arrow-corpus-"))
    try {
      const put = (file, text) => {
        fs.mkdirSync(path.dirname(path.join(scratch, file)), { recursive: true })
        fs.writeFileSync(path.join(scratch, file), text)
      }
      // nish-function: the arrow-corpus proof's fixtures
      put("tests/cases/kept.ts", "function kept(): number {\n  return 1\n}\n")
      put("tests/cases/arrow.ts", "const arrow = (): number => {\n  return 1\n};\n")
      // nish-function: the arrow-corpus proof's fixtures
      put("tests/cases/declared.ts", "declare function puts(s: string): number\nfunction sig(): number;\n")
      const list = "tests/cases/kept.ts  # the subject\n"
      const base = ["tests/cases/kept.ts", "tests/cases/arrow.ts", "tests/cases/declared.ts"]
      const clean = arrowCorpusProblems(scratch, base, list)
      // nish-function: the arrow-corpus proof's fixtures
      put("tests/cases/probe.ts", "function probe(): number {\n  return 2\n}\n")
      const added = arrowCorpusProblems(scratch, [...base, "tests/cases/probe.ts"], list)
      fs.rmSync(path.join(scratch, "tests/cases/probe.ts"))
      const removed = arrowCorpusProblems(scratch, base, list)
      // nish-function: the arrow-corpus proof's fixtures
      put("tests/cases/later.ts", "export async function later(): Promise<void> {\n  return\n}\n")
      const addedAsync = arrowCorpusProblems(scratch, [...base, "tests/cases/later.ts"], list)
      put("tests/cases/kept.ts", "const kept = (): number => {\n  return 1\n};\n")
      const stale = arrowCorpusProblems(scratch, base, list)
      // nish-function: the arrow-corpus proof's fixtures
      put("tests/cases/unparsed.ts", "function catch(x: number): number {\n  return x\n}\n")
      const unparsed = arrowCorpusProblems(scratch, [...base, "tests/cases/unparsed.ts"], list)
      // nish-function: the arrow-corpus proof's fixtures
      put("tests/cases/misread.ts", "function made(): keyof {\n  return new keyof()\n}\n")
      const misread = arrowCorpusProblems(scratch, [...base, "tests/cases/misread.ts"], list)
      const noReason = arrowCorpusProblems(scratch, base, "tests/cases/kept.ts\n")
      check(
        "WP22 arrow-corpus: an unlisted definition fails and names its file and the codemod; removing it passes",
        clean.length === 0 &&
          added.length === 1 &&
          added[0].includes("tests/cases/probe.ts") &&
          added[0].includes("node scripts/arrowify.mjs tests/cases/probe.ts") &&
          removed.length === 0,
        JSON.stringify({ clean, added, removed }, null, 2)
      )
      check(
        "WP22 arrow-corpus: an unlisted `async function` definition fails the same way",
        addedAsync.length === 1 && addedAsync[0].includes("node scripts/arrowify.mjs tests/cases/later.ts"),
        JSON.stringify(addedAsync, null, 2)
      )
      check(
        "WP22 arrow-corpus: a stale listing, a reasonless listing, an unparsable file and a misread body each fail",
        stale.length === 1 &&
          stale[0].includes("no longer holds") &&
          unparsed.some((p) => p.startsWith("tests/cases/unparsed.ts ")) &&
          misread.some((p) => p.startsWith("tests/cases/misread.ts ")) &&
          noReason.some((p) => p.includes("no `#` reason")),
        JSON.stringify({ stale, unparsed, misread, noReason }, null, 2)
      )
    } finally {
      fs.rmSync(scratch, { recursive: true, force: true })
    }

    // The Nish programs the harnesses carry as string literals are not
    // tests/**/*.ts files, so the check above cannot see them (#1743 and #1748
    // spelled such programs as arrows by hand). `scripts/inline-functions.mjs`
    // reads every tests/**/*.{js,mjs,cjs} file and refuses a top-level
    // `function` definition in a literal's text unless a
    // `// nish-function: <reason>` comment leads the literal or its statement.
    const inlineScript = path.join(root, "scripts/inline-functions.mjs")
    const inline = spawnSync(process.execPath, [inlineScript], { cwd: root, encoding: "utf8" })
    check(
      "WP22 arrow-corpus: no unmarked inline `function` program in the test harnesses",
      inline.status === 0 && /in \d+ harness files/.test(inline.stdout),
      `${inline.stdout}${inline.stderr}`
    )

    // Its negative proof, on a scratch repository holding a copy of one harness:
    // it passes, fails on an inline `function` program and names the file, the
    // line and the fix, passes again once the program is gone, and fails on a
    // marker with no reason, a marker that covers nothing, and a file the parser
    // cannot read. A marked program passes.
    const inlineScratch = fs.mkdtempSync(path.join(buildDir, "inline-functions-"))
    try {
      fs.mkdirSync(path.join(inlineScratch, "scripts"), { recursive: true })
      fs.mkdirSync(path.join(inlineScratch, "tests"), { recursive: true })
      fs.copyFileSync(inlineScript, path.join(inlineScratch, "scripts/inline-functions.mjs"))
      fs.symlinkSync(path.join(root, "node_modules"), path.join(inlineScratch, "node_modules"))
      const harness = path.join(inlineScratch, "tests/ffi-string.js")
      const original = fs.readFileSync(path.join(root, "tests/ffi-string.js"), "utf8")
      fs.writeFileSync(harness, original)
      // The scratch's own repository, so the script's `git ls-files` lists the
      // copy and never the checkout this suite runs in.
      const init = spawnSync("git", ["init", "-q", inlineScratch], { encoding: "utf8" })
      const run = (text) => {
        fs.writeFileSync(harness, text)
        return spawnSync(process.execPath, [path.join(inlineScratch, "scripts/inline-functions.mjs")], {
          cwd: inlineScratch,
          encoding: "utf8",
        })
      }
      const probeLine = original.split("\n").length + (original.endsWith("\n") ? 0 : 1)
      const sep = original.endsWith("\n") ? "" : "\n"
      const probe = 'const probe = "export function probe(): i32 {\\n  return 1\\n}\\n"\n'
      const clean = run(original)
      const added = run(`${original}${sep}${probe}`)
      const removed = run(original)
      const addedAsync = run(`${original}${sep}${probe.replace("export function", "export async function")}`)
      const marked = run(`${original}${sep}// nish-function: the probe's reason\n${probe}`)
      const noReason = run(`${original}${sep}// nish-function:\n${probe}`)
      const stale = run(
        `${original}${sep}// nish-function: covers nothing\nconst arrow = "const f = (): i32 => 1"\n`
      )
      const unparsed = run(`${original}${sep}const = \n`)
      check(
        "WP22 arrow-corpus: an inline `function` program fails, naming the file, the line and the fix; removing it passes",
        init.status === 0 &&
          clean.status === 0 &&
          added.status === 1 &&
          added.stderr.includes(`tests/ffi-string.js:${probeLine}: `) &&
          added.stderr.includes("const name = (...): T =>") &&
          added.stderr.includes("// nish-function: <reason>") &&
          removed.status === 0 &&
          marked.status === 0,
        JSON.stringify({ init: init.stderr, clean, added, removed, marked }, null, 2)
      )
      check(
        "WP22 arrow-corpus: an inline `async function` program fails the same way",
        addedAsync.status === 1 && addedAsync.stderr.includes(`tests/ffi-string.js:${probeLine}: `),
        JSON.stringify(addedAsync, null, 2)
      )
      check(
        "WP22 arrow-corpus: a reasonless marker, a stale marker and an unparsable harness each fail the inline check",
        noReason.status === 1 &&
          noReason.stderr.includes("gives no reason") &&
          stale.status === 1 &&
          stale.stderr.includes("covers no inline `function` definition") &&
          unparsed.status === 1 &&
          unparsed.stderr.includes("the parser cannot read it"),
        JSON.stringify({ noReason, stale, unparsed }, null, 2)
      )
    } finally {
      fs.rmSync(inlineScratch, { recursive: true, force: true })
    }

    // The re-key's refusal path and its positive control, on a scratch copy of
    // the differential store:
    // `--rekey-arrowified` re-keys a frozen program only when its source is the
    // codemod's rewrite of the source at `--rev`. A hand edit is refused, the
    // program stays stale and the store keeps its bytes; no `--rev` is a usage
    // error. The committed store is never touched.
    const copy = fs.mkdtempSync(path.join(buildDir, "arrow-rekey-"))
    try {
      fs.cpSync(path.join(root, "tests/differential"), path.join(copy, "tests/differential"), {
        recursive: true,
      })
      fs.mkdirSync(path.join(copy, "tests/self"), { recursive: true })
      fs.copyFileSync(path.join(root, "tests/self/seed.js"), path.join(copy, "tests/self/seed.js"))
      fs.copyFileSync(path.join(root, "tests/allow-panics.js"), path.join(copy, "tests/allow-panics.js"))
      fs.mkdirSync(path.join(copy, "scripts"), { recursive: true })
      fs.copyFileSync(path.join(root, "scripts/arrowify.mjs"), path.join(copy, "scripts/arrowify.mjs"))
      fs.mkdirSync(path.join(copy, "tests/cases"), { recursive: true })
      fs.symlinkSync(path.join(root, "node_modules"), path.join(copy, "node_modules"))
      // Every git call names the copy's own repository, so a failed `init` can
      // never fall through to the checkout this suite runs in.
      const init = spawnSync("git", ["init", "-q", copy], { encoding: "utf8" })
      const git = (...args) =>
        spawnSync(
          "git",
          [
            `--git-dir=${path.join(copy, ".git")}`,
            `--work-tree=${copy}`,
            "-c",
            "user.name=nish-tests",
            "-c",
            "user.email=tests@nish.invalid",
            "-c",
            "commit.gpgsign=false",
            ...args,
          ],
          { cwd: copy, encoding: "utf8" }
        )
      const committed =
        init.status === 0 && git("add", "-A").status === 0 ? git("commit", "-q", "-m", "copy") : init
      const goldens = (...args) =>
        spawnSync(process.execPath, ["tests/differential/goldens.js", ...args], {
          cwd: copy,
          encoding: "utf8",
        })
      const store = path.join(copy, "tests/differential/goldens/rewrites.txt")
      const before = fs.readFileSync(store)
      const freshBefore = goldens("corpus/arr_2d")
      fs.appendFileSync(path.join(copy, "tests/differential/corpus/arr_2d.ts"), "// a hand edit\n")
      const refused = goldens("--rekey-arrowified", "--rev", "HEAD", "corpus/arr_2d")
      const freshAfter = goldens("corpus/arr_2d")
      const noRev = goldens("--rekey-arrowified")
      check(
        "WP22 arrow-corpus: the re-key refuses a hand-edited frozen source, keeps it stale and the store unchanged",
        committed.status === 0 &&
          freshBefore.status === 0 &&
          refused.status === 1 &&
          freshAfter.status === 1 &&
          fs.readFileSync(store).equals(before),
        [committed, freshBefore, refused, freshAfter]
          .map((r) => `exit ${r.status}\n${r.stdout}${r.stderr}`)
          .join("\n---\n")
      )
      check(
        "WP22 arrow-corpus: `--rekey-arrowified` without `--rev` is a usage error (exit 2)",
        noRev.status === 2,
        `exit ${noRev.status}\n${noRev.stdout}${noRev.stderr}`
      )

      // The positive control, so a mode that refused everything would fail: commit
      // arr_2d in its `function` spelling, keyed in the store, then put back the
      // codemod's rewrite of it. The re-key accepts that, moves the key and leaves
      // the program fresh.
      const programFile = path.join(copy, "tests/differential/corpus/arr_2d.ts")
      const arrows = fs.readFileSync(path.join(root, "tests/differential/corpus/arr_2d.ts"), "utf8")
      const functions = arrows
        .replace(/^(export )?const (\w+) = \((.*)\): (.+) => \{$/gm, "$1function $2($3): $4 {")
        .replace(/^\};$/gm, "}")
      const key = (text) => crypto.createHash("sha256").update(text).digest("hex").slice(0, 16)
      const roundTrips =
        functions !== arrows && arrowify(functions, "arr_2d.ts", { concise: false }).text === arrows
      fs.writeFileSync(programFile, functions)
      fs.writeFileSync(
        store,
        fs
          .readFileSync(store, "utf8")
          .replace(
            `module ${key(arrows)} tests/differential/corpus/arr_2d.ts `,
            `module ${key(functions)} tests/differential/corpus/arr_2d.ts `
          )
      )
      const recommitted = git("commit", "-q", "-a", "-m", "function spelling")
      const freshFunctions = goldens("corpus/arr_2d")
      fs.writeFileSync(programFile, arrows)
      const keyedBefore = fs.readFileSync(store)
      const accepted = goldens("--rekey-arrowified", "--rev", "HEAD", "corpus/arr_2d")
      const freshArrows = goldens("corpus/arr_2d")
      check(
        "WP22 arrow-corpus: the re-key accepts the codemod's rewrite of a frozen source, moves its key and leaves it fresh",
        roundTrips &&
          recommitted.status === 0 &&
          freshFunctions.status === 0 &&
          accepted.status === 0 &&
          freshArrows.status === 0 &&
          !fs.readFileSync(store).equals(keyedBefore) &&
          fs
            .readFileSync(store, "utf8")
            .includes(`module ${key(arrows)} tests/differential/corpus/arr_2d.ts `),
        [
          `round trip ${roundTrips}`,
          ...[recommitted, freshFunctions, accepted, freshArrows].map(
            (r) => `exit ${r.status}\n${r.stdout}${r.stderr}`
          ),
        ].join("\n---\n")
      )
    } finally {
      fs.rmSync(copy, { recursive: true, force: true })
    }
  }
}

export const gatheredGuardSections = () => {
  if (!picks("gatheredGuard")) {
    return
  }
  // --- a rewrite in the checker that moves a node's children has the parent links taken again ---
  if (selects("gathered-guard")) {
    const ts = require("typescript")
    // The functions that write a node's children and need no relink, each with
    // the reason. `via` names the function of the same file that a rewrite hands
    // its call to, which must set the flag itself. A name here covers the whole
    // function, so read a new write in one of them against its reason.
    const parsed = "runs on the parsed file, before the parent links are first taken"
    const fresh = "fills a node made in the same function, which nothing links to yet"
    const exempt = {
      "checker/checker.ts defaultFailureCode":
        "adds a new type argument to a `TypeRef` that had none, and moves no node",
      "checker/loop-flow.ts flowStatementOf":
        "wraps a `for` initializer for flow analysis alone; the tree keeps the initializer where it was",
      "checker/program.ts CheckedProgram.newNode": fresh,
      "checker/script.ts liftScript": parsed,
      "features/compat/date.ts dateNowCall": parsed,
      "features/compat/date.ts liftUnder": parsed,
      "features/compat/defaults.ts buildWrapper": parsed,
      "features/compat/defaults.ts cloneTree": parsed,
      "features/compat/defaults.ts liftDefaults": parsed,
      "features/compat/defaults.ts markOptional": parsed,
      "features/compat/overloads.ts recordOverloads":
        "drops signatures that have no body, and every statement kept stays under the same parent",
      "features/dyn/dispatch.ts recordDynSite": fresh,
      "features/failure/failure.ts checkNewError": { via: "callTemplate" },
      "features/failure/failure.ts query": { via: "callTemplate" },
      "features/failure/failure.ts rewrite": { via: "callTemplate" },
      "features/fnrefs/places.ts Builder.node": fresh,
      "features/fnrefs/places.ts resolveReferences":
        "takes the links of every module again itself, after its last rewrite",
      "features/fnrefs/places.ts shapeReferenceCalls":
        "runs after the analyses that read the links: `emitTypeScript` calls it to write the program, then again to put each call back",
      "features/module-storage/host.ts asWindow": parsed,
      "features/module-storage/host.ts dropRefused": parsed,
      "features/module-storage/host.ts markHostFunctions": parsed,
    }
    const mutators = new Set([
      "push",
      "pop",
      "shift",
      "unshift",
      "splice",
      "sort",
      "reverse",
      "fill",
      "copyWithin",
    ])
    // The node under any parentheses, `!`, `as`, `satisfies` or `<T>`.
    const bare = (node) => ts.skipOuterExpressions(node)
    const isChildren = (node) =>
      ts.isPropertyAccessExpression(bare(node)) && bare(node).name.text === "children"
    /** The name of the function `node` is, as `name` or `Class.method`; "" for any other node and for an unnamed function. */
    const functionName = (node) => {
      if (ts.isFunctionDeclaration(node)) {
        return node.name.text
      }
      if (ts.isMethodDeclaration(node)) {
        return `${node.parent.name.text}.${node.name.getText()}`
      }
      if (ts.isConstructorDeclaration(node)) {
        return `${node.parent.name.text}.constructor`
      }
      if (ts.isArrowFunction(node) && ts.isVariableDeclaration(node.parent)) {
        return node.parent.name.getText()
      }
      return ""
    }
    /**
     * Each function of `text` by name: the lines that write a node's children,
     * whether it sets the flag, and what it calls. It reads spellings, not
     * types, so it does not see a write through a destructured `children`, a
     * local given the array after its declaration, or a helper handed the array,
     * nor one spelled `["children"]`, `delete`, or `++` or `--` on the length;
     * nor does it ask that the flag is set on every path to the write.
     */
    const analyse = (file, text) => {
      const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true)
      const found = new Map()
      const walk = (node, outer) => {
        const name = functionName(node) || outer
        if (!found.has(name)) {
          found.set(name, { writes: [], sets: false, calls: new Set(), locals: new Set() })
        }
        const fn = found.get(name)
        // `const kids = node.children` names the same array, so a write to `kids` is one to the node.
        const holds = (target) =>
          isChildren(target) || (ts.isIdentifier(bare(target)) && fn.locals.has(bare(target).text))
        if (ts.isVariableDeclaration(node) && node.initializer && isChildren(node.initializer)) {
          fn.locals.add(node.name.getText())
        }
        /** Whether an assignment to `target` writes the array, itself or as a part of a destructuring pattern. */
        const stores = (target) => {
          const left = bare(target)
          if (ts.isArrayLiteralExpression(left)) {
            return left.elements.some(stores)
          }
          if (ts.isObjectLiteralExpression(left)) {
            return left.properties.some((p) => stores(p.initializer ?? p.expression ?? p.name))
          }
          if (ts.isSpreadElement(left)) {
            return stores(left.expression)
          }
          if (ts.isAssignmentExpression(left)) {
            return stores(left.left)
          }
          const part =
            ts.isElementAccessExpression(left) ||
            (ts.isPropertyAccessExpression(left) && left.name.text === "length")
          return isChildren(left) || (part && holds(left.expression))
        }
        let writes = false
        if (ts.isForOfStatement(node)) {
          writes = !ts.isVariableDeclarationList(node.initializer) && stores(node.initializer)
        } else if (ts.isAssignmentExpression(node)) {
          const left = bare(node.left)
          writes = stores(node.left)
          if (
            ts.isPropertyAccessExpression(left) &&
            left.name.text === "gathered" &&
            node.right.kind === ts.SyntaxKind.TrueKeyword
          ) {
            fn.sets = true
          }
        } else if (ts.isCallExpression(node)) {
          const callee = bare(node.expression)
          if (ts.isIdentifier(callee)) {
            fn.calls.add(callee.text)
          }
          writes =
            ts.isPropertyAccessExpression(callee) &&
            mutators.has(callee.name.text) &&
            holds(callee.expression)
        }
        if (writes) {
          fn.writes.push(source.getLineAndCharacterOfPosition(node.getStart()).line + 1)
        }
        ts.forEachChild(node, (child) => walk(child, name))
      }
      walk(source, "(module)")
      return found
    }
    // Each check below changes one file at most, so a text is read once.
    const analysed = new Map()
    const functionsOf = (file, text) => {
      if (!analysed.has(text)) {
        analysed.set(text, analyse(file, text))
      }
      return analysed.get(text)
    }
    /** The writes in `texts` (path to text) that neither set the flag nor are on `list`, and the entries of `list` nothing needs. */
    const problems = (texts, list) => {
      const out = []
      const used = new Set()
      for (const [file, text] of texts) {
        const functions = functionsOf(file, text)
        for (const [name, fn] of functions) {
          if (fn.writes.length === 0 || fn.sets) {
            continue
          }
          const key = `${file} ${name}`
          const reason = list[key]
          if (reason === undefined) {
            out.push(
              `src/${file}:${fn.writes.join(",")}: \`${name}\` writes a node's children and does not set \`program.gathered\``
            )
            continue
          }
          used.add(key)
          if (reason.via !== undefined && !(fn.calls.has(reason.via) && functions.get(reason.via)?.sets)) {
            out.push(
              `src/${file}:${fn.writes.join(",")}: \`${name}\` is listed as leaving the flag to \`${reason.via}\`, which it does not call or which does not set it`
            )
          }
        }
      }
      for (const key of Object.keys(list)) {
        if (!used.has(key)) {
          out.push(`the entry \`${key}\` matches no function that needs it`)
        }
      }
      return out
    }
    const modules = srcModules()
      .filter((f) => /^(checker|features)\//.test(f))
      .map((f) => [f, fs.readFileSync(path.join(root, "src", f), "utf8")])
    const now = problems(modules, exempt)
    check(
      "gathered-guard: a function of src/checker or src/features that writes a node's children sets program.gathered or is listed with its reason",
      now.length === 0,
      now.join("\n")
    )

    // The guard itself: the real sources with each setter gone, and each spelling of a write.
    for (const [file, name] of [
      ["checker/arrays.ts", "checkAsTemplateCall"],
      ["features/failure/failure.ts", "callTemplate"],
      ["features/failure/failure.ts", "checkFindCause"],
    ]) {
      const text = modules.find(([f]) => f === file)[1]
      const from = text.indexOf(`const ${name} = `)
      const at = text.indexOf("ctx.program.gathered = true", from)
      const without = text.slice(0, at) + text.slice(at).replace("ctx.program.gathered = true", "")
      const said = problems(
        modules.map(([f, t]) => [f, f === file ? without : t]),
        exempt
      )
      check(
        `gathered-guard: ${file} fails with the flag gone from ${name}`,
        from >= 0 && at > from && said.some((p) => p.includes(`\`${name}\``)),
        said.join("\n")
      )
    }
    for (const write of [
      "n.children = kept",
      "n.children[0] = m",
      "n.children.push(m)",
      "(n.children as Node[]).push(m)",
      "n.children.length = 0",
      "n.children[1].children.splice(0, 1)",
      "const kids = n.children\n  kids[0] = m",
      "const kids = n.children\n  kids.push(m)",
      "[n.children[0], n.children[1]] = [m, m]",
      "({ a: n.children[0] } = m)",
      "for (n.children[0] of kept) {}",
    ]) {
      const said = (body) =>
        problems([["checker/x.ts", `const f = (n: Node): void => {\n  ${body}\n}\n`]], {})
      check(
        `gathered-guard: \`${write.replace("\n ", ";")}\` is a write, and setting the flag beside it answers it`,
        said(write).length === 1 && said(`${write}\n  ctx.program.gathered = true`).length === 0,
        said(write).join("\n")
      )
    }
    const reads = [["checker/x.ts", "const f = (n: Node): i32 => {\n  return n.children.length\n}\n"]]
    const stale = problems(reads, { "checker/x.ts f": parsed })
    check(
      "gathered-guard: a listed function that writes no children is refused",
      stale.length === 1,
      stale.join("\n")
    )
  }
}
