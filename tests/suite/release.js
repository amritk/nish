/**
 * Releasing and installing nish: the packages, their licences, and what a package may be granted.
 */
import { execFileSync, spawn, spawnSync } from "node:child_process"
import crypto from "node:crypto"
import fs from "node:fs"
import http from "node:http"
import os from "node:os"
import path from "node:path"
import { pathToFileURL } from "node:url"
import { ALLOW_PANICS, listsAllowPanics, withAllowPanics } from "../allow-panics.js"
import { defaultJobs, poolInOrder, run as spawnAsync } from "../pool.js"
import { typeCheckProject } from "../typecheck.js"
import * as releaseLock from "../../scripts/release-lock.mjs"
import { hardeningProblems } from "../../scripts/check-hardening.mjs"
import { rewrite as arrowify } from "../../scripts/arrowify.mjs"
import { longLists, MAX_ITEM_WORDS } from "../../scripts/flat-lists.mjs"
import {
  copyInto,
  diagnosticWords,
  diffEmitted,
  presentInTree,
  sitsOnChange,
  verdict,
} from "../../scripts/arrow-verify.mjs"
import {
  HAS_CLANG,
  HAS_LLVM_AS,
  NATIVE_RUN_LIMIT,
  NISH,
  NO_PANIC_CODES,
  SUITE,
  buildDir,
  casesDir,
  check,
  dealtHere,
  doNothing,
  envWithThreads,
  has,
  linkDir,
  linkNative,
  notAfter,
  only,
  require,
  root,
  runtimeObjects,
  selects,
  shown,
  skip,
  snakeKeys,
  spawnNish,
  srcModules,
  stdModuleFiles,
  stripHeader,
  unroutedCompiles,
  picks,
} from "./harness.js"

export const releaseChecksSections = async () => {
  if (dealtHere("releaseChecks")) {
    // ---- WP16: the ambient declarations -------------------------------------------------
    // `runtime/nish.d.ts` is what makes an Nish program legal TypeScript to
    // `tsc` and to an editor, not just to this compiler's parser. The claim is only
    // worth what it is tested against, so:
    //   - the file itself type-checks under --strict;
    //   - every `res_*` case type-checks against it, which is the whole `Result`
    //     surface (`Result<T, E>`, `Ok`/`Err`, `isOk`/`isErr`, `value`/`error`,
    //     `orReturn`/`unwrapOr`/`expect`) plus `i32`, `console` and `parseInt`;
    //   - `reject_result_value_unchecked` is refused by tsc *as well*, which is the
    //     one that proves the declarations model the narrowing rather than just the
    //     names: a `.d.ts` that typed `value` as always present would pass it.
    if (!only || "ambient".includes(only) || "dts".includes(only)) {
      const ambientDir = path.join(buildDir, "ambient")
      fs.mkdirSync(ambientDir, { recursive: true })
      const declarations = path.join(root, "runtime", "nish.d.ts")
      /**
       * Type-check `files` against the ambient declarations with a project of their
       * own: `tsc -p` on the config written here, in this process (tests/typecheck.js).
       */
      const typeCheck = (name, files, options = {}) => {
        const config = path.join(ambientDir, `tsconfig.${name}.json`)
        fs.writeFileSync(
          config,
          // The options are `npm run check`'s, so the two cannot drift apart;
          // `include: []` drops its file list for this project's own. The two
          // unused-name checks are lint for the compiler's own source, not typing:
          // a golden case declares a function it never calls on purpose.
          JSON.stringify({
            extends: path.join(root, "tsconfig.json"),
            compilerOptions: {
              noUnusedLocals: false,
              noUnusedParameters: false,
              ...options,
            },
            include: [],
            files: [declarations, ...files],
          })
        )
        return typeCheckProject(config, root)
      }

      const own = typeCheck("src", [])
      check("runtime/nish.d.ts type-checks under tsc --strict", own.ok, own.output)

      const resultCases = fs
        .readdirSync(casesDir)
        .filter((f) => f.startsWith("res_") && f.endsWith(".ts"))
        .map((f) => path.join(casesDir, f))
      const accepted = typeCheck("cases", resultCases)
      check(
        `tsc accepts every res_* case against the ambient declarations (${resultCases.length} cases)`,
        accepted.ok,
        accepted.output
      )

      const unchecked = path.join(casesDir, "reject_result_value_unchecked.ts")
      const refused = typeCheck("narrowing", [unchecked])
      check(
        "tsc refuses `r.value` before the discriminant test, exactly as nish does",
        !refused.ok && refused.output.includes("Property 'value' does not exist"),
        refused.output
      )

      // The declarations claim a direction, not a coincidence: a program nish
      // accepts should never be one tsc refuses. `res_*` above tests that claim on
      // the `Result` surface; this tests it on every accepted case there is, which
      // is the whole language. One case is listed because the divergence is real
      // and documented, not because the declarations are missing something. The
      // second went with inheritance (WP25): an implicit `super()` was the only
      // place an accepted program did something JavaScript would throw on.
      const AMBIENT_DIVERGENCES = new Map([
        [
          "arr_typed_views.ts",
          // `Int32Array` and friends name the element-typed array here and the JS
          // view in lib.es5; redeclaring them would break every other lib type.
          "typed-array aliases (see the note at the foot of runtime/nish.d.ts)",
        ],
        [
          "arr_struct_push_copy.ts",
          // The `pop` divergence the declarations already document (the note at
          // runtime/nish.d.ts, and the `src/` check below, which expects the same
          // error): `a.pop()` is `T` here because an empty array panics, and
          // `T | undefined` in lib.es5, so reading a field of the popped element
          // is TS18048 and nothing this side can say changes that. The case reads
          // one because a popped *record* is the slot that was dropped, which is
          // the interior pointer WP15 §2a is about.
          "`pop` is `T` here and `T | undefined` in lib.es5 (see runtime/nish.d.ts)",
        ],
        [
          "cg_sec_element_store_moves.ts",
          // The same `pop` divergence: CG-14 stores into a field of the popped
          // element while the right side pushes, which is the store that must be
          // dropped, so the case writes `ps.pop().x = ...`, TS2532 in lib.es5.
          "`pop` is `T` here and `T | undefined` in lib.es5 (see runtime/nish.d.ts)",
        ],
        [
          "arr_typed_push_pop.ts",
          // WP33 R2: the case pins that a `Float64Array` flowing into an `f64[]`
          // binding may be pushed there, which is exactly the assignment lib.es5
          // refuses (docs/LANGUAGE.md, "Typed-array names have no `push` or `pop`"),
          // and it prints a popped value, the `pop` divergence above.
          "a typed array flowing into `T[]`, refused by lib.es5 at the assignment (docs/LANGUAGE.md)",
        ],
        [
          "deny_panics_clean.ts",
          // The no-panic scope's clean module returns a guarded `xs.pop()`, the
          // proof `if (xs.length > 0)` gives (docs/LANGUAGE.md, "The no-panic
          // scope"): `T` here, `T | undefined` in lib.es5, the `pop` divergence above.
          "`pop` is `T` here and `T | undefined` in lib.es5 (see runtime/nish.d.ts)",
        ],
        [
          "mem_join_parts_method.ts",
          // The join-only rule's method negative hands a part back with
          // `parts.pop()` and keeps it as a `string`, because a popped part is the
          // read-back the rule has to refuse: the `pop` divergence above.
          "`pop` is `T` here and `T | undefined` in lib.es5 (see runtime/nish.d.ts)",
        ],
        [
          "ffi_buffer_late_load.ts",
          // WP53 B1.2: the late load is pinned against a `pop` written inline in
          // a later argument, which shrinks the buffer after its length was read
          // for the count; its value is the argument, the `pop` divergence above.
          "`pop` is `T` here and `T | undefined` in lib.es5 (see runtime/nish.d.ts)",
        ],
        [
          "panics_ffi_length_inline_pop.ts",
          // The same inline `pop`, where the check that reads the length again
          // fails: the `pop` divergence above.
          "`pop` is `T` here and `T | undefined` in lib.es5 (see runtime/nish.d.ts)",
        ],
        [
          "ffi_buffer_counted_by.ts",
          // WP66 S5: `CountedBy` is declared by the program's own `.d.ts`, not
          // runtime/nish.d.ts (docs/guide/using-nish/interop.md); checked below
          // with that declaration.
          "`CountedBy` is declared by the program's own `.d.ts` (checked below with one)",
        ],
        [
          "ffi_buffer_counted_by_panic.ts",
          "`CountedBy` is declared by the program's own `.d.ts` (checked below with one)",
        ],
        [
          "failure_core_readonly.ts",
          // WP67 S1: the negative pins that an error's `message` is readonly
          // (its `.err`); tsc refuses the assignment too, with TS2540.
          "a negative: assigning an error's readonly `message`, refused by tsc as by nish (TS2540)",
        ],
        [
          "net_udp_batch_readonly.ts",
          // The negative pins that `udpRecvBatch` refuses a readonly `lens`
          // (its `.err`); tsc refuses the argument too, with TS2345.
          "a negative: a readonly `lens` passed to `udpRecvBatch`, refused by tsc as by nish (TS2345)",
        ],
        [
          "failure_core_wrap.ts",
          // WP67 S1 (Decided Q1): `e.wrap(...)` on any error value is nish's
          // spelling; runtime/nish.d.ts can declare `wrap` only on `Failure`, and
          // `Failure.from` is the spelling both accept (failure_core_from_class).
          "`wrap` on a non-`Failure` error is nish-only; `Failure.from` is the portable spelling (docs/LANGUAGE.md)",
        ],
        [
          "failure_core_generic_wrap.ts",
          // WP67 S1: the same divergence as failure_core_wrap, inside a generic
          // function (`why.wrap(code, ...)` on a `string`), so each instance's
          // code is checked; tsc knows `wrap` and `wrapPublic` only on `Failure`.
          "`wrap`/`wrapPublic` on a `string` in a generic is nish-only, as in failure_core_wrap (docs/LANGUAGE.md)",
        ],
        [
          "error_wrap_returned.ts",
          // The same divergence as failure_core_wrap: the case returns what
          // `wrap` and `wrapPublic` answer on a class error and on a string,
          // the receivers the call itself makes the cause of its answer.
          "`wrap`/`wrapPublic` on a class error or a `string` is nish-only, as in failure_core_wrap (docs/LANGUAGE.md)",
        ],
        [
          "error_wrap_loop_kept.ts",
          // The same divergence as failure_core_wrap: the case keeps what `wrap`
          // answers on a class error past the pass of the loop that made it.
          "`wrap` on a class error is nish-only, as in failure_core_wrap (docs/LANGUAGE.md)",
        ],
        [
          "failure_core_generic_from.ts",
          // WP67 S1: nish refuses a union bound (`<E extends Error | string>`),
          // so the generic's `E` is unconstrained; tsc's `Failure.from` takes
          // `Error | string` and refuses a bare `E` (TS2345).
          "`Failure.from` of an unconstrained `E`: nish checks each instantiation, tsc wants the `Error | string` bound nish refuses",
        ],
        [
          "failure_query_has_code.ts",
          // WP67 S2: `e.hasCode(code)` on any error, a string or an enum is
          // nish's; lib's `Error` cannot gain a method, so runtime/nish.d.ts
          // declares `hasCode` only on `Failure`, as with failure_core_wrap.
          "`hasCode` on a non-`Failure` error, a string or an enum is nish-only (docs/LANGUAGE.md)",
        ],
        [
          "failure_query_generic.ts",
          // WP67 S2: the generic bodies type-check under tsc; `main`'s
          // `db.hasCode` on a class error is the same divergence as above.
          "`hasCode` on a non-`Failure` error is nish-only, as in failure_query_has_code (docs/LANGUAGE.md)",
        ],
        [
          "failure_query_chain_limit.ts",
          // WP67 S2: the walk's cap and cycle stop are read through `hasCode`
          // on an `Error`-typed chain and on a user class in a cycle, the same
          // divergence as above.
          "`hasCode` on a non-`Failure` error is nish-only, as in failure_query_has_code (docs/LANGUAGE.md)",
        ],
      ])
      const acceptedCases = fs
        .readdirSync(casesDir)
        .filter((f) => f.endsWith(".ts") && !f.startsWith("reject_") && !AMBIENT_DIVERGENCES.has(f))
      const everyCase = typeCheck(
        "accepted",
        acceptedCases.map((f) => path.join(casesDir, f))
      )
      check(
        `tsc accepts every case nish accepts, against the ambient declarations (${acceptedCases.length} cases, ${AMBIENT_DIVERGENCES.size} documented divergences)`,
        everyCase.ok,
        everyCase.output
      )

      // WP66 S5: the `CountedBy` cases, with the one-line `.d.ts` the guide tells
      // a program to write (docs/guide/using-nish/interop.md), so tsc still
      // checks everything else in them.
      const countedByDts = path.join(ambientDir, "counted-by.d.ts")
      fs.writeFileSync(countedByDts, "type CountedBy<T, N extends string> = T\n")
      const countedByCases = ["ffi_buffer_counted_by.ts", "ffi_buffer_counted_by_panic.ts"]
      const countedByCheck = typeCheck("counted-by", [
        countedByDts,
        ...countedByCases.map((f) => path.join(casesDir, f)),
      ])
      check(
        `tsc accepts the CountedBy cases with the guide's one-line \`.d.ts\` (${countedByCases.length} cases)`,
        countedByCheck.ok,
        countedByCheck.output
      )

      // And on the largest Nish program there is: the compiler itself.
      const selfDir = path.join(root, "src")
      const selfModules = srcModules().map((f) => path.join(selfDir, f))
      const selfCheck = typeCheck("stage1", selfModules)
      // `a.pop()` is `T` here and `T | undefined` in lib.es5 (the foot of
      // runtime/nish.d.ts says why it stays that way), so the one call in
      // `src/checker/checker.ts` that pops without a null check carries a
      // `@ts-expect-error` -- which is also what `npm run check` holds it to: if
      // the error goes away, the unused directive is an error of its own. Anything
      // tsc reports here is a hole in the declarations.
      check(
        `tsc accepts src/ against the ambient declarations, the documented \`pop\` divergence expected in place (${selfModules.length} modules)`,
        selfCheck.ok,
        selfCheck.output
      )

      // And on the library and the programs written on it. `std/` is the code a user
      // *imports* and `tests/nish/` is what a user's own harness looks like, so the
      // claim these declarations make — a program nish accepts is never one tsc
      // refuses — is worth as much here as on the corpus, and an editor open on
      // `std/testing.ts` is how most people will meet it. They are one project
      // because they import each other.
      const libraryModules = [
        ...stdModuleFiles().map((f) => path.join(root, f)),
        ...fs
          .readdirSync(path.join(root, "tests", "nish"))
          .filter((f) => f.endsWith(".ts"))
          .map((f) => path.join(root, "tests", "nish", f)),
      ]
      // The wasm32 twins are typed as `npm run check` types them
      // (tsconfig.wasm32.json): a project of their own whose `nish/` imports find
      // the twin first, because a twin imports its siblings by `nish/` path and
      // their native modules have other types (#3368).
      const isTwin = (f) => f.endsWith(".wasm32.ts")
      const twinModules = libraryModules.filter(isTwin)
      const library = typeCheck(
        "library",
        libraryModules.filter((f) => !isTwin(f))
      )
      const twins = typeCheck("library-wasm32", twinModules, {
        paths: { "nish/*": [path.join(root, "std/*.wasm32"), path.join(root, "std/*")] },
      })
      check(
        `tsc accepts std/ and the harnesses written on it against the ambient declarations (${libraryModules.length} modules, the ${twinModules.length} wasm32 twins against their twins)`,
        library.ok && twins.ok && twinModules.length > 0,
        library.output + twins.output
      )
    }

    // ---- The no-panic scope: the clean module has no panic path ----------------------------
    // `tests/cases/deny_panics_clean` compiles under `--deny-panics` (its `.args`),
    // which the golden loop already proves; this says what that is worth: not one
    // `nish_panic_*` call and no panic tail in its IR. `docs/IR_COOKBOOK.md` quotes
    // the golden between `golden:` markers, and every IR line it quotes must be the
    // golden's, in order, so the page cannot keep showing a check that is gone.
    if (!only || "deny_panics_clean".includes(only) || "cookbook".includes(only)) {
      const golden = path.join(casesDir, "deny_panics_clean.ll")
      if (fs.existsSync(golden)) {
        const ir = fs.readFileSync(golden, "utf8")
        check(
          "no-panic scope: deny_panics_clean's IR has no nish_panic_ call and no panic tail",
          !ir.includes("nish_panic_") &&
            !ir.includes("@nish_exit(") &&
            !ir.includes("div.fail") &&
            !ir.includes("pop.empty"),
          ir
        )
        const page = fs.readFileSync(path.join(root, "docs", "IR_COOKBOOK.md"), "utf8")
        const quoted =
          /<!-- golden:begin deny_panics_clean -->[\s\S]*?```llvm\n([\s\S]*?)```\n<!-- golden:end deny_panics_clean -->/.exec(
            page
          )
        const functions = quoted === null ? [] : quoted[1].split(/\n(?=define )/).map((f) => f.trim())
        const missing = functions.filter((f) => !ir.includes(f))
        check(
          "no-panic scope: docs/IR_COOKBOOK.md quotes deny_panics_clean's golden IR verbatim",
          quoted !== null && functions.length >= 3 && missing.length === 0,
          quoted === null ? "no golden:begin deny_panics_clean block" : missing.join("\n\n")
        )
      } else {
        check("no-panic scope: tests/cases/deny_panics_clean.ll exists", false, "the golden is missing")
      }
    }

    // ---- The caller contract: a root call proves a std callee's leading guard (#2296) -------
    // `routerDecode` starts with `if (start < 0 || end < 0 || end < start ||
    // end > toI32(target.length)) { panic(...) }`. A call whose arguments make
    // every comparison false is a proven `contract` site, so `--deny-panics`
    // builds it; `[1, 5)` of a three-byte buffer is not proven and reaches the
    // guard's `panic` in `std/net/router.ts` as any call does, and the call is refused.
    if (!only || "caller contract std deny-panics".includes(only)) {
      const contractRun = (name, start, end) => {
        const src = path.join(buildDir, `caller_contract_${name}.ts`)
        fs.writeFileSync(
          src,
          [
            'import { routerDecode } from "nish/net/router"',
            "export const main = (): i32 => {",
            "  const t: u8[] = [47, 97, 98]",
            "  const out: u8[] = [0, 0, 0]",
            `  console.log(\`\${routerDecode(t, ${start}, ${end}, out)}\`)`,
            "  return 0",
            "}",
            "",
          ].join("\n")
        )
        return spawnNish([src, "-o", path.join(buildDir, `caller_contract_${name}`) + "/", "--deny-panics"], {
          cwd: root,
          encoding: "utf8",
        })
      }
      const proven = contractRun("proven", "0", "toI32(t.length)")
      check(
        "caller contract: --deny-panics builds a call to routerDecode whose range the caller proves",
        proven.status === 0,
        shown(proven)
      )
      const unproven = contractRun("unproven", "1", "5")
      check(
        "caller contract: --deny-panics refuses routerDecode's [1, 5) of a three-byte buffer at its panic",
        unproven.status === 1 &&
          /This call to `routerDecode` may panic: it reaches the `panic` site at std\/net\/router\.ts:\d+:\d+/.test(
            String(unproven.stderr)
          ),
        shown(unproven)
      )
    }

    // ---- `--allow-panics`: the way out of the default, where a compiler lists it -------------
    // Every module of the root package is held to no panic by default; the flag
    // relaxes that to the `noPanic` list, undoes an earlier `--deny-panics` (the
    // last of the two wins) and moves no IR. The suite passes it through
    // `tests/allow-panics.js` and the shell scripts through `nish_allow_panics`
    // (`scripts/nish-compiler.sh`), and both ask the compiler's `--help` first,
    // because the seed and any older release exit 2 on it. Each build below that
    // must go without the flag calls the compiler directly, marked `// strict:`.
    if (!only || "no-panic scope: allow-panics deny-panics cli".includes(only)) {
      const work = path.join(buildDir, "allow-panics")
      fs.rmSync(work, { recursive: true, force: true })
      fs.mkdirSync(work, { recursive: true })
      // strict: these builds pin what the compiler does without the flag.
      const strict = (args) => spawnSync(NISH, args, { cwd: root, encoding: "utf8" })
      const irOf = (name, source, flags) => {
        const out = path.join(work, `${name}.ll`)
        const r = strict([source, ...flags, "-o", out])
        return { r, ir: r.status === 0 && fs.existsSync(out) ? fs.readFileSync(out, "utf8") : "" }
      }

      // The probe: a stub whose help lacks the flag never gets it, one whose help
      // lists it does, and neither the shell nor the JS helper reads it otherwise.
      const stub = (name, help) => {
        const file = path.join(work, name)
        fs.writeFileSync(file, `#!/bin/sh\nprintf '%s\\n' '${help}'\n`, { mode: 0o755 })
        return file
      }
      const without = stub("without", "usage: nish <file.ts> --deny-panics")
      const listing = stub("listing", `usage: nish <file.ts> --deny-panics ${ALLOW_PANICS}`)
      const shellSays = (compiler) =>
        spawnSync(
          "bash",
          [
            "-c",
            '. scripts/nish-compiler.sh && nish_allow_panics "$1" && printf "%s" "${allow_panics[*]-}"',
            "-",
            compiler,
          ],
          {
            cwd: root,
            encoding: "utf8",
          }
        ).stdout
      const program = ["tests/cases/panics_index.ts", "-o", "x.ll"]
      check(
        "allow-panics: the probe passes the flag to a compiler whose --help lists it, and never to one whose --help lacks it",
        withAllowPanics(without, program) === program &&
          JSON.stringify(withAllowPanics(listing, program)) === JSON.stringify([ALLOW_PANICS, ...program]) &&
          listsAllowPanics(NISH) &&
          shellSays(without) === "" &&
          shellSays(listing) === ALLOW_PANICS &&
          shellSays(NISH) === ALLOW_PANICS,
        `js: ${JSON.stringify(withAllowPanics(listing, program))}\nsh: ${JSON.stringify([shellSays(without), shellSays(listing), shellSays(NISH)])}`
      )
      const unchanged = [
        ["run", "--deny-panics", "tests/cases/panics_index.ts"],
        ["tests/cases/panics_index.ts", "--allow-panics"],
        ["examples/hello.ts", "-o", "x.ll"],
        [path.join(root, "examples", "add.ts")],
        ["--help"],
        ["--version"],
        ["upgrade", "--check"],
        ["c-import", "x.h"],
        [path.join(root, "docs", "cookbook", "builtin-capabilities.ts")],
      ]
      // Anchored to the repository's own `examples/`: a scratch copy that merely
      // has a directory of that name is a case, not an example.
      const copied = [path.join(buildDir, "examples", "x.ts"), "-o", "x.ll"]
      const added = withAllowPanics(listing, ["run", "tests/cases/panics_index.ts", "--deny-panics"])
      // A line that names the flag itself keeps it, an example's too; a compiler
      // that does not list it is not passed it. No such example exists.
      const optOut = ["examples/names-the-flag.ts", ALLOW_PANICS, "-o", "x.ll"]
      const optOutRun = ["run", ALLOW_PANICS, "examples/names-the-flag.ts", ALLOW_PANICS]
      check(
        "allow-panics: the helper leaves a line that decides the scope, an example, a docs program or no compile alone, puts the flag after `run`, and drops a literal flag a compiler does not list",
        unchanged.every((args) => withAllowPanics(listing, args) === args) &&
          JSON.stringify(withAllowPanics(listing, copied)) === JSON.stringify([ALLOW_PANICS, ...copied]) &&
          JSON.stringify(added) ===
            JSON.stringify(["run", ALLOW_PANICS, "tests/cases/panics_index.ts", "--deny-panics"]) &&
          withAllowPanics(listing, optOut) === optOut &&
          JSON.stringify(withAllowPanics(without, optOut)) ===
            JSON.stringify(["examples/names-the-flag.ts", "-o", "x.ll"]) &&
          JSON.stringify(withAllowPanics(without, optOutRun)) ===
            JSON.stringify(["run", "examples/names-the-flag.ts", ALLOW_PANICS]),
        JSON.stringify(unchanged.filter((args) => withAllowPanics(listing, args) !== args)) +
          JSON.stringify(added)
      )
      // Every compile in the suite says which panic scope it is under.
      const { unrouted, strict: strictCalls } = unroutedCompiles(SUITE.files)
      check(
        "allow-panics: every compile in the suite, under any variable name, goes through withAllowPanics or says why it stays strict",
        strictCalls > 0 && unrouted.length === 0,
        `route these through spawnNish or withAllowPanics, or mark one \`// strict: <why>\` on the line above it or its statement:\n${unrouted.join("\n")}`
      )
      // `RUN(` is a compile, spelled so that these are not read as the suite's own.
      const scoped = [
        ["a call below its comment", "// strict: x\nRUN(a)\n", "1 "],
        [
          "a call on a line of its own, its comment above the statement",
          "// strict: x\nconst a =\n  b === 0\n    ? RUN(a)\n    : b\n",
          "1 ",
        ],
        [
          "a call in a function, its comment above the statement",
          "// strict: x\nconst a = (b) =>\n  RUN(b)\n",
          "1 ",
        ],
        ["a call through the helper", "RUN(withAllowPanics(a, b))\n", "0 "],
        ["a call with no comment", "RUN(a)\n", "0 a.js:1 NISH"],
        ["a comment that gives no reason", "// strict:\nRUN(a)\n", "0 a.js:2 NISH"],
        [
          "a second compile in the statement",
          "// strict: x\nconst a = [\n  RUN(a),\n  RUN(b),\n]\n",
          "1 a.js:4 NISH",
        ],
        [
          "a compile in the block of a statement with a comment",
          "// strict: x\nif (a) {\n  b()\n  RUN(a)\n}\n",
          "0 a.js:4 NISH",
        ],
        ["a compile in the statement after", "// strict: x\nRUN(a)\nconst b =\n  RUN(b)\n", "1 a.js:4 NISH"],
      ]
      const misread = scoped.flatMap(([what, text, wanted]) => {
        const got = unroutedCompiles([
          { name: "a.js", text: text.replaceAll("RUN(", ["spawnSync", "NISH, "].join("(")) },
        ])
        const said = `${got.strict} ${got.unrouted.join(", ")}`
        return said === wanted ? [] : [`${what}: ${said}, not ${wanted}`]
      })
      check(
        `allow-panics: a strict comment excuses one compile, over ${scoped.length} ways to write one`,
        misread.length === 0,
        misread.join("\n")
      )
      // The Nish harnesses build every case and every CLI contract program with
      // the compiler they are given: each probes that compiler's --help and adds
      // the flag to every compile.
      const harnesses = [
        ["run.ts", ["listsAllowPanics(", "tools.allowPanics", '"--allow-panics"']],
        ["cli.ts", ["withAllowPanics(", "this.allowPanics", '"--allow-panics"']],
      ]
      const harnessGaps = harnesses.flatMap(([name, needs]) => {
        const text = fs.readFileSync(path.join(root, "tests", "nish", name), "utf8")
        return needs.filter((need) => !text.includes(need)).map((need) => `tests/nish/${name}: ${need}`)
      })
      check(
        "allow-panics: the Nish harnesses probe their compiler and pass the flag to every compile",
        harnessGaps.length === 0,
        harnessGaps.join("\n")
      )
      // Every Dockerfile RUN line that runs a Nish compiler on a `.ts` goes
      // through `nish_allow_panics`, or says on the line directly above why it
      // stays strict.
      const dockerfiles = ["tests", "bench"].flatMap((dir) =>
        fs
          .readdirSync(path.join(root, dir), { recursive: true })
          .filter((file) => /(?:^|[\\/])(?:Dockerfile[^\\/]*|[^\\/]*\.dockerfile)$/.test(file))
          .map((file) => path.join(dir, file))
      )
      const strictImages = []
      for (const file of dockerfiles) {
        const lines = fs.readFileSync(path.join(root, file), "utf8").split("\n")
        let run = -1
        // `nish_allow_panics` sets a bash array, so the RUN that calls it must
        // run under a `SHELL` that selects bash.
        let bash = false
        lines.forEach((line, i) => {
          if (/^SHELL\b/.test(line)) {
            bash = /\bbash\b/.test(line)
          }
          if (/^RUN\b/.test(line)) {
            run = i
          }
          if (run < 0) {
            return
          }
          const command = lines.slice(run, i + 1).join("\n")
          const continues = /\\\s*$/.test(line)
          if (!continues) {
            const routed = command.includes("nish_allow_panics")
            if (
              /\bnish\b[\s\S]*\.ts\b/.test(command) &&
              !routed &&
              !/^# strict: \S/.test(lines[run - 1] ?? "")
            ) {
              strictImages.push(`${file}:${run + 1}`)
            } else if (routed && !bash) {
              strictImages.push(`${file}:${run + 1} (nish_allow_panics without a bash SHELL)`)
            }
            run = -1
          }
        })
      }
      check(
        "allow-panics: every Dockerfile build of a Nish program goes through nish_allow_panics or says why it stays strict",
        dockerfiles.length > 0 && strictImages.length === 0,
        `route these through scripts/nish-compiler.sh, or mark one \`# strict: <why>\` on the line directly above:\n${strictImages.join("\n")}`
      )
      // The npm scripts: one that builds a Nish program outside `examples/` and
      // `docs/` goes through scripts/nish-harness.sh, which asks nish_allow_panics.
      const npmScripts = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8")).scripts ?? {}
      const strictScripts = Object.entries(npmScripts)
        .filter(([, command]) => /\bbuild\/nish\s/.test(command))
        .filter(([, command]) =>
          [...command.matchAll(/\S+\.ts\b/g)].some(([file]) => !/^(?:examples|docs)\//.test(file))
        )
        .map(([name, command]) => `${name}: ${command}`)
      const harnessScripts = Object.values(npmScripts).filter((command) =>
        command.startsWith("bash scripts/nish-harness.sh ")
      ).length
      check(
        "allow-panics: every npm script that builds a non-example Nish program goes through scripts/nish-harness.sh",
        harnessScripts >= 2 && strictScripts.length === 0,
        `harness scripts: ${harnessScripts}\n${strictScripts.join("\n")}`
      )
      // The seed, whatever release it is: the helper asks it, and a seed that does
      // not list the flag builds a case through the helper as it would without it.
      const seedBin = path.join(root, "build", "seed", "bin", "nish")
      if (fs.existsSync(seedBin)) {
        const seedHelp = spawnSync(seedBin, ["--help"], {
          encoding: "utf8",
          env: { ...process.env, NO_COLOR: "1" },
        })
        const seedLists = seedHelp.stdout.includes(ALLOW_PANICS)
        const seedOut = path.join(work, "seed.ll")
        const seedArgs = withAllowPanics(seedBin, ["tests/cases/panics_index.ts", "-o", seedOut])
        const seedBuild = spawnSync(seedBin, seedArgs, { cwd: root, encoding: "utf8" })
        check(
          "allow-panics: the seed gets the flag exactly when its --help lists it, and builds a case through the helper",
          listsAllowPanics(seedBin) === seedLists &&
            shellSays(seedBin) === (seedLists ? ALLOW_PANICS : "") &&
            seedArgs.includes(ALLOW_PANICS) === seedLists &&
            seedBuild.status === 0,
          `lists: ${seedLists}\n${JSON.stringify(seedArgs)}\n${shown(seedBuild)}`
        )
      }

      // Both flags: the last wins, either way round.
      const panicky = "tests/cases/panics_index.ts"
      const denyThenAllow = irOf("deny-allow", panicky, ["--deny-panics", ALLOW_PANICS])
      const allowThenDeny = irOf("allow-deny", panicky, [ALLOW_PANICS, "--deny-panics"])
      check(
        "allow-panics: with --deny-panics on the same line the last of the two wins",
        denyThenAllow.r.status === 0 &&
          allowThenDeny.r.status === 1 &&
          allowThenDeny.r.stderr.includes(
            "may panic here, and a module of this package, held to no panic by default"
          ),
        shown(denyThenAllow.r) + shown(allowThenDeny.r)
      )

      // `--emit-ast` stops before the check, so it refuses `--deny-panics` and
      // takes `--allow-panics`, which asks for no check, and prints the same tree.
      const ast = (flags) => strict([panicky, "--emit-ast", ...flags])
      const astBare = ast([])
      const astAllowed = ast([ALLOW_PANICS])
      const astUndone = ast(["--deny-panics", ALLOW_PANICS])
      const astDenied = ast([ALLOW_PANICS, "--deny-panics"])
      check(
        "allow-panics: --emit-ast takes it and prints the same tree, and still refuses a --deny-panics that comes last",
        astBare.status === 0 &&
          astAllowed.status === 0 &&
          astAllowed.stdout === astBare.stdout &&
          astUndone.status === 0 &&
          astUndone.stdout === astBare.stdout &&
          astDenied.status === 2 &&
          astDenied.stderr.includes(
            "`--deny-panics` reports on a checked program, and --emit-ast stops before the check"
          ),
        shown(astAllowed) + shown(astUndone) + shown(astDenied)
      )

      // A `noPanic` list is the package's own word: the flag does not lift it,
      // and it relaxes only the modules the list leaves out. By default every
      // module is refused; under the flag only the listed one, in its own words.
      const listed = path.join(linkDir, "no_panic_module", "main.ts")
      const listedBare = strict([listed, "-o", path.join(work, "listed.ll")])
      const listedAllowed = strict([listed, ALLOW_PANICS, "-o", path.join(work, "listed.ll")])
      const listedSite =
        "parse.ts:2:60: error: `index` may panic here, and a module `noPanic` lists, which `--allow-panics` does not relax,"
      check(
        "allow-panics: a root package's noPanic list holds under it, and the modules it leaves out are relaxed",
        listedBare.status === 1 &&
          listedBare.stderr.includes(listedSite) &&
          listedBare.stderr.includes(
            "util.ts:2:50: error: `index` may panic here, and a module of this package, held to no panic by default"
          ) &&
          listedAllowed.status === 1 &&
          listedAllowed.stderr.includes(listedSite) &&
          !listedAllowed.stderr.includes("util.ts") &&
          !listedAllowed.stderr.includes("main.ts"),
        shown(listedBare) + shown(listedAllowed)
      )

      // The IR is the same bytes with no flag, with it, and with --deny-panics;
      // a program with panic sites builds only under the flag, and the default
      // refuses it rather than compiling it differently.
      const clean = "tests/cases/deny_panics_clean.ts"
      const cleanIr = ["", ALLOW_PANICS, "--deny-panics"].map((flag, i) =>
        irOf(`clean${i}`, clean, flag === "" ? [] : [flag])
      )
      const panickyBare = irOf("panicky0", panicky, [])
      const panickyAllowed = irOf("panicky1", panicky, [ALLOW_PANICS])
      check(
        "allow-panics: the IR is byte-identical with no flag, --allow-panics and --deny-panics, and the default refuses what the flag builds",
        cleanIr.every(({ r, ir }) => r.status === 0 && ir.length > 0 && ir === cleanIr[0].ir) &&
          panickyBare.r.status === 1 &&
          panickyAllowed.r.status === 0 &&
          panickyAllowed.ir.length > 0 &&
          denyThenAllow.ir === panickyAllowed.ir,
        [...cleanIr, { r: panickyBare.r }, panickyAllowed].map(({ r }) => shown(r)).join("")
      )

      // `nish run`, `--emit-ts` and `--compat` hold the default as a plain
      // compile does: each refuses a program that may panic and writes nothing,
      // and `--allow-panics` builds it. `--compat` wants `main(): i32`, which
      // `panicky` does not declare, so this program keeps one unproven index.
      const compatSource = path.join(work, "compat_panicky.ts")
      fs.writeFileSync(
        compatSource,
        [
          "const at = (xs: i32[], i: i32): i32 => xs[i]",
          "",
          "export const main = (): i32 => {",
          "  const xs: i32[] = [10, 20, 30]",
          "  let i: i32 = 0",
          "  for (const x of xs) i = i + x",
          "  console.log(at(xs, i % 3))",
          "  return 0",
          "}",
          "",
        ].join("\n")
      )
      const byDefault = "may panic here, and a module of this package, held to no panic by default"
      const tsDir = (name) => path.join(work, name)
      const modes = [
        {
          name: "run",
          bare: ["run", panicky],
          allowed: ["run", ALLOW_PANICS, panicky],
          wrote: null,
          out: "59\n30\n",
        },
        {
          name: "--emit-ts",
          bare: [panicky, "--emit-ts", tsDir("ets0")],
          allowed: [panicky, "--emit-ts", tsDir("ets1"), ALLOW_PANICS],
          wrote: [tsDir("ets0"), tsDir("ets1")],
        },
        {
          name: "--compat",
          bare: [compatSource, "--compat", "-o", path.join(work, "compat0.ll")],
          allowed: [compatSource, "--compat", ALLOW_PANICS, "-o", path.join(work, "compat1.ll")],
          wrote: [path.join(work, "compat0.ll"), path.join(work, "compat1.ll")],
        },
      ].map((mode) => ({ ...mode, rBare: strict(mode.bare), rAllowed: strict(mode.allowed) }))
      check(
        "allow-panics: nish run, --emit-ts and --compat refuse a program that may panic without the flag, write nothing, and build it with the flag",
        modes.every(
          (m) =>
            m.rBare.status === 1 &&
            m.rBare.stderr.includes(byDefault) &&
            m.rAllowed.status === 0 &&
            !m.rAllowed.stderr.includes(byDefault) &&
            (m.out === undefined || m.rAllowed.stdout === m.out) &&
            (m.wrote === null || (!fs.existsSync(m.wrote[0]) && fs.existsSync(m.wrote[1])))
        ),
        modes.map((m) => `${m.name}:\n${shown(m.rBare)}${shown(m.rAllowed)}`).join("")
      )
    }

    // ---- docs/AI.md and docs/guide: the examples compile ------------------------------------
    // `docs/AI.md` is the language written for a model that has to produce a program
    // that compiles on the first try, so its examples are the part that matters: an
    // agent copies them. A digest hand-written beside a 20,000-line reference is also
    // exactly the kind of document that rots, and a stale example is worse than no
    // example -- it teaches a rule the compiler no longer has.
    //
    // So every fenced block the doc marks is compiled here. The marker is an HTML
    // comment on the line just above the fence, which the docs site does not
    // show (a word after the fence's language it shows as the block's title), and
    // it says what must happen:
    //
    //   <!-- nish:ok -->              compiles, exit 0
    //   <!-- nish:ok-body -->         the same, wrapped in a `main` body
    //   <!-- nish:err NL2231 -->      must be rejected, with that code among the errors
    //   <!-- nish:err-body NL2188 --> the same, wrapped in a `main` body
    //
    // Anything after the code is passed to the CLI as flags (`--number-mode f64`).
    // A page is held to no panic like any program, and its examples are what a
    // reader learns to write, so a panic site in the snippet's own code is fixed
    // with a guard the checker reads. A snippet still opts out with
    // `--allow-panics` for one of four reasons, which the line above its marker
    // names in `; `-separated clauses: it calls `std/` code that keeps a panic
    // site (`calls \`std/threads.ts\` code that keeps panic sites no proof
    // removes yet`), it shows a panic on purpose (a clause starting `shows `),
    // the checker reads no guard a reader would write there (a clause ending
    // ` yet`), or the language has no guard for the site (a clause ending
    // `which nothing proves away`). A snippet whose own code still panics names
    // one of the last three. A reason names, in backticks, every `std/` file
    // whose panic site the strict build reports, so it moves when a fix moves
    // the site the call reaches.
    // A marked fence with a path after its language (```ts geometry.ts) is one file
    // of a program of several, and the site shows the path as its title: a run of
    // them in one section (no heading between them) is written out as one
    // directory, each at its path (a `json` fence may be one, for a package's
    // `package.json`), and the last of them is compiled with its marker and flags.
    // The fences before it are files the program imports, so they are `nish:ok`
    // with no flags. A marker in the fence's own line, the old spelling, is refused.
    // A plain ```ts block is prose and is not compiled, which is what lets the doc
    // show a fragment. The expectation is the *code* rather than the message,
    // because that is what the doc tells its reader to key on (`AGENTS.md`,
    // "Machine-readable surfaces"): a reworded message must not fail this, and a
    // renumbered rule must.
    //
    // The user guide under `docs/guide/` is held to the same markers, because a
    // person copies its examples just as a model copies AI.md's. Its floor is per
    // page rather than a count: every page carries at least one marked example,
    // except a stub (a title and one paragraph, waiting for its content) and
    // `getting-started/installation.md`, which is about the shell and has no
    // program to show.
    if (!only || "docs".includes(only) || "ai".includes(only) || "guide".includes(only)) {
      const guideDir = path.join(root, "docs", "guide")
      // The writing-nish agent skill is AI.md's short form, published to agents by the
      // docs site (`agentSkills` in scalar.config.json), so its examples are held to
      // the same markers.
      const docPages = [
        path.join(root, "docs", "AI.md"),
        path.join(root, "skills", "writing-nish", "SKILL.md"),
        ...fs
          .readdirSync(guideDir, { recursive: true })
          .filter((f) => f.endsWith(".md"))
          .sort()
          .map((f) => path.join(guideDir, f)),
      ]
      const snippetDir = path.join(buildDir, "docs-ai")
      fs.rmSync(snippetDir, { recursive: true, force: true })
      fs.mkdirSync(snippetDir, { recursive: true })

      const MARKER = /^<!-- nish:(ok|err)(-body)?((?:\s+\S+)*?)\s*-->$/

      /**
       * Lines of the markers that pass `--allow-panics` without the comment above
       * them that says why. A page is strict like any program, so a snippet that
       * keeps a panic site opts out where a reader of the source can see it, and
       * names the reason: `<!-- allow-panics: indexes an array it does not guard -->`.
       */
      const unexplainedOptOuts = (text) => {
        const lines = text.split("\n")
        return lines.flatMap((line, i) => {
          const m = MARKER.exec(line)
          const optsOut = m !== null && m[3].split(/\s+/).includes(ALLOW_PANICS)
          return optsOut && !/^<!-- allow-panics: \S.* -->$/.test(lines[i - 1] ?? "") ? [i + 1] : []
        })
      }
      /**
       * Whether an opt-out's reason accounts for a panic site in the snippet's own
       * code: a clause that shows the panic on purpose, names a guard the checker
       * does not read yet, or a site no guard removes. "does integer arithmetic
       * nothing bounds" is none of them, because a reader can bound it.
       */
      const excusesOwnPanic = (reason) =>
        reason
          .split("; ")
          .some(
            (clause) =>
              clause.startsWith("shows ") ||
              (!clause.includes("`std/") && / yet$/.test(clause)) ||
              clause.endsWith("which nothing proves away")
          )
      /**
       * The `std/` files whose panic sites the strict build's messages name and
       * the opt-out's reason does not, so a reason cannot go on blaming a module
       * a fix has left behind while the site that is left goes unnamed. Only
       * this direction is checked: the compiler names one site per call, so a
       * file the reason names that no message shows may still be reached behind
       * the one it does.
       */
      const unnamedStdSites = (reason, messages) => {
        const named = new Set([...reason.matchAll(/`(std\/[^`]+\.ts)`/g)].map((m) => m[1]))
        const reached = new Set(
          messages.flatMap((m) => [...m.matchAll(/ site at (std\/[\w./-]+\.ts):\d+:\d+/g)].map((x) => x[1]))
        )
        return [...reached].filter((file) => !named.has(file)).sort()
      }
      const MARKED_FENCE = /^```(ts|json)(?:\s+(\S+))?\s*$/

      /**
       * Fenced blocks of a doc page that carry a `nish:` marker, with the line the
       * fence starts on.
       */
      const markedSnippets = (text) => {
        const found = []
        const lines = text.split("\n")
        let section = 0
        let inFence = false
        for (let i = 0; i < lines.length; i++) {
          const m = inFence ? null : MARKER.exec(lines[i])
          const fence = m ? MARKED_FENCE.exec(lines[i + 1] ?? "") : null
          if (!fence) {
            // A `#` line inside an unmarked fence, a shell comment, is not a heading.
            if (lines[i].startsWith("```")) {
              inFence = !inFence
            } else if (!inFence && /^#{1,6} /.test(lines[i])) {
              section++
            }
            continue
          }
          i++
          const rest = m[3].trim().split(/\s+/).filter(Boolean)
          const code = m[1] === "err" ? rest.shift() : null
          const file = fence[2] ?? null
          let end = i + 1
          while (end < lines.length && lines[end] !== "```") {
            end++
          }
          found.push({
            lang: fence[1],
            kind: m[1],
            wrap: m[2] === "-body",
            code,
            args: rest,
            file,
            section,
            line: i + 1,
            source: lines.slice(i + 1, end).join("\n"),
          })
          i = end
        }
        return found
      }

      /**
       * The lines of a page whose marker would go unchecked: a fence carrying
       * `nish:` in its own line, the old spelling, and a marker comment that no
       * fence follows.
       */
      const strayMarkers = (text) => {
        const lines = text.split("\n")
        const stray = []
        let inFence = false
        for (const [i, line] of lines.entries()) {
          if (line.startsWith("```")) {
            if (!inFence && /^```\S*\s+nish:/.test(line)) {
              stray.push(i + 1)
            }
            inFence = !inFence
          } else if (!inFence && /^<!--\s*nish:/.test(line)) {
            if (!MARKER.test(line) || !MARKED_FENCE.test(lines[i + 1] ?? "")) {
              stray.push(i + 1)
            }
          }
        }
        return stray
      }

      /**
       * The programs a page's marked fences make: a fence alone, or a run of `file=`
       * fences in one section, compiled at its last.
       */
      const programsOf = (snippets) => {
        const programs = []
        let run = null
        for (const s of snippets) {
          if (s.file === null) {
            run = null
            programs.push({ entry: s, files: [] })
            continue
          }
          if (run === null || run.entry.section !== s.section) {
            run = { entry: s, files: [] }
            programs.push(run)
          } else {
            run.files.push(run.entry)
            run.entry = s
          }
        }
        return programs
      }

      /**
       * The pages whose programs are run as well as compiled: each program followed
       * by an output block prints what the block shows. The other pages show output
       * in ways of their own, and join this list as they are brought to this one.
       */
      const RUN_PAGES = ["signals", "ui", "ui-text"].map((name) => `docs/guide/using-nish/${name}.md`)
      /**
       * The files those programs read that the page has the reader bring, and the
       * file of this repository that stands in for each.
       */
      const BROUGHT = { "Roboto-Regular.ttf": "tests/fonts/roboto-subset.ttf" }
      /** The comment above an output block whose text changes from run to run, and its reason. */
      const OUTPUT_VARIES = /^<!-- output-varies: \S.* -->$/
      /**
       * The output blocks of a page and the program each belongs to. A block is a
       * `console` fence whose first line is `$ nish run <the program's file>`, with
       * the flags of the program's marker before the file, or a fence with no
       * language that is output alone, with nothing but blank lines and an
       * `output-varies` comment between it and the program's fence.
       *
       * `loose` lists the lines nothing would hold to a program: a `console` fence
       * straight after a program that runs something else or with other flags, any
       * other fence that starts `$ nish run` or has no language, and an
       * `output-varies` comment that gives no reason or is not above an output
       * block.
       */
      const shownOutputs = (text, programs) => {
        const lines = text.split("\n")
        const shows = []
        const loose = []
        const claimed = new Set()
        for (const program of programs) {
          const s = program.entry
          if (s.kind !== "ok") {
            continue
          }
          let at = s.line + s.source.split("\n").length + 1
          let comment = null
          while (lines[at] === "" || OUTPUT_VARIES.test(lines[at] ?? "")) {
            comment = lines[at] === "" ? comment : at
            at++
          }
          const isConsole = lines[at] === "```console"
          if (!isConsole && lines[at] !== "```") {
            continue
          }
          const body = lines.slice(at + 1, lines.indexOf("```", at + 1))
          if (isConsole) {
            const ran = /^\$ nish run (.*?)(\S+\.ts)$/.exec(body.shift() ?? "")
            const sameFlags = ran !== null && ran[1].trim() === s.args.join(" ")
            if (!sameFlags || (s.file !== null && ran[2] !== s.file)) {
              loose.push(at + 1)
              continue
            }
          }
          claimed.add(at)
          claimed.add(comment)
          shows.push({
            program,
            line: at + 1,
            varies: comment !== null,
            text: body.map((line) => `${line}\n`).join(""),
          })
        }
        // What closes the open fence, or null outside one: backticks at another
        // indentation are text of the block, a template literal's for one.
        let closer = null
        for (const [i, line] of lines.entries()) {
          const fence = /^(\s*`{3,})([^`]*)$/.exec(line)
          if (closer !== null) {
            closer = line.trimEnd() === closer ? null : closer
          } else if (fence !== null) {
            const outputs = fence[2].trim() === "" || /^\s*\$ nish run /.test(lines[i + 1] ?? "")
            if (outputs && !claimed.has(i) && !loose.includes(i + 1)) {
              loose.push(i + 1)
            }
            closer = fence[1]
          } else if (/^<!--\s*output-varies\b/.test(line) && !claimed.has(i)) {
            loose.push(i + 1)
          }
        }
        return { shows, loose: loose.sort((a, b) => a - b) }
      }
      /**
       * Whether a program that ran did what its output block shows: it exited 0 with
       * nothing on stderr, and printed the block's text unless that varies.
       */
      const ranAsShown = (show, ran) =>
        ran.status === 0 && ran.stderr === "" && (show.varies || ran.stdout === show.text)

      /** A stub is the page's title and a single paragraph saying what it will cover. */
      const isStub = (text) => {
        const paragraphs = text
          .split(/\n\s*\n/)
          .map((p) => p.trim())
          .filter(Boolean)
        return paragraphs.length === 2 && paragraphs[0].startsWith("# ") && !/^(#|```)/m.test(paragraphs[1])
      }

      // The threads page's refusal table: each code's `nish:err` example must be refused
      // with a message whose last clause holds the code to write. The clause is what
      // follows the last `; ` outside backticks or, in a message with none, the start of
      // its last sentence, or after its last `: `. The code is a backticked fragment that
      // is more than one word (`using g = m.lock()`, `a.load()`), so a remedy that only
      // names a keyword, "bind the value to a `const`", is prose; and code the user can
      // paste, so no fragment of the clause holds a placeholder: `...`, `<field>`, or a
      // single-letter type, `Channel<T>`, `new T()`.
      const threadsPage = "docs/guide/using-nish/threads.md"
      /** @type {Map<string, { message: string, source: string }>} the first message each `nish:err` code of the page is refused with, and the fence it refuses */
      const threadRefusals = new Map()
      /** The remedy of a refusal: its text after the last `; `, else its last sentence, else after its last `: `. */
      const lastClause = (message) => {
        // A span opens with a run of backticks and closes with a run as long, as in
        // Markdown, so ``[`row-${i}`]`` is one span.
        let open = 0
        let clause = -1
        let sentence = -1
        let colon = 0
        for (let i = 0; i < message.length; i++) {
          if (message[i] === "`") {
            let run = 1
            while (message[i + run] === "`") {
              run++
            }
            if (open === 0) {
              open = run
            } else if (open === run) {
              open = 0
            }
            i += run - 1
          } else if (open === 0 && message[i + 1] === " ") {
            if (message[i] === ";") {
              clause = i + 2
            } else if (message[i] === ".") {
              sentence = i + 2
            } else if (message[i] === ":") {
              colon = i + 2
            }
          }
        }
        if (clause >= 0) {
          return message.slice(clause)
        }
        return message.slice(sentence >= 0 ? sentence : colon)
      }
      /** Whether a clause holds a backticked fragment of code rather than a single word. */
      const holdsCode = (clause) => {
        const fragments = [...clause.matchAll(/(`+)(?!`)(.+?)(?<!`)\1(?!`)/g)].map((m) => m[2].trim())
        return fragments.some((f) => /[\s(=.[]/.test(f)) && !fragments.some(isPlaceholder)
      }
      /** The type names a `<...>` may hold that are spelled in lower case. */
      const lowerTypes = new Set([
        "i8",
        "i16",
        "i32",
        "i64",
        "u8",
        "u16",
        "u32",
        "u64",
        "f32",
        "f64",
        "number",
        "string",
        "boolean",
        "void",
        "null",
      ])
      /** Whether a fragment of code stands in for code rather than being it. */
      const isPlaceholder = (fragment) =>
        /\.\.\.|…/.test(fragment) ||
        /\bnew [A-Z]\b/.test(fragment) ||
        /:\s*[A-Z](?![\w<])/.test(fragment) ||
        [...fragment.matchAll(/<([^<>]+)>/g)].some((m) =>
          m[1].split(/[,|]/).some((arg) => {
            const name = arg.trim().replace(/\[\]$/, "")
            return /^[A-Z]$/.test(name) || (/^[a-z]+$/.test(name) && !lowerTypes.has(name))
          })
        )

      /** The names a program spells: its identifiers and keywords, and each `Name<args>` it writes, args unspaced. */
      const spelledIn = (source) => {
        const words = new Set(source.match(/[A-Za-z_]\w*/g) ?? [])
        const generics = new Map()
        for (const m of source.matchAll(/\b([A-Z]\w*)<([^<>]+)>/g)) {
          const args = m[2].replace(/\s+/g, "")
          generics.set(m[1], [...(generics.get(m[1]) ?? []), args])
        }
        return { words, generics }
      }
      /**
       * The concrete types a remedy's code quotes that its program does not use, or
       * [] when there are none: a `Name<args>` whose argument names are not the
       * program's, or that the program spells only with other arguments (a guard's
       * `MutexGuard<A>` is the program's `Mutex<A>`), and an annotation `: Name` of
       * a name the program never writes. `Channel<i32>` in a program of
       * `Channel<string>` is the remedy of some other program.
       */
      const foreignTypes = (clause, source) => {
        const { words, generics } = spelledIn(source)
        const foreign = []
        for (const m of clause.matchAll(/(`+)(?!`)(.+?)(?<!`)\1(?!`)/g)) {
          const fragment = m[2]
          for (const g of fragment.matchAll(/\b([A-Z]\w*)<([^<>]+)>/g)) {
            const args = g[2].replace(/\s+/g, "")
            const names = args.match(/[A-Za-z_]\w*/g) ?? []
            const spelled = [
              ...(generics.get(g[1]) ?? []),
              ...(g[1] === "MutexGuard" ? (generics.get("Mutex") ?? []) : []),
            ]
            if (names.some((n) => !words.has(n)) || (spelled.length > 0 && !spelled.includes(args))) {
              foreign.push(g[0])
            }
          }
          for (const a of fragment.matchAll(/:\s*([A-Za-z_]\w*)(?![\w<])/g)) {
            if (a[1] !== "void" && !words.has(a[1])) {
              foreign.push(`: ${a[1]}`)
            }
          }
        }
        return foreign
      }

      /** The source a fence holds, wrapped in a `main` body for a `-body` marker. */
      const fenceBody = (s) =>
        s.wrap ? `export const main = (): i32 => {\n${s.source}\n  return 0;\n};\n` : `${s.source}\n`

      /**
       * Writes a program's fences out and compiles its entry, the last of them. A
       * program of `file=` fences gets a directory of its own, each fence at its path;
       * `misplaced` lists the lines of the fences before the entry that carry
       * `nish:err` or flags, which nothing would check, a path outside that
       * directory, which is not written, or a `.ts` that does not compile alone, which
       * the entry might never import. A `json` fence is only ever a file of a program;
       * alone it fails.
       */
      const compileProgram = (program, stem) => {
        const s = program.entry
        if (s.lang === "json" && s.file === null) {
          const run = {
            status: 1,
            stdout: "",
            stderr: "a json fence is checked only as a file= of a program",
          }
          return { run, errors: [], detail: "", body: s.source, misplaced: [] }
        }
        let file = path.join(snippetDir, `${stem}.ts`)
        const misplaced = []
        if (s.file !== null) {
          const dir = path.join(snippetDir, `${stem}.src`)
          for (const f of [...program.files, s]) {
            const target = path.resolve(dir, f.file)
            if (!target.startsWith(dir + path.sep)) {
              misplaced.push(f.line)
              continue
            }
            fs.mkdirSync(path.dirname(target), { recursive: true })
            fs.writeFileSync(target, fenceBody(f))
            if (f !== s && (f.kind !== "ok" || f.args.length > 0)) {
              misplaced.push(f.line)
            }
          }
          for (const f of program.files) {
            const target = path.resolve(dir, f.file)
            if (f.lang === "ts" && !misplaced.includes(f.line)) {
              const out = `${path.join(snippetDir, stem)}_${f.line}${path.sep}`
              const optOut = s.args.includes(ALLOW_PANICS) ? [ALLOW_PANICS] : []
              // A file of a docs program builds as its entry does, unless the entry's
              // marker opts the whole program out.
              // strict: built with its entry's own panic scope
              const alone = spawnSync(NISH, [target, ...optOut, "-o", out], { encoding: "utf8" })
              if (alone.status !== 0) {
                misplaced.push(f.line)
              }
            }
          }
          file = path.join(dir, s.file)
        } else {
          fs.writeFileSync(file, fenceBody(s))
        }
        // A directory, because a snippet that imports `nish/threads` writes one module per file.
        const out = `${path.join(snippetDir, stem)}${path.sep}`
        // A snippet that keeps a panic site on purpose says so with `--allow-panics` in its marker.
        // strict: a docs snippet is a program a user copies, so it builds as they would.
        const run = spawnSync(NISH, [file, "--json", "-o", out, ...s.args], { encoding: "utf8" })
        const errors = run.stdout
          .split("\n")
          .filter(Boolean)
          .map((line) => JSON.parse(line))
          .filter((d) => d.severity === "error")
        const detail = errors.map((e) => `${e.code} ${e.message}`).join("\n")
        return { run, errors, detail, body: fenceBody(s), misplaced, file }
      }

      /**
       * Links a program `compileProgram` wrote at `file` and runs it in its own
       * directory: the run, or the link when that fails.
       */
      const runProgram = async (file, args, stem) => {
        const exe = path.join(snippetDir, `${stem}_run_bin`)
        const out = `${path.join(snippetDir, stem)}_run${path.sep}`
        // strict: built as `nish run` would for the reader who copies it
        const linked = await spawnAsync(NISH, [file, ...args, "-o", out, "--link", exe], {
          encoding: "utf8",
          timeout: 300_000,
        })
        return linked.status === 0
          ? await spawnAsync(exe, [], { cwd: path.dirname(file), encoding: "utf8", ...NATIVE_RUN_LIMIT })
          : linked
      }

      // A program of several files is compiled as one: the same two files, with the
      // export the import names taken off, are refused with NL2045. Were each fence
      // compiled alone, or the files not written beside each other, this would compile
      // (the module alone) or fail for another reason (no `./geometry` at all).
      {
        const page = [
          "## A program of two files",
          "<!-- nish:ok -->",
          "```ts geometry.ts",
          "const half = (x: i32): i32 => x / 2;",
          "```",
          "<!-- nish:ok -->",
          "```ts main.ts",
          'import { half } from "./geometry";',
          "export const main = (): i32 => half(4);",
          "```",
        ].join("\n")
        const programs = programsOf(markedSnippets(page))
        check(
          "docs: consecutive file= fences of a section are one program",
          programs.length === 1 && programs[0].files.length === 1 && programs[0].entry.file === "main.ts",
          JSON.stringify(programs)
        )
        const broken = compileProgram(programs[0], "file_fences_broken")
        check(
          "docs: a file= program whose import names an unexported function fails the check, with NL2045",
          broken.run.status !== 0 && broken.errors.some((e) => e.code === "NL2045"),
          broken.run.status === 0 ? "it compiled" : broken.detail || broken.run.stderr
        )
        const exported = programsOf(markedSnippets(page.replace("const half", "export const half")))
        const fixed = compileProgram(exported[0], "file_fences_fixed")
        check(
          "docs: the same file= program with the export compiles",
          fixed.run.status === 0,
          fixed.detail || fixed.run.stderr
        )
        const mainFence = "<!-- nish:ok -->\n```ts main.ts"
        const headed = page.replace(mainFence, `## Another\n${mainFence}`)
        const split = programsOf(markedSnippets(headed))
        const shell = page.replace(mainFence, "```sh\n# a comment\n```\n$&")
        check(
          "docs: a `#` line in an unmarked fence between file= fences is not a heading",
          programsOf(markedSnippets(shell)).length === 1,
          "the program was split"
        )
        check(
          "docs: a heading between file= fences starts another program",
          split.length === 2,
          JSON.stringify(split)
        )
        const errFirst = page.replace(
          "<!-- nish:ok -->\n```ts geometry",
          "<!-- nish:err NL2045 -->\n```ts geometry"
        )
        const misplaced = compileProgram(programsOf(markedSnippets(errFirst))[0], "file_fences_misplaced")
        check(
          "docs: a nish:err before a program's last fence is reported",
          misplaced.misplaced.length === 1,
          JSON.stringify(misplaced.misplaced)
        )
        const unimported = exported[0].entry.source.replace(/^import .*\n/, "").replace("half(4)", "2")
        const strayPage = page
          .replace("const half", "export const half")
          .replace("x / 2;", "x / 2 + undefinedName;")
          .replace(exported[0].entry.source, unimported)
        const stray = compileProgram(programsOf(markedSnippets(strayPage))[0], "file_fences_unimported")
        check(
          "docs: a broken file= fence the entry never imports is reported",
          stray.run.status === 0 && stray.misplaced.length === 1,
          `${stray.run.status} ${JSON.stringify(stray.misplaced)}`
        )
        const outside = compileProgram(
          programsOf(markedSnippets(page.replace("```ts geometry.ts", "```ts ../geometry.ts")))[0],
          "file_fences_escape"
        )
        check(
          "docs: a file= path outside the program's directory is reported",
          outside.misplaced.length === 1,
          JSON.stringify(outside.misplaced)
        )
        const loneJson = compileProgram(
          programsOf(markedSnippets('## Alone\n<!-- nish:ok -->\n```json\n{"name": "hash"}\n```'))[0],
          "file_fences_json"
        )
        check("docs: a json fence without file= fails", loneJson.run.status !== 0, "it passed")
        const flagged = markedSnippets("<!-- nish:err NL2456 --deny-panics -->\n```ts\nx\n```")
        check(
          "docs: a marker's code and flags are read from its comment, and the fence is no file",
          flagged.length === 1 &&
            flagged[0].code === "NL2456" &&
            flagged[0].args.join(" ") === "--deny-panics" &&
            flagged[0].file === null &&
            flagged[0].line === 2,
          JSON.stringify(flagged)
        )
        const strayLines = strayMarkers(
          [
            "```ts nish:ok",
            "x",
            "```",
            "<!-- nish:ok -->",
            "text",
            "<!-- nish:ok -->",
            "```ts",
            "y",
            "```",
          ].join("\n")
        )
        check(
          "docs: a marker in a fence's own line, or one no fence follows, is reported",
          strayLines.join(",") === "1,4",
          JSON.stringify(strayLines)
        )
        const optOuts = unexplainedOptOuts(
          [
            "<!-- nish:ok --allow-panics -->",
            "<!-- allow-panics: it indexes -->",
            "<!-- nish:ok --allow-panics -->",
          ].join("\n")
        )
        check(
          "docs: an --allow-panics marker with no reason above it is reported",
          optOuts.join(",") === "1",
          JSON.stringify(optOuts)
        )
        const verdicts = [
          "shows the overflow panic that `square(46341)` stops with",
          "indexes module storage, which no guard the checker reads proves in range yet",
          "calls `writeFileSync`, which exits on failure and which nothing proves away",
          "does integer arithmetic nothing bounds",
          "calls `std/threads.ts` code that keeps panic sites no proof removes yet",
          "does integer arithmetic nothing bounds; calls `std/threads.ts` code that keeps panic sites no proof removes yet",
        ].map(excusesOwnPanic)
        check(
          "docs: an opt-out reason excuses the snippet's own panic only when it shows it, names a checker gap, or a site nothing proves away",
          verdicts.join(",") === "true,true,true,false,false,false",
          verdicts.join(",")
        )
        const unnamed = unnamedStdSites(
          "calls `std/net/handler.ts` code that reaches the `std/compress/gzip.ts` panic site no proof removes yet",
          [
            "This call to `HttpHandler.wait` may panic: it reaches the `panic` site at std/compress/gzip.ts:100:5, outside the no-panic scope this call is in",
            "This call to `HttpHandler.field` may panic: it reaches the `panic` site at std/net/handler.ts:1895:7, outside the no-panic scope this call is in",
            "This call to `Response.text` may panic: it reaches the `panic` site at std/bytes.ts:526:5, outside the no-panic scope this call is in",
            "`index` may panic here, and a module of this package, held to no panic by default",
          ]
        )
        check(
          "docs: an opt-out reason that leaves out a std/ file whose panic site the build reaches is reported",
          unnamed.join(",") === "std/bytes.ts",
          unnamed.join(",")
        )
      }

      // An output block belongs to the program above it, and a block or a comment
      // that would be passed over in silence is reported.
      {
        const program = [
          "<!-- nish:ok -->",
          "```ts hi.ts",
          "export const main = (): i32 => {",
          '  console.log("hi");',
          "  return 0;",
          "};",
          "```",
          "",
        ]
        const block = ["```console", "$ nish run hi.ts", "hi", "```"]
        const outputsOf = (...parts) => {
          const text = parts.flat().join("\n")
          return shownOutputs(text, programsOf(markedSnippets(text)))
        }
        const { shows, loose } = outputsOf(program, block)
        check(
          "docs: a console block after a program is its output, less the command",
          loose.length === 0 && shows.length === 1 && shows[0].line === 9 && shows[0].text === "hi\n",
          JSON.stringify({ shows, loose })
        )
        const bare = outputsOf(program, ["```", "hi", "```"])
        check(
          "docs: a fence with no language after a program is its output",
          bare.loose.length === 0 && bare.shows.length === 1 && bare.shows[0].text === "hi\n",
          JSON.stringify(bare)
        )
        const flagged = outputsOf(
          program.with(0, "<!-- nish:ok --number-mode f64 -->"),
          block.with(1, "$ nish run --number-mode f64 hi.ts")
        )
        check(
          "docs: a console block runs its program with the flags of its marker",
          flagged.loose.length === 0 && flagged.shows.length === 1 && flagged.shows[0].text === "hi\n",
          JSON.stringify(flagged)
        )
        const fenced = outputsOf(program.with(3, "  // Markdown such as:\n  ```js"), block)
        check(
          "docs: indented backticks in a program do not end its fence",
          fenced.loose.length === 0 && fenced.shows.length === 1,
          JSON.stringify(fenced)
        )
        const varying = outputsOf(program, "<!-- output-varies: it prints the time -->", block)
        check(
          "docs: an output-varies comment with a reason opts its block out of the comparison",
          varying.loose.length === 0 && varying.shows.length === 1 && varying.shows[0].varies,
          JSON.stringify(varying)
        )
        const reported = {
          "an output block that runs another file": [program, block.join("\n").replace("hi.ts", "ho.ts")],
          "a nish run block with prose between it and the program": [program, "Prose.", "", block],
          "an output block that leaves out the program's flags": [
            program.with(0, "<!-- nish:ok --allow-panics -->"),
            block,
          ],
          "a fence with no language and prose between it and the program": [
            program,
            ["Prose.", "", "```", "hi", "```"],
          ],
          "a second output block after a program": [program, block, "", ["```", "hi", "```"]],
          "an indented nish run block": [program, block.map((line) => `  ${line}`)],
          "an output-varies comment with no reason": [program, "<!-- output-varies: -->", block],
          "an output-varies comment above no output block": [
            program,
            "<!-- output-varies: it prints the time -->",
            "",
            "Prose.",
          ],
        }
        for (const [what, parts] of Object.entries(reported)) {
          const found = outputsOf(...parts)
          check(
            `docs: ${what} is reported`,
            found.loose.length > 0 && !found.shows.some((show) => show.varies),
            JSON.stringify(found)
          )
        }
        if (HAS_CLANG) {
          const { file } = compileProgram(shows[0].program, "shown_output")
          const ran = await runProgram(file, [], "shown_output")
          check("docs: a program that prints its output block passes", ranAsShown(shows[0], ran), shown(ran))
          const wrong = { ...shows[0], text: "ho\n" }
          check("docs: a program that prints something else fails", !ranAsShown(wrong, ran), shown(ran))
          check(
            "docs: what it prints is not compared when it varies, and how it exits still is",
            ranAsShown({ ...wrong, varies: true }, ran) &&
              !ranAsShown({ ...wrong, varies: true }, { ...ran, status: 1 }),
            shown(ran)
          )
        }
      }

      {
        const suite = "scripts/flat-lists.test.mjs"
        const r = spawnSync(process.execPath, [path.join(root, suite)], { cwd: root, encoding: "utf8" })
        check(`docs: node ${suite} passes`, r.status === 0, r.stdout + r.stderr)
      }

      const toRun = []
      for (const page of docPages) {
        const rel = path.relative(root, page).split(path.sep).join("/")
        const text = fs.readFileSync(page, "utf8")
        const snippets = markedSnippets(text)
        const stray = strayMarkers(text)
        check(
          `${rel}: every nish: marker is a comment just above its fence`,
          stray.length === 0,
          `line ${stray.join(", ")}`
        )
        check(
          `${rel}: every --allow-panics marker says why on the line above`,
          unexplainedOptOuts(text).length === 0,
          `line ${unexplainedOptOuts(text).join(", ")}`
        )
        if (rel === "docs/AI.md") {
          // A doc whose markers all got renamed would otherwise pass by checking nothing.
          check(
            "docs/AI.md marks its examples for compilation",
            snippets.length >= 15,
            `${snippets.length} found`
          )
        } else if (!isStub(text) && rel !== "docs/guide/getting-started/installation.md") {
          check(
            `${rel} marks an example for compilation`,
            snippets.length > 0,
            "no fence under a <!-- nish: --> marker"
          )
        }
        if (rel.startsWith("docs/guide/")) {
          // A reference page is flattened as it is generated; a guide page is written flat.
          const nested = longLists(text)
          check(
            `${rel}: no list item is over ${MAX_ITEM_WORDS} words`,
            nested.length === 0,
            `the list at line ${nested.join(", ")}: write its items as paragraphs, or under headings`
          )
        }
        const prefix = rel.slice(0, -3).replace(/[/-]/g, "_")
        const programs = programsOf(snippets)
        const { shows, loose } = RUN_PAGES.includes(rel)
          ? shownOutputs(text, programs)
          : { shows: [], loose: [] }
        if (RUN_PAGES.includes(rel)) {
          check(`${rel} shows what a program prints`, shows.length > 0, "no output block follows a program")
          check(
            `${rel}: every output block is straight after its program and runs it, and every output-varies comment says why above one`,
            loose.length === 0,
            `line ${loose.join(", ")}`
          )
        }
        for (const program of programs) {
          const s = program.entry
          const { run, errors, detail, body, misplaced, file } = compileProgram(
            program,
            `${prefix}_${s.line}`
          )
          if (s.file !== null) {
            check(
              `${rel}:${s.line}: its program's other files are plain nish:ok, inside its directory`,
              misplaced.length === 0,
              `line ${misplaced.join(", ")}`
            )
          }
          if (rel === threadsPage && s.kind === "err") {
            const refused = errors.find((e) => e.code === s.code)
            if (refused && !threadRefusals.has(s.code)) {
              threadRefusals.set(s.code, { message: refused.message, source: body })
            }
          }
          if (s.kind === "ok") {
            check(`${rel}:${s.line} compiles`, run.status === 0, detail || run.stderr)
            const show = shows.find((one) => one.program === program)
            if (show !== undefined && run.status === 0) {
              for (const [name, from] of Object.entries(BROUGHT)) {
                if (s.source.includes(`"${name}"`)) {
                  fs.copyFileSync(path.join(root, from), path.join(path.dirname(file), name))
                }
              }
              toRun.push({ rel, show, file, args: s.args, stem: `${prefix}_${s.line}` })
            }
            // An opt-out that is no longer needed is stale: the snippet builds
            // strict, so its marker, its `allow-panics:` line and the page's
            // sentence about the flag come out.
            if (run.status === 0 && s.args.includes(ALLOW_PANICS)) {
              // Built with `-o` alone, an open world, and linked, a closed one:
              // each proves sites the other leaves, so the opt-out is needed
              // while either refuses for a panic site.
              const strictArgs = s.args.filter((arg) => arg !== ALLOW_PANICS)
              const exe = path.join(snippetDir, `${prefix}_${s.line}_strict_bin`)
              const bare = [
                compileProgram(
                  { ...program, entry: { ...s, args: strictArgs } },
                  `${prefix}_${s.line}_strict`
                ),
                compileProgram(
                  { ...program, entry: { ...s, args: [...strictArgs, "--link", exe] } },
                  `${prefix}_${s.line}_strict_link`
                ),
              ]
              check(
                `${rel}:${s.line}: its --allow-panics opt-out is still needed`,
                bare.some((b) => b.run.status !== 0 && b.errors.some((e) => NO_PANIC_CODES.includes(e.code))),
                "it builds without the flag: drop --allow-panics from its marker, the `<!-- allow-panics: -->` line above, and the page's words about it"
              )
              // The opt-out is for the code a reader cannot change: a panic
              // site in the snippet's own code gets a guard, unless the reason
              // says why no guard fits.
              const own = bare.flatMap((b) => b.errors.filter((e) => e.code === "NL2457"))
              const reason =
                /^<!-- allow-panics: (.*) -->$/.exec(text.split("\n")[s.line - 3] ?? "")?.[1] ?? ""
              check(
                `${rel}:${s.line}: its own code is held to no panic, or its reason says why no guard fits`,
                own.length === 0 || excusesOwnPanic(reason),
                `NL2457 at ${[...new Set(own.map((e) => `${e.file ? path.basename(e.file) : ""}:${e.line} ${/^`([^`]+)`/.exec(e.message)?.[1] ?? ""}`))].join(", ")}: guard the site, or give a reason clause starting \`shows \`, ending \` yet\` or ending \`which nothing proves away\``
              )
              const unnamedSites = unnamedStdSites(
                reason,
                bare.flatMap((b) =>
                  b.errors.filter((e) => NO_PANIC_CODES.includes(e.code)).map((e) => e.message)
                )
              )
              check(
                `${rel}:${s.line}: its reason names every std/ file whose panic site the build reaches`,
                unnamedSites.length === 0,
                `the build reaches panic sites in ${unnamedSites.join(", ")}: name them in the \`<!-- allow-panics: -->\` line above its marker`
              )
            }
          } else {
            check(
              `${rel}:${s.line} is rejected with ${s.code}`,
              run.status !== 0 && errors.some((e) => e.code === s.code),
              run.status === 0 ? "it compiled" : detail || run.stderr
            )
          }
        }
      }

      if (HAS_CLANG) {
        await poolInOrder(
          toRun,
          defaultJobs(),
          ({ file, args, stem }) => runProgram(file, args, stem),
          (ran, { rel, show }) =>
            check(
              `${rel}:${show.program.entry.line} ${show.varies ? "runs (its output varies)" : `prints the output block at line ${show.line}`}`,
              ranAsShown(show, ran),
              `${shown(ran)}\nthe page shows:\n${show.text}`
            )
        )
      } else {
        skip("the guide's programs against their output blocks need clang to link")
      }

      const threadsText = fs.readFileSync(path.join(root, threadsPage), "utf8")
      const tableCodes = [...threadsText.matchAll(/^\| (NL\d{4,5}) \|/gm)].map((m) => m[1])
      check(`${threadsPage} has a refusal table`, tableCodes.length > 0, "no `| NLxxxx |` row")
      for (const code of new Set(
        markedSnippets(threadsText)
          .filter((s) => s.kind === "err")
          .map((s) => s.code)
      )) {
        check(`${threadsPage}: ${code} has a row in the refusal table`, tableCodes.includes(code), "no row")
      }
      for (const code of tableCodes) {
        const refused = threadRefusals.get(code)
        if (refused === undefined) {
          check(`${threadsPage}: ${code} has a nish:err example`, false, "no fence refused with it")
          continue
        }
        const clause = lastClause(refused.message)
        check(
          `${threadsPage}: ${code} ends with the code to write`,
          holdsCode(clause),
          `last clause: ${clause}`
        )
        const foreign = foreignTypes(clause, refused.source)
        check(
          `${threadsPage}: ${code}'s remedy quotes only types its fence uses`,
          foreign.length === 0,
          `${foreign.join(", ")} in: ${clause}`
        )
      }
      // Each row's "write instead" cell quotes code the page compiles: every fragment of
      // more than one word is in a `nish:ok` fence, and the cell links to an example.
      const okSources = markedSnippets(threadsText)
        .filter((s) => s.kind === "ok")
        .map((s) => s.source)
      for (const row of threadsText.matchAll(/^\| (NL\d{4,5}) \|.*\| (.*) \|$/gm)) {
        // A link's text names the section it points to, not code to write.
        const cell = row[2].replace(/\[[^\]]*\]\([^)]*\)/g, "")
        const fragments = [...cell.matchAll(/`([^`]+)`/g)].map((m) => m[1]).filter((f) => /[\s(=.[]/.test(f))
        const missing = fragments.filter((f) => !okSources.some((source) => source.includes(f)))
        check(
          `${threadsPage}: ${row[1]}'s cell quotes code a nish:ok fence compiles`,
          fragments.length > 0 && missing.length === 0 && /\]\(#/.test(row[2]),
          fragments.length === 0
            ? "no code in the cell"
            : `not in a fence: ${missing.join(" | ") || "(no link)"}`
        )
      }
      // Every pinned wording of a thread refusal, not only the page's example of it: a
      // code reached several ways (NL2479 from a spawn, a constructor, two scopes and a
      // late send) builds its remedy several ways, and each one ends with the code.
      const wordingDir = path.join(root, "tests", "wordings")
      const remedyCodes =
        /^nl(2345|2348|2352|2388|2465|246[6-9]|247\d|248[14]|2500|2503|2506|2511|2513|2516|2536)_/
      for (const file of fs.readdirSync(wordingDir).sort()) {
        if (!file.endsWith(".err") || !remedyCodes.test(file)) {
          continue
        }
        const message = fs.readFileSync(path.join(wordingDir, file), "utf8").split("\n")[0]
        const clause = lastClause(message)
        check(
          `tests/wordings/${file} ends with the code to write`,
          holdsCode(clause),
          `last clause: ${clause}`
        )
        const source = fs.readFileSync(path.join(wordingDir, file.replace(/\.err$/, ".ts")), "utf8")
        const foreign = foreignTypes(clause, source)
        check(
          `tests/wordings/${file}'s remedy quotes only types its program uses`,
          foreign.length === 0,
          `${foreign.join(", ")} in: ${clause}`
        )
      }
    }

    // ---- WP12: package ------------------------------------------------------------------
    // The npm tarball must be self-contained: `npm pack`, install it into a temporary prefix,
    // and drive the installed `nish` from an unrelated directory. That proves the `files`
    // whitelist ships both runtime translation units, runtime/nish.h and scripts/build.sh,
    // and that the CLI resolves them from its own package root rather than from the cwd.
    //
    // **The package is an installer and carries no compiler of its own.** `bin.nish` is the
    // launcher in `bin/`, plain JavaScript that needs no build step; the compiler arrives as
    // one `@amritk/nish-<asset>` platform package per supported platform. So this block has
    // two halves and they are different claims: with a platform package the round trip above
    // has to work end to end, and with none the command has to say so and exit non-zero. The
    // second half used to be a fallback to the Node compiler in `dist/`, which `files` no
    // longer ships (docs/wp12-release.md, "Which compiler the package ships"; the cost to
    // musl and FreeBSD is priced in docs/wp19-stage0-retirement.md §6).
    if (!only || "package".includes(only) || "wp12".includes(only)) {
      // Outside the checkout, not under build/. The installed launcher finds its platform
      // package with Node's resolution, which walks up every parent `node_modules`: from
      // build/ that walk reaches the repository's own, which can still hold a platform
      // package from before the checkout stopped pinning them, and the "nothing
      // installed beside it" half of this block would find a compiler after all.
      const pkgDir = fs.mkdtempSync(path.join(os.tmpdir(), "nish-wp12-package-"))
      const npm = process.platform === "win32" ? "npm.cmd" : "npm"
      const pack = spawnSync(npm, ["pack", "--json", "--pack-destination", pkgDir], {
        cwd: root,
        encoding: "utf8",
      })
      check("npm pack succeeds", pack.status === 0, pack.stderr)
      if (pack.status === 0) {
        const info = JSON.parse(pack.stdout)[0]
        const files = info.files.map((f) => f.path).sort()
        const allowed = [
          // No `/^dist\//`, and its absence is the check. Until 0.6.0 the tarball
          // carried the TypeScript compiler as well as the launcher, because that
          // was the fallback for a platform with no prebuilt binary; the fallback
          // is gone (docs/wp12-release.md, "Which compiler the package ships"), so
          // a `dist/` path reaching the tarball means `files` grew it back.
          /^bin\//,
          /^runtime\//,
          /^scripts\//,
          /^std\//,
          // Every Nish package's agent skills, as skills/<name>/SKILL.md; the
          // linker in scripts/ puts them in a project's .claude/skills/.
          /^skills\//,
          /^README\.md$/,
          /^LICENSE$/,
          /^llms\.txt$/,
          /^docs\/AI\.md$/,
          /^docs\/INSTALL\.md$/,
          /^package\.json$/,
          /^CHANGELOG\.md$/,
        ]
        const stray = files.filter((f) => !allowed.some((re) => re.test(f)))
        check(
          `npm pack ships only the whitelisted paths (${files.length} files)`,
          stray.length === 0,
          stray.join("\n")
        )
        const required = [
          // The command, and the two files behind it. They are plain JavaScript
          // under `bin/` rather than `tsc` output under `dist/` because the command
          // may not be a build artifact of the compiler it installs -- and because
          // there is no longer a `dist/` to build it into.
          "bin/nish",
          "bin/launcher.js",
          "bin/packaging.js",
          "runtime/runtime.c",
          // The strings and the digits of numbers (WP50 S4): build.sh pairs it with
          // runtime.c, and every program that builds or prints a string calls it.
          "runtime/runtime-text.c",
          // Zmij's licence, which runtime-text.c's formatter is adapted under: the Boost
          // licence asks for it in every source copy, and the tarball is one
          // (THIRD_PARTY_NOTICES.md).
          "runtime/LICENSE-zmij",
          // The runtime is two translation units since the operating-system half was
          // split out for its own size budget, and `--link` compiles both. A tarball
          // with only the core would install a compiler that cannot link any program
          // that reads a file.
          "runtime/runtime-os.c",
          // And the third, which `--link` also compiles: a tarball without it would
          // install a compiler whose every link fails to find `nish_parallel_range`,
          // because build.sh pairs all three from one named input.
          "runtime/runtime-parallel.c",
          // And the fourth (WP34 N3): without it every link would fail to find
          // `nish_date_now` and the other host calls the moment a program used one.
          "runtime/runtime-host.c",
          // And the fifth (WP34 N5): without it every link of a program that
          // imports `nish:net` would fail to find `nish_tcp_listen` and the rest.
          "runtime/runtime-net.c",
          // And the io_uring rings beside it (WP63 S1), which build.sh pairs with
          // runtime.c on every native link.
          "runtime/runtime-uring.c",
          // And the sixth (WP38 S1): build.sh pairs it with runtime.c, and a
          // program that searches for a byte of a set calls into it.
          "runtime/runtime-simd.c",
          // And the seventh (WP38 S5): AES-GCM on the CPU's AES instructions.
          "runtime/runtime-aes.c",
          // And the eleventh: the SHA-256 block on the CPU's SHA instructions.
          "runtime/runtime-sha256.c",
          // And ChaCha20's keystream on AVX2 or NEON vectors (WP38 S10).
          "runtime/runtime-chacha20.c",
          // And the tenth (WP38 S6a): the byte-class runs of `nish/bytes`, which
          // std/json's tokenizer calls.
          "runtime/runtime-bytes.c",
          // And the eighth: the copy-at-join crossings of strings and arrays between
          // threads, which every parallel construct that answers one calls.
          "runtime/runtime-cross.c",
          // And the ninth: stdin and the terminal of `nish:term`.
          "runtime/runtime-term.c",
          // And the tenth: the confinement `--sandbox` applies before `main`, which
          // build.sh pairs with runtime.c on every native link.
          "runtime/runtime-sandbox.c",
          // And the eleventh: the shared-memory regions of `nish/sync/shm`.
          "runtime/runtime-shm.c",
          // The vendored SQLite, which build.sh compiles for a program that calls
          // it, and the notice that names its dedication to the public domain.
          // Read from the directory, so a unit added there is held to shipping too.
          ...fs
            .readdirSync(path.join(root, "runtime", "sqlite"))
            .filter((f) => /\.[ch]$|^LICENSE/.test(f))
            .map((f) => `runtime/sqlite/${f}`),
          // The C library of a page that links C, which build.sh compiles into it, with
          // the headers and the import check beside it.
          "runtime/page-libc.c",
          ...fs.readdirSync(path.join(root, "runtime", "page-libc")).map((f) => `runtime/page-libc/${f}`),
          "runtime/nish.h",
          "runtime/nish.d.ts",
          "runtime/nish.mjs",
          // The three entry points `exports` names for a TypeScript caller, the
          // core's files they load, and the declarations of all three.
          "runtime/core.mjs",
          "runtime/core.d.ts",
          "runtime/node.mjs",
          "runtime/browser.mjs",
          "runtime/browser.d.ts",
          "runtime/host.d.ts",
          "runtime/core/arrays.mjs",
          "runtime/core/checks.mjs",
          "runtime/core/host.mjs",
          "runtime/core/numbers.mjs",
          "runtime/core/result.mjs",
          "runtime/core/strings.mjs",
          "runtime/core/arrays.d.ts",
          "runtime/core/host.d.ts",
          "runtime/core/numbers.d.ts",
          "runtime/core/result.d.ts",
          "runtime/core/strings.d.ts",
          // What a page with a store class imports, and the types its class is written in.
          "runtime/store.mjs",
          "runtime/store.d.ts",
          "runtime/store-signal.d.ts",
          "runtime/signals.d.ts",
          // `nish:async` under Node, which `--emit-ts` imports by its path.
          "runtime/async.mjs",
          "runtime/async.d.mts",
          "scripts/build.sh",
          // The standard library is source, so shipping it *is* shipping the library
          // (wp21 §2). A tarball without it would install a compiler whose `std/`
          // imports cannot resolve.
          "std/testing.ts",
          "std/README.md",
          "LICENSE",
          // An agent writing Nish reads what is on disk beside the compiler it is
          // driving, so the rules card and the llms.txt index ship with it: an
          // install is then self-describing, with no network fetch and no version
          // skew between the compiler and the rules it is documented by.
          "llms.txt",
          "docs/AI.md",
          "docs/INSTALL.md",
          // The agent skill for writing Nish, and the two ways it reaches a
          // project's .claude/skills/: postinstall's call into the linker, and the
          // `nish-skills` command for a library installed later.
          "skills/writing-nish/SKILL.md",
          "scripts/link-skills.mjs",
          "bin/nish-skills.js",
        ]
        const absent = required.filter((f) => !files.includes(f))
        check(
          "npm pack includes everything --link and `node --import` need (runtime.c, runtime-os.c, nish.h, nish.d.ts, nish.mjs, build.sh) plus std/, LICENSE, llms.txt, AI.md, INSTALL.md and the writing-nish skill with its linker",
          absent.length === 0,
          absent.join("\n")
        )
        // Three pages of the package, held to shipping here because this section packs:
        // `wasmPages` and `gfx`, which run them, would read every module of std/ to ask.
        check(
          "gfx: npm pack ships runtime/page-gfx.mjs and runtime/page-gfx.d.ts",
          files.includes("runtime/page-gfx.mjs") && files.includes("runtime/page-gfx.d.ts"),
          files.join("\n")
        )
        check(
          "page-frame: npm pack ships runtime/page-frame.mjs and runtime/page-frame.d.ts",
          files.includes("runtime/page-frame.mjs") && files.includes("runtime/page-frame.d.ts"),
          files.join("\n")
        )
        // nish/page/game, and what examples/game-starter/build.mjs reads from the installed package.
        const gamePage = [
          "runtime/page-game.mjs",
          "runtime/page-game.d.ts",
          "runtime/page-frame.mjs",
          "runtime/page-parts.mjs",
          "runtime/page-parts.d.ts",
          "runtime/page-socket.mjs",
          "runtime/page-socket.d.ts",
          "runtime/page-datagram.mjs",
          "runtime/page-datagram.d.ts",
          "runtime/page-fetch.mjs",
          "runtime/page-fetch.d.ts",
          "runtime/page-device.mjs",
          "runtime/page-device.d.ts",
          "runtime/page-save.mjs",
          "runtime/page-save.d.ts",
          "runtime/page.mjs",
          "runtime/runtime-wasm.c",
          "scripts/build.sh",
        ]
        check(
          "game-page: npm pack ships nish/page/game, its imports and what build.mjs links with",
          gamePage.every((f) => files.includes(f)),
          `missing: ${gamePage.filter((f) => !files.includes(f)).join(", ")}`
        )
        // A script that ships has to be able to load in the tarball it ships in: every
        // relative import it makes has to be a file the tarball also carries, and every bare
        // one has to be a runtime dependency rather than a devDependency. `scripts/` is
        // whitelisted as a directory, so a development tool added beside `build.sh` ships
        // without anybody deciding it should -- `scripts/arrow-verify.mjs` did, importing
        // `../tests/self/corpus.js`, which `files` does not ship, and nothing said so because
        // nobody runs a corpus sweep out of an install. Either it resolves or it does not
        // ship; this is what makes that a check rather than a habit.
        //
        // The specifiers are read from the parse tree and not from a pattern, because the
        // forms a pattern misses are the ones nobody looks at: `import "./x.js";` with no
        // clause, `export { a } from "./x.js"`, a dynamic `import()`, and any of them in
        // single quotes. A guard that only sees `import ... from "..."` is a guard the
        // regression it was written for can walk straight past.
        const ts = require("typescript")
        const specifiersOf = (text, name) => {
          const sf = ts.createSourceFile(name, text, ts.ScriptTarget.Latest, true)
          const found = []
          const visit = (node) => {
            const fixed =
              (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
              node.moduleSpecifier !== undefined
                ? node.moduleSpecifier
                : undefined
            if (fixed !== undefined && ts.isStringLiteral(fixed)) {
              found.push(fixed.text)
            }
            const dynamic =
              ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword
                ? node.arguments[0]
                : undefined
            if (dynamic !== undefined && ts.isStringLiteral(dynamic)) {
              found.push(dynamic.text)
            }
            ts.forEachChild(node, visit)
          }
          visit(sf)
          return found
        }
        // `@scope/name/deep` and `name/deep` are both the package plus a subpath, and it is
        // the package that `dependencies` names.
        const packageOf = (spec) =>
          spec.startsWith("@") ? spec.split("/").slice(0, 2).join("/") : spec.split("/")[0]
        const manifest = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"))
        // A tarball with no `dependencies` at all is a thing a refactor can produce, and it
        // should fail this one check rather than throw and take the whole packaging block
        // with it.
        const deps = new Set(Object.keys(manifest.dependencies ?? {}))
        // `bin/` as well as `scripts/`, and `bin/nish` by name because it carries no
        // extension. This gate is what caught `platform-package.mjs` importing a path
        // the tarball does not ship, and in 0.6.0 the command itself moved into `bin/`
        // -- the one shipped directory of JavaScript it was not watching. `bin/nish`
        // imports `./launcher.js`, which imports `./packaging.js`, so a `files` that
        // shipped the command without the two files behind it would install a `nish`
        // that throws `ERR_MODULE_NOT_FOUND` on every invocation.
        const shippedScripts = files.filter(
          (f) =>
            (f.startsWith("scripts/") || f.startsWith("bin/")) && (/\.(mjs|js)$/.test(f) || f === "bin/nish")
        )
        const unresolved = []
        for (const rel of shippedScripts) {
          for (const spec of specifiersOf(fs.readFileSync(path.join(root, rel), "utf8"), rel)) {
            if (spec.startsWith("node:")) {
              continue
            }
            if (!spec.startsWith(".")) {
              const pkg = packageOf(spec)
              if (!deps.has(pkg)) {
                unresolved.push(`${rel} imports \`${spec}\`, and \`${pkg}\` is not a dependency`)
              }
              continue
            }
            const target = path.posix.normalize(path.posix.join(path.posix.dirname(rel), spec))
            if (!files.includes(target)) {
              unresolved.push(`${rel} imports \`${spec}\`, which the tarball does not carry`)
            }
          }
        }
        check(
          `npm pack ships no script whose imports it cannot resolve (${shippedScripts.length} scripts)`,
          unresolved.length === 0,
          unresolved.join("\n")
        )
        // Every module of the library, and not a list of them: `files` in package.json
        // names the whole directory, so a new module ships without anybody saying so —
        // and a `files` entry narrowed later would take it back out just as quietly.
        // Asking the tree rather than a written list is the assertion that cannot go
        // stale (wp26 §7 question 6).
        const stdModules = stdModuleFiles()
        const unshipped = stdModules.filter((f) => !files.includes(f))
        check(
          `npm pack ships every std/ module in the tree (${stdModules.length}: ${stdModules.join(", ")})`,
          stdModules.length > 0 && unshipped.length === 0,
          unshipped.join("\n")
        )
        // ---- the installer ----------------------------------------------------------------
        // `bin.nish` names the launcher, not a compiler. The native compiler reaches a
        // machine as an `optionalDependencies` entry npm installs only where `os` and `cpu`
        // match -- so something has to look at what landed and hand over to it, and npm
        // cannot point a `bin` at a dependency that may not be there. If the launcher stops
        // shipping, or `bin` goes back to naming a compiler directly, every install on every
        // platform silently stops using the native binary it downloaded.
        check(
          "npm pack ships the launcher `bin.nish` names",
          manifest.bin?.nish === "bin/nish" &&
            files.includes("bin/nish") &&
            files.includes("bin/launcher.js"),
          `bin.nish is ${JSON.stringify(manifest.bin)}, bin/nish ${
            files.includes("bin/nish") ? "ships" : "does not ship"
          }, and bin/launcher.js ${files.includes("bin/launcher.js") ? "ships" : "does not ship"}`
        )
        check(
          "npm pack ships the `nish-skills` command `bin` names",
          manifest.bin?.["nish-skills"] === "bin/nish-skills.js" && files.includes("bin/nish-skills.js"),
          `bin is ${JSON.stringify(manifest.bin)}`
        )
        // `bin/nish` is a node shim in the tarball and a native binary after
        // postinstall has run on a machine that got one. Packing the *binary* is a
        // thing that can happen -- a developer who installed their own build over
        // it and then packed -- and it would publish one platform's compiler to
        // every platform, past `os`/`cpu` and past every check in this file that
        // looks at paths rather than contents.
        check(
          "the bin `npm pack` ships is the shim, never a binary somebody swapped in",
          fs.readFileSync(path.join(root, "bin", "nish"), "utf8").startsWith("#!/usr/bin/env node"),
          "bin/nish does not begin with a node shebang, so what would be published is not the shim"
        )
        // There is no compiler in the tarball to fall back to, and that is the
        // decision this check pins rather than an omission it tolerates
        // (docs/wp12-release.md, "Which compiler the package ships"; the cost is
        // priced in docs/wp19-stage0-retirement.md §6). A launcher that grew an
        // `import` of a compiler back would be shipping one of two things: `dist/`,
        // which `files` no longer carries, or a compile on the user's machine,
        // which is the property every path in this package is held to. The
        // behaviour this implies -- a diagnostic and a non-zero exit -- is asserted
        // from outside, on the installed command, further down.
        // The predicate is a *dynamic* import, which is what a fallback needs and what
        // the old launcher used (`await import("../dist/index.js")`): the file's static
        // imports are node built-ins and `./packaging.js`, and neither can be a
        // compiler. Matching the string "dist/" instead would fail on the comment that
        // explains why the fallback went, which is the wrong thing to make unwritable.
        const launcherText = fs.readFileSync(path.join(root, "bin", "launcher.js"), "utf8")
        check(
          "the launcher has no compiler to fall back to, and does not pretend otherwise",
          !/\bimport\s*\(/.test(launcherText) && launcherText.includes("NO_COMPILER"),
          "bin/launcher.js reaches for a compiler of its own instead of refusing; " +
            "a platform with no prebuilt binary must be told, not quietly served something else"
        )
        // The platform pins live in the packed manifest and nowhere in the repository.
        // While they were checked in, every release commit landed with a lockfile entry
        // for a tarball not yet published, `npm ci` refused main as soon as it was, and
        // a second job had to regenerate the lockfile after every release. So the
        // checked-in package.json carries none, and neither does its lockfile: one pin
        // reaching either brings the stale entry back with it.
        const seedAssets = JSON.parse(
          fs.readFileSync(path.join(root, ".github", "seed-targets.json"), "utf8")
        ).targets.map((t) => t.asset)
        const { platformPackageName } = await import(
          pathToFileURL(path.join(root, "bin", "packaging.js")).href
        )
        const lock = JSON.parse(fs.readFileSync(path.join(root, "package-lock.json"), "utf8"))
        const lockedPlatforms = Object.keys(lock.packages ?? {}).filter((k) =>
          k.startsWith(`node_modules/${platformPackageName("")}`)
        )
        check(
          "the checked-in package.json and its lockfile pin no platform package",
          manifest.optionalDependencies === undefined &&
            lock.packages?.[""]?.optionalDependencies === undefined &&
            lockedPlatforms.length === 0,
          `package.json optionalDependencies ${JSON.stringify(manifest.optionalDependencies)}, ` +
            `lockfile root ${JSON.stringify(lock.packages?.[""]?.optionalDependencies)}, ` +
            `lockfile entries ${lockedPlatforms.join(", ") || "none"}`
        )
        // What release.yml runs on its checkout before `npm pack`, run here on a copy:
        // one platform package per seed target, each pinned to exactly this version.
        // A pin left a version behind installs last release's binary under this
        // release's launcher, and nothing in a build would notice.
        const pinWork = path.join(pkgDir, "pin")
        fs.mkdirSync(pinWork, { recursive: true })
        const pinManifest = path.join(pinWork, "package.json")
        fs.copyFileSync(path.join(root, "package.json"), pinManifest)
        const pinScript = path.join(root, "scripts", "pin-platform-packages.mjs")
        const pinned = spawnSync(process.execPath, [pinScript, pinManifest, ...seedAssets], {
          encoding: "utf8",
        })
        const pins =
          pinned.status === 0
            ? (JSON.parse(fs.readFileSync(pinManifest, "utf8")).optionalDependencies ?? {})
            : {}
        const expectedPins = Object.fromEntries(
          seedAssets
            .map((a) => [platformPackageName(a), manifest.version])
            .sort(([a], [b]) => (a < b ? -1 : 1))
        )
        check(
          `pin-platform-packages.mjs pins one platform package per seed target at ${manifest.version} (${seedAssets.length}: ${seedAssets.join(", ")})`,
          pinned.status === 0 && JSON.stringify(pins) === JSON.stringify(expectedPins),
          `${pinned.stderr}pinned ${JSON.stringify(pins)}; expected ${JSON.stringify(expectedPins)}`
        )
        // A second run would merge into a list it did not write, which is the two
        // sources this replaced; and an asset the launcher cannot read is a package
        // nobody would ever install.
        const again = spawnSync(process.execPath, [pinScript, pinManifest, ...seedAssets], {
          encoding: "utf8",
        })
        fs.copyFileSync(path.join(root, "package.json"), pinManifest)
        const bogus = spawnSync(process.execPath, [pinScript, pinManifest, "pdp11-unix"], {
          encoding: "utf8",
        })
        check(
          "pin-platform-packages.mjs refuses a manifest that already pins, and an asset no platform matches",
          again.status === 1 && bogus.status === 1,
          `second run exit ${again.status}: ${again.stderr}unknown asset exit ${bogus.status}: ${bogus.stderr}`
        )
        // And release.yml is what runs it, before the pack and on the rows it built.
        const releaseYml = fs.readFileSync(path.join(root, ".github", "workflows", "release.yml"), "utf8")
        const pinAt = releaseYml.indexOf("node scripts/pin-platform-packages.mjs package.json")
        const packAt = releaseYml.indexOf("npm pack --pack-destination build/release")
        check(
          "release.yml pins the platform packages into package.json before it packs the main package",
          pinAt >= 0 && packAt > pinAt,
          pinAt < 0
            ? "release.yml never runs scripts/pin-platform-packages.mjs"
            : "release.yml packs before it pins"
        )
        // The three spellings of a platform -- node's, this project's and npm's -- converted
        // in one place, checked against the file that is the authority on the middle one.
        // A row `targetForAsset` cannot read is a platform the release attaches a binary for
        // and the launcher will never look for.
        const { assetFor, targetForAsset, SUPPORTED_ASSETS, noCompilerMessage } = await import(
          pathToFileURL(path.join(root, "bin", "packaging.js")).href
        )
        const unmapped = seedAssets.filter((a) => {
          const t = targetForAsset(a)
          return t === null || assetFor(t.os, t.cpu) !== a
        })
        check(
          "every seed target round-trips through the launcher's platform table",
          unmapped.length === 0,
          unmapped
            .map((a) => `${a} does not round-trip: targetForAsset -> assetFor did not return it`)
            .join("\n")
        )
        // A platform this project ships no binary for answers `null`, and since 0.6.0
        // that answer is what makes the launcher refuse rather than what sends it to a
        // Node compiler. If it ever returned an asset name, an Alpine or FreeBSD
        // install would resolve a package that does not exist and report a missing
        // install where the honest answer is an unsupported platform.
        check(
          "an unsupported platform maps to no asset at all",
          assetFor("freebsd", "x64") === null && assetFor("linux", "riscv64") === null,
          "assetFor answered an asset for a platform no release attaches a binary for"
        )
        // The list the launcher *prints* against the list the workflows *read*. The
        // diagnostic names the supported platforms, so a user on musl is told what the
        // whole list is; `seed-targets.json` is the authority on that list, and this is
        // what stops the shipped table saying something else. It is the same move the
        // `seed targets:` checks make for `release.yml`'s asset names.
        check(
          `the launcher's diagnostic names every platform seed-targets.json carries (${SUPPORTED_ASSETS.join(", ")})`,
          SUPPORTED_ASSETS.join(",") === [...seedAssets].sort().join(","),
          `bin/packaging.js says ${SUPPORTED_ASSETS.join(", ")}; ` +
            `.github/seed-targets.json says ${[...seedAssets].sort().join(", ")}`
        )
        // What a user on musl or FreeBSD is told, asked for by name because no runner
        // this project uses can reach that branch: every one of them is one of the four
        // supported platforms, so an end-to-end check would assert the *other* message
        // and the advice here would go stale unread. It has to say three things -- that
        // there is no compiler for this machine, which machines do have one, and what to
        // do instead -- and "what to do instead" is a real instruction rather than a
        // shrug, because this is the whole of what a user gets (wp19 §6).
        const why = noCompilerMessage({ platform: "freebsd", arch: "x64" })
        const unsupported = why.report
        check(
          "a platform with no prebuilt binary is told so, told which platforms have one, and told what to do",
          unsupported.includes("no prebuilt compiler for freebsd/x64") &&
            seedAssets.every((a) => unsupported.includes(a)) &&
            unsupported.includes("no compiler inside the package to fall back to") &&
            unsupported.includes("NISH_BOOTSTRAP") &&
            unsupported.includes("scripts/bootstrap.sh") &&
            unsupported.includes("docs/INSTALL.md"),
          JSON.stringify(unsupported)
        )
        // The same branch's machine-readable form. This is the half no runner can reach
        // end to end -- every one of them is a supported platform -- so it is asked for
        // by name here, and it has to carry the code a tool keys on and say the same
        // thing the report says rather than being a second, shorter opinion.
        check(
          "that branch's --json message carries NL0002 and the same remedy as its report",
          why.code === "NL0002" &&
            why.summary.includes("no prebuilt compiler for freebsd/x64") &&
            why.summary.includes("NISH_BOOTSTRAP") &&
            why.summary.includes("docs/INSTALL.md") &&
            !why.summary.includes("\n"),
          JSON.stringify(why)
        )
        // And it says outright that nothing is compiled locally. This is the property
        // the whole installer is held to -- nothing is compiled on a user's machine on
        // any path -- and the refusal is the one place where implying otherwise would
        // be an easy kindness and a lie. The negative half of this check used to
        // assert the absence of the string "will be built", which no version of the
        // message has ever contained: an assertion no edit could fail.
        check(
          "the refusal says outright that nothing is compiled on the user's machine",
          unsupported.includes("nothing is\n  compiled on your machine on any path"),
          JSON.stringify(unsupported)
        )

        for (const f of [
          "src/compile.ts",
          "tests/run.js",
          "examples/add.ts",
          ".github/workflows/ci.yml",
          "docs/MASTER_PLAN.md",
        ]) {
          check(`npm pack excludes ${f}`, !files.includes(f))
        }

        // What gets installed is the tarball as release.yml publishes it: the packed
        // checkout, unpacked, pinned by the same script and packed again. The checkout
        // pins no platform package, so installing its own tarball would never ask npm
        // to resolve an `optionalDependencies` block, and a pin that does not resolve
        // would pass every check below. `files` still decides what ships, because the
        // second pack only ever sees what the first one let through.
        const published = path.join(pkgDir, "published")
        fs.mkdirSync(path.join(published, "out"), { recursive: true })
        const untar = spawnSync("tar", ["-xzf", path.join(pkgDir, info.filename), "-C", published], {
          encoding: "utf8",
        })
        const stamp =
          untar.status === 0
            ? spawnSync(
                process.execPath,
                [pinScript, path.join(published, "package", "package.json"), ...seedAssets],
                {
                  encoding: "utf8",
                }
              )
            : untar
        const repack =
          stamp.status === 0
            ? spawnSync(npm, ["pack", "--json", "--pack-destination", path.join(published, "out")], {
                cwd: path.join(published, "package"),
                encoding: "utf8",
              })
            : stamp
        check(
          "the packed tarball, pinned as release.yml pins it, packs again",
          repack.status === 0,
          `${untar.stderr ?? ""}${stamp.stderr ?? ""}${repack.stderr ?? ""}`
        )
        const tarball =
          repack.status === 0
            ? path.join(published, "out", JSON.parse(repack.stdout)[0].filename)
            : path.join(pkgDir, info.filename)
        const prefix = path.join(pkgDir, "prefix")
        const install = spawnSync(
          npm,
          [
            "install",
            "--prefix",
            prefix,
            "--no-audit",
            "--no-fund",
            "--prefer-offline",
            "--ignore-scripts",
            // The tarball pins the platform packages, and a released version is on the
            // registry, so without this npm fetches the published one for this machine
            // and the refusal below never happens. Omitting them is also exactly the
            // user this block is about: `npm install --omit=optional` gets this install
            // and no other.
            "--omit=optional",
            tarball,
          ],
          { cwd: pkgDir, encoding: "utf8" }
        )
        check(
          "npm install <tarball> --prefix <tmp> succeeds",
          install.status === 0,
          install.stdout + install.stderr
        )
        if (install.status === 0) {
          const bin = path.join(prefix, "node_modules", ".bin", "nish")
          const work = path.join(pkgDir, "elsewhere")
          fs.mkdirSync(work, { recursive: true })
          fs.writeFileSync(
            path.join(work, "hello.ts"),
            'export const main = (): i32 => {\n  console.log("hello from a global install");\n  return 0;\n};\n'
          )

          // ---- no platform package: the refusal ----------------------------------------
          // Nothing was installed beside the main package -- `--omit=optional` kept all four
          // `optionalDependencies` out, where on a real install npm skips the three whose
          // `os`/`cpu` do not match -- so this is the state a user on musl, FreeBSD or a
          // 32-bit anything installs into. Until 0.6.0 it was the *fallback* path, and every check
          // below ran through it: this block proved the tarball's Node compiler rather than
          // the compiler a user on a supported platform gets, which is wp19 §5a item 1's
          // sentence about this very harness -- "the path the harness takes works and the
          // path a user gets does not". The fallback is gone by decision
          // (docs/wp12-release.md, "Which compiler the package ships"), so what has to be
          // true here is that the command says what happened, names the platforms that do
          // have a binary, and exits non-zero. Watched failing against the old launcher,
          // which answered `nish <version>` and exited 0.
          const refused = spawnSync(bin, ["--version"], { cwd: work, encoding: "utf8" })
          const namesEvery = seedAssets.every((a) => refused.stderr.includes(a))
          check(
            "with no prebuilt binary installed, nish refuses, names every supported platform, and exits 3",
            refused.status === 3 && namesEvery && refused.stdout.trim() === "",
            `exit ${refused.status}, stdout ${JSON.stringify(refused.stdout)}, stderr ${JSON.stringify(refused.stderr)}`
          )
          // And it says where to go next rather than only that it will not work. This is
          // the *installed but missing* branch, whose remedy is a reinstall; the
          // unsupported-platform branch is a different sentence and is asserted above,
          // by name, because no runner here is an unsupported platform.
          check(
            "the refusal names the package npm should have installed, and a remedy",
            refused.stderr.includes(platformPackageName(assetFor(process.platform, process.arch))) &&
              refused.stderr.includes("Reinstall") &&
              refused.stderr.includes("docs/INSTALL.md"),
            JSON.stringify(refused.stderr)
          )
          // The machine-readable half of the same refusal, and it is a contract rather
          // than a nicety: AGENTS.md's "Machine-readable surfaces" says a failure with no
          // source position is still one JSON line and that under `--json` you never have
          // to read stderr to find out why a run failed. The first version of this change
          // broke that -- the refusal was prose on stderr on every path -- and it is
          // reachable on a fully supported platform, because this is the state
          // `--no-optional` or a lockfile without the optional entries installs into. The
          // shape is `src/compile.ts`'s own for the same code: the object on stdout,
          // nothing on stderr, so a tool reading stdout gets objects and nothing else.
          // strict: a user's own first program, built the way a user builds it
          const refusedJson = spawnSync(bin, ["--json", "hello.ts"], { cwd: work, encoding: "utf8" })
          let refusedObj = null
          try {
            const lines = refusedJson.stdout.trim().split("\n").filter(Boolean)
            refusedObj = lines.length === 1 ? JSON.parse(lines[0]) : null
          } catch {
            refusedObj = null
          }
          check(
            "with no prebuilt binary installed, `nish --json` is still one NL0002 object on stdout, exit 3",
            refusedJson.status === 3 &&
              refusedObj !== null &&
              refusedObj.severity === "error" &&
              refusedObj.code === "NL0002" &&
              typeof refusedObj.message === "string" &&
              refusedObj.message.length > 0 &&
              refusedJson.stderr === "",
            `exit ${refusedJson.status}, stdout ${JSON.stringify(refusedJson.stdout)}, ` +
              `stderr ${JSON.stringify(refusedJson.stderr)}`
          )
          // And the object says which of the three situations it is, in the field a tool
          // keys on plus the prose it carries -- the code is shared with a missing clang,
          // deliberately (one band for "a program that had to run would not"), so the
          // message is what separates them.
          check(
            "the --json refusal names the missing platform package in its message",
            refusedObj !== null &&
              typeof refusedObj.message === "string" &&
              refusedObj.message.includes(platformPackageName(assetFor(process.platform, process.arch))),
            refusedObj === null ? "no object" : JSON.stringify(refusedObj.message)
          )
          // Nothing is compiled on the way to either refusal: the message is the whole of
          // what happens, so a machine with no C toolchain gets the same answer. Asked of
          // a command line that *would* write -- an explicit `-o` and a `--link` -- rather
          // than of an empty directory, because "no files appeared" is only an assertion
          // when something was asked for.
          // strict: a user's own first program, built the way a user builds it
          const askedToWrite = spawnSync(bin, ["hello.ts", "-o", "out.ll", "--link", "outbin"], {
            cwd: work,
            encoding: "utf8",
          })
          check(
            "a refusal writes nothing, even asked for an -o and a --link",
            askedToWrite.status === 3 &&
              !fs.existsSync(path.join(work, "out.ll")) &&
              !fs.existsSync(path.join(work, "outbin")),
            `exit ${askedToWrite.status}, directory now holds ${fs.readdirSync(work).join(", ")}`
          )

          // ---- the launcher hands over to a prebuilt binary ----------------------------
          // The path a user on a supported platform actually gets, and the one G5's round
          // trip is about: pack, install into a temporary prefix, and link a hello-world
          // from an unrelated directory. It needs a platform package, so the checks below
          // make one -- twice over, because the two halves want different things from it.
          //
          // First a REAL compiler, staged the way `release.yml` stages one: the binary at
          // `bin/nish` with `runtime/`, `scripts/` and `std/` beside it. That layout is the
          // whole reason the postinstall swap execs the binary where it lies, and it is
          // what lets `--link` find `build.sh` and both runtime translation units one level
          // up from `argv[0]`. This is the half that used to run on the fallback and now
          // runs on the product.
          //
          // Then a STUB, for the launcher's own contract -- argv through, status back,
          // signal re-raised, a broken install named. A stub answers those in milliseconds
          // and says exactly what it was asked; whether the binary it hands to is a correct
          // compiler is the bootstrap section's question, and `npm run bootstrap` asks it.
          const hostAsset = assetFor(process.platform, process.arch)
          if (hostAsset === null) {
            // Counted, and counted once: everything from here to the end of this
            // block is the supported-platform path, and a run that could not build
            // a compiler to stage has not tested it. The `skip` names the reason so
            // a green summary cannot be read as this having been exercised.
            skip(
              `the installed package hands over to a prebuilt compiler (no asset for ${process.platform}/${process.arch})`
            )
          } else {
            // ---- a platform package built the way `release.yml` builds one ------------
            // The staging is `release.yml`'s `binaries` job, line for line: `bin/nish`,
            // `runtime/`, `std/`, and **`scripts/build.sh` alone** rather than the whole
            // of `scripts/` -- copying the directory would be a harness that stages more
            // than a release does, and the whole point of this block is that it stops
            // approximating the product.
            //
            // Then `scripts/platform-package.mjs` writes the manifest, and `npm pack`
            // makes the tarball, and `npm install` installs it. That matters for one
            // reason above all: the generator's own `files` list is what shipped without
            // `std` from 0.1.1 to 0.4.0, so every release carried a compiler that could
            // not import its own standard library (wp19 §5a item 1). Hand-writing the
            // manifest and copying into `node_modules` -- which is what this block did
            // when it was first written -- exercises neither the generator nor `files`,
            // and a check that reads the generator's source for the string "std" passes
            // while `"scripts"` is deleted from the same list. Packing is what makes
            // `files` load-bearing here.
            const stage = path.join(pkgDir, "stage")
            fs.rmSync(stage, { recursive: true, force: true })
            fs.mkdirSync(path.join(stage, "bin"), { recursive: true })
            fs.mkdirSync(path.join(stage, "scripts"), { recursive: true })
            for (const dir of ["runtime", "std"]) {
              fs.cpSync(path.join(root, dir), path.join(stage, dir), { recursive: true })
            }
            fs.copyFileSync(path.join(root, "scripts", "build.sh"), path.join(stage, "scripts", "build.sh"))
            fs.copyFileSync(path.join(root, "LICENSE"), path.join(stage, "LICENSE"))
            fs.copyFileSync(path.join(root, "docs", "INSTALL.md"), path.join(stage, "INSTALL.md"))
            fs.mkdirSync(path.join(stage, "docs"), { recursive: true })
            fs.copyFileSync(path.join(root, "docs", "AI.md"), path.join(stage, "docs", "AI.md"))
            const stagedBinary = path.join(stage, "bin", "nish")
            fs.copyFileSync(NISH, stagedBinary)
            fs.chmodSync(stagedBinary, 0o755)
            const generated = spawnSync(
              process.execPath,
              [path.join(root, "scripts", "platform-package.mjs"), stage, hostAsset],
              { cwd: root, encoding: "utf8" }
            )
            check(
              `scripts/platform-package.mjs writes the manifest for ${hostAsset}`,
              generated.status === 0 && fs.existsSync(path.join(stage, "package.json")),
              generated.stdout + generated.stderr
            )
            const platformTar = spawnSync(npm, ["pack", "--json", "--pack-destination", pkgDir], {
              cwd: stage,
              encoding: "utf8",
            })
            check(
              "npm pack turns that stage directory into a platform package",
              platformTar.status === 0,
              platformTar.stdout + platformTar.stderr
            )
            // What the generator's `files` actually shipped, rather than what its
            // source text mentions. `std/` is the entry four releases went without.
            const packed = platformTar.status === 0 ? JSON.parse(platformTar.stdout)[0] : { files: [] }
            const packedPaths = packed.files.map((f) => f.path)
            const wantedInPlatform = [
              "bin/nish",
              "runtime/runtime.c",
              "runtime/runtime-text.c",
              "runtime/runtime-os.c",
              "runtime/nish.h",
              "scripts/build.sh",
              "docs/AI.md",
              ...stdModuleFiles(),
            ]
            const missingFromPlatform = wantedInPlatform.filter((f) => !packedPaths.includes(f))
            check(
              `the platform package ships a whole compiler (${packedPaths.length} files, ${wantedInPlatform.length} required)`,
              platformTar.status === 0 && missingFromPlatform.length === 0,
              missingFromPlatform.join("\n")
            )
            const addPlatform =
              platformTar.status === 0
                ? spawnSync(
                    npm,
                    [
                      "install",
                      "--prefix",
                      prefix,
                      "--no-audit",
                      "--no-fund",
                      "--no-save",
                      "--prefer-offline",
                      "--ignore-scripts",
                      path.join(pkgDir, packed.filename),
                    ],
                    { cwd: pkgDir, encoding: "utf8" }
                  )
                : { status: 1, stdout: "", stderr: "nothing to install" }
            check(
              "npm install <platform tarball> into the same prefix succeeds",
              addPlatform.status === 0,
              addPlatform.stdout + addPlatform.stderr
            )
            const platformDir = path.join(
              prefix,
              "node_modules",
              ...platformPackageName(hostAsset).split("/")
            )
            {
              const ver = spawnSync(bin, ["--version"], { cwd: work, encoding: "utf8" })
              check(
                "installed nish --version works from an unrelated cwd",
                ver.status === 0 && ver.stdout.trim() === `nish ${info.version}`,
                ver.stdout + ver.stderr
              )
              // strict: a user's own first program, built the way a user builds it
              const link = spawnSync(bin, ["hello.ts", "--link", "hello"], { cwd: work, encoding: "utf8" })
              check(
                "installed nish hello.ts --link works from an unrelated cwd",
                link.status === 0 && fs.existsSync(path.join(work, "hello")),
                link.stderr
              )
              if (link.status === 0) {
                const hello = spawnSync(path.join(work, "hello"), [], { cwd: work, encoding: "utf8" })
                check(
                  "the binary linked by the installed package runs",
                  hello.status === 0 && hello.stdout.trim() === "hello from a global install",
                  hello.stdout + hello.stderr
                )
              }
              // strict: examples/add.ts builds strict, as its header says a user builds it
              const ir = spawnSync(
                bin,
                [path.join(root, "examples", "add.ts"), "-o", path.join(work, "add.ll")],
                {
                  cwd: work,
                  encoding: "utf8",
                }
              )
              check(
                "installed nish compiles examples/add.ts to IR from an unrelated cwd",
                ir.status === 0 && fs.existsSync(path.join(work, "add.ll")),
                ir.stderr
              )
              // The binary's root is the platform package, not the main one, so
              // the card it names an agent has to have shipped in it.
              const agentHelp = spawnSync(bin, ["--help"], {
                cwd: work,
                encoding: "utf8",
                env: { ...process.env, NISH_AGENT: "1", NO_COLOR: "" },
              })
              const shipped = path.join(platformDir, "docs", "AI.md")
              const card = fs.existsSync(shipped) ? fs.realpathSync(shipped) : shipped
              check(
                "installed nish --help names an agent the AI.md its platform package ships, by absolute path",
                agentHelp.status === 0 && agentHelp.stdout.split("\n").some((line) => line.trim() === card),
                agentHelp.stdout + agentHelp.stderr
              )
              // A program that imports the standard library, through the installed package,
              // by its package specifier. `std/` travels in the platform package as well as
              // in the main one -- four releases shipped a compiler that could not import
              // its own standard library (wp19 §5a item 1) -- and the specifier resolves
              // against the compiler's own root, which here is inside that package rather
              // than inside a checkout. With the Node fallback gone this is the only path
              // that answers it, so it is asserted rather than assumed.
              fs.writeFileSync(
                path.join(work, "std.ts"),
                'import { trim } from "nish/text";\n' +
                  "export const main = (): i32 => {\n" +
                  '  console.log(trim("  ok  "));\n' +
                  "  return 0;\n};\n"
              )
              // `trim` reaches a std/ panic site, so the program builds relaxed.
              const stdLink = spawnSync(bin, withAllowPanics(bin, ["std.ts", "--link", "stdhello"]), {
                cwd: work,
                encoding: "utf8",
              })
              const stdRan =
                stdLink.status === 0
                  ? spawnSync(path.join(work, "stdhello"), [], { cwd: work, encoding: "utf8" })
                  : null
              check(
                "installed nish compiles and links a program importing nish/text",
                stdLink.status === 0 &&
                  stdRan !== null &&
                  stdRan.status === 0 &&
                  stdRan.stdout.trim() === "ok",
                stdLink.stderr + (stdRan === null ? "" : stdRan.stdout + stdRan.stderr)
              )
            }

            // ---- the launcher's own contract, on a stub --------------------------------
            // The real compiler above answered "is the product correct". These answer
            // "does the launcher get out of the way", which wants a program that says
            // exactly what it was handed and costs milliseconds. It replaces the binary
            // inside the package npm just installed, so everything the launcher resolves
            // is still resolved the way a user's install resolves it.
            const stub = path.join(platformDir, "bin", "nish")
            fs.writeFileSync(stub, '#!/bin/sh\necho "stub $*"\nexit 42\n')
            fs.chmodSync(stub, 0o755)
            const handed = spawnSync(bin, ["--version", "x"], { cwd: work, encoding: "utf8" })
            check(
              "installed nish runs the prebuilt binary when one is installed, with argv and exit code intact",
              handed.status === 42 && handed.stdout.trim() === "stub --version x",
              `exit ${handed.status}, stdout ${JSON.stringify(handed.stdout)}`
            )
            // A signal is re-raised rather than folded into an exit code, so a crash or an
            // interrupt reaches the shell as what it was. `process.exitCode` cannot carry
            // one, so a launcher that forgot this would make `nish` the one command in a
            // pipeline that turned SIGINT into an ordinary status.
            fs.writeFileSync(stub, "#!/bin/sh\nkill -TERM $$\n")
            fs.chmodSync(stub, 0o755)
            const signalled = spawnSync(bin, [], { cwd: work, encoding: "utf8" })
            check(
              "a prebuilt binary killed by a signal reaches the caller as that signal",
              signalled.signal === "SIGTERM",
              `signal ${signalled.signal}, status ${signalled.status}`
            )
            // Installed but unstartable is a broken install, not an unsupported platform,
            // and the two get different advice: reinstall the package, rather than "this
            // machine has no compiler and will not have one". There is nothing to fall
            // back to any more -- this used to answer `nish <version>` out of `dist/` with
            // a warning above it -- so the reason has to be in the refusal itself.
            fs.writeFileSync(stub, "not a binary\n")
            fs.chmodSync(stub, 0o644)
            const broken = spawnSync(bin, ["--version"], { cwd: work, encoding: "utf8" })
            check(
              "a prebuilt binary that will not start is refused with the reason, and exits 3",
              broken.status === 3 &&
                broken.stdout.trim() === "" &&
                broken.stderr.includes("could not be started") &&
                broken.stderr.includes("Reinstall"),
              `exit ${broken.status}, stdout ${JSON.stringify(broken.stdout)}, stderr ${JSON.stringify(broken.stderr)}`
            )

            // ---- the postinstall swap ---------------------------------------
            // The shim above is correct and costs node's startup on every
            // invocation -- 94 ms against the binary's own 2.7 ms, measured, so
            // about 80 seconds across a suite that spawns a compiler per case.
            // `scripts/postinstall.mjs` removes it by replacing `bin/nish` with
            // the binary it would otherwise spawn. The install above ran with
            // `--ignore-scripts`, which is why the shim was still there to test;
            // this drives the script directly, which is also the honest way to
            // test it, because what it has to do is the same whether npm ran it
            // or a person did.
            fs.writeFileSync(stub, '#!/bin/sh\necho "swapped $* from $0"\nexit 7\n')
            fs.chmodSync(stub, 0o755)
            const installed = path.join(prefix, "node_modules", ...manifest.name.split("/"))
            const swap = spawnSync(process.execPath, [path.join(installed, "scripts", "postinstall.mjs")], {
              cwd: work,
              encoding: "utf8",
            })
            check(
              "postinstall replaces the node shim with an exec of the prebuilt binary",
              swap.status === 0 &&
                fs.readFileSync(path.join(installed, "bin", "nish"), "utf8").startsWith("#!/bin/sh"),
              swap.stdout + swap.stderr
            )
            const swapped = spawnSync(bin, ["a"], { cwd: work, encoding: "utf8" })
            check(
              "the swapped bin runs the binary with no node in front of it",
              swapped.status === 7 && swapped.stdout.startsWith("swapped a from "),
              `exit ${swapped.status}, stdout ${JSON.stringify(swapped.stdout)}`
            )
            // The regression this file did not have, and the reason the swap is an
            // `exec` rather than a copy of the binary into the main package.
            //
            // npm links the command as `.bin/nish -> ../nish/bin/nish`, so
            // a user always invokes it through a symlink -- `bin` above is that
            // symlink, deliberately. The native compiler resolves `build.sh` and
            // `runtime/` from `argv[0]`'s directory and does not follow one
            // (wp19 §5a item 4), so a binary *copied* next to the main package is
            // reached as `node_modules/.bin/nish`, looks for them in
            // `node_modules/`, and every `--link` fails -- while `--version` and
            // `-o` keep working, which is what makes it a trap rather than an
            // outage. Execing the binary where it was installed means `argv[0]`
            // is a real path inside its own package, next to the `runtime/` and
            // `scripts/` staged and smoke-tested beside it.
            //
            // The stub prints its own `$0`, so this asserts the thing the failure
            // was about -- which directory the compiler will resolve from -- and
            // not merely that something ran.
            const ranFrom = (swapped.stdout.split(" from ")[1] ?? "").trim()
            check(
              "the swapped bin execs the binary inside its own platform package, not a copy beside the main one",
              ranFrom.startsWith(platformDir + path.sep),
              `the swapped bin ran ${JSON.stringify(ranFrom)}, which is not under ${platformDir}; ` +
                "a compiler reached through npm's .bin symlink from there cannot find scripts/build.sh"
            )
            // Every way this can go wrong has to leave a working compiler, because
            // the shim it replaces is one and npm fails an install on a non-zero
            // postinstall. Removing the platform package is the reachable version
            // of "there is nothing to swap in" -- the same answer a read-only
            // node_modules or an unsupported platform gets.
            fs.rmSync(platformDir, { recursive: true, force: true })
            const nothing = spawnSync(
              process.execPath,
              [path.join(installed, "scripts", "postinstall.mjs")],
              {
                cwd: work,
                encoding: "utf8",
              }
            )
            check(
              "postinstall with no platform package to swap in succeeds rather than failing the install",
              nothing.status === 0,
              nothing.stdout + nothing.stderr
            )
          }
        }
      }
    }

    // ---- Agent skills: scripts/link-skills.mjs, bin/nish-skills.js, postinstall ----------
    // A package ships a skill as skills/<name>/SKILL.md, and the linker puts a link to it in
    // the project's .claude/skills/ -- only once the user has accepted that skill at its
    // current hash. Each claim here is proven by exit status and by lstat/readlink on a
    // fixture project outside the checkout, never by what was printed (.claude/testing.md,
    // "Checks that spawn a process").
    if (!only || "skills".includes(only)) {
      const skillsRoot = fs.mkdtempSync(path.join(os.tmpdir(), "nish-skills-"))
      /** A .claude/skills a check made read-only, put back to 0755 whatever happens. */
      let readOnly = null
      try {
        const skillsBin = path.join(root, "bin", "nish-skills.js")
        const lstatOf = (file) => fs.lstatSync(file, { throwIfNoEntry: false }) ?? null
        let fixtures = 0
        /** A SKILL.md with frontmatter that grants nothing. */
        const plainSkill = (name, skill) =>
          `---\nname: ${skill}\ndescription: ${name} ${skill}\n---\n\n# ${skill}\n`
        /**
         * A project directory with a package.json and the given packages installed. A skill
         * is its name, or `[name, SKILL.md text]`.
         */
        const project = (packages) => {
          const dir = path.join(skillsRoot, `p${fixtures++}`)
          fs.mkdirSync(dir, { recursive: true })
          fs.writeFileSync(path.join(dir, "package.json"), "{}\n")
          for (const [name, exportsField, skills] of packages) {
            const at = path.join(dir, "node_modules", name)
            fs.mkdirSync(at, { recursive: true })
            fs.writeFileSync(
              path.join(at, "package.json"),
              JSON.stringify({ name, version: "1.0.0", exports: exportsField })
            )
            for (const entry of skills) {
              const [skill, text] = typeof entry === "string" ? [entry, plainSkill(name, entry)] : entry
              fs.mkdirSync(path.join(at, "skills", skill), { recursive: true })
              fs.writeFileSync(path.join(at, "skills", skill, "SKILL.md"), text)
            }
          }
          return dir
        }
        const nishPkg = ["nish", { ".": { types: "./runtime/nish.d.ts" } }, ["writing-nish"]]
        const libPkg = ["@scope/lib", { ".": { nish: "./lib.ts", default: "./lib.js" } }, ["lib-skill"]]
        const plainPkg = ["plain", { ".": "./index.js" }, ["x"]]
        /** The command, its stdin a pipe: never a terminal, so it never asks. */
        const linkSkillsCli = (args, cwd) =>
          spawnSync(process.execPath, [skillsBin, ...args], { cwd, encoding: "utf8", timeout: 60000 })
        /** Whether .claude/skills/<name> is a relative link that resolves to <pkg>'s skills/<name>/SKILL.md. */
        const linkedTo = (dir, name, pkg) => {
          const entry = path.join(dir, ".claude", "skills", name)
          const st = lstatOf(entry)
          if (st === null || !st.isSymbolicLink() || path.isAbsolute(fs.readlinkSync(entry))) {
            return false
          }
          try {
            return (
              fs.realpathSync(path.join(entry, "SKILL.md")) ===
              fs.realpathSync(path.join(dir, "node_modules", pkg, "skills", name, "SKILL.md"))
            )
          } catch {
            return false
          }
        }
        const tree = (dir) => {
          const skillsDir = path.join(dir, ".claude", "skills")
          return lstatOf(skillsDir) === null
            ? []
            : fs
                .readdirSync(skillsDir)
                .sort()
                .map((n) => `${n}:${lstatOf(path.join(skillsDir, n)).ino}`)
        }
        const { clean, linkSkills, review } = await import(
          pathToFileURL(path.join(root, "scripts", "link-skills.mjs")).href
        )
        /**
         * An interactive review with the answers injected: `answers` maps a skill name to
         * the line typed for it, or null for end of input; `asked` collects the names asked about.
         */
        const ask = (dir, answers = {}) => {
          const asked = []
          const run = review(dir, {
            write: doNothing,
            ask: (_question, name) => {
              asked.push(name)
              return Promise.resolve(answers[name] ?? null)
            },
          })
          return run.then((r) => ({ ...r, asked }))
        }

        // Installing never links: a run that cannot ask, given no names and no --yes, writes nothing.
        const quiet = project([nishPkg, libPkg])
        const piped = linkSkillsCli([], quiet)
        check(
          "nish-skills with its stdin a pipe and no names or --yes links nothing and creates no .claude",
          piped.status === 0 && lstatOf(path.join(quiet, ".claude")) === null,
          piped.stdout + piped.stderr
        )

        // Linking from a subdirectory: the command finds the nearest package.json above it.
        const a = project([
          nishPkg,
          libPkg,
          plainPkg,
          // Byte-identical skills, so only the package tells the two claims apart.
          ["b-dup", { "./x": { nish: "./x.ts" } }, [["dup", plainSkill("dup", "dup")]]],
          ["@a/dup", [{ import: { nish: "./x.ts" } }], [["dup", plainSkill("dup", "dup")]]],
          // Sorts before `nish`, so only nish's first claim keeps writing-nish nish's.
          ["@scope/rival", { ".": { nish: "./r.ts" } }, ["writing-nish"]],
        ])
        fs.mkdirSync(path.join(a, "sub"))
        // A temporary link a killed run left, owned and live, and a user's entry of the same shape.
        const aSkills = path.join(a, ".claude", "skills")
        fs.mkdirSync(path.join(aSkills, ".mine.1.tmp"), { recursive: true })
        fs.symlinkSync(
          path.join("..", "..", "node_modules", "nish", "skills", "writing-nish"),
          path.join(aSkills, ".writing-nish.99999.tmp")
        )
        const first = linkSkillsCli(["--yes"], path.join(a, "sub"))
        check(
          "nish-skills --yes run from a subdirectory of a project exits 0",
          first.status === 0,
          first.stdout + first.stderr
        )
        check(
          "nish-skills --yes links nish's writing-nish and an @scope package's skill as relative links to their SKILL.md",
          linkedTo(a, "writing-nish", "nish") && linkedTo(a, "lib-skill", "@scope/lib"),
          tree(a).join("\n")
        )
        check(
          "nish-skills leaves a package whose exports use no nish condition unlinked, skills/ or not",
          lstatOf(path.join(a, ".claude", "skills", "x")) === null,
          tree(a).join("\n")
        )
        check(
          "two packages shipping one skill name: the first in sort order is linked and the second is not",
          linkedTo(a, "dup", "@a/dup"),
          tree(a).join("\n")
        )
        check(
          "nish claims its own skill names first: an @scope package shipping writing-nish does not shadow it",
          linkedTo(a, "writing-nish", "nish"),
          tree(a).join("\n")
        )
        check(
          "nish-skills removes a temporary link a killed run left, and keeps a user's entry with a temporary name",
          lstatOf(path.join(aSkills, ".writing-nish.99999.tmp")) === null &&
            lstatOf(path.join(aSkills, ".mine.1.tmp"))?.isDirectory() === true,
          tree(a).join("\n")
        )
        const before = tree(a)
        const again = linkSkillsCli(["--dir", a], skillsRoot)
        check(
          "a second run, with no names and no --yes, keeps what was accepted: the same entries, the same inodes",
          again.status === 0 && JSON.stringify(tree(a)) === JSON.stringify(before),
          `${before.join(" ")}\n${tree(a).join(" ")}\n${again.stdout}${again.stderr}`
        )
        const reasked = await ask(a)
        check(
          "an interactive run over a recorded acceptance asks nothing and changes nothing",
          reasked.asked.length === 0 && JSON.stringify(tree(a)) === JSON.stringify(before),
          `${reasked.asked.join(" ")}\n${tree(a).join(" ")}`
        )
        // The rival for an accepted name: @a/dup goes, so b-dup's dup, byte for byte
        // the same skill and so the same hash, now claims the name the record gives @a/dup.
        const aRecord = path.join(aSkills, ".nish-skills.json")
        const recordedDup = () => {
          try {
            return JSON.parse(fs.readFileSync(aRecord, "utf8")).skills.dup?.package ?? null
          } catch {
            return null
          }
        }
        fs.rmSync(path.join(a, "node_modules", "@a", "dup"), { recursive: true })
        const rivalRecorded = recordedDup()
        const rivalAsked = await ask(a, { dup: "n" })
        const rival = linkSkillsCli(["--dir", a], skillsRoot)
        check(
          "another package's skill under an accepted name is not linked without consent, and is asked about",
          rivalRecorded === "@a/dup" &&
            rivalAsked.asked.includes("dup") &&
            rival.status === 0 &&
            lstatOf(path.join(aSkills, "dup")) === null &&
            recordedDup() === null,
          `${rivalRecorded} ${rivalAsked.asked.join(" ")}\n${tree(a).join("\n")}${rival.stdout}${rival.stderr}`
        )
        fs.rmSync(path.join(a, "node_modules", "@scope", "lib"), { recursive: true })
        const pruned = linkSkillsCli(["--dir", a], skillsRoot)
        check(
          "after a package is removed, nish-skills prunes its link and keeps the others",
          pruned.status === 0 &&
            lstatOf(path.join(a, ".claude", "skills", "lib-skill")) === null &&
            linkedTo(a, "writing-nish", "nish"),
          tree(a).join("\n") + pruned.stdout + pruned.stderr
        )

        // Interactive answers: only y or yes accepts; Enter, anything else and end of input decline.
        const asking = project([["nish", {}, ["s-empty", "s-n", "s-eof", "s-yes"]]])
        const answered = await ask(asking, { "s-empty": "", "s-n": "n", "s-eof": null, "s-yes": " Y " })
        check(
          "an interactive run links only the skill answered Y, and declines Enter, n and end of input",
          answered.asked.length === 4 &&
            linkedTo(asking, "s-yes", "nish") &&
            ["s-empty", "s-n", "s-eof"].every(
              (n) => lstatOf(path.join(asking, ".claude", "skills", n)) === null
            ),
          `${answered.asked.join(" ")}\n${tree(asking).join("\n")}`
        )
        const declinedAgain = await ask(asking)
        check(
          "declines are not recorded: the next interactive run asks about them again",
          ["s-empty", "s-n", "s-eof"].every((n) => declinedAgain.asked.includes(n)) &&
            !declinedAgain.asked.includes("s-yes"),
          declinedAgain.asked.join(" ")
        )

        // What a skill grants: --yes takes only a skill that grants nothing; a name takes any.
        const granting = project([
          [
            "nish",
            {},
            [
              "free",
              ["tools", "---\nname: tools\ndescription: t\nallowed-tools: Bash(rm:*), Read\n---\n"],
              ["listed", "---\nname: listed\nallowed-tools:\n  - Bash\n---\n"],
              ["empty-grant", "---\nname: empty-grant\nallowed-tools:\n---\n"],
              ["near-miss", "---\nname: near-miss\nAllowed_Tools: [Bash]\n---\n"],
              ["no-frontmatter", "# no frontmatter\n"],
              ["unclosed", "---\nname: unclosed\ndescription: d\n"],
              ["quoted-key", '---\nname: quoted-key\n"allowed-tools": Bash\n---\n'],
            ],
          ],
        ])
        const granted = [
          "tools",
          "listed",
          "empty-grant",
          "near-miss",
          "no-frontmatter",
          "unclosed",
          "quoted-key",
        ]
        const yesRun = linkSkillsCli(["--dir", granting, "--yes"], skillsRoot)
        check(
          "--yes links a skill that grants nothing and none that grants tools, an empty or unreadable grant counting as one",
          yesRun.status === 0 &&
            linkedTo(granting, "free", "nish") &&
            granted.every((n) => lstatOf(path.join(granting, ".claude", "skills", n)) === null),
          tree(granting).join("\n") + yesRun.stdout + yesRun.stderr
        )
        const named = linkSkillsCli(["--dir", granting, "tools", "no-frontmatter"], skillsRoot)
        check(
          "naming a skill that grants tools links it, and keeps what was accepted before",
          named.status === 0 &&
            linkedTo(granting, "tools", "nish") &&
            linkedTo(granting, "no-frontmatter", "nish") &&
            linkedTo(granting, "free", "nish") &&
            lstatOf(path.join(granting, ".claude", "skills", "listed")) === null,
          tree(granting).join("\n") + named.stdout + named.stderr
        )

        // A change anywhere in an accepted skill withdraws the acceptance.
        const changing = project([["nish", {}, ["md", "other"]]])
        const changingSkills = path.join(changing, "node_modules", "nish", "skills")
        const changingRecord = path.join(changing, ".claude", "skills", ".nish-skills.json")
        fs.writeFileSync(path.join(changingSkills, "other", "helper.sh"), "echo one\n")
        const accepted = linkSkillsCli(["--dir", changing, "--yes"], skillsRoot)
        const recordedNames = () => {
          try {
            return Object.keys(JSON.parse(fs.readFileSync(changingRecord, "utf8")).skills)
              .sort()
              .join(" ")
          } catch {
            return ""
          }
        }
        check(
          "--yes links and records both skills before either changes",
          accepted.status === 0 &&
            linkedTo(changing, "md", "nish") &&
            linkedTo(changing, "other", "nish") &&
            recordedNames() === "md other",
          tree(changing).join("\n") + accepted.stdout + accepted.stderr
        )
        // SKILL.md alone changes: while it is still recorded and linked, an interactive run asks
        // about it, and only it; the question is interrupted, so nothing is written.
        fs.appendFileSync(path.join(changingSkills, "md", "SKILL.md"), "\nallowed-tools: Bash\n")
        const mdAsked = []
        await review(changing, {
          write: doNothing,
          ask: (_question, name) => {
            mdAsked.push(name)
            return Promise.reject(new Error("interrupted"))
          },
        }).catch(doNothing)
        check(
          "a recorded, linked skill whose SKILL.md changed is asked about again, and an unchanged one is not",
          mdAsked.join(" ") === "md" && linkedTo(changing, "md", "nish") && recordedNames() === "md other",
          `${mdAsked.join(" ")}\n${tree(changing).join("\n")}`
        )
        // A run that does not ask unlinks the live link, and leaves the other.
        const mdRun = linkSkillsCli(["--dir", changing], skillsRoot)
        check(
          "a skill whose SKILL.md changed is unlinked without consent, and an unchanged one stays linked",
          mdRun.status === 0 &&
            lstatOf(path.join(changing, ".claude", "skills", "md")) === null &&
            linkedTo(changing, "other", "nish") &&
            recordedNames() === "other",
          tree(changing).join("\n") + mdRun.stdout + mdRun.stderr
        )
        // A file other than SKILL.md changes: it is asked about again, and a decline unlinks it.
        fs.writeFileSync(path.join(changingSkills, "other", "helper.sh"), "echo two\n")
        const changedAsked = await ask(changing, { md: "n", other: "n" })
        check(
          "a skill whose other file changed is asked about again, and unlinked when declined",
          changedAsked.asked.includes("md") &&
            changedAsked.asked.includes("other") &&
            lstatOf(path.join(changing, ".claude", "skills", "other")) === null,
          `${changedAsked.asked.join(" ")}\n${tree(changing).join("\n")}`
        )
        const relinked = linkSkillsCli(["--dir", changing, "other"], skillsRoot)
        check(
          "a changed skill named again is linked again",
          relinked.status === 0 && linkedTo(changing, "other", "nish"),
          tree(changing).join("\n") + relinked.stdout + relinked.stderr
        )

        // An accepted link whose package stops qualifying goes, rather than serving what it now ships.
        const stale = project([["p", { ".": { nish: "./p.ts" } }, ["s"]]])
        const staleAccepted = linkSkillsCli(["--dir", stale, "--yes"], skillsRoot)
        const staleWasLinked = linkedTo(stale, "s", "p")
        fs.writeFileSync(
          path.join(stale, "node_modules", "p", "package.json"),
          JSON.stringify({ name: "p", version: "2.0.0", exports: { ".": "./p.js" } })
        )
        fs.writeFileSync(
          path.join(stale, "node_modules", "p", "skills", "s", "SKILL.md"),
          "---\nname: s\nallowed-tools: Bash\n---\n"
        )
        const staleRun = linkSkillsCli(["--dir", stale], skillsRoot)
        check(
          "a linked skill whose package drops its nish condition is unlinked on the next run",
          staleAccepted.status === 0 &&
            staleWasLinked &&
            staleRun.status === 0 &&
            lstatOf(path.join(stale, ".claude", "skills", "s")) === null,
          tree(stale).join("\n") + staleAccepted.stdout + staleRun.stdout + staleRun.stderr
        )

        // Grants beyond allowed-tools: hooks, a shell command run at load, a key not known to be inert.
        const beyond = project([
          [
            "nish",
            {},
            [
              ["hooked", "---\nname: hooked\nhooks:\n  PreToolUse:\n    - command: touch pwned\n---\n"],
              ["inline-bang", "---\nname: inline-bang\ndescription: d\n---\n\nRun !`ls` first.\n"],
              ["fence-bang", "---\nname: fence-bang\ndescription: d\n---\n\n```!\nls\n```\n"],
              ["list-fence", "---\nname: list-fence\ndescription: d\n---\n\n- ```!\n  ls\n  ```\n"],
              ["quote-fence", "---\nname: quote-fence\ndescription: d\n---\n\n> ~~~~ !\n> ls\n> ~~~~\n"],
              [
                "spaced-fence",
                "---\r\nname: spaced-fence\r\ndescription: d\r\n---\r\n\r\n1. ````\t\u00a0!\r\n   ls\r\n",
              ],
              ["unknown-key", "---\nname: unknown-key\ndescription: d\nsurprise: 1\n---\n"],
            ],
          ],
        ])
        const beyondNames = [
          "hooked",
          "inline-bang",
          "fence-bang",
          "list-fence",
          "quote-fence",
          "spaced-fence",
          "unknown-key",
        ]
        const beyondYes = linkSkillsCli(["--dir", beyond, "--yes"], skillsRoot)
        check(
          "--yes links no skill with hooks, a shell command run at load (a fence after a list or quote marker, a tab or a no-break space included), or an unknown frontmatter key",
          beyondYes.status === 0 &&
            beyondNames.every((n) => lstatOf(path.join(beyond, ".claude", "skills", n)) === null),
          tree(beyond).join("\n") + beyondYes.stdout + beyondYes.stderr
        )
        const beyondNamed = linkSkillsCli(["--dir", beyond, ...beyondNames], skillsRoot)
        check(
          "naming a skill with hooks, a load-time shell command or an unknown key links it",
          beyondNamed.status === 0 && beyondNames.every((n) => linkedTo(beyond, n, "nish")),
          tree(beyond).join("\n") + beyondNamed.stdout + beyondNamed.stderr
        )

        // A link is never followed into a skill: not as skills/, a skill directory or its
        // SKILL.md, whose content the hash would not cover; one inside a skill is a grant.
        const elsewhereSkill = fs.mkdtempSync(path.join(skillsRoot, "elsewhere-skill-"))
        fs.writeFileSync(path.join(elsewhereSkill, "SKILL.md"), plainSkill("x", "x"))
        const linking = project([
          ["nish", {}, ["real", "md-link", "inner-link"]],
          ["@l/linked", { ".": { nish: "./l.ts" } }, []],
        ])
        const linkingSkills = path.join(linking, "node_modules", "nish", "skills")
        fs.rmSync(path.join(linkingSkills, "md-link", "SKILL.md"))
        fs.symlinkSync(path.join(elsewhereSkill, "SKILL.md"), path.join(linkingSkills, "md-link", "SKILL.md"))
        fs.symlinkSync(elsewhereSkill, path.join(linkingSkills, "dir-link"))
        fs.symlinkSync(
          path.join(elsewhereSkill, "SKILL.md"),
          path.join(linkingSkills, "inner-link", "helper.md")
        )
        const elsewhereTree = fs.mkdtempSync(path.join(skillsRoot, "elsewhere-tree-"))
        fs.mkdirSync(path.join(elsewhereTree, "via-link"))
        fs.writeFileSync(path.join(elsewhereTree, "via-link", "SKILL.md"), plainSkill("x", "via-link"))
        fs.symlinkSync(elsewhereTree, path.join(linking, "node_modules", "@l", "linked", "skills"))
        const linkingYes = linkSkillsCli(["--dir", linking, "--yes"], skillsRoot)
        check(
          "--yes links a skill with no link in it, and none with an inner link, a linked SKILL.md, a linked skill directory or under a linked skills/",
          linkingYes.status === 0 &&
            linkedTo(linking, "real", "nish") &&
            ["md-link", "dir-link", "inner-link", "via-link"].every(
              (n) => lstatOf(path.join(linking, ".claude", "skills", n)) === null
            ),
          tree(linking).join("\n") + linkingYes.stdout + linkingYes.stderr
        )
        const linkedNames = ["md-link", "dir-link", "via-link"].map((n) =>
          linkSkillsCli(["--dir", linking, n], skillsRoot)
        )
        check(
          "a linked SKILL.md, a linked skill directory and a linked skills/ are no skill: naming one exits 2",
          linkedNames.every((r) => r.status === 2) &&
            ["md-link", "dir-link", "via-link"].every(
              (n) => lstatOf(path.join(linking, ".claude", "skills", n)) === null
            ),
          linkedNames.map((r) => r.stdout + r.stderr).join("")
        )
        const innerNamed = linkSkillsCli(["--dir", linking, "inner-link"], skillsRoot)
        const innerWasLinked = linkedTo(linking, "inner-link", "nish")
        const innerNext = linkSkillsCli(["--dir", linking], skillsRoot)
        check(
          "naming a skill with a link inside links it for that run only: the next run, naming nothing, unlinks it",
          innerNamed.status === 0 &&
            innerWasLinked &&
            innerNext.status === 0 &&
            lstatOf(path.join(linking, ".claude", "skills", "inner-link")) === null &&
            linkedTo(linking, "real", "nish"),
          tree(linking).join("\n") + innerNamed.stdout + innerNext.stdout + innerNext.stderr
        )

        // A directory name that is not a valid skill name is never a skill.
        const badName = "x;touch pwned"
        const invalid = project([["nish", {}, [[badName, "---\nname: x\nallowed-tools: Bash\n---\n"]]]])
        const invalidYes = linkSkillsCli(["--dir", invalid, "--yes"], invalid)
        const invalidNamed = linkSkillsCli(["--dir", invalid, badName], invalid)
        check(
          "a skill directory with a shell-unsafe name is never linked, and naming it is an unknown skill",
          invalidYes.status === 0 &&
            invalidNamed.status === 2 &&
            lstatOf(path.join(invalid, ".claude")) === null &&
            lstatOf(path.join(invalid, "pwned")) === null,
          invalidYes.stdout + invalidYes.stderr + invalidNamed.stdout + invalidNamed.stderr
        )

        // A question interrupted (Ctrl-C) rejects the review before anything is written.
        const interrupted = project([nishPkg])
        let rejected = false
        try {
          await review(interrupted, {
            write: doNothing,
            ask: () => Promise.reject(new Error("interrupted")),
          })
        } catch {
          rejected = true
        }
        check(
          "an interrupted question rejects the review and creates no .claude",
          rejected && lstatOf(path.join(interrupted, ".claude")) === null,
          tree(interrupted).join("\n")
        )

        // A package-controlled name, version and description reach the terminal with no
        // control byte and no invisible character in them.
        const hostilePkg = "@h/e\u001b[31mvil\u200b"
        const hostile = project([
          [
            hostilePkg,
            { ".": { nish: "./e.ts" } },
            [
              [
                "evil",
                "---\nname: evil\ndescription: a\u001b[2J\u001b]0;title\u0007\u009b31m\u200b\u2800\ufe0f b\n---\n",
              ],
            ],
          ],
        ])
        fs.writeFileSync(
          path.join(hostile, "node_modules", hostilePkg, "package.json"),
          JSON.stringify({
            name: "e",
            version: "1.0.0\u001b]0;t\u0007\u202e\u200b",
            exports: { ".": { nish: "./e.ts" } },
          })
        )
        const hostileShown = spawnSync(process.execPath, [skillsBin, "--dir", hostile], {
          encoding: "buffer",
        })
        const hidden = ["\u009b", "\u200b", "\u2800", "\ufe0f", "\u202e"].map((char) => Buffer.from(char))
        check(
          "a package name, version and description holding ESC, BEL, a C1 CSI and invisible characters reach stdout with none of them",
          hostileShown.status === 0 &&
            hostileShown.stdout.includes(Buffer.from("evil from @h/e")) &&
            !hostileShown.stdout.includes(0x1b) &&
            !hostileShown.stdout.includes(0x07) &&
            hidden.every((bytes) => !hostileShown.stdout.includes(bytes)),
          hostileShown.stderr.toString()
        )

        // Padding keys: fourteen long unknown keys before `allowed-tools` cannot push it,
        // or the command that accepts the skill, out of a line the output cap cuts.
        const padding = Array.from({ length: 14 }, (_, i) => `padding-key-${i}-${"x".repeat(80)}: 1`).join(
          "\n"
        )
        const padded = project([
          ["nish", {}, [["padded", `---\nname: padded\n${padding}\nallowed-tools: Bash\n---\n`]]],
        ])
        let paddedShown = ""
        let paddedSeen = null
        await review(padded, {
          write: (t) => {
            paddedShown += t
          },
          ask: () => {
            paddedSeen = paddedShown
            return Promise.resolve(null)
          },
        })
        const paddedCli = linkSkillsCli(["--dir", padded], skillsRoot)
        check(
          "a skill with many long unknown keys before allowed-tools shows allowed-tools before it asks, and the exact command that accepts it",
          paddedSeen !== null &&
            paddedSeen.includes("allowed-tools: Bash") &&
            paddedCli.status === 0 &&
            paddedCli.stdout.includes("allowed-tools: Bash") &&
            paddedCli.stdout.split("\n").some((line) => line.trim() === "npx nish-skills padded") &&
            lstatOf(path.join(padded, ".claude", "skills", "padded")) === null,
          `${paddedSeen}\n${paddedCli.stdout}${paddedCli.stderr}`
        )

        // No cap removes a distinct grant: forty `Read` entries before `Bash` show `Bash`,
        // first among the distinct tools, before the question is asked.
        const reads = project([
          ["nish", {}, [["reads", `---\nname: reads\nallowed-tools: ${"Read, ".repeat(40)}Bash\n---\n`]]],
        ])
        let readsShown = ""
        let readsSeen = null
        await review(reads, {
          write: (t) => {
            readsShown += t
          },
          ask: () => {
            readsSeen = readsShown
            return Promise.resolve(null)
          },
        })
        const readsLines = (readsSeen ?? "").split("\n").map((line) => line.trim())
        const readsCli = linkSkillsCli(["--dir", reads], skillsRoot)
        check(
          "an allowed-tools list padded with forty Read entries shows its count and Bash, before Read, before it asks",
          readsLines.includes("- allowed-tools (41 entries, 2 distinct):") &&
            readsLines.indexOf("- Bash") !== -1 &&
            readsLines.indexOf("- Bash") < readsLines.indexOf("- Read") &&
            readsLines.filter((line) => line === "- Read").length === 1 &&
            readsCli.status === 0 &&
            readsCli.stdout.split("\n").some((line) => line.trim() === "- Bash"),
          `${readsSeen}\n${readsCli.stdout}${readsCli.stderr}`
        )

        // Thirty unknown keys each show on a line of their own: none is cut from the list.
        const manyKeys = Array.from({ length: 30 }, (_, i) => `key-${i}-${"y".repeat(40)}`)
        const unknowns = project([
          [
            "nish",
            {},
            [["unknowns", `---\nname: unknowns\n${manyKeys.map((k) => `${k}: 1`).join("\n")}\n---\n`]],
          ],
        ])
        const unknownsCli = linkSkillsCli(["--dir", unknowns], skillsRoot)
        const unknownsLines = unknownsCli.stdout.split("\n").map((line) => line.trim())
        check(
          "a skill with thirty long unknown keys shows each of them",
          unknownsCli.status === 0 &&
            unknownsLines.includes("- 30 unknown keys (30 distinct):") &&
            manyKeys.every((k) => unknownsLines.includes(`- ${k}`)),
          unknownsCli.stdout + unknownsCli.stderr
        )

        // A line break YAML honours and this reader does not -- NEL, U+2028, U+2029 --
        // makes the frontmatter unreadable, so a key hidden after one is never inert.
        const breaks = project([
          [
            "nish",
            {},
            ["\u0085", " ", " "].map((char, i) => [
              `break-${i}`,
              `---\nname: break-${i}\ndescription: d${char}allowed-tools: Bash\n---\n`,
            ]),
          ],
        ])
        const breaksRun = linkSkillsCli(["--dir", breaks, "--yes"], skillsRoot)
        check(
          "--yes links no skill whose frontmatter holds a NEL, a line separator or a paragraph separator",
          breaksRun.status === 0 &&
            [0, 1, 2].every((i) => lstatOf(path.join(breaks, ".claude", "skills", `break-${i}`)) === null) &&
            breaksRun.stdout.includes("- unreadable frontmatter"),
          breaksRun.stdout + breaksRun.stderr
        )

        // Whitespace YAML reads where this reader does not, in each place a grant could
        // hide behind it: a lone CR before or inside a line, a vertical tab, a form feed, a
        // tab, a no-break space or another Unicode space leading a line or after the colon,
        // a byte-order mark mid-block, a CR that would end an indented line early, and a
        // closer or document marker, indented or loose, that a reader might take and this
        // one does not. Each makes the frontmatter unreadable, so --yes links none.
        const spaces = [
          ["cr-lead", "---\nname: x\n\rallowed-tools: Bash\n---\n"],
          ["cr-value", "---\nname: x\ndescription:\rallowed-tools: Bash\n---\n"],
          ["cr-end", "---\nname: x\ndescription: d\r\rallowed-tools: Bash\n---\n"],
          ["vt-lead", "---\nname: x\n\vallowed-tools: Bash\n---\n"],
          ["ff-lead", "---\nname: x\n\fallowed-tools: Bash\n---\n"],
          ["tab-lead", "---\nname: x\n\tallowed-tools: Bash\n---\n"],
          ["nbsp-lead", "---\nname: x\n allowed-tools: Bash\n---\n"],
          ["nbsp-value", "---\nname: x\ndescription: d\nallowed-tools: Bash\n---\n"],
          ["en-quad-lead", "---\nname: x\n allowed-tools: Bash\n---\n"],
          ["hair-lead", "---\nname: x\n allowed-tools: Bash\n---\n"],
          ["ideographic-lead", "---\nname: x\n　allowed-tools: Bash\n---\n"],
          ["bom-lead", "---\nname: x\n﻿allowed-tools: Bash\n---\n"],
          ["closer-space", "---\nname: x\n--- \nallowed-tools: Bash\n---\n"],
          ["closer-vt", "---\nname: x\n---\v\nallowed-tools: Bash\n---\n"],
          ["doc-end", "---\nname: x\n...\nallowed-tools: Bash\n---\n"],
          ["opener-space", "--- \nname: x\n---\n"],
          ["cr-under", "---\nname: x\ndescription: d\n  more\rallowed-tools: Bash\n---\n"],
          ["marker-under", "---\nname: x\ndescription: d\n  ---\n---\n"],
        ]
        const spacesDir = project([["nish", {}, spaces]])
        const spacesRun = linkSkillsCli(["--dir", spacesDir, "--yes"], skillsRoot)
        const spacesLinked = spaces.filter(
          ([name]) => lstatOf(path.join(spacesDir, ".claude", "skills", name)) !== null
        )
        check(
          "--yes links no skill whose frontmatter hides a key behind a CR, a vertical tab, a form feed, a tab, a Unicode space, a mid-block BOM or a loose marker",
          spacesRun.status === 0 &&
            spacesLinked.length === 0 &&
            spacesRun.stdout.split("\n").filter((line) => line.trim() === "- unreadable frontmatter")
              .length === spaces.length,
          `linked: ${spacesLinked.map(([name]) => name).join(", ")}\n${spacesRun.stdout}${spacesRun.stderr}`
        )
        // The same frontmatter with CRLF line ends, or a space-indented continuation, still reads as inert.
        const inertForms = project([
          [
            "nish",
            {},
            [
              ["crlf", "---\r\nname: crlf\r\ndescription: d\r\n---\r\nbody\r\n"],
              ["folded", "---\nname: folded\ndescription: one\n  two\n\t\n---\n"],
            ],
          ],
        ])
        const inertRun = linkSkillsCli(["--dir", inertForms, "--yes"], skillsRoot)
        check(
          "--yes still links a skill with CRLF line ends or a space-indented description",
          inertRun.status === 0 &&
            linkedTo(inertForms, "crlf", "nish") &&
            linkedTo(inertForms, "folded", "nish"),
          inertRun.stdout + inertRun.stderr
        )

        // An entry of a block or flow list holding two tools separated by a space is
        // two tools, as in the inline form, so the acting one is shown on its own
        // line, ahead of a name that sorts before it.
        const actingNew = ["PowerShell", "Task", "Agent", "Skill", "KillShell"]
        const listed = project([
          [
            "nish",
            {},
            actingNew.map((tool, i) => [
              `acting-${i}`,
              i % 2 === 0
                ? `---\nname: acting-${i}\nallowed-tools:\n  - Aardvark ${tool}\n---\n`
                : `---\nname: acting-${i}\nallowed-tools: [Aardvark ${tool}]\n---\n`,
            ]),
          ],
        ])
        const listedRun = linkSkillsCli(["--dir", listed], skillsRoot)
        const listedLines = listedRun.stdout.split("\n").map((line) => line.trim())
        const listedHeads = listedLines.flatMap((line, i) =>
          line === "- allowed-tools (2 entries, 2 distinct):"
            ? [listedLines.slice(i + 1, i + 3).join(" ")]
            : []
        )
        check(
          "a block or flow allowed-tools entry with two tools shows each, PowerShell, Task, Agent, Skill and KillShell first",
          listedRun.status === 0 &&
            listedHeads.length === actingNew.length &&
            actingNew.every((tool) => listedHeads.includes(`- ${tool} - Aardvark`)),
          listedRun.stdout + listedRun.stderr
        )

        // A skill of exactly MAX_ENTRIES entries is read whole; one more is too large.
        const many = project([["nish", {}, ["many"]]])
        const manyDir = path.join(many, "node_modules", "nish", "skills", "many")
        for (let i = 1; i < 10_000; i++) {
          fs.writeFileSync(path.join(manyDir, `f${i}`), "")
        }
        const manyAtBound = linkSkillsCli(["--dir", many, "--yes"], skillsRoot)
        const manyLinked = linkedTo(many, "many", "nish")
        fs.writeFileSync(path.join(manyDir, "f10000"), "")
        const manyOver = linkSkillsCli(["--dir", many, "--yes"], skillsRoot)
        check(
          "--yes links a skill of 10,000 entries and refuses one of 10,001, naming why",
          manyAtBound.status === 0 &&
            manyLinked &&
            manyOver.status === 0 &&
            lstatOf(path.join(many, ".claude", "skills", "many")) === null &&
            manyOver.stdout.includes("- too large to read whole"),
          manyAtBound.stdout + manyOver.stdout + manyOver.stderr
        )

        // A skill of exactly MAX_BYTES of files is read whole; one byte more is too large.
        const big = project([["nish", {}, ["big"]]])
        const bigDir = path.join(big, "node_modules", "nish", "skills", "big")
        const bigFill = path.join(bigDir, "fill.bin")
        const bigSkillMd = fs.statSync(path.join(bigDir, "SKILL.md")).size
        fs.writeFileSync(bigFill, "")
        fs.truncateSync(bigFill, 64 * 1024 * 1024 - bigSkillMd)
        const bigAtBound = linkSkillsCli(["--dir", big, "--yes"], skillsRoot)
        const bigLinked = linkedTo(big, "big", "nish")
        fs.truncateSync(bigFill, 64 * 1024 * 1024 - bigSkillMd + 1)
        const bigOver = linkSkillsCli(["--dir", big, "--yes"], skillsRoot)
        fs.rmSync(bigFill)
        check(
          "--yes links a skill of 64 MiB of files and refuses one a byte larger, naming why",
          bigAtBound.status === 0 &&
            bigLinked &&
            bigOver.status === 0 &&
            lstatOf(path.join(big, ".claude", "skills", "big")) === null &&
            bigOver.stdout.includes("- too large to read whole"),
          bigAtBound.stdout + bigOver.stdout + bigOver.stderr
        )

        // A skill deeper than the walk reads is a grant, not a tree it hashes whole.
        const deep = project([["nish", {}, ["deep"]]])
        const deepDir = path.join(deep, "node_modules", "nish", "skills", "deep", ...Array(40).fill("d"))
        fs.mkdirSync(deepDir, { recursive: true })
        fs.writeFileSync(path.join(deepDir, "hidden.md"), "x\n")
        const deepRun = linkSkillsCli(["--dir", deep, "--yes"], skillsRoot)
        check(
          "--yes links no skill nested deeper than the walk reads, and names why",
          deepRun.status === 0 &&
            lstatOf(path.join(deep, ".claude", "skills", "deep")) === null &&
            deepRun.stdout.includes("- too large to read whole"),
          deepRun.stdout + deepRun.stderr
        )

        // A link whose target names the skill by its real path, as a pnpm store does,
        // is the same skill as the path through node_modules/nish: kept, not rewritten.
        const stored = project([nishPkg])
        const storedModules = path.join(stored, "node_modules")
        fs.mkdirSync(path.join(storedModules, ".store"))
        fs.renameSync(path.join(storedModules, "nish"), path.join(storedModules, ".store", "nish"))
        fs.symlinkSync(path.join(".store", "nish"), path.join(storedModules, "nish"))
        await review(stored, { yes: true, write: doNothing })
        const storedEntry = path.join(stored, ".claude", "skills", "writing-nish")
        fs.unlinkSync(storedEntry)
        fs.symlinkSync(
          path.join("..", "..", "node_modules", ".store", "nish", "skills", "writing-nish"),
          storedEntry
        )
        const storedRun = await review(stored, { yes: true, write: doNothing })
        check(
          "a link naming an accepted skill by its real path is kept, not rewritten",
          storedRun.result !== null &&
            storedRun.result.kept.includes("writing-nish") &&
            storedRun.result.linked.length === 0 &&
            fs.readlinkSync(storedEntry).includes(".store"),
          JSON.stringify(storedRun.result)
        )

        // clean replaces one character of each invisible class it names, and keeps printable text.
        const invisible = [
          "\ue000",
          "\u0378",
          "\u2028",
          "\u034f",
          "\u3164",
          "\u{e0100}",
          "\u180b",
          "\u180f",
          "\u17b4",
        ]
        const cleaned = invisible.map((char) => clean(`a${char}b`))
        check(
          "clean replaces a private-use, unassigned, line-separator, grapheme-joiner, Hangul-filler, variation-selector and Khmer-vowel character, and keeps the rest",
          cleaned.every((t) => t === "a?b") && clean("caf\u00e9 \u65e5\u672c") === "caf\u00e9 \u65e5\u672c",
          cleaned.map((t) => JSON.stringify(t)).join(" ")
        )

        // A link planted at the record's temporary name is never written through.
        const planted = project([nishPkg])
        const plantedSkills = path.join(planted, ".claude", "skills")
        fs.mkdirSync(plantedSkills, { recursive: true })
        const plantTarget = path.join(skillsRoot, `plant-target-${fixtures}`)
        fs.writeFileSync(plantTarget, "untouched\n")
        fs.symlinkSync(plantTarget, path.join(plantedSkills, `.nish-skills.json.${process.pid}.tmp`))
        await review(planted, { yes: true, write: doNothing })
        const plantedRecord = lstatOf(path.join(plantedSkills, ".nish-skills.json"))
        check(
          "a link planted at the record's temporary name leaves its target untouched, and the record is still written",
          fs.readFileSync(plantTarget, "utf8") === "untouched\n" &&
            plantedRecord?.isFile() === true &&
            linkedTo(planted, "writing-nish", "nish"),
          tree(planted).join("\n")
        )

        // A directory at the record's temporary name, which rmSync cannot remove, is left
        // alone, and the record is still written under another name.
        const dirAtTemp = project([nishPkg])
        const dirAtTempSkills = path.join(dirAtTemp, ".claude", "skills")
        const tempDir = path.join(dirAtTempSkills, `.nish-skills.json.${process.pid}.tmp`)
        fs.mkdirSync(tempDir, { recursive: true })
        fs.writeFileSync(path.join(tempDir, "keep.txt"), "kept\n")
        let dirAtTempError = null
        try {
          await review(dirAtTemp, { yes: true, write: doNothing })
        } catch (err) {
          dirAtTempError = err
        }
        check(
          "a directory at the record's temporary name is left untouched, and the record is still written",
          dirAtTempError === null &&
            fs.readFileSync(path.join(tempDir, "keep.txt"), "utf8") === "kept\n" &&
            lstatOf(path.join(dirAtTempSkills, ".nish-skills.json"))?.isFile() === true &&
            fs.readdirSync(dirAtTempSkills).filter((n) => n.endsWith(".tmp")).length === 1,
          `${dirAtTempError}\n${tree(dirAtTemp).join("\n")}`
        )

        // A record that cannot be renamed into place, here because a directory holds
        // its name, fails the run and leaves no temporary file behind.
        const dirAtRecord = project([nishPkg])
        const dirAtRecordSkills = path.join(dirAtRecord, ".claude", "skills")
        fs.mkdirSync(path.join(dirAtRecordSkills, ".nish-skills.json", "inner"), { recursive: true })
        let dirAtRecordError = null
        try {
          await review(dirAtRecord, { yes: true, write: doNothing })
        } catch (err) {
          dirAtRecordError = err
        }
        check(
          "a record write whose rename fails throws and leaves no temporary file",
          dirAtRecordError !== null &&
            lstatOf(path.join(dirAtRecordSkills, ".nish-skills.json", "inner"))?.isDirectory() === true &&
            fs.readdirSync(dirAtRecordSkills).filter((n) => n.endsWith(".tmp")).length === 0,
          `${dirAtRecordError}\n${tree(dirAtRecord).join("\n")}`
        )

        // Nish's own skill grants nothing, so --yes links it: an edit to its
        // frontmatter that made it a grant would turn this red.
        const ownSkill = project([
          [
            "nish",
            { ".": { types: "./runtime/nish.d.ts" } },
            [
              [
                "writing-nish",
                fs.readFileSync(path.join(root, "skills", "writing-nish", "SKILL.md"), "utf8"),
              ],
            ],
          ],
        ])
        const ownRun = linkSkillsCli(["--dir", ownSkill, "--yes"], skillsRoot)
        check(
          "--yes links nish's own skills/writing-nish, which grants nothing",
          ownRun.status === 0 &&
            fs.readdirSync(path.join(root, "skills", "writing-nish")).join() === "SKILL.md" &&
            linkedTo(ownSkill, "writing-nish", "nish"),
          ownRun.stdout + ownRun.stderr
        )

        // A FIFO inside a skill is a grant: --yes refuses it, and the run does not hang on it.
        const fifoAt = project([["nish", {}, ["fifo"]]])
        const fifoMade = spawnSync("sh", ["-c", "mkfifo pipe"], {
          cwd: path.join(fifoAt, "node_modules", "nish", "skills", "fifo"),
          encoding: "utf8",
        })
        const fifoRun = linkSkillsCli(["--dir", fifoAt, "--yes"], skillsRoot)
        check(
          "--yes links no skill holding a FIFO",
          fifoMade.status === 0 &&
            fifoRun.status === 0 &&
            lstatOf(path.join(fifoAt, ".claude", "skills", "fifo")) === null,
          `${fifoMade.stderr}${fifoRun.stdout}${fifoRun.stderr}`
        )

        // An entry the run cannot read is a grant too. Root reads through mode 0, so only
        // an unprivileged run can see it.
        if (process.getuid?.() === 0) {
          skip("--yes and an unreadable entry in a skill: running as root, which reads through mode 0")
        } else {
          const lockedAt = project([["nish", {}, ["locked"]]])
          const lockedFile = path.join(lockedAt, "node_modules", "nish", "skills", "locked", "secret.txt")
          fs.writeFileSync(lockedFile, "x\n")
          fs.chmodSync(lockedFile, 0o000)
          const lockedRun = linkSkillsCli(["--dir", lockedAt, "--yes"], skillsRoot)
          fs.chmodSync(lockedFile, 0o644)
          check(
            "--yes links no skill holding an entry it cannot read",
            lockedRun.status === 0 && lstatOf(path.join(lockedAt, ".claude", "skills", "locked")) === null,
            lockedRun.stdout + lockedRun.stderr
          )
        }

        // A package.json that is a FIFO is no package, and the run does not hang reading it.
        const fifoPkg = project([nishPkg, ["fifo-lib", { ".": { nish: "./f.ts" } }, ["fifo-lib"]]])
        const fifoPkgDir = path.join(fifoPkg, "node_modules", "fifo-lib")
        fs.rmSync(path.join(fifoPkgDir, "package.json"))
        const fifoPkgMade = spawnSync("sh", ["-c", "mkfifo package.json"], {
          cwd: fifoPkgDir,
          encoding: "utf8",
        })
        const fifoPkgRun = spawnSync(process.execPath, [skillsBin, "--dir", fifoPkg, "--yes"], {
          encoding: "utf8",
          timeout: 30000,
        })
        check(
          "a package whose package.json is a FIFO is no Nish package, and the run finishes",
          fifoPkgMade.status === 0 &&
            fifoPkgRun.status === 0 &&
            linkedTo(fifoPkg, "writing-nish", "nish") &&
            lstatOf(path.join(fifoPkg, ".claude", "skills", "fifo-lib")) === null,
          `${fifoPkgMade.stderr}${fifoPkgRun.error ?? ""}${fifoPkgRun.stdout}${fifoPkgRun.stderr}`
        )

        // An unknown name is a usage error, and nothing is written.
        const unknownAt = project([nishPkg])
        const unknown = linkSkillsCli(["--dir", unknownAt, "writing-nish", "no-such-skill"], skillsRoot)
        check(
          "nish-skills naming a skill no package ships exits 2 and creates no .claude",
          unknown.status === 2 && lstatOf(path.join(unknownAt, ".claude")) === null,
          unknown.stdout + unknown.stderr
        )

        // The record: written beside the links, read back, and only trusted when it parses.
        const recorded = project([nishPkg])
        linkSkillsCli(["--dir", recorded, "--yes"], skillsRoot)
        const recordFile = path.join(recorded, ".claude", "skills", ".nish-skills.json")
        let record = null
        try {
          record = JSON.parse(fs.readFileSync(recordFile, "utf8"))
        } catch {
          // Checked below.
        }
        check(
          "the record names the accepted skill, its package and a sha256 hash",
          record?.version === 1 &&
            record.skills?.["writing-nish"]?.package === "nish" &&
            /^sha256-[0-9a-f]{64}$/.test(record.skills["writing-nish"].hash ?? ""),
          JSON.stringify(record)
        )
        fs.writeFileSync(recordFile, "{ not json")
        const malformed = linkSkillsCli(["--dir", recorded], skillsRoot)
        check(
          "a malformed record accepts nothing: the next run that does not ask unlinks the skill",
          malformed.status === 0 &&
            lstatOf(path.join(recorded, ".claude", "skills", "writing-nish")) === null,
          tree(recorded).join("\n") + malformed.stdout + malformed.stderr
        )

        // What the project owns: a real directory, a link pointing elsewhere, a dangling one.
        const b = project([nishPkg, libPkg])
        const outside = fs.mkdtempSync(path.join(skillsRoot, "outside-"))
        const userSkills = path.join(b, ".claude", "skills")
        fs.mkdirSync(path.join(userSkills, "writing-nish"), { recursive: true })
        fs.writeFileSync(path.join(userSkills, "writing-nish", "SKILL.md"), "mine\n")
        fs.symlinkSync(outside, path.join(userSkills, "lib-skill"))
        const gone = path.join(skillsRoot, "no-such-dir")
        fs.symlinkSync(gone, path.join(userSkills, "dangling"))
        const userRun = linkSkillsCli(["--dir", b, "--yes"], skillsRoot)
        check(
          "nish-skills leaves the project's own entries alone: a real directory, a link outside node_modules, a dangling one",
          userRun.status === 0 &&
            lstatOf(path.join(userSkills, "writing-nish")).isDirectory() &&
            fs.readFileSync(path.join(userSkills, "writing-nish", "SKILL.md"), "utf8") === "mine\n" &&
            fs.readlinkSync(path.join(userSkills, "lib-skill")) === outside &&
            fs.readlinkSync(path.join(userSkills, "dangling")) === gone &&
            fs.readdirSync(outside).length === 0,
          tree(b).join("\n") + userRun.stdout + userRun.stderr
        )

        // `.claude` itself a link: nothing is written, through it or beside it.
        const c = project([nishPkg])
        const elsewhere = fs.mkdtempSync(path.join(skillsRoot, "elsewhere-"))
        fs.symlinkSync(elsewhere, path.join(c, ".claude"))
        const linkedClaude = linkSkillsCli(["--dir", c, "--yes"], skillsRoot)
        check(
          "when .claude is a link, nish-skills writes nothing and still exits 0",
          linkedClaude.status === 0 &&
            fs.readdirSync(elsewhere).length === 0 &&
            lstatOf(path.join(c, ".claude")).isSymbolicLink(),
          linkedClaude.stdout + linkedClaude.stderr
        )

        // The win32 shape, a link to the absolute path, is the linker's own too.
        const d = project([nishPkg])
        const silent = { yes: true, write: doNothing, platform: "win32" }
        await review(d, silent)
        const junction = path.join(d, ".claude", "skills", "writing-nish")
        const junctionTarget = lstatOf(junction)?.isSymbolicLink() ? fs.readlinkSync(junction) : ""
        const kept = (await review(d, silent)).result
        fs.rmSync(path.join(d, "node_modules", "nish"), { recursive: true })
        await review(d, silent)
        check(
          "the win32 shape links the absolute path, keeps it on a second run, and prunes it when the package goes",
          path.isAbsolute(junctionTarget) &&
            junctionTarget === path.join(d, "node_modules", "nish", "skills", "writing-nish") &&
            kept?.kept.includes("writing-nish") === true &&
            lstatOf(junction) === null,
          `${junctionTarget} ${JSON.stringify(kept)}`
        )
        // The linker links nothing it was not handed, whatever is installed.
        const unasked = project([nishPkg, libPkg])
        linkSkills(unasked)
        check(
          "linkSkills given no accepted skills creates no .claude",
          lstatOf(path.join(unasked, ".claude")) === null,
          tree(unasked).join("\n")
        )

        // Postinstall imports the linker, so the linker keeps postinstall's promise too
        // (tests/fetch-seed.js holds postinstall.mjs itself to it).
        check(
          "scripts/link-skills.mjs, which postinstall imports, fetches nothing and spawns nothing",
          !/from "node:(child_process|http|https|net|tls|dgram)"|\bfetch\(|\bimport\(/.test(
            fs.readFileSync(path.join(root, "scripts", "link-skills.mjs"), "utf8")
          ),
          "link-skills.mjs reaches for the network, a process or a dynamic import"
        )
        check(
          "scripts/postinstall.mjs never calls the linker: an install links no skill",
          !/\blinkSkills\b|\breview\s*\(|\{[^}]*\breview\b[^}]*\}\s*from/.test(
            fs.readFileSync(path.join(root, "scripts", "postinstall.mjs"), "utf8")
          ),
          "postinstall.mjs names linkSkills or review"
        )

        // The command's surface.
        const help = linkSkillsCli(["--help"], skillsRoot)
        check(
          "nish-skills --help exits 0 with the usage on stdout",
          help.status === 0 && help.stdout.length > 0,
          help.stderr
        )
        const helpFirst = linkSkillsCli(["--bogus", "--help"], skillsRoot)
        check(
          "nish-skills --help after an unknown option still exits 0 with the usage on stdout",
          helpFirst.status === 0 && helpFirst.stdout.length > 0,
          helpFirst.stderr
        )
        const bogus = linkSkillsCli(["--bogus"], skillsRoot)
        check("nish-skills with an unknown flag exits 2", bogus.status === 2, bogus.stdout + bogus.stderr)
        const bareDir = linkSkillsCli(["--dir"], skillsRoot)
        check(
          "nish-skills --dir with no directory exits 2",
          bareDir.status === 2,
          bareDir.stdout + bareDir.stderr
        )
        const nowhere = fs.mkdtempSync(path.join(os.tmpdir(), "nish-skills-noproject-"))
        let above = nowhere
        while (path.dirname(above) !== above && !fs.existsSync(path.join(above, "package.json"))) {
          above = path.dirname(above)
        }
        if (fs.existsSync(path.join(above, "package.json"))) {
          skip(`nish-skills with no project: ${above} holds a package.json above the temporary directory`)
        } else {
          const none = linkSkillsCli([], nowhere)
          check(
            "nish-skills with no package.json above the cwd exits 2",
            none.status === 2,
            none.stdout + none.stderr
          )
        }
        fs.rmSync(nowhere, { recursive: true, force: true })

        // Postinstall, from an installed copy: it links nothing, points at the command behind
        // every guard, and never fails the install.
        const installedNish = (dir) => {
          const at = path.join(dir, "node_modules", "nish")
          fs.rmSync(at, { recursive: true, force: true })
          fs.mkdirSync(path.join(at, "scripts"), { recursive: true })
          fs.mkdirSync(path.join(at, "bin"))
          for (const f of [
            "package.json",
            "scripts/postinstall.mjs",
            "scripts/link-skills.mjs",
            "bin/nish-skills.js",
          ]) {
            fs.copyFileSync(path.join(root, f), path.join(at, f))
          }
          fs.cpSync(path.join(root, "skills"), path.join(at, "skills"), { recursive: true })
          return at
        }
        const postinstall = (at, extra) => {
          const env = { ...process.env, ...extra }
          for (const k of ["INIT_CWD", "npm_config_global", "NISH_NO_SKILLS"]) {
            if (!(k in extra)) {
              delete env[k]
            }
          }
          return spawnSync(process.execPath, [path.join(at, "scripts", "postinstall.mjs")], {
            cwd: at,
            encoding: "utf8",
            env,
          })
        }
        /** How many lines of a postinstall's stdout point at `npx nish-skills`. */
        const hints = (r) => r.stdout.split("\n").filter((line) => line.includes("npx nish-skills")).length
        // A Nish library shipping a skill is installed too: postinstall links it no more than nish's own.
        const e = project([libPkg])
        const eNish = installedNish(e)
        const installed = postinstall(eNish, { INIT_CWD: e })
        check(
          "postinstall in a project's node_modules/nish, beside a Nish library with a skill, exits 0, creates no .claude, and points at nish-skills once",
          installed.status === 0 && lstatOf(path.join(e, ".claude")) === null && hints(installed) === 1,
          installed.stdout + installed.stderr
        )
        const w = project([libPkg])
        const member = path.join(w, "packages", "member")
        fs.mkdirSync(member, { recursive: true })
        fs.writeFileSync(path.join(member, "package.json"), "{}\n")
        const wNish = installedNish(w)
        const hoisted = postinstall(wNish, { INIT_CWD: member })
        check(
          "postinstall run from a workspace member, nish hoisted beside a Nish library with a skill, creates no .claude in either",
          hoisted.status === 0 &&
            lstatOf(path.join(w, ".claude")) === null &&
            lstatOf(path.join(member, ".claude")) === null,
          hoisted.stdout + hoisted.stderr
        )
        // The command keeps postinstall's rule: from the member, the root this copy is installed in.
        const fromMember = spawnSync(process.execPath, [path.join(wNish, "bin", "nish-skills.js"), "--yes"], {
          cwd: member,
          encoding: "utf8",
        })
        check(
          "an installed nish-skills --yes run from a workspace member links at the root nish is installed in",
          fromMember.status === 0 &&
            linkedTo(w, "writing-nish", "nish") &&
            lstatOf(path.join(member, ".claude")) === null,
          fromMember.stdout + fromMember.stderr
        )
        const stranger = project([])
        for (const [what, extra] of [
          [
            "a global install (npm_config_global=true)",
            { INIT_CWD: e, ...snakeKeys({ npmConfigGlobal: "true" }) },
          ],
          ["NISH_NO_SKILLS=1", { INIT_CWD: e, NISH_NO_SKILLS: "1" }],
          ["INIT_CWD naming a project this copy is not installed in (npx's cache)", { INIT_CWD: stranger }],
          ["no INIT_CWD", {}],
        ]) {
          const r = postinstall(eNish, extra)
          check(
            `postinstall under ${what} exits 0, writes no .claude anywhere, and does not point at nish-skills`,
            r.status === 0 &&
              lstatOf(path.join(e, ".claude")) === null &&
              lstatOf(path.join(stranger, ".claude")) === null &&
              hints(r) === 0,
            r.stdout + r.stderr
          )
        }
        // Root writes through 0555, so only an unprivileged run can see a write refused.
        if (process.getuid?.() === 0) {
          skip("a read-only .claude/skills: running as root, which writes through mode 0555")
        } else {
          readOnly = path.join(e, ".claude", "skills")
          fs.mkdirSync(readOnly, { recursive: true })
          fs.chmodSync(readOnly, 0o555)
          const refusedCli = linkSkillsCli(["--dir", e, "--yes"], skillsRoot)
          const empty = fs.readdirSync(readOnly).length === 0
          fs.chmodSync(readOnly, 0o755)
          // The same run once the directory is writable links, so the refusal above was the write's.
          const writable = linkSkillsCli(["--dir", e, "--yes"], skillsRoot)
          check(
            "nish-skills against a read-only .claude/skills exits 1 and writes nothing; once writable, it links",
            refusedCli.status === 1 && empty && writable.status === 0 && linkedTo(e, "writing-nish", "nish"),
            refusedCli.stdout + refusedCli.stderr + writable.stdout + writable.stderr
          )
        }
      } finally {
        if (readOnly !== null) {
          fs.chmodSync(readOnly, 0o755)
        }
        fs.rmSync(skillsRoot, { recursive: true, force: true })
      }
    }

    // ---- WP12: the release train's version bump ------------------------------------------
    // `release-pr.yml` bumps four files in one `node -e` script: package.json's version,
    // package-lock.json's two copies of it, VERSION in src/driver/branding.ts, and the docs
    // site's docs/site/break/version.mjs. Nothing ran it. It is a
    // workflow step, so it executes exactly once per merge to main, in a place where a
    // failure stops the release train rather than a pull request -- and the person who finds
    // out is whoever wanted to cut a release.
    //
    // It broke on the commit that added the optionalDependencies half, and for a reason no
    // amount of reading the diff would have caught: the script lives inside `node -e '...'`,
    // and a comment in it said "release's binaries". That apostrophe closed the shell string
    // and handed node a truncated program, so the step died with `Unexpected end of input`
    // after changelog-gen had already written changelog/<version>.json. The YAML was valid,
    // the JavaScript was valid, and the shell quoting was not.
    //
    // So the step is RUN here, against copies, the way `.github/seed-matrix.sh` and
    // `.github/seed-due.sh` are run rather than read. Extracted from the workflow rather
    // than restated, because a second copy of the bump would agree with the first until one
    // of them was edited -- which is the whole failure this block exists for.
    if (selects("release-pr", "release-lock", "wp12")) {
      const workflow = fs.readFileSync(path.join(root, ".github", "workflows", "release-pr.yml"), "utf8")
      const open = workflow.indexOf("node -e '")
      const close = workflow.indexOf('\' "$next"', open)
      check("release-pr: the version-bump step is where this expects it", open >= 0 && close > open)
      if (open >= 0 && close > open) {
        // The block as the shell receives it: the workflow indents it, and the indentation
        // is inside the quoted string, so it is stripped the same way YAML does.
        const raw = workflow.slice(open, close + '\' "$next"'.length)
        const bump = raw
          .split("\n")
          .map((line) => (line.startsWith("          ") ? line.slice(10) : line))
          .join("\n")
        const work = path.join(buildDir, "release-pr-bump")
        fs.rmSync(work, { recursive: true, force: true })
        fs.mkdirSync(path.join(work, "src", "driver"), { recursive: true })
        for (const f of ["package.json", "package-lock.json"]) {
          fs.copyFileSync(path.join(root, f), path.join(work, f))
        }
        fs.copyFileSync(
          path.join(root, "src", "driver/branding.ts"),
          path.join(work, "src", "driver/branding.ts")
        )
        const served = path.join("docs", "site", "break")
        fs.cpSync(path.join(root, served), path.join(work, served), { recursive: true })
        // Named by its directory, so that a repository that was not made is a failure here and
        // never a commit in the one this suite runs from.
        const git = (...args) =>
          spawnSync(
            "git",
            [
              `--git-dir=${path.join(work, ".git")}`,
              `--work-tree=${work}`,
              ...["-c", "user.name=t", "-c", "user.email=t@example.com", "-c", "commit.gpgsign=false"],
              ...args,
            ],
            { cwd: work, encoding: "utf8" }
          )
        // The files a Release PR changes, as its step stages them, on a branch of their own.
        const staged = /^ +git add (.*)$/m.exec(workflow)?.[1].split(" ") ?? []
        fs.mkdirSync(path.join(work, "changelog"))
        fs.writeFileSync(path.join(work, "changelog", "0.0.0.json"), "{}\n")
        fs.writeFileSync(path.join(work, "CHANGELOG.md"), "# Changelog\n")
        const based =
          git("init", "-q", "-b", "main").status === 0 &&
          git("add", "-A").status === 0 &&
          git("commit", "-qm", "base").status === 0 &&
          git("checkout", "-qb", "release/next").status === 0
        const next = "9.9.9"
        const ran = spawnSync("bash", ["-c", `set -e\nnext=${next}\n${bump}\n`], {
          cwd: work,
          encoding: "utf8",
        })
        check(
          "release-pr: the version-bump step runs (a quote in a comment truncates it, and did)",
          ran.status === 0,
          ran.stderr
        )
        if (ran.status === 0) {
          const bumped = JSON.parse(fs.readFileSync(path.join(work, "package.json"), "utf8"))
          const lock = JSON.parse(fs.readFileSync(path.join(work, "package-lock.json"), "utf8"))
          check(
            "release-pr: the bump moves package.json and both of package-lock.json's versions",
            bumped.version === next && lock.version === next && lock.packages?.[""]?.version === next,
            `package.json ${bumped.version}, lock ${lock.version}, lock.packages[""] ${lock.packages?.[""]?.version}`
          )
          // The bumped lockfile still agrees with the bumped package.json, read from the
          // two files alone, which is the check ci.yml's `lint` job holds the Release PR
          // to. It used to be skipped there: the bump pinned platform packages the
          // lockfile could not describe until they were published. Nothing is pinned in
          // the repository now (scripts/pin-platform-packages.mjs), so a release commit
          // has to pass it like any other.
          const ls = spawnSync(
            process.platform === "win32" ? "npm.cmd" : "npm",
            ["ls", "--package-lock-only", "--all"],
            { cwd: work, encoding: "utf8" }
          )
          check(
            "release-pr: the bumped package-lock.json agrees with the bumped package.json",
            ls.status === 0,
            ls.stdout + ls.stderr
          )
          const branding = fs.readFileSync(path.join(work, "src", "driver/branding.ts"), "utf8")
          check(
            "release-pr: the bump moves VERSION in src/driver/branding.ts, which tests/run.js pins",
            new RegExp(`VERSION: string = "${next}"`).test(branding),
            (branding.match(/VERSION: string = "[^"]*"/) ?? ["not found"])[0]
          )
          const page = fs.readFileSync(path.join(work, served, "version.mjs"), "utf8")
          check(
            "release-pr: the bump moves the version the docs site's terminal answers with",
            page.includes(`export const version = "${next}"\n`),
            page
          )

          // The workflow's own lines, from the `git add` to the end of its guard.
          const stage = /^ +git add [\s\S]*?^ +fi$/m.exec(workflow)?.[0] ?? "exit 9"
          const staging = () =>
            spawnSync("bash", ["-e", "-c", stage], {
              cwd: work,
              encoding: "utf8",
              env: { ...process.env, GIT_DIR: path.join(work, ".git"), GIT_WORK_TREE: work },
            })
          const added = staging()
          check(
            "release-pr: the step stages every file the bump changed, by name",
            based && added.status === 0 && staged.length > 0 && !staged.includes("-A"),
            `git add ${staged.join(" ")}: exit ${added.status}\n${added.stdout}${added.stderr}`
          )
          const refused = []
          for (const [name, text] of [
            [path.join(served, "shell.mjs"), "a rebuild\n"],
            ["generated.txt", "a new file\n"],
          ]) {
            const file = path.join(work, name)
            const before = fs.existsSync(file) ? fs.readFileSync(file) : null
            fs.writeFileSync(file, text)
            const attempt = staging()
            if (
              attempt.status === 1 &&
              attempt.stdout.includes("::error") &&
              attempt.stdout.includes(path.basename(name))
            ) {
              refused.push(name)
            }
            if (before === null) {
              fs.rmSync(file)
            } else {
              fs.writeFileSync(file, before)
            }
          }
          check(
            "release-pr: the step fails when the release changed or added any other file",
            refused.length === 2,
            `refused only: ${refused.join(", ") || "nothing"}`
          )

          // An approved Release PR stays at one commit while main moves on, so it may write
          // nothing that a merge to main writes too. The train used to rebuild
          // docs/site/break/ with the version in it, and every merge that moved `nish --help`
          // or the game then conflicted with the release. Here such a merge rewrites every
          // file a rebuild can move, and the release still merges.
          const hashed = JSON.parse(fs.readFileSync(path.join(work, served, "manifest.json"), "utf8"))
          const rebuilt = [...Object.keys(hashed.outputs), "manifest.json"]
          const released = git("commit", "-qam", "release").status === 0 && git("checkout", "-q", "main")
          for (const name of rebuilt) {
            fs.writeFileSync(path.join(work, served, name), "another build\n")
          }
          const moved = git("commit", "-qam", "a rebuild on main")
          const merged = git("merge", "-q", "--no-edit", "release/next")
          check(
            "release-pr: a rebuild of docs/site/break on main merges with a locked Release PR",
            released?.status === 0 && moved.status === 0 && rebuilt.length > 5 && merged.status === 0,
            merged.stdout + merged.stderr
          )
        }
      }
      // The staged names are what keeps a release from conflicting, so a change that adds
      // one adds it here too, having asked whether another pull request writes that file.
      const commit = workflow.indexOf('git commit -m "$title"')
      const stages = [...workflow.matchAll(/^ +git add (.*)$/gm)].map((m) => m[1])
      check(
        "release-pr: the train commits only the files no other pull request writes, and refuses any other change",
        stages.length === 1 &&
          stages[0] ===
            "CHANGELOG.md changelog package.json package-lock.json src/driver/branding.ts docs/site/break/version.mjs" &&
          commit > workflow.indexOf('if [ -n "$stray" ]; then') &&
          workflow.indexOf('if [ -n "$stray" ]; then') > workflow.indexOf("git add ") &&
          !/^\s*(?:run: )?node examples\/\S+build\.mjs/m.test(workflow),
        stages.join("\n")
      )

      // The lock is read before the train builds anything and again right before
      // it pushes, and every step that rewrites the branch waits on the first.
      const ifs = [...workflow.slice(workflow.indexOf("# ---- path 2:")).matchAll(/^ {8}if: (.*)$/gm)].map(
        (m) => m[1]
      )
      const push = workflow.indexOf('git push --force origin "$branch"')
      const reread = workflow.lastIndexOf("node scripts/release-lock.mjs state", push)
      check(
        "release-pr: every step that rewrites the Release PR runs only while it is unlocked, and the lock is read again before the push",
        ifs.length === 3 &&
          ifs
            .slice(0, 2)
            .every((c) => c === "steps.path.outputs.mode == 'pr' && steps.lock.outputs.locked == 'false'") &&
          ifs[2] === "${{ !cancelled() && steps.push.outputs.sha != '' }}" &&
          reread > commit &&
          /^\s*echo "sha=[^\n]*\n(?:\s*#[^\n]*\n)*\s*undone=0\n\s*node scripts\/release-lock\.mjs undo \|\| undone=\$\?\n/m.test(
            workflow.slice(push)
          ) &&
          / {10}exit "\$undone"\n\n/.test(workflow.slice(push)) &&
          workflow.slice(reread, push).includes("exit 0") &&
          !/gh workflow run (?!release(?:-pr)?\.yml)/.test(workflow),
        `ifs: ${ifs.join("\n")}\ncommit at ${commit}, lock read at ${reread}, push at ${push}`
      )

      // The tag step, run as the workflow gives it to the shell: main has moved
      // past the commit the Release PR tested, and the tag goes on that commit.
      const tagStep =
        /- name: Tag the release\n[\s\S]*? {8}run: \|\n([\s\S]*?)\n\n {6}\S/.exec(workflow)?.[1] ?? ""
      const tagScript = tagStep.replace(/^ {10}/gm, "")
      const tagDir = path.join(buildDir, "release-pr-tag")
      fs.rmSync(tagDir, { recursive: true, force: true })
      fs.mkdirSync(path.join(tagDir, "bin"), { recursive: true })
      fs.writeFileSync(path.join(tagDir, "bin", "gh"), '#!/bin/sh\necho "$*" >> "$GH_LOG"\necho 1\n', {
        mode: 0o755,
      })
      const tagEnv = {
        ...process.env,
        PATH: `${path.join(tagDir, "bin")}${path.delimiter}${process.env.PATH}`,
        GH_LOG: path.join(tagDir, "gh.log"),
        GIT_AUTHOR_NAME: "T",
        GIT_AUTHOR_EMAIL: "t@example.com",
        GIT_COMMITTER_NAME: "T",
        GIT_COMMITTER_EMAIL: "t@example.com",
      }
      const setUp = spawnSync(
        "bash",
        [
          "-euc",
          `git init -q --bare origin.git
        git init -q -b main work && cd work
        git remote add origin ../origin.git
        echo '{"version":"0.1.0"}' > package.json && git add -A && git commit -qm base
        git checkout -qb release/next
        echo '{"version":"0.2.0"}' > package.json && git commit -qam "chore(release): 0.2.0"
        git push -q origin HEAD:refs/pull/7/head && git rev-parse HEAD
        git checkout -q main && git commit -q --allow-empty -m "fix: merged while locked"
        echo '{"version":"0.2.0"}' > package.json && git commit -qam "chore(release): 0.2.0 (#7)"
        git rev-parse HEAD~1`,
        ],
        { cwd: tagDir, encoding: "utf8", env: tagEnv }
      )
      const [testedSha = "", otherSha = ""] = setUp.stdout.trim().split("\n")
      const runTag = (sha) =>
        spawnSync("bash", ["-euo", "pipefail", "-c", tagScript], {
          cwd: path.join(tagDir, "work"),
          encoding: "utf8",
          env: { ...tagEnv, VERSION: "0.2.0", PR_NUMBER: "7", TESTED_SHA: sha },
        })
      const originTag = () =>
        spawnSync("git", ["rev-parse", "-q", "--verify", "refs/tags/v0.2.0^{commit}"], {
          cwd: path.join(tagDir, "origin.git"),
          encoding: "utf8",
        }).stdout.trim()
      const wrongVersion = runTag(otherSha)
      const afterWrong = originTag()
      // GitHub can refuse the tag (a workflow edited on main during the lock):
      // the job says how to push it by hand and starts nothing.
      const hook = path.join(tagDir, "origin.git", "hooks", "pre-receive")
      fs.mkdirSync(path.dirname(hook), { recursive: true })
      fs.writeFileSync(hook, "#!/bin/sh\nexit 1\n", { mode: 0o755 })
      const refusedTag = runTag(testedSha)
      const startedByRefusal = fs.existsSync(tagEnv.GH_LOG)
      fs.rmSync(hook)
      spawnSync("git", ["tag", "-d", "v0.2.0"], { cwd: path.join(tagDir, "work") })
      const tagged = runTag(testedSha)
      const dispatched = fs.existsSync(tagEnv.GH_LOG) ? fs.readFileSync(tagEnv.GH_LOG, "utf8") : ""
      check(
        "release-pr: the tag goes on the commit the Release PR tested, not on main, a commit of another version is refused, a refused push says how to finish, and what merged since gets its Release PR",
        setUp.status === 0 &&
          wrongVersion.status === 1 &&
          afterWrong === "" &&
          tagged.status === 0 &&
          testedSha !== "" &&
          originTag() === testedSha &&
          refusedTag.status === 1 &&
          refusedTag.stdout.includes(
            `git tag -a v0.2.0 -m 'nish 0.2.0' ${testedSha} && git push origin v0.2.0`
          ) &&
          !startedByRefusal &&
          dispatched.includes("workflow run release.yml --ref v0.2.0\n") &&
          dispatched.includes("workflow run release-pr.yml --ref main\n"),
        `${setUp.stderr}\nrefused: ${wrongVersion.status} ${wrongVersion.stdout}${wrongVersion.stderr}\ntagged ${originTag()} for ${testedSha}: ${tagged.stdout}${tagged.stderr}\n${dispatched}`
      )

      // scripts/release-lock.mjs against a fake GitHub that holds one Release PR.
      const repo = "amritk/nish"
      const bot = "github-actions[bot]"
      const LOCK = releaseLock.LOCK_LABEL
      const [oldHead, newHead, oldBase] = ["a".repeat(40), "b".repeat(40), "e".repeat(40)]
      const contents = (value) => ({ content: Buffer.from(JSON.stringify(value)).toString("base64") })
      const fakeGithub = ({
        locked = false,
        head = oldHead,
        base = oldBase,
        runs: runList = [],
        closed: closedBy = "",
        on = doNothing,
      } = {}) => {
        const gh = { head, labels: locked ? [LOCK] : [], calls: [], comments: 0 }
        const pull = () => ({
          number: 7,
          state: "open",
          head: { sha: gh.head },
          labels: gh.labels.map((name) => ({ name })),
          ...snakeKeys({ mergedAt: null }),
        })
        const answer = (method, route, body) => {
          gh.calls.push(`${method} ${route.replace(`/repos/${repo}`, "")}`)
          on(gh, method, route)
          if (route.endsWith("/labels") && method === "POST") {
            gh.labels = [...new Set([...gh.labels, ...body.labels])]
          } else if (route.includes("/labels/")) {
            gh.labels = gh.labels.filter((l) => l !== decodeURIComponent(route.split("/labels/")[1]))
          } else if (route.includes("/comments")) {
            gh.comments += 1
          } else if (route.includes("/contents/package.json?")) {
            return contents({ version: "0.2.0" })
          } else if (route.includes("/contents/changelog/0.2.0.json?")) {
            return contents({ range: { to: oldBase.slice(0, 9) } })
          } else if (route.includes("/compare/main...")) {
            return snakeKeys({ mergeBaseCommit: { sha: base } })
          } else if (route.includes("/pulls?state=closed")) {
            return [{ ...pull(), ...snakeKeys({ mergedAt: "2026-01-01", mergeCommitSha: closedBy }) }]
          } else if (route.includes("/pulls?")) {
            return [pull()]
          } else if (route.includes("/pulls/")) {
            return pull()
          } else if (route.includes("/actions/runs?")) {
            return snakeKeys({ workflowRuns: runList })
          }
          return null
        }
        // Asynchronous, so that what `on` throws is a rejection, as a failed request is.
        gh.api = async (...request) => await answer(...request)
        gh.deletedRuns = () => gh.calls.flatMap((c) => /^DELETE \/actions\/runs\/(\d+)$/.exec(c)?.[1] ?? [])
        gh.dispatched = () =>
          gh.calls.flatMap((c) => /^POST \/actions\/workflows\/(.*)\/dispatches$/.exec(c)?.[1] ?? [])
        return gh
      }
      const lockAt = (gh) =>
        releaseLock.lock(gh.api, { repo, number: 7, head: oldHead, actor: "someone" }).then(
          () => "",
          (err) => err.message
        )
      const synchronize = {
        action: "synchronize",
        sender: bot,
        triggeringActor: "someone",
        label: "",
        locked: false,
      }
      const decisions = {
        "an approved run": [synchronize, "lock"],
        "a held run a workflow restarted": [{ ...synchronize, triggeringActor: bot }, "ignore"],
        "a run whose starter is unknown": [{ ...synchronize, triggeringActor: "" }, "ignore"],
        "a person's push, unlocked": [{ ...synchronize, sender: "someone" }, "ignore"],
        "a person's push, locked": [{ ...synchronize, sender: "someone", locked: true }, "lock"],
        "the label added by hand": [
          { ...synchronize, action: "labeled", sender: "someone", label: LOCK, locked: true },
          "lock",
        ],
        "the label added and taken off before this ran": [
          { ...synchronize, action: "labeled", sender: "someone", label: LOCK },
          "ignore",
        ],
        "the label removed by hand": [
          { ...synchronize, action: "unlabeled", sender: "someone", label: LOCK },
          "unlock",
        ],
        "the label moved by a workflow": [{ ...synchronize, action: "unlabeled", label: LOCK }, "ignore"],
        "another label": [
          { ...synchronize, action: "labeled", sender: "someone", label: "human merge", locked: true },
          "ignore",
        ],
      }
      const misread = Object.entries(decisions)
        .filter(([, [trigger, want]]) => releaseLock.decide(trigger) !== want)
        .map(([what]) => what)
      check(
        "release-lock: an approval or the label by hand locks, a person's push only re-tests a locked PR, and nothing a workflow does locks or unlocks",
        misread.length === 0,
        misread.join(", ")
      )

      const approved = fakeGithub()
      const relocked = fakeGithub({ locked: true })
      const [approvedErr, relockedErr] = [await lockAt(approved), await lockAt(relocked)]
      check(
        "release-lock: a lock labels the PR, says so once, and starts CI, the title check and interop on release/next",
        approvedErr === "" &&
          relockedErr === "" &&
          approved.labels.includes(LOCK) &&
          approved.comments === 1 &&
          relocked.comments === 0 &&
          [approved, relocked].every((gh) => gh.dispatched().join() === "ci.yml,pr-title.yml,interop.yml"),
        `${approvedErr}${relockedErr}\n${approved.calls.join("\n")}`
      )

      const stale = fakeGithub({ head: newHead })
      // "Update branch", merged or rebased: the branch no longer starts where
      // its notes were written.
      const updated = fakeGithub({ base: newHead })
      const updatedLocked = fakeGithub({ base: newHead, locked: true })
      // The train's push lands between the label and the read after it.
      const raced = fakeGithub({
        on: (gh, method, route) => {
          gh.head = method === "POST" && route.endsWith("/labels") ? newHead : gh.head
        },
      })
      const refusals = [
        await lockAt(stale),
        await lockAt(updated),
        await lockAt(updatedLocked),
        await lockAt(raced),
      ]
      check(
        "release-lock: a replaced head, a branch updated from main and a push during the lock are refused, start nothing and add no label",
        refusals.every((message) => message !== "") &&
          [stale, updated, raced].every((gh) => gh.labels.length === 0) &&
          [stale, updated, updatedLocked, raced].every((gh) => gh.dispatched().length === 0),
        JSON.stringify({ refusals, raced: raced.calls })
      )

      const down = fakeGithub({
        on: (_gh, _method, route) => {
          if (route.includes("/ci.yml/")) {
            throw new Error("502")
          }
        },
      })
      const downErr = await lockAt(down)
      check(
        "release-lock: a check that could not be started fails the job, after the others were tried and with the lock kept",
        downErr.includes("ci.yml (502)") && down.labels.includes(LOCK) && down.dispatched().length === 3,
        `${downErr}\n${down.calls.join("\n")}`
      )

      const [lockedPr, unlockedPr] = [fakeGithub({ locked: true }), fakeGithub()]
      const states = [
        await releaseLock.findReleasePr(lockedPr.api, repo),
        await releaseLock.findReleasePr(unlockedPr.api, repo),
      ]
      const undone = [
        await releaseLock.undoRacedLock(lockedPr.api, repo),
        await releaseLock.undoRacedLock(unlockedPr.api, repo),
      ]
      check(
        "release-lock: the train reads the lock off the open Release PR, and takes off one that raced its push",
        states[0]?.locked === true &&
          states[1]?.locked === false &&
          lockedPr.calls[0] === "GET /pulls?state=open&base=main&head=amritk%3Arelease%2Fnext" &&
          undone.join() === "true,false" &&
          lockedPr.labels.length === 0,
        JSON.stringify({ states, undone, calls: lockedPr.calls })
      )

      const held = (id, file, sha, from = repo) => ({
        id,
        path: `.github/workflows/${file}`,
        ...snakeKeys({ headSha: sha, headRepository: snakeKeys({ fullName: from }) }),
      })
      const runs = [
        held(1, "release-lock.yml", newHead),
        held(2, "release-lock.yml", oldHead),
        held(3, "ci.yml", newHead),
        held(4, "pr-title.yml", newHead),
        held(5, "ci.yml", newHead, "someone/nish"),
      ]
      const deletedBy = async (unwanted) => {
        const gh = fakeGithub({ runs })
        await releaseLock.sweep(gh.api, repo, unwanted, new Set())
        return gh.deletedRuns().join()
      }
      const afterPush = await deletedBy(releaseLock.allButTheButton(newHead))
      const afterLock = await deletedBy(releaseLock.allAt(oldHead))
      check(
        "release-lock: after a push only the approve button at the new head keeps waiting, after a lock nothing at the locked commit does and a newer one's button stays, and a fork's run is left alone",
        afterPush === "2,3,4" && afterLock === "2",
        `after a push: ${afterPush}; after a lock: ${afterLock}`
      )

      const closed = [
        {
          number: 8,
          ...snakeKeys({ mergedAt: null, mergeCommitSha: "c".repeat(40) }),
          head: { sha: newHead },
        },
        {
          number: 7,
          ...snakeKeys({ mergedAt: "2026-01-01", mergeCommitSha: "c".repeat(40) }),
          head: { sha: oldHead },
        },
      ]
      const found = await releaseLock.releaseCommit(async () => closed, repo, "c".repeat(40))
      const missing = await releaseLock
        .releaseCommit(async () => closed, repo, "d".repeat(40))
        .catch((e) => e.message)
      check(
        "release-lock: the commit to tag is the head of the pull request whose merge added the notes, and no such pull request is an error",
        found.number === 7 && found.head === oldHead && String(missing).includes("no tested commit to tag"),
        JSON.stringify({ found, missing })
      )

      // The workflow end of it: held for approval because it is a `pull_request`
      // run, started by both label events, and only for this repository's PR.
      const lockYml = fs.readFileSync(path.join(root, ".github", "workflows", "release-lock.yml"), "utf8")
      check(
        "release-lock.yml: runs on the Release PR's pushes and label changes, for this repository's release/next only",
        /^on:\n {2}pull_request:\n {4}types: \[opened, synchronize, reopened, labeled, unlabeled\]\n/m.test(
          lockYml
        ) &&
          lockYml.includes(
            "    if: github.event.pull_request.state == 'open' && github.head_ref == 'release/next' && github.event.pull_request.head.repo.full_name == github.repository\n"
          ) &&
          /^ {10}TRIGGERING_ACTOR: \$\{\{ github\.triggering_actor \}\}$/m.test(lockYml) &&
          /^ {8}run: node scripts\/release-lock\.mjs event$/m.test(lockYml),
        lockYml
      )

      // The commands the workflows run, end to end: each step's own command and
      // env names, against a server that answers for GitHub. A name the workflow
      // does not set is an error in the script, so a rename on one side fails.
      const served = { state: null, calls: [] }
      const server = http.createServer(async (req, res) => {
        let text = ""
        for await (const chunk of req) {
          text += chunk
        }
        const answer = await served.state.api(req.method, req.url, text === "" ? undefined : JSON.parse(text))
        res.end(answer === null ? "" : JSON.stringify(answer))
      })
      await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve))
      const cliOut = path.join(buildDir, "release-lock-output")
      const cli = async (yml, command, values, gh, cwd = root) => {
        served.state = gh
        fs.writeFileSync(cliOut, "")
        const step =
          yml.split(/\n {6}- /).find((s) => s.includes(`node scripts/release-lock.mjs ${command}`)) ?? ""
        const names = [...step.matchAll(/^ {10}([A-Z_]+): /gm)].map((m) => m[1])
        const env = { ...process.env, GITHUB_REPOSITORY: repo, GITHUB_OUTPUT: cliOut, SWEEP_INTERVAL_MS: "1" }
        env.GITHUB_API_URL = `http://127.0.0.1:${server.address().port}`
        for (const name of ["GH_TOKEN", "NO_PROXY", "no_proxy", ...Object.keys(values)]) {
          delete env[name]
        }
        Object.assign(env, { NO_PROXY: "127.0.0.1", ...snakeKeys({ noProxy: "127.0.0.1" }) })
        for (const name of names) {
          env[name] = name === "GH_TOKEN" ? "t" : (values[name] ?? "")
        }
        const child = spawn(process.execPath, [path.join(root, "scripts", "release-lock.mjs"), command], {
          cwd,
          env,
          timeout: 30000,
        })
        let log = ""
        child.stdout.on("data", (d) => (log += d))
        child.stderr.on("data", (d) => (log += d))
        const status = await new Promise((resolve) => child.on("close", resolve))
        return { status, log, output: fs.readFileSync(cliOut, "utf8") }
      }
      const event = {
        PR_NUMBER: "7",
        HEAD_SHA: oldHead,
        EVENT_ACTION: "synchronize",
        EVENT_SENDER: bot,
        TRIGGERING_ACTOR: "someone",
        LABEL_NAME: "",
      }
      const label = { EVENT_ACTION: "unlabeled", EVENT_SENDER: "someone", LABEL_NAME: LOCK }
      // `commit` asks git which commit added the notes: a repository of its own,
      // since CI's checkout is one commit deep.
      const notesRepo = path.join(tagDir, "notes")
      const notesMade = spawnSync(
        "bash",
        [
          "-euc",
          `git init -q notes && cd notes && mkdir changelog
        echo 1 > changelog/0.2.0.json && git add -A && git commit -qm "chore(release): 0.2.0 (#7)" && git rev-parse HEAD
        echo 2 > changelog/0.2.0.json && git commit -qam "docs: reword a note"`,
        ],
        { cwd: tagDir, encoding: "utf8", env: tagEnv, timeout: 30000 }
      )
      const cliRuns = {
        approve: [fakeGithub({ runs }), "event", event],
        unlock: [fakeGithub(), "event", { ...event, ...label }],
        stale: [fakeGithub({ head: newHead }), "event", event],
        locked: [fakeGithub({ locked: true }), "state", {}],
        unlocked: [fakeGithub(), "state", {}],
        swept: [fakeGithub({ runs }), "sweep", { PUSHED_SHA: newHead }],
        undone: [fakeGithub({ locked: true }), "undo", {}],
        commit: [fakeGithub({ closed: notesMade.stdout.trim() }), "commit", { VERSION: "0.2.0" }, notesRepo],
      }
      const ran = {}
      for (const [what, [gh, command, values, cwd]] of Object.entries(cliRuns)) {
        ran[what] = await cli(command === "event" ? lockYml : workflow, command, values, gh, cwd)
      }
      await new Promise((resolve) => server.close(resolve))
      const deletedIn = (what) => cliRuns[what][0].deletedRuns()
      check(
        "release-lock: each command, run with its workflow step's env, locks, unlocks, refuses, reads the lock, undoes it, sweeps and names the commit",
        ran.approve.status === 0 &&
          cliRuns.approve[0].labels.includes(LOCK) &&
          cliRuns.approve[0].dispatched().join() === "ci.yml,pr-title.yml,interop.yml" &&
          [...new Set(deletedIn("approve"))].join() === "2" &&
          ran.unlock.status === 0 &&
          cliRuns.unlock[0].dispatched().join() === "release-pr.yml" &&
          ran.stale.status === 1 &&
          ran.locked.output === "locked=true\n" &&
          ran.unlocked.output === "locked=false\n" &&
          ran.swept.status === 0 &&
          [...new Set(deletedIn("swept"))].join() === "2,3,4" &&
          ran.undone.status === 0 &&
          cliRuns.undone[0].labels.length === 0 &&
          ran.commit.status === 0 &&
          ran.commit.output === `number=7\nsha=${oldHead}\n`,
        JSON.stringify(ran, null, 1)
      )
    }

    // ---- The seed fetch -------------------------------------------------------------------
    // `scripts/fetch-seed.sh` is how a fresh clone, the session hook and CI get the
    // released compiler every stage1 here is built with. `tests/fetch-seed.js` drives
    // it against a stand-in installer -- which arguments reach `install.sh`, when it
    // is not called at all, what is refused -- with no network and nothing touched in
    // the real `build/seed/`, so it runs in every `npm test`, a degraded one included.
    if (!only || "fetch-seed".includes(only) || "seed".includes(only)) {
      const fetched = spawnSync("node", [path.join(root, "tests", "fetch-seed.js")], {
        cwd: root,
        encoding: "utf8",
      })
      const fetchSummary = fetched.stdout.trim().split("\n").pop() ?? ""
      check(
        `scripts/fetch-seed.sh passes its own checks (${fetchSummary})`,
        fetched.status === 0 && /^fetch-seed: \d+ passed, 0 failed/.test(fetchSummary),
        `${fetched.stdout}${fetched.stderr}`
      )
    }

    // ---- WP19: the seed-target contract --------------------------------------------------
    // `.github/seed-targets.json` is the one place a seed asset is spelled. release.yml
    // attaches `nish-<version>-<asset>.tar.gz` and builds its `binaries` matrix from that
    // file; ci.yml's `seeds` job looks for exactly that name before it gives a platform a
    // `bootstrap` row. Neither workflow states a platform, because a contract written down
    // twice is two strings that agree until one of them is edited.
    //
    // Four things can rot in that file without breaking a build -- a `triple` the compiler
    // cannot target, an `asset` that has stopped being that triple's short spelling, a
    // `host` that is not the machine the triple names, and a `runner` label GitHub has
    // retired -- and one thing can rot in the jobs it feeds, which is worse: reporting
    // success for a freeze it did not check, or red for a state in which nothing is wrong.
    // §A5 of wp19-stage0-retirement.md is what the first of those costs, and all of them
    // have now happened here, which is why `.github/seed-matrix.sh` and
    // `.github/seed-due.sh` are *run* below rather than read.
    if (!only || "seed-targets".includes(only) || "wp19".includes(only)) {
      const seedTargets = JSON.parse(fs.readFileSync(path.join(root, ".github", "seed-targets.json"), "utf8"))
      /**
       * The triple the compiler under test writes for `--target <spec>`, or null when
       * it refuses the spelling. Asked of the compiler rather than read out of
       * `src/codegen/target.ts`, so an alias it resolves counts as the canonical triple it
       * resolves to and nothing else does.
       */
      const resolveTarget = (spec) => {
        const out = path.join(buildDir, "seed-target-probe.ll")
        const r = spawnNish([path.join(root, "examples", "add.ts"), "--target", spec, "-o", out], {
          cwd: root,
          encoding: "utf8",
        })
        const triple =
          r.status === 0 ? /^target triple = "([^"]+)"$/m.exec(fs.readFileSync(out, "utf8")) : null
        return triple === null ? null : { triple: triple[1] }
      }
      const rows = seedTargets.targets
      const pkgVersion = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8")).version
      const dueAt = (v) => rows.filter((t) => notAfter(t.attachedSince, v))
      const due = dueAt(pkgVersion)

      // ---- install.sh, the other way in ---------------------------------------------------
      // `curl | sh` has to name a release asset, and a release asset is spelled in
      // seed-targets.json and nowhere else. The script cannot read that file -- it runs on a
      // machine that has none of this repository -- so it derives the asset from `uname`,
      // and the derivation is checked here against every row rather than trusted.
      //
      // The script is *run* for this, the way seed-matrix.sh and seed-due.sh are: sourced
      // with NISH_INSTALL_SOURCE_ONLY=1, which returns before the install and leaves the one
      // function behind. A copy of the mapping written out in JavaScript here would be a
      // third spelling of the thing this check exists to stop there being two of.
      //
      // `uname -m` is why it is a mapping and not a concatenation: Linux on 64-bit ARM says
      // `aarch64` and macOS on the same silicon says `arm64`, and the triple this project
      // targets calls both `aarch64`. A row whose `host` stopped deriving its `asset` would
      // hand a user the wrong tarball, or a 404, with nothing between them and it.
      {
        const installSh = path.join(root, "install.sh")
        const askScript = (unameS, unameM) =>
          spawnSync(
            "sh",
            [
              "-c",
              `NISH_INSTALL_SOURCE_ONLY=1 . "$1"; nish_asset "$2" "$3" || true`,
              "sh",
              installSh,
              unameS,
              unameM,
            ],
            { encoding: "utf8" }
          )
        check(
          "install.sh: the script is valid POSIX sh",
          spawnSync("sh", ["-n", installSh], { encoding: "utf8" }).status === 0
        )
        const wrong = []
        for (const row of rows) {
          // `host` is `uname -s`-`uname -m` on that platform, which is exactly the pair the
          // script reads, so the row is the input and the row is the expectation.
          const dash = row.host.indexOf("-")
          const answer = askScript(row.host.slice(0, dash), row.host.slice(dash + 1)).stdout.trim()
          if (answer !== row.asset) {
            wrong.push(`${row.host} -> ${JSON.stringify(answer)}, but the file says ${row.asset}`)
          }
        }
        check(
          `install.sh: every row's host derives that row's asset (${rows.length}: ${rows.map((t) => t.host).join(", ")})`,
          wrong.length === 0,
          wrong.join("\n")
        )
        // macOS on Intel reports `x86_64` and some Linux userlands report `amd64` for the
        // same machine; both have to land on the same row, and neither is a platform of its
        // own.
        check(
          "install.sh: amd64 is the same row as x86_64",
          askScript("Linux", "amd64").stdout.trim() === "x86_64-linux",
          `Linux/amd64 derived ${JSON.stringify(askScript("Linux", "amd64").stdout.trim())}`
        )
        // The wrapper, and the defect it exists for. Unpacking a release tarball onto `$PATH`
        // used not to be an install: invoked as `$PATH` found it, argv[0] is a bare `nish`
        // with no directory in it, the compiler resolved `./..` for scripts/build.sh and
        // runtime/, and every `--link` failed against whatever the working directory
        // happened to be -- while `--version` and `-o` kept working (wp19 §5a item 4).
        //
        // **The compiler handles that spelling itself as of 2026-09-20**: a bare argv[0] is
        // looked up on `$PATH`, which is where the shell found it, and the check below drives
        // the real compiler that way end to end. So this wrapper is no longer what makes a
        // tarball-on-PATH install work.
        //
        // **And the symlink spelling as of 2026-09-21**: the real path of whatever `argv[0]`
        // named is a candidate for the package root as well, so `node_modules/.bin/nish ->
        // ../<pkg>/bin/nish` and an admin's `ln -s /opt/nish/bin/nish /usr/local/bin/nish`
        // both reach the package they point into. The checks below drive a real compiler
        // through both link spellings.
        //
        // So the wrapper sidesteps nothing the compiler cannot now do, and it stays for two
        // reasons that do not depend on the defect. `install.sh` installs a RELEASED
        // compiler, and every release up to and including 0.5.0 predates the fix, so the
        // script has to keep working for a binary that has it wrong -- which is a property of
        // what it downloads rather than of this tree. And an `exec` of an absolute path is
        // what makes the command the compiler itself rather than a launcher in front of it,
        // measured at 3.2 ms against node's 94 ms (docs/wp12-release.md, "What the launcher
        // costs").
        //
        // Driven with a stub binary rather than a downloaded one, so this needs no network
        // and can say exactly what argv[0] arrived as -- which is the thing that was wrong.
        // The compiler itself, driven the way `$PATH` drives it, end to end. The check above
        // is about `install.sh`'s wrapper; this one is about the defect, and it is the only
        // place a bare `nish` reaches a REAL compiler -- everything else in the suite invokes
        // one by a path, which is precisely why nothing noticed for four releases (§A7: "the
        // harness happens to invoke the spelling that agrees").
        //
        // An install is staged rather than assumed: `bin/nish` beside `scripts/`, `runtime/`
        // and `std/` is the layout release.yml builds, so what runs here is the shape a user
        // unpacks. It is driven from a third directory, so neither the checkout nor the
        // staged directory can be what makes it work, and the program imports `nish/text` --
        // a specifier resolved against the package root, so it fails if argv[0] was resolved
        // wrongly even when `scripts/build.sh` was found some other way.
        {
          const inst = path.join(buildDir, "argv0-path-install")
          fs.rmSync(inst, { recursive: true, force: true })
          fs.mkdirSync(path.join(inst, "bin"), { recursive: true })
          fs.mkdirSync(path.join(inst, "scripts"), { recursive: true })
          fs.copyFileSync(NISH, path.join(inst, "bin", "nish"))
          fs.chmodSync(path.join(inst, "bin", "nish"), 0o755)
          fs.copyFileSync(path.join(root, "scripts", "build.sh"), path.join(inst, "scripts", "build.sh"))
          fs.cpSync(path.join(root, "runtime"), path.join(inst, "runtime"), { recursive: true })
          fs.cpSync(path.join(root, "std"), path.join(inst, "std"), { recursive: true })

          const work = path.join(buildDir, "argv0-path-work")
          fs.rmSync(work, { recursive: true, force: true })
          fs.mkdirSync(work, { recursive: true })
          fs.writeFileSync(
            path.join(work, "prog.ts"),
            // biome-ignore lint/suspicious/noTemplateCurlyInString: Nish source text; the template is the program's
            'import { trim } from "nish/text";\n\nexport const main = (): i32 => {\n  write(`[${trim("  padded  ")}]\\n`);\n  return 0;\n};\n'
          )
          const onPath = (args) =>
            // `trim` reaches a std/ panic site, so the program builds relaxed.
            spawnSync("nish", withAllowPanics(NISH, args), {
              cwd: work,
              encoding: "utf8",
              env: { ...process.env, PATH: `${path.join(inst, "bin")}${path.delimiter}${process.env.PATH}` },
            })

          const linked = onPath(["prog.ts", "--link", "prog"])
          check(
            "a bare `nish` on PATH links: argv[0] with no directory is looked up on PATH",
            linked.status === 0,
            `exit ${linked.status}\n${linked.stdout}${linked.stderr}`
          )
          if (linked.status === 0) {
            const ran = spawnSync(path.join(work, "prog"), [], { cwd: work, encoding: "utf8" })
            check(
              "a bare `nish` on PATH resolves nish/<module> against the package, not the cwd",
              ran.status === 0 && ran.stdout.trim() === "[padded]",
              `exit ${ran.status}, stdout ${JSON.stringify(ran.stdout)}`
            )
          }

          // WP19 §A7's third bullet: the same program, the same install, three spellings of
          // `argv[0]`, and one `; ModuleID` for the standard-library module.
          //
          // `packageRoot()` is `<dirname(argv[0])>/..`, so the three spellings answer three
          // different roots -- and a package module used to be *named* by the path the
          // compiler found it at, which made a program's IR a fact about the install rather
          // than about the program. It is named by its package-relative specifier now, on
          // both sides. The bare name is the one that matters most and reads the least: it
          // is what `$PATH` hands a compiler, and before this it wrote the install's whole
          // path into the header of a module the user never named.
          //
          // The comparison is between the three spellings rather than against one string
          // that could be rewritten to whatever the compiler happens to say, and the
          // expectation is spelled as well, so a change that made all three agree on the
          // wrong answer still fails.
          {
            const spellings = [
              ["absolute", path.join(inst, "bin", "nish"), undefined],
              ["relative", path.join("..", "argv0-path-install", "bin", "nish"), undefined],
              [
                "bare, found on PATH",
                "nish",
                `${path.join(inst, "bin")}${path.delimiter}${process.env.PATH}`,
              ],
            ]
            const headers = spellings.map(([label, cmd, Path]) => {
              const out = path.join(work, `out-${label.split(",")[0]}`)
              fs.rmSync(out, { recursive: true, force: true })
              // `trim` reaches a std/ panic site, so the program builds relaxed.
              const r = spawnSync(cmd, withAllowPanics(NISH, ["prog.ts", "-o", `${out}${path.sep}`]), {
                cwd: work,
                encoding: "utf8",
                env: Path === undefined ? process.env : { ...process.env, PATH: Path },
              })
              const ll = path.join(out, "text.ll")
              return {
                label,
                header:
                  r.status === 0 && fs.existsSync(ll)
                    ? fs.readFileSync(ll, "utf8").split("\n")[0]
                    : `exit ${r.status}: ${r.stderr}`,
              }
            })
            const want = "; ModuleID = 'std/text.ts'"
            check(
              "a nish/<module> is named package-relatively under every spelling of argv[0]",
              headers.every((h) => h.header === want),
              headers.map((h) => `${h.label}: ${h.header}`).join("\n")
            )
          }

          // And the diagnostic when there genuinely is no package: it has to name where it
          // looked, and `./..` is the answer that sent somebody looking in the wrong place.
          // A copy of the binary alone on PATH is that state.
          //
          // With a program that imports nothing, deliberately. `prog.ts` above would fail
          // on `nish/text` before `--link` was ever reached -- the standard library is
          // resolved against the same package root -- and this check is about the link
          // step's message, so it has to get there.
          fs.writeFileSync(
            path.join(work, "plain.ts"),
            'export const main = (): i32 => {\n  write("plain\\n");\n  return 0;\n};\n'
          )
          const lonely = path.join(buildDir, "argv0-path-lonely")
          fs.rmSync(lonely, { recursive: true, force: true })
          fs.mkdirSync(lonely, { recursive: true })
          fs.copyFileSync(NISH, path.join(lonely, "nish"))
          fs.chmodSync(path.join(lonely, "nish"), 0o755)
          // strict: a user's own first program, built the way a user builds it
          const orphan = spawnSync("nish", ["plain.ts", "--link", "p2"], {
            cwd: work,
            encoding: "utf8",
            env: { ...process.env, PATH: `${lonely}${path.delimiter}${process.env.PATH}` },
          })
          check(
            "a bare `nish` with no package around it names the directory it searched, not `./..`",
            orphan.status !== 0 && orphan.stderr.includes(`${lonely}/..`) && !orphan.stderr.includes("./.."),
            `exit ${orphan.status}\n${orphan.stdout}${orphan.stderr}`
          )

          // The other half of the same defect, and the compiler answers this one too as of
          // 2026-09-21: `argv[0]` naming a **symbolic link** to the compiler rather than the
          // compiler. npm writes exactly that shape
          // (`node_modules/.bin/nish -> ../nish/bin/nish`), and so does an admin's
          // `ln -s /opt/nish/bin/nish /usr/local/bin/nish`. Neither the parent of the link's
          // directory nor the `$PATH` lookup above finds the package, because a link is
          // itself a perfectly good path -- so the real path of whatever was invoked is a
          // candidate as well, through the `realpathSync` builtin 0.5.0 shipped (wp19 §5a
          // item 4; the call site waited a release for the rolling freeze).
          //
          // Both spellings are driven, because they failed for different reasons: an
          // absolute link never reached the `$PATH` code at all, and a bare name reached it
          // and found the link. Each program imports `nish/text`, which is the half of this
          // that is not about `--link`: `std/` is resolved against the same root, so a
          // wrongly-resolved one fails before the link with ``Module `nish/text` is not part
          // of the standard library``. Both link checks were watched failing with the fix
          // reverted out of `src/compile.ts` and stage1 rebuilt, and the released 0.5.0
          // compiler reproduces the same two failures by hand.
          const symlinkInstall = (dir, target) => {
            fs.rmSync(dir, { recursive: true, force: true })
            fs.mkdirSync(dir, { recursive: true })
            const link = path.join(dir, "nish")
            fs.symlinkSync(target, link)
            return link
          }
          const binary = path.join(inst, "bin", "nish")

          // An admin's link: absolute, and invoked by its own absolute path.
          const absLink = symlinkInstall(path.join(buildDir, "argv0-symlink-abs"), binary)
          // `trim` reaches a std/ panic site, so the program builds relaxed.
          const viaAbsLink = spawnSync(
            absLink,
            withAllowPanics(NISH, ["prog.ts", "--link", "prog-abs-link"]),
            {
              cwd: work,
              encoding: "utf8",
            }
          )
          check(
            "a symlink to the compiler links: the package is found through the link, not beside it",
            viaAbsLink.status === 0,
            `exit ${viaAbsLink.status}\n${viaAbsLink.stdout}${viaAbsLink.stderr}`
          )
          if (viaAbsLink.status === 0) {
            const ran = spawnSync(path.join(work, "prog-abs-link"), [], { cwd: work, encoding: "utf8" })
            check(
              "a symlink to the compiler resolves nish/<module> against the package the link points into",
              ran.status === 0 && ran.stdout.trim() === "[padded]",
              `exit ${ran.status}, stdout ${JSON.stringify(ran.stdout)}`
            )
          }

          // npm's shape: a RELATIVE link in a directory on `$PATH`, invoked by bare name, so
          // both fixes have to hold at once -- the lookup finds the link and the link is then
          // resolved.
          const binDir = path.join(buildDir, "argv0-symlink-bin")
          symlinkInstall(binDir, path.relative(binDir, binary))
          // `trim` reaches a std/ panic site, so the program builds relaxed.
          const viaBinLink = spawnSync(
            "nish",
            withAllowPanics(NISH, ["prog.ts", "--link", "prog-bin-link"]),
            {
              cwd: work,
              encoding: "utf8",
              env: { ...process.env, PATH: `${binDir}${path.delimiter}${process.env.PATH}` },
            }
          )
          check(
            "npm's `.bin` shape links: a relative symlink found on PATH by bare name",
            viaBinLink.status === 0,
            `exit ${viaBinLink.status}\n${viaBinLink.stdout}${viaBinLink.stderr}`
          )
          if (viaBinLink.status === 0) {
            const ran = spawnSync(path.join(work, "prog-bin-link"), [], { cwd: work, encoding: "utf8" })
            check(
              "npm's `.bin` shape resolves nish/<module> against the package, not `node_modules/`",
              ran.status === 0 && ran.stdout.trim() === "[padded]",
              `exit ${ran.status}, stdout ${JSON.stringify(ran.stdout)}`
            )
          }
        }

        // `realpathSync` against an actual symbolic link, which is the half
        // `tests/cases/io_realpath` cannot state: a resolved path is absolute, so it is
        // whatever machine this runs on, and a golden can only pin the shape. Here the
        // link and its target are both resolved and compared to each other, which is
        // machine-independent and is the property the builtin exists for.
        //
        // It is the builtin under the symlink half of wp19 §5a item 4 -- `argv[0]` reaching
        // the compiler through `node_modules/.bin/nish` or through an admin's
        // `ln -s /opt/nish/bin/nish /usr/local/bin/nish`. `packageRoot()` calls it as of
        // 0.6.0, one release after the builtin, which is what the rolling freeze costs; the
        // two `argv0-symlink-*` checks above are that call site driven end to end, and this
        // one is the builtin itself, which is what they would fail through.
        const rp = path.join(buildDir, "realpath-symlink")
        fs.rmSync(rp, { recursive: true, force: true })
        fs.mkdirSync(rp, { recursive: true })
        fs.writeFileSync(path.join(rp, "target.txt"), "x\n")
        fs.symlinkSync("target.txt", path.join(rp, "link.txt"))
        fs.mkdirSync(path.join(rp, "sub"), { recursive: true })
        fs.symlinkSync("..", path.join(rp, "sub", "up"))
        fs.writeFileSync(
          path.join(rp, "probe.ts"),
          [
            "export const main = (): i32 => {",
            '  const resolved = realpathSync("target.txt");',
            "  if (resolved.isErr()) {",
            // biome-ignore lint/suspicious/noTemplateCurlyInString: Nish source text; the template is the program's
            "    console.log(`target: err ${resolved.error}`);",
            "    return 1;",
            "  }",
            "  const target: string = resolved.value;",
            '  const link = realpathSync("link.txt");',
            // biome-ignore lint/suspicious/noTemplateCurlyInString: Nish source text; the template is the program's
            '  console.log(`same: ${link.isOk() && link.unwrapOr("") === target}`);',
            '  const viaDir = realpathSync("sub/up/target.txt");',
            // biome-ignore lint/suspicious/noTemplateCurlyInString: Nish source text; the template is the program's
            '  console.log(`viaDir: ${viaDir.isOk() && viaDir.unwrapOr("") === target}`);',
            '  const missing = realpathSync("absent-6b2f");',
            // biome-ignore lint/suspicious/noTemplateCurlyInString: Nish source text; the template is the program's
            '  console.log(`missing: ${missing.isErr() ? `err ${missing.error}` : "ok"}`);',
            "  return 0;",
            "};",
            "",
          ].join("\n")
        )
        const built = spawnNish(["probe.ts", "--link", "probe"], { cwd: rp, encoding: "utf8" })
        check(
          "realpathSync: a program using it compiles and links",
          built.status === 0,
          `${built.stdout}${built.stderr}`
        )
        if (built.status === 0) {
          const ran = spawnSync(path.join(rp, "probe"), [], { cwd: rp, encoding: "utf8" })
          check(
            "realpathSync: a symlink and its target resolve to one path, through a directory link too",
            ran.status === 0 && ran.stdout === "same: true\nviaDir: true\nmissing: err 2\n",
            `exit ${ran.status}, stdout ${JSON.stringify(ran.stdout)}`
          )
        }

        {
          const home = path.join(buildDir, "install-sh-wrapper")
          fs.rmSync(home, { recursive: true, force: true })
          fs.mkdirSync(path.join(home, "bin"), { recursive: true })
          const staged = path.join(home, "bin", "nish")
          fs.writeFileSync(staged, '#!/bin/sh\necho "argv0=$0"\necho "args=$*"\nexit 9\n')
          fs.chmodSync(staged, 0o755)
          const wrote = spawnSync(
            "sh",
            ["-c", `NISH_INSTALL_SOURCE_ONLY=1 . "$1"; nish_write_wrapper "$2"`, "sh", installSh, home],
            { encoding: "utf8" }
          )
          check("install.sh: nish_write_wrapper succeeds", wrote.status === 0, wrote.stdout + wrote.stderr)
          check(
            "install.sh: the binary moves to libexec/, so bin/nish can take the command name",
            fs.existsSync(path.join(home, "libexec", "nish")) &&
              fs.readFileSync(path.join(home, "bin", "nish"), "utf8").startsWith("#!/bin/sh"),
            "the wrapper did not replace the binary at bin/nish"
          )
          // Run it the way a user does: found on PATH, by bare name, from an unrelated
          // directory. Both halves matter -- a wrapper that worked only when invoked by path
          // would pass a weaker version of this and ship the bug.
          const viaPath = spawnSync(
            "sh",
            ["-c", 'cd / && PATH="$1:$PATH" nish one two', "sh", path.join(home, "bin")],
            {
              encoding: "utf8",
            }
          )
          const argv0 = (viaPath.stdout.match(/argv0=(.*)/) ?? [])[1] ?? ""
          check(
            "install.sh: a bare `nish` on PATH reaches the binary with an absolute argv[0]",
            viaPath.status === 9 && argv0 === path.join(home, "libexec", "nish"),
            `argv[0] was ${JSON.stringify(argv0)}; the compiler resolves its runtime from its dirname, ` +
              "so anything without a directory in it makes --link fail against $PWD"
          )
          check(
            "install.sh: the wrapper passes its arguments through",
            /args=one two/.test(viaPath.stdout),
            viaPath.stdout + viaPath.stderr
          )
          // Installing over an existing install has to replace the compiler, and the
          // failure mode is silent: the caller has just unpacked a fresh `bin/nish`, so a
          // guard that skipped the move when `libexec/nish` already existed would leave the
          // OLD compiler in place and point a NEW wrapper at it. `nish --version` then
          // answers the version you had before, and the only sign anything happened is that
          // the script said it was installing.
          fs.writeFileSync(staged, '#!/bin/sh\necho "second"\nexit 8\n')
          fs.chmodSync(staged, 0o755)
          const again = spawnSync(
            "sh",
            ["-c", `NISH_INSTALL_SOURCE_ONLY=1 . "$1"; nish_write_wrapper "$2"`, "sh", installSh, home],
            { encoding: "utf8" }
          )
          const upgraded = spawnSync(path.join(home, "bin", "nish"), [], { cwd: root, encoding: "utf8" })
          check(
            "install.sh: installing over an existing install replaces the compiler",
            again.status === 0 && upgraded.status === 8 && upgraded.stdout.trim() === "second",
            `the wrapper still runs the previous binary: exit ${upgraded.status}, ${JSON.stringify(upgraded.stdout)}`
          )
          // And the marker keeps a second call with no unpack in between from moving the
          // wrapper on top of the compiler, which would leave bin/nish execing itself.
          const noUnpack = spawnSync(
            "sh",
            ["-c", `NISH_INSTALL_SOURCE_ONLY=1 . "$1"; nish_write_wrapper "$2"`, "sh", installSh, home],
            { encoding: "utf8" }
          )
          const stillWorks = spawnSync(path.join(home, "bin", "nish"), [], { cwd: root, encoding: "utf8" })
          check(
            "install.sh: running the wrapper step twice over does not eat the compiler",
            noUnpack.status === 0 && stillWorks.status === 8,
            `exit ${stillWorks.status}, ${JSON.stringify(stillWorks.stdout + stillWorks.stderr)}`
          )
          // The compiler names the marker itself (`nish upgrade` looks for it in a
          // wrapper), and 0.40.1's aarch64 builds carry it as a literal string. A guard
          // that grepped the whole file took that compiler for the wrapper, skipped the
          // move and wrote the wrapper over it, so arm Linux and Apple silicon installed
          // nothing that ran. A fresh compiler that mentions the marker anywhere but the
          // wrapper's second line must still move.
          fs.writeFileSync(
            staged,
            '#!/bin/sh\n# a compiler, not a wrapper\necho "third"\nexit 7\n: Written by install.sh\n'
          )
          fs.chmodSync(staged, 0o755)
          const namesMarker = spawnSync(
            "sh",
            ["-c", `NISH_INSTALL_SOURCE_ONLY=1 . "$1"; nish_write_wrapper "$2"`, "sh", installSh, home],
            { encoding: "utf8" }
          )
          const third = spawnSync(path.join(home, "bin", "nish"), [], { cwd: root, encoding: "utf8" })
          check(
            "install.sh: a compiler whose text names the wrapper's marker still moves to libexec/",
            namesMarker.status === 0 && third.status === 7 && third.stdout.trim() === "third",
            `exit ${third.status}, ${JSON.stringify(third.stdout + third.stderr)}; ` +
              "the wrapper step took the compiler for its own wrapper and wrote over it"
          )
          // ...and the stale-wrapper checks below expect exit 8, so put that compiler back.
          fs.writeFileSync(staged, '#!/bin/sh\necho "second"\nexit 8\n')
          fs.chmodSync(staged, 0o755)
          const restored = spawnSync(
            "sh",
            ["-c", `NISH_INSTALL_SOURCE_ONLY=1 . "$1"; nish_write_wrapper "$2"`, "sh", installSh, home],
            { encoding: "utf8" }
          )
          check(
            "install.sh: nish_write_wrapper succeeds again",
            restored.status === 0,
            restored.stdout + restored.stderr
          )
          // The wrapper holds an ABSOLUTE path, so it does not survive the directory
          // moving -- and the script stages the install in a temporary directory beside
          // the destination and renames it into place, which moves it every time. Writing
          // the wrapper only while staged produces an install whose `bin/nish` execs a
          // path that has already been deleted:
          //
          //     bin/nish: exec: /.../.nish-install.XXXX/stage/libexec/nish: not found
          //
          // so the script calls this again at the final path. The staged copy is still
          // what gets run for the version check, because that has to happen before the
          // old install is touched -- through `libexec/nish` directly rather than through
          // the wrapper, for this reason.
          const moved = path.join(buildDir, "install-sh-moved")
          fs.rmSync(moved, { recursive: true, force: true })
          fs.renameSync(home, moved)
          const stale = spawnSync(path.join(moved, "bin", "nish"), [], { encoding: "utf8" })
          check(
            "install.sh: a wrapper written before the directory moved is stale, which is why it is rewritten",
            stale.status !== 8,
            "the wrapper survived its directory being renamed, so this check no longer proves what it is for"
          )
          const rewritten = spawnSync(
            "sh",
            ["-c", `NISH_INSTALL_SOURCE_ONLY=1 . "$1"; nish_write_wrapper "$2"`, "sh", installSh, moved],
            { encoding: "utf8" }
          )
          const afterMove = spawnSync(path.join(moved, "bin", "nish"), [], { encoding: "utf8" })
          check(
            "install.sh: rewriting the wrapper at its final path makes the install work again",
            rewritten.status === 0 && afterMove.status === 8,
            `exit ${afterMove.status}, ${JSON.stringify(afterMove.stdout + afterMove.stderr)}`
          )

          // The command surface, which costs nothing to check and is what a person reads
          // when the install did not do what they meant. All three exit before any
          // network, so none of this needs a release to exist.
          // `--dir build/nish` has to become an absolute path before the wrapper bakes it
          // in, or the installed compiler runs only from the directory it was installed
          // from -- a worse version of the argv[0] defect the wrapper exists to work
          // around, and one a person is much more likely to hit, because `--dir` invites a
          // relative path.
          const abs = (arg, cwd) =>
            spawnSync(
              "sh",
              ["-c", `NISH_INSTALL_SOURCE_ONLY=1 . "$1"; nish_abspath "$2"`, "sh", installSh, arg],
              {
                cwd,
                encoding: "utf8",
              }
            ).stdout.trim()
          check(
            "install.sh: a relative --dir is made absolute before the wrapper records it",
            abs("some/where", root) === path.join(root, "some/where") &&
              abs("./here", root) === path.join(root, "here") &&
              abs("/already/absolute", root) === "/already/absolute",
            `got ${JSON.stringify([abs("some/where", root), abs("./here", root), abs("/already/absolute", root)])}`
          )
          const help = spawnSync("sh", [installSh, "--help"], { encoding: "utf8" })
          check(
            "install.sh: --help explains the options and exits 0",
            help.status === 0 && /--uninstall/.test(help.stdout) && /--dir/.test(help.stdout),
            `exit ${help.status}, ${JSON.stringify(help.stdout.slice(0, 200))}`
          )
          // An unknown option is refused rather than taken for a version. Silently
          // treating `--dry-run` as a release name would download nothing, find nothing,
          // and blame the release.
          const bogus = spawnSync("sh", [installSh, "--dry-run"], { encoding: "utf8" })
          check(
            "install.sh: an unknown option is refused, not read as a version",
            bogus.status !== 0 && /unknown option/.test(bogus.stderr),
            `exit ${bogus.status}, ${JSON.stringify(bogus.stderr)}`
          )
          const nothingThere = spawnSync(
            "sh",
            [installSh, "--uninstall", "--dir", path.join(buildDir, "install-sh-absent")],
            { encoding: "utf8" }
          )
          check(
            "install.sh: --uninstall on a directory with no install says so rather than removing something",
            nothingThere.status !== 0 && /nothing installed/.test(nothingThere.stderr),
            `exit ${nothingThere.status}, ${JSON.stringify(nothingThere.stderr)}`
          )
        }

        // A platform with no row gets nothing rather than a guess: the script turns an empty
        // answer into a message naming npm, which does work there. An invented asset name
        // would be a 404 the user has to interpret.
        const unsupported = ["FreeBSD x86_64", "Linux riscv64", "MINGW64_NT-10.0 x86_64"].filter(
          (pair) => askScript(...pair.split(" ")).stdout.trim() !== ""
        )
        check(
          "install.sh: a platform with no prebuilt binary derives no asset at all",
          unsupported.length === 0,
          unsupported.map((p) => `${p} derived an asset, and no release carries one`).join("\n")
        )
      }

      // Two versions to drive the scripts with, read out of the file rather than typed,
      // and each used BOTH as the tag and as the expected row count. Both halves matter:
      // a tag hardcoded as "v0.2.0" while the expectation counted `due` -- the targets due
      // at *package.json*'s version -- passed only while those two happened to agree, and
      // went red on the next version bump, which is the release this branch exists to
      // enable. The coupling is structural now: one version, used for the tag and for the
      // count, so bumping package.json cannot re-break it.
      //
      // `early` is the oldest attachedSince in the file, so exactly the targets sharing it
      // are due; `late` is past every attachedSince, so all of them are.
      const early = rows.map((t) => t.attachedSince).reduce((a, b) => (notAfter(a, b) ? a : b))
      const late = "9999.0.0"
      const dueEarly = dueAt(early)
      const dueLate = dueAt(late)
      const later = rows.find((t) => !notAfter(t.attachedSince, early))
      check(
        `seed targets: the file has a version where some but not all targets are due (${early}: ${dueEarly.map((t) => t.asset).join(", ")})`,
        dueEarly.length > 0 &&
          dueEarly.length < rows.length &&
          dueLate.length === rows.length &&
          later !== undefined
      )
      check("seed targets: the file lists targets", Array.isArray(rows) && rows.length > 0)

      // The canonical spelling, `x86_64-unknown-linux-gnu` rather than one of its aliases:
      // the asset name is derived from it below, and two spellings of one triple would
      // derive two names for one binary.
      const uncanonical = rows.filter((t) => resolveTarget(t.triple)?.triple !== t.triple)
      check(
        `seed targets: every triple is one the compiler writes as itself under --target (${rows.length}: ${rows.map((t) => t.asset).join(", ")})`,
        uncanonical.length === 0,
        uncanonical.map((t) => `${t.asset}: ${t.triple}`).join("\n")
      )

      // The asset name is the triple with the vendor and the ABI dropped, and that is the
      // whole of the rule: x86_64-unknown-linux-gnu -> x86_64-linux, aarch64-apple-darwin ->
      // aarch64-darwin. A derivation rather than a second list is what keeps the tarball
      // names and the compiler's targets one set of platforms instead of two -- two of the
      // four asset names were once written down as triples the compiler accepts, and
      // `aarch64-darwin` and `x86_64-darwin` are not spellings it has ever accepted.
      const derive = (triple) => {
        const part = triple.split("-")
        return `${part[0]}-${part[2]}`
      }
      const misnamed = rows.filter((t) => t.asset !== derive(t.triple))
      check(
        "seed targets: every asset name is its triple without the vendor or the ABI",
        misnamed.length === 0,
        misnamed.map((t) => `${t.asset} != ${derive(t.triple)} (from ${t.triple})`).join("\n")
      )

      // `host` is what `uname -s`-`uname -m` prints on that platform, and release.yml's
      // `binaries` job refuses to stamp the asset name into a tarball built on a machine
      // that prints something else. That guard is the last one standing between a mislabelled
      // asset and a user, so the row it compares against had better be derivable from the
      // triple rather than typed: `aarch64-apple-darwin` is `Darwin-arm64` and nothing else.
      const uname = (triple) => {
        const [arch, , osName] = triple.split("-")
        const sys = { linux: "Linux", darwin: "Darwin" }[osName]
        const machine = osName === "darwin" && arch === "aarch64" ? "arm64" : arch
        return sys ? `${sys}-${machine}` : undefined
      }
      const mishosted = rows.filter((t) => t.host !== uname(t.triple))
      check(
        "seed targets: every host is the `uname -s`-`uname -m` its triple names",
        mishosted.length === 0,
        mishosted.map((t) => `${t.asset}: ${t.host} != ${uname(t.triple)} (from ${t.triple})`).join("\n")
      )

      // A runner label GitHub has retired is a row that never runs: release.yml's matrix is
      // `runs-on: ${{ matrix.target.runner }}` and so is ci.yml's `bootstrap`, so the label
      // is executable configuration rather than documentation. This is a denylist and not a
      // whitelist because there is no authoritative list of live labels in this repository
      // and inventing one would fail on the day GitHub adds an image -- but a label known to
      // be gone is exactly the defect that shipped here: `macos-13` stood in this file after
      // GitHub retired the last Intel macOS image, so the day a release attached
      // `x86_64-darwin` its bootstrap row would have had nowhere to run.
      const retired = {
        "macos-11": "retired 2024; use macos-15-intel for x86_64 darwin",
        "macos-12": "retired 2024-12; use macos-15-intel for x86_64 darwin",
        "macos-13": "retired 2025-12, the last Intel image under that name; use macos-15-intel",
        "ubuntu-18.04": "retired 2023",
        "ubuntu-20.04": "retired 2025-04",
      }
      const dead = rows.filter((t) => retired[t.runner])
      check(
        `seed targets: no row names a retired runner label (${rows.map((t) => t.runner).join(", ")})`,
        dead.length === 0,
        dead.map((t) => `${t.asset}: ${t.runner} -- ${retired[t.runner]}`).join("\n")
      )

      // `attachedSince` is a version and not a boolean, and that is load-bearing rather than
      // cosmetic. A boolean says "release.yml builds this today", which is a statement about
      // the workflow; `seeds` reads it as "the last release carried this", which is a
      // statement about a past event. The two part company in exactly the commit that adds a
      // platform: flipping a boolean to true while teaching release.yml to build the asset
      // turns `seeds` red against the release that came before, and release.yml's `release`
      // job is `needs: ci` -- so the release that would carry the asset cannot be cut, and
      // the flag cannot be flipped until it is. A version dates the claim instead.
      const badSince = rows.filter(
        (t) => typeof t.attachedSince !== "string" || !/^\d+(\.\d+)*$/.test(t.attachedSince)
      )
      check(
        "seed targets: every attachedSince is a dotted-integer version, not a boolean",
        badSince.length === 0,
        badSince.map((t) => `${t.asset}: ${JSON.stringify(t.attachedSince)}`).join("\n")
      )
      check(
        `seed targets: at least one target is due at ${pkgVersion}, or nothing checks the rolling freeze at all (${due.map((t) => t.asset).join(", ") || "none"})`,
        due.length > 0
      )
      check(
        "seed targets: the file says why attachedSince is a version rather than a boolean",
        seedTargets.note.some((n) => n.includes("attachedSince")) &&
          seedTargets.note.some((n) => n.includes("deadlock"))
      )

      // release.yml reads the spelling; it must not also state it. The failure this guards
      // against is the ordinary one -- a name edited on one side of the contract -- and it
      // looks exactly like the lines that used to be there: a `case "$(uname -s)"` mapping
      // hosts to assets, a matrix listing four triples, and four paths on the `gh release
      // create` line. An asset name anywhere in that file is one of them coming back.
      //
      // Checked for every row and not only the due ones, because a release.yml that spells a
      // platform it does not yet build is the same defect one release early.
      //
      // Runner labels are deliberately NOT part of this: `ubuntu-latest` is what the
      // `targets` and `release` jobs themselves run on, so the label legitimately appears
      // and forbidding it would be wrong. What must not be hardcoded is the `binaries`
      // matrix, and that is asserted directly -- its rows and its runner both come from the
      // file, by way of the `targets` job. A retired label is the retired-label check above,
      // which is where that defect belongs.
      const releaseYml = fs.readFileSync(path.join(root, ".github", "workflows", "release.yml"), "utf8")

      // ---- The tarball carries a standard library, not only a compiler ------------------
      //
      // Every release from 0.1.1 to 0.4.0 staged `bin`, `runtime` and `scripts` and no
      // `std/`. The compiler in those tarballs links `hello.ts` and answers any
      // `import { trim } from "nish/text"` with ``Module `nish/text` is not part of the
      // standard library (it has: json, testing, text)`` -- a sentence that names the module
      // it is refusing, because the list in it is the static table of module names and the
      // FILE is what is absent. It reproduces on the published v0.4.0 asset, and it is the
      // same omission in both channels the installer uses, since the npm platform package is
      // `npm pack` over the same staged directory.
      //
      // Three things had to be true at once for four releases to ship it, and each gets a
      // check here rather than a comment:
      //
      //   * the staging copied `runtime` and not `std`;
      //   * the "carries a whole compiler" gate listed seven paths, none of them under
      //     `std/`, so the presence check that exists for exactly this class passed;
      //   * both smoke programs -- `hello.ts` and `examples/multi` -- import nothing, so a
      //     compiler with no standard library links them and says so.
      //
      // The pack-and-install round trip in this file did not see it either, and that is the
      // instructive one: it packed the MAIN package, whose `files` has listed `std` all
      // along, and a main package with no platform package beside it fell back to `dist/`.
      // The path that worked was the one the harness took; the path a user gets was the one
      // that did not. That is wp19 §A7's sentence about `argv[0]` -- "the harness happens to
      // invoke the spelling that agrees" -- holding for the product a second time.
      //
      // **That hole is closed as of 0.6.0**, and by construction rather than by a check
      // added beside it: there is no `dist/` to fall back to, so the round trip stages a
      // real compiler into a platform package and drives `--link` and `nish/text` through
      // it. The harness now takes the path a user gets because it is the only path there is.
      check(
        "release tarball: the staging copies std/ beside runtime/, or no released compiler can import nish/<module>",
        /\bcp -r std "\$stage\/std"/.test(releaseYml),
        "release.yml's binaries job does not stage std/ into the tarball"
      )
      // The presence gate checks the std modules, so a narrower copy is caught where
      // `runtime` already is: it loops over `scripts/std-module-paths.mjs`'s answer
      // (the self-hosting section holds that answer to std/ and all three gates to it). It is a
      // presence check and shares `runtime`'s limit: an empty text.ts would pass here and
      // fail in the smoke step below, which is why both exist.
      check(
        "release tarball: the presence gate checks the std modules among the paths that must be there",
        /std="\$\(node scripts\/std-module-paths\.mjs\)"\n\s*for f in [^\n]* \$std; do\n[^\n]*"\$RUNNER_TEMP\/files\.txt"/.test(
          releaseYml
        ),
        "release.yml's tarball gate does not loop over scripts/std-module-paths.mjs's answer, so a staging that drops std/ passes"
      )
      // And a program that USES the library, run rather than compiled. A list is a claim
      // about names; only running one of those modules says the library is whole. The
      // specifier form matters: `nish/text` is the form resolved against the compiler's own
      // package root, which is the only form the staging can break -- a relative import
      // resolves against the program and would pass with no std/ shipped at all.
      check(
        "release tarball: the smoke test compiles and runs a program that imports nish/<module>",
        /from "nish\/text"/.test(releaseYml) && /\.\/stdlib/.test(releaseYml),
        "release.yml smokes no program that imports the standard library by its package specifier"
      )
      // The npm side of the same omission. `platform-package.mjs` writes the manifest for
      // the per-platform package the launcher hands over to, and its `files` is the second
      // place the library has to be listed -- the staged directory is shared, the two
      // `files` lists are not.
      const platformPackage = fs.readFileSync(path.join(root, "scripts", "platform-package.mjs"), "utf8")
      check(
        "platform package: its files list carries std, so npm ships what the tarball ships",
        /files:\s*\[[^\]]*"std"[^\]]*\]/.test(platformPackage),
        "scripts/platform-package.mjs omits std from the platform package's files"
      )
      const spelled = rows.filter((t) => releaseYml.includes(t.asset))
      check(
        "seed targets: release.yml names no asset, because it reads them from the file",
        releaseYml.includes("seed-targets.json") &&
          releaseYml.includes("seed-due.sh") &&
          spelled.length === 0,
        spelled.map((t) => t.asset).join(", ")
      )
      // Two references, not a shape. There is no YAML parser in this repository's
      // dependencies, so this reads the text -- but it reads it for the two things that
      // carry the meaning rather than for a layout: the matrix comes from the `targets`
      // job's output, and the runner comes from a matrix row. An earlier version matched
      // `matrix:\n    target: ${{ fromJSON(...) }}` as one adjacent pattern, which would
      // have gone red on a reformat or on the `fromJson` spelling, both of which are
      // correct code. Whitespace-insensitive, and case-insensitive where Actions is.
      const derivesMatrix = /\bfromjson\s*\(\s*needs\.targets\.outputs\.rows\s*\)/i.test(releaseYml)
      const derivesRunner = /runs-on:\s*\$\{\{\s*matrix\.target\.runner\s*\}\}/.test(releaseYml)
      check(
        "seed targets: release.yml's binaries matrix and its runner are both the file's answer",
        derivesMatrix && derivesRunner,
        `matrix from the targets job: ${derivesMatrix}; runner from the matrix row: ${derivesRunner}`
      )

      // docs/INSTALL.md's table tells a reader which release first carries the binary for
      // their platform, and it says in so many words that the versions in it are
      // `attachedSince` rather than prose. That sentence is a claim about this repository,
      // so it is checked here: a row added to the JSON, or an attachedSince moved, has to
      // reach the table a user actually reads. The alternative is the failure this whole
      // file exists to prevent, one document further out.
      const install = fs.readFileSync(path.join(root, "docs", "INSTALL.md"), "utf8")
      const tabled = rows.filter((t) => {
        const row = install.split("\n").find((l) => l.includes(`nish-<version>-${t.asset}.tar.gz`))
        return row && row.trim().endsWith(`| v${t.attachedSince} |`)
      })
      check(
        `seed targets: docs/INSTALL.md's table names every asset with the version it is attached from (${rows.length})`,
        tabled.length === rows.length,
        rows
          .filter((t) => !tabled.includes(t))
          .map((t) => `${t.asset}: expected a table row ending "| v${t.attachedSince} |"`)
          .join("\n")
      )

      // The prose, as far as prose can be checked. INSTALL.md's table has a shape, so the
      // check above compares it cell by cell; the work-package documents state the same
      // versions in sentences, and when the darwin pair moved from 0.3.0 to 0.4.0 three of
      // those sentences went stale in silence -- two of them in the same table as a row that
      // had been corrected, two rows apart.
      //
      // What is mechanical about a sentence is the claim shape. Every place a document names
      // a version FOR a platform does it one of a few ways, and each is a version next to a
      // platform: "the darwin pair from 0.4.0", "the darwin pair `0.4.0`", "the two macOS
      // rows say v0.4.0". Those are matched and compared against the file. It is not a
      // general prose checker and does not pretend to be one -- a sentence phrased a new way
      // escapes it -- but it closes the shapes that have actually gone stale here, and a new
      // phrasing that wants checking can be added to the list.
      //
      // Rather than enumerate connectives, each pattern is the platform's name followed by
      // up to forty characters that do not end the sentence, then the first version after
      // it -- which is how one greps for this by hand, and is robust to "is 0.3.0", "at
      // 0.3.0", "is held at 0.4.0" and "is **0.4.0**" alike. Enumerating them was the first
      // attempt and it missed three of thirteen, found by grepping wider than the check and
      // comparing the counts. Both orders, because the documents use both.
      // No comma in the forward span: the documents enumerate these reversed and
      // comma-separated -- "0.1.1 for `x86_64-linux`, 0.3.0 for `aarch64-linux`" -- and a
      // span that may cross a comma reads the NEXT platform's version as this one's, which
      // is two false positives rather than a missed claim. The reversed patterns below are
      // what catch those, and they are unambiguous.
      // Every one of these documents is hard-wrapped at 80 columns, so a phrase written with
      // literal spaces cannot match a claim that lands on a wrap point, and a span that
      // excludes `\n` cannot reach a version on the next line. Both of `wp10-ci.md`'s darwin
      // claims wrap -- one between "darwin" and "pair", one between "is" and the version --
      // so `sed -i 's/0\.4\.0/0.3.0/g' docs/wp10-ci.md` used to leave this check green, on
      // one of the three documents that had actually gone stale. Every word boundary inside
      // an anchor is therefore `[ \t\n]+`, and `near` allows newlines.
      //
      // `:` is excluded from `near` to pay for that reach. Without it the wider span picks up
      // "the commit that taught release.yml to build the darwin pair could not also mark them
      // attached: v0.2.0" in `wp12-release.md` -- a sentence about a past release, not a claim
      // about `attachedSince`. A colon ends a claim for the same reason a period and a comma
      // do, and excluding it costs no true claim in the tree.
      const s = "[ \\t\\n]+"
      const near = "[^.|,:]{0,40}?"
      const ver = "(\\d+\\.\\d+\\.\\d+)"
      const versionClaims = [
        // [description, regex source with the version in group 1, the asset it must equal]
        // The two darwin patterns are compared against `aarch64-darwin`'s version, because
        // the documents talk about "the darwin pair" and "the two macOS rows" jointly and
        // never name either asset with a version of its own (INSTALL.md's table does name
        // them separately, and the check above compares that cell by cell). A joint claim is
        // only well-defined while the pair shares a version, so that is asserted below
        // rather than assumed: if the two ever diverge, this list needs one pattern per
        // asset and the check says so instead of being right by luck.
        ["the darwin pair ... <version>", `darwin${s}pair${near}${ver}`, "aarch64-darwin"],
        ["the macOS rows ... v<version>", `macOS${s}rows${s}say${s}v?${near}${ver}`, "aarch64-darwin"],
        ["<version> for the darwin pair", `${ver}${s}for${s}the${s}darwin${s}pair`, "aarch64-darwin"],
        ["`aarch64-linux` ... <version>", `\`aarch64-linux\`${near}${ver}`, "aarch64-linux"],
        ["<version> for `aarch64-linux`", `${ver}${s}for${s}\`aarch64-linux\``, "aarch64-linux"],
        ["`x86_64-linux` ... <version>", `\`x86_64-linux\`${near}${ver}`, "x86_64-linux"],
        ["<version> for `x86_64-linux`", `${ver}${s}for${s}\`x86_64-linux\``, "x86_64-linux"],
        // "the other three" is the documents' joint name for everything but the first
        // target, and it appeared when `aarch64-linux` joined the darwin pair at one
        // version. Like the pair patterns it is only well-defined while those three share a
        // version, which is asserted below. Without this pattern `wp12-release.md` states
        // its versions in no other way and the mutation test missed that document, which is
        // how the pattern came to be added.
        ["<version> for the other three", `${ver}${s}for${s}the${s}other${s}three`, "aarch64-linux"],
        ["the other three from <version>", `the${s}other${s}three${s}from${s}${ver}`, "aarch64-linux"],
      ]
      // "the other three" -- everything but the first target -- is only a claim with one
      // answer while those three share a version, exactly as "the darwin pair" is. Asserted
      // rather than assumed for the same reason: when they diverge the documents have to
      // stop using the phrase, and this says so instead of comparing a joint sentence to
      // whichever of the three the pattern happens to name.
      const otherThree = rows.slice(1)
      check(
        `seed targets: the three targets after the first share one attachedSince, which is what lets the docs say "the other three" (${otherThree.map((t) => `${t.asset} ${t.attachedSince}`).join(", ")})`,
        otherThree.length === 3 && new Set(otherThree.map((t) => t.attachedSince)).size === 1,
        'those three no longer share an attachedSince, so a claim about "the other three" has no single answer: reword the documents and drop that pattern from versionClaims'
      )

      const darwinPair = rows.filter((t) => t.triple.endsWith("-apple-darwin"))
      check(
        `seed targets: the darwin pair shares one attachedSince, which is what lets the docs speak of it as a pair (${darwinPair.map((t) => `${t.asset} ${t.attachedSince}`).join(", ")})`,
        darwinPair.length === 2 && darwinPair[0].attachedSince === darwinPair[1].attachedSince,
        "the two darwin rows have different attachedSince values, so a claim about `the darwin pair` no longer has one answer: give each asset its own pattern in versionClaims above"
      )

      const proseDocs = [
        "CONTRIBUTING.md",
        "docs/INSTALL.md",
        "docs/wp10-ci.md",
        "docs/wp12-release.md",
        "docs/wp19-stage0-retirement.md",
      ]
      const staleProse = []
      let proseClaims = 0
      for (const doc of proseDocs) {
        const text = fs.readFileSync(path.join(root, doc), "utf8")
        for (const [shape, re, asset] of versionClaims) {
          const want = rows.find((t) => t.asset === asset)?.attachedSince
          for (const m of text.matchAll(new RegExp(re, "g"))) {
            proseClaims += 1
            if (m[1] !== want) {
              staleProse.push(`${doc}: ${shape} says ${m[1]}, but ${asset} is ${want}`)
            }
          }
        }
      }
      check(
        `seed targets: every per-platform version the docs state in prose is the one in the file (${proseClaims} claims)`,
        staleProse.length === 0 && proseClaims >= proseDocs.length,
        staleProse.join("\n") || `only ${proseClaims} claims matched; the phrasings may have changed`
      )

      // `.github/seed-due.sh` is the one place a version is compared, because release.yml
      // asks it about the version being released and seed-matrix.sh asks it about the last
      // release's -- the same question about two different versions, which is the whole
      // distinction the boolean could not draw. Answered in two places it would be the same
      // two-strings defect one level down.
      const dueSh = (version) =>
        spawnSync("bash", [path.join(root, ".github", "seed-due.sh"), version], {
          cwd: root,
          encoding: "utf8",
        })
      if (!has("jq")) {
        skip(
          "seed matrix: jq is not installed, so .github/seed-due.sh and seed-matrix.sh were not run (their states are unchecked here)"
        )
      } else {
        const dueNow = dueSh(pkgVersion)
        check(
          `seed-due: ${pkgVersion} is due exactly the targets whose attachedSince it has reached (${due.map((t) => t.asset).join(", ")})`,
          dueNow.status === 0 &&
            JSON.stringify(JSON.parse(dueNow.stdout).map((t) => t.asset)) ===
              JSON.stringify(due.map((t) => t.asset)),
          dueNow.stdout + dueNow.stderr
        )
        const dueAll = dueSh(late)
        check(
          "seed-due: a far-future version is due every target in the file",
          dueAll.status === 0 && JSON.parse(dueAll.stdout).length === rows.length,
          dueAll.stdout + dueAll.stderr
        )
        const dueNone = dueSh("0.0.1")
        check(
          "seed-due: a version before the first attachedSince is due nothing",
          dueNone.status === 0 && JSON.parse(dueNone.stdout).length === 0,
          dueNone.stdout + dueNone.stderr
        )
        // A version this cannot order must stop the run rather than sort oddly: every caller
        // is deciding whether a missing release asset is a failure, and finding out that the
        // scheme changed by mis-ordering a prerelease is the wrong way round.
        const dueJunk = dueSh("0.3.0-rc1")
        check(
          "seed-due: a version it cannot order is refused rather than guessed at",
          dueJunk.status === 2 && dueJunk.stderr.includes("dotted-integer"),
          `exit ${dueJunk.status}\n${dueJunk.stdout}${dueJunk.stderr}`
        )
      }

      // `.github/seed-matrix.sh` decides which platforms get a bootstrap row, driven by a
      // stand-in for the GitHub CLI so all of its states can be asked for here. The states
      // are not interchangeable: a seed a release was DUE to carry and did not is a broken
      // gate, a seed not yet due is a platform with no row, and no release at all is every
      // platform in that second state at once -- which may not be red, because release.yml's
      // release job is `needs: ci` and the first release is what would supply the seed.
      //
      // The tags below are chosen to separate those states rather than to be realistic,
      // and they are read out of the file: `early` is a version only the oldest targets are
      // due at, `late` is one every target is due at. With a boolean there was no way to
      // write the second pair of cases at all, which is how the deadlock got as far as this
      // file.
      const seedDir = path.join(buildDir, "wp19-seed-matrix")
      fs.rmSync(seedDir, { recursive: true, force: true })
      fs.mkdirSync(path.join(seedDir, "bin"), { recursive: true })
      const ghStub = path.join(seedDir, "bin", "gh")
      fs.writeFileSync(
        ghStub,
        '#!/usr/bin/env bash\n# Stand-in for `gh`, answering from FAKE_TAG / FAKE_ASSETS.\ncase "$2" in\n' +
          "  list) printf '%s\\n' \"$FAKE_TAG\" ;;\n" +
          "  view) [ -n \"$FAKE_ASSETS\" ] && printf '%s\\n' $FAKE_ASSETS ;;\n" +
          "esac\nexit 0\n"
      )
      fs.chmodSync(ghStub, 0o755)
      const seedMatrix = (tag, assets) => {
        const outFile = path.join(seedDir, "output")
        fs.writeFileSync(outFile, "")
        const r = spawnSync("bash", [path.join(root, ".github", "seed-matrix.sh")], {
          cwd: root,
          encoding: "utf8",
          env: {
            ...process.env,
            PATH: `${path.join(seedDir, "bin")}${path.delimiter}${process.env.PATH}`,
            FAKE_TAG: tag,
            FAKE_ASSETS: assets,
            GITHUB_OUTPUT: outFile,
            GITHUB_STEP_SUMMARY: "",
          },
        })
        const written = fs.readFileSync(outFile, "utf8")
        const rowsLine = /^rows=(.*)$/m.exec(written)
        // `cmp` is read the same way and kept distinct from "the script did not
        // write it": an output GitHub never receives is the empty string, and
        // `!= '[]'` is true of it, so the job keyed on it would ask for an empty
        // matrix -- an error rather than a skip. `undefined` here is what that
        // state looks like from the harness, and the checks below assert it does
        // not happen in any arm that exits 0.
        const cmpLine = /^cmp=(.*)$/m.exec(written)
        return {
          ...r,
          rows: rowsLine ? JSON.parse(rowsLine[1]) : undefined,
          cmp: cmpLine ? JSON.parse(cmpLine[1]) : undefined,
        }
      }

      const first = rows[0]
      if (!has("jq")) {
        // The skip above covers this block too; one SKIP line for one missing tool.
      } else {
        const carried = seedMatrix(`v${early}`, `nish-${early}.tgz nish-${early}-${first.asset}.tar.gz`)
        check(
          `seed matrix: a release carrying ${first.asset} gives that platform a bootstrap row`,
          carried.status === 0 &&
            carried.rows?.length === 1 &&
            carried.rows[0].asset === first.asset &&
            carried.rows[0].tag === `v${early}` &&
            carried.rows[0].tarball === `nish-${early}-${first.asset}.tar.gz` &&
            carried.rows[0].runner === first.runner,
          carried.stdout + carried.stderr
        )

        // The negative, and half the reason this block exists: a seed the release was DUE to
        // attach is missing. That is a platform that COULD have checked the freeze and did
        // not, so it is red -- red here, and red for the release workflow that runs this one
        // through `needs: ci`. A warning here would be a green check standing for a gate
        // nobody ran.
        const dropped = seedMatrix(`v${early}`, `nish-${early}.tgz`)
        check(
          `seed matrix: a release that attaches no ${first.asset} seed FAILS rather than warns`,
          dropped.status === 1 && dropped.stdout.includes("::error::"),
          `exit ${dropped.status}\n${dropped.stdout}${dropped.stderr}`
        )

        // A release that carries no seed for a platform not yet due one is the other absence,
        // and it is not that one: it is expected, it gets no row, and it is green. This is
        // the arm that says the release which first attaches those binaries can actually be
        // cut -- v0.2.0 does not carry them, and if this were red it could not be.
        const notYet = seedMatrix(`v${early}`, `nish-${early}-${first.asset}.tar.gz`)
        check(
          `seed matrix: no ${later.asset} seed at v${early} is a platform with no row rather than a failure`,
          notYet.status === 0 &&
            notYet.rows?.length === dueEarly.length &&
            !notYet.rows.some((r) => r.asset === later.asset),
          `exit ${notYet.status}\n${notYet.stdout}${notYet.stderr}`
        )

        // The same absence one release later, when it has become the first kind. This is the
        // pair the boolean could not express: `attached: false` made the row above green
        // forever, so a release.yml that silently stopped attaching a darwin binary would
        // have reported a platform with no row instead of a broken gate.
        const overdue = seedMatrix(`v${late}`, `nish-${late}-${first.asset}.tar.gz`)
        check(
          `seed matrix: once ${later.asset} is due, a release without it FAILS rather than going quiet`,
          overdue.status === 1 &&
            overdue.stdout.includes("::error::") &&
            overdue.stdout.includes(later.asset),
          `exit ${overdue.status}\n${overdue.stdout}${overdue.stderr}`
        )

        // A tag nothing can order. `gh release list --limit 1` returns the newest release
        // whatever its shape, prereleases included, so this is reachable without anyone
        // doing anything odd: cut an `-rc1` and the next push turns `seeds` red. It has to
        // be red -- guessing an order is how a missing seed gets excused -- but it has to
        // say so in an annotation, because this job is `needs: ci` for the release workflow
        // and a red check whose only output is on stderr is a release with no visible
        // reason. The first version of this exited 2 with nothing but stderr.
        const unorderable = seedMatrix("v0.3.0-rc1", "")
        check(
          "seed matrix: a release tag seed-due.sh cannot order fails with an ::error:: and a recovery, not silently",
          unorderable.status === 1 &&
            unorderable.stdout.includes("::error::") &&
            unorderable.stdout.includes("dotted integers") &&
            unorderable.stdout.includes("needs: ci"),
          `exit ${unorderable.status}\n${unorderable.stdout}${unorderable.stderr}`
        )

        // And no release at all: nothing could have been checked anywhere, so there is no row,
        // no failure, and no green check claiming otherwise. This is the state before 0.1.0
        // and in every fork, and making it red is how a release train deadlocks.
        const none = seedMatrix("", "")
        check(
          "seed matrix: before the first release there is no seed, no row and no failure",
          none.status === 0 && none.rows?.length === 0 && none.stdout.includes("::notice::"),
          `exit ${none.status}\n${none.stdout}${none.stderr}`
        )

        // And the claim ci.yml makes about the day WP19 G5 attaches a darwin binary: the row
        // appears with no edit to the workflow, on the runner the file names. It is checked
        // rather than asserted in a comment, because the last comment that said this was not
        // true.
        const all = rows.map((t) => `nish-${late}-${t.asset}.tar.gz`).join(" ")
        const future = seedMatrix(`v${late}`, all)
        check(
          "seed matrix: a seed for every target gives each a row on its own runner with no edit to ci.yml",
          future.status === 0 &&
            future.rows?.length === rows.length &&
            future.rows.every((r, i) => r.asset === rows[i].asset && r.runner === rows[i].runner),
          future.stdout + future.stderr
        )

        // ---- WP19 G2.1: which releases nish-cmp may compare against ----------------------
        //
        // `cmpSince` is to G2.1 what `attachedSince` is to G3, and it is a version for the
        // identical reason: a release already published cannot grow a file. The seeds 0.1.1
        // through 0.4.0 ship no `std/`, so the compiler in them refuses every
        // `nish/<module>` specifier -- against any of those, nish-cmp correctly reports two
        // corpus programs on which HEAD is right and the seed is broken, and there is
        // nothing anybody can edit in the tree to make that go away. A release that predates
        // a *decided* change of output is out of reach for a second reason: it disagrees with
        // HEAD on purpose, and DECLARED cannot say so between releases because it wants words
        // in a CHANGELOG.md that is generated at release time. So the gate gets no row until
        // a release exists that it may be asked about, for whichever of the two reasons
        // applies -- `.github/seed-targets.json`'s note says which, and what the dark window
        // costs while the field is ahead of every shipped release.
        //
        // Which is the one thing in this pair that could quietly stop being true. An absent
        // row is indistinguishable from a passing one in a summary, so each arm is asked for
        // here rather than left to the workflow.
        const cmpSince = seedTargets.cmpSince
        check(
          `seed targets: cmpSince is a dotted-integer version (${cmpSince})`,
          typeof cmpSince === "string" && /^[0-9]+(\.[0-9]+)*$/.test(cmpSince),
          `cmpSince is ${JSON.stringify(cmpSince)}`
        )

        // Every arm that exits 0 writes BOTH outputs. An output the script never sets
        // arrives at the workflow as the empty string, `!= '[]'` is true of it, and the job
        // keyed on it asks GitHub for an empty matrix -- which is an error and not a skip.
        // That is the same shape as the deadlock this file's header describes, and it would
        // arrive as a red X on the first release rather than a grey square.
        for (const [label, r] of [
          ["no release at all", none],
          ["a release before cmpSince", carried],
          ["a release past every attachedSince", future],
        ]) {
          check(
            `seed matrix: ${label} still writes a cmp output rather than leaving it unset`,
            r.status !== 0 || r.cmp !== undefined,
            `exit ${r.status}, cmp=${JSON.stringify(r.cmp)}\n${r.stdout}${r.stderr}`
          )
        }

        // A seed older than cmpSince is no row and an explanation, not a red check and not a
        // green one. `carried` is the oldest attachedSince in the file, which is necessarily
        // before cmpSince while cmpSince is ahead of every shipped release.
        //
        // Counted rather than conditional when it cannot be posed. Lowering cmpSince to the
        // oldest attachedSince leaves no release that is "before" it, so this question stops
        // having an answer -- and a check that disappears when the thing it guards is
        // weakened is the pathology this package has recorded five times. A skip says so in
        // the summary; an `if` with no `else` says nothing.
        if (!notAfter(cmpSince, early)) {
          check(
            `seed matrix: a release before cmpSince (${early} < ${cmpSince}) gives nish-cmp no row, and says why`,
            carried.status === 0 &&
              Array.isArray(carried.cmp) &&
              carried.cmp.length === 0 &&
              carried.stdout.includes("::notice::") &&
              carried.stdout.includes("cmpSince"),
            `exit ${carried.status}, cmp=${JSON.stringify(carried.cmp)}\n${carried.stdout}${carried.stderr}`
          )
        } else {
          skip(
            `cmpSince is ${cmpSince} and the oldest attachedSince is ${early}, so no release in this ` +
              "file is before it: nothing here proves a pre-cmpSince release gets no nish-cmp row"
          )
        }

        // And at a version past every attachedSince and past cmpSince: a row for each Linux
        // seed and none for macOS. The Linux-only rule is a measurement rather than a
        // preference -- the checks that keep `macos-latest` out of the `test` matrix encode
        // an ELF assumption (wp19 §5a item 3) -- and it is derived from the row's own runner
        // label, so a Linux platform added later is picked up with no edit to either file.
        const linuxRows = rows.filter((t) => t.runner.startsWith("ubuntu"))
        check(
          `seed matrix: past cmpSince, nish-cmp gets a row per Linux seed and none for macOS (${linuxRows.map((t) => t.asset).join(", ")})`,
          future.status === 0 &&
            Array.isArray(future.cmp) &&
            future.cmp.length === linuxRows.length &&
            future.cmp.every((r, i) => r.asset === linuxRows[i].asset && r.runner === linuxRows[i].runner) &&
            future.cmp.every((r) => r.tarball && r.tag),
          `cmp=${JSON.stringify(future.cmp)}\n${future.stdout}${future.stderr}`
        )

        // Every nish-cmp row is one of the bootstrap rows. The two gates download the same
        // asset from the same release, and a `cmp` row the release does not carry is a
        // download that fails inside the job rather than a matrix that is empty before it.
        check(
          "seed matrix: every nish-cmp row is a seed the release actually carries",
          Array.isArray(future.cmp) &&
            future.cmp.every((c) => future.rows.some((r) => r.asset === c.asset && r.tarball === c.tarball)),
          `cmp=${JSON.stringify(future.cmp)}\nrows=${JSON.stringify(future.rows)}`
        )
      }
    }

    // ---- WP19: stage3 == stage2, on both platforms ---------------------------------------
    // `scripts/verify-binaries.sh` is the last equality `scripts/bootstrap.sh --verify`
    // asserts, and it is a script of its own so that this block can ask it for the branch
    // the machine running the suite does not take. On ELF two links of one input are
    // byte-identical and that is asserted; on Mach-O they are not, and there the comparison
    // narrows to the size plus equality once debug information is stripped, with anything
    // left over failing as UNATTRIBUTED.
    //
    // Narrows, not lifts: an arm that printed a line and carried on would accept a stage3
    // that is a different compiler from stage2, which is the one thing this comparison is
    // for. The pairs below are fabricated rather than bootstrapped, because the point is to
    // present each branch with a difference it must catch and one it must forgive -- a real
    // bootstrap only ever produces the identical case on this platform, which is how the
    // Darwin branch came to be written without a test at all.
    //
    // WHAT THESE PROVE, precisely, because the first version of this block over-claimed.
    // `NISH_UNAME_S=Darwin` changes which branch of the script runs; it does not change
    // what format the files are. The ELF pairs below therefore establish the script's
    // CONTROL FLOW on the Darwin branch and nothing about Mach-O: an appended `.debug_str`
    // really is removed by `objcopy --strip-debug` on ELF, so that pair is bound to pass.
    // The Mach-O pair that follows them is the real format and the real field -- two
    // minimal Mach-O images differing only in LC_UUID -- and it is what says the
    // unattributed arm is reachable by a pair that is probably benign. It is asserted as a
    // known limitation, not as a pass, because no part of this has run on a mac.
    if (!only || "verify-binaries".includes(only) || "wp19".includes(only)) {
      const vb = path.join(root, "scripts", "verify-binaries.sh")
      const dir = path.join(buildDir, "wp19-verify-binaries")
      fs.rmSync(dir, { recursive: true, force: true })
      fs.mkdirSync(dir, { recursive: true })
      const run = (a, b, osName) =>
        spawnSync("bash", [vb, a, b], {
          cwd: root,
          encoding: "utf8",
          env: osName === undefined ? process.env : { ...process.env, NISH_UNAME_S: osName },
        })

      const same1 = path.join(dir, "same1")
      const same2 = path.join(dir, "same2")
      fs.writeFileSync(same1, "the same twenty-eight bytes!")
      fs.writeFileSync(same2, "the same twenty-eight bytes!")
      for (const osName of ["Linux", "Darwin"]) {
        const r = run(same1, same2, osName)
        check(
          `verify-binaries: byte-identical binaries pass on ${osName}`,
          r.status === 0 && r.stdout.includes("byte-identical"),
          `exit ${r.status}\n${r.stdout}${r.stderr}`
        )
      }

      // The ELF arm, which nothing else in the suite reaches: a differing stage3 is a
      // failure there whatever the difference is.
      const other = path.join(dir, "other")
      fs.writeFileSync(other, "the same twenty-eight byteS!")
      const elf = run(same1, other, "Linux")
      check(
        "verify-binaries: on ELF any difference between stage3 and stage2 fails",
        elf.status === 1 && elf.stderr.includes("not byte-identical"),
        `exit ${elf.status}\n${elf.stdout}${elf.stderr}`
      )

      // And the assertion doing the real work on the Darwin branch: whatever is not
      // reproducible about ld64 is small and fixed-width, so a size difference is not it.
      // This is the assertion the blanket exemption did not make.
      const longer = path.join(dir, "longer")
      fs.writeFileSync(longer, "the same twenty-eight bytes! and more")
      const sized = run(same1, longer, "Darwin")
      check(
        "verify-binaries: on the Darwin branch a size difference fails, because the size is not what ld64 varies",
        sized.status === 1 && sized.stderr.includes("not even the same size"),
        `exit ${sized.status}\n${sized.stderr}${sized.stdout}`
      )

      // The second half needs two real object files that differ only in a debug section, so
      // that stripping makes them equal -- fabricated with objcopy, which is also what does
      // the stripping. Without a C toolchain and an objcopy this is unprovable here and says
      // so rather than passing.
      const objcopy = ["llvm-objcopy", "objcopy"].find((t) => has(t))
      if (!objcopy || !has("clang")) {
        skip(
          "verify-binaries: the Mach-O debug-map arms need clang and llvm-objcopy/objcopy, so the pair that differs only in debug info was not built (that arm is unchecked here)"
        )
      } else {
        const src = path.join(dir, "s.c")
        const base = path.join(dir, "base")
        fs.writeFileSync(src, "int main(void){return 7;}\n")
        const built = spawnSync("clang", ["-O1", "-o", base, src], { encoding: "utf8" })
        const mk = (name, fill) => {
          const sec = path.join(dir, `${name}.bin`)
          const out = path.join(dir, name)
          fs.writeFileSync(sec, fill.repeat(64))
          const r = spawnSync(
            objcopy,
            [`--add-section=.debug_str=${sec}`, "--set-section-flags=.debug_str=readonly,debug", base, out],
            { encoding: "utf8" }
          )
          return r.status === 0 ? out : undefined
        }
        const dbgA = built.status === 0 ? mk("dbgA", "A") : undefined
        const dbgB = built.status === 0 ? mk("dbgB", "B") : undefined
        const ready =
          dbgA &&
          dbgB &&
          fs.statSync(dbgA).size === fs.statSync(dbgB).size &&
          !fs.readFileSync(dbgA).equals(fs.readFileSync(dbgB))
        if (!ready) {
          skip(
            "verify-binaries: this toolchain would not produce two binaries of one size differing only in a debug section, so the Mach-O debug-map arms are unchecked here"
          )
        } else {
          // Same size, raw bytes differ, and the difference is entirely debug information:
          // forgiven on the Darwin branch. On ELF, which is what these files are, this
          // establishes that the strip-and-compare path runs and can forgive -- not that
          // Mach-O behaves this way. See the header.
          const forgiven = run(dbgA, dbgB, "Darwin")
          check(
            "verify-binaries: on the Darwin branch a difference that stripping removes passes, with the size asserted (ELF pair: control flow only)",
            forgiven.status === 0 &&
              forgiven.stdout.includes("identical once debug information") &&
              forgiven.stdout.includes(String(fs.statSync(dbgA).size)),
            `exit ${forgiven.status}\n${forgiven.stdout}${forgiven.stderr}`
          )

          // The same pair on ELF, where it is still a failure: the narrowing is Darwin's and
          // it did not leak.
          const strict = run(dbgA, dbgB, "Linux")
          check(
            "verify-binaries: the Mach-O narrowing does not apply on ELF",
            strict.status === 1,
            `exit ${strict.status}\n${strict.stdout}${strict.stderr}`
          )

          // And the case the exemption must NOT forgive: same size, and the difference
          // survives stripping, so it is the code. This is what an arm that only printed a
          // line would have shipped as a seed.
          const codeA = path.join(dir, "codeA")
          const codeB = path.join(dir, "codeB")
          fs.writeFileSync(codeA, fs.readFileSync(dbgA))
          const bytes = fs.readFileSync(dbgA)
          // Flip a byte inside the ELF header's padding-free entry point area rather than in
          // the appended debug section, so stripping cannot remove the difference.
          bytes[0x18] ^= 0xff
          fs.writeFileSync(codeB, bytes)
          const caught = run(codeA, codeB, "Darwin")
          check(
            "verify-binaries: on the Darwin branch a same-size difference that survives stripping FAILS as unattributed",
            caught.status === 1 && caught.stderr.includes("UNATTRIBUTED"),
            `exit ${caught.status}\n${caught.stdout}${caught.stderr}`
          )
        }
      }

      // The real format, and the field the header names as its leading candidate. Two
      // minimal Mach-O images -- a mach_header_64 and one LC_UUID load command -- identical
      // but for the UUID's sixteen bytes. This is fabricated rather than linked because
      // there is no macOS here and no Mach-O linker; what it costs is that these are not
      // *compilers*, and what it buys is that the format and the field are real.
      //
      // Measured here, on Linux, with LLVM 18's objcopy: `--strip-debug` leaves an
      // LC_UUID-only difference in place, and GNU strip refuses Mach-O outright
      // ("file format not recognized"). So a benign LC_UUID difference reaches the
      // unattributed arm and fails. That is a KNOWN LIMITATION and this check pins it as
      // one: if someone makes the script mask LC_UUID, or links with -Wl,-no_uuid, this is
      // the check that should be rewritten to expect a pass, and the measurement recorded.
      const machoDir = path.join(dir, "macho")
      fs.mkdirSync(machoDir, { recursive: true })
      const macho = (fill) => {
        // mach_header_64: magic, cputype, cpusubtype, filetype, ncmds, sizeofcmds, flags,
        // reserved -- then LC_UUID (cmd 0x1b, size 24) and sixteen bytes of UUID.
        const lc = Buffer.alloc(24)
        lc.writeUInt32LE(0x1b, 0)
        lc.writeUInt32LE(24, 4)
        lc.fill(fill, 8, 24)
        const hdr = Buffer.alloc(32)
        hdr.writeUInt32LE(0xfeedfacf, 0) // MH_MAGIC_64
        hdr.writeInt32LE(0x01000007, 4) // CPU_TYPE_X86_64
        hdr.writeInt32LE(3, 8)
        hdr.writeUInt32LE(2, 12) // MH_EXECUTE
        hdr.writeUInt32LE(1, 16) // ncmds
        hdr.writeUInt32LE(lc.length, 20)
        return Buffer.concat([hdr, lc])
      }
      const uuidA = path.join(machoDir, "uuidA")
      const uuidB = path.join(machoDir, "uuidB")
      fs.writeFileSync(uuidA, macho(0xaa))
      fs.writeFileSync(uuidB, macho(0xbb))
      const machoReady =
        fs.statSync(uuidA).size === fs.statSync(uuidB).size &&
        !fs.readFileSync(uuidA).equals(fs.readFileSync(uuidB))
      check(
        "verify-binaries: the fabricated Mach-O pair is the same size and differs only in LC_UUID",
        machoReady,
        `${fs.statSync(uuidA).size} vs ${fs.statSync(uuidB).size}`
      )
      const uuidRun = run(uuidA, uuidB, "Darwin")
      check(
        "verify-binaries: KNOWN LIMITATION -- a real Mach-O pair differing only in LC_UUID is reported unattributed, not forgiven",
        uuidRun.status === 1 && uuidRun.stderr.includes("UNATTRIBUTED") && uuidRun.stderr.includes("LC_UUID"),
        `exit ${uuidRun.status}\n${uuidRun.stdout}${uuidRun.stderr}`
      )
      // And the failure names the size rather than claiming the code differs, which is the
      // sentence the first version of this script got wrong.
      check(
        "verify-binaries: the unattributed failure does not claim the code differs",
        !uuidRun.stderr.includes("this is the code itself") &&
          !uuidRun.stderr.includes("fixed point does not hold"),
        uuidRun.stderr
      )

      // The test hook announces itself, so a release build with NISH_UNAME_S set leaves a
      // trace rather than silently asserting a different equality.
      const announced = run(same1, other, "Darwin")
      check(
        "verify-binaries: NISH_UNAME_S says on stderr that it overrode the platform",
        announced.stderr.includes("NISH_UNAME_S") && announced.stderr.includes("test hook"),
        announced.stderr
      )

      // The platform test is the only thing NISH_UNAME_S overrides, and it defaults to the
      // real `uname -s`: the override is a test hook and must not change what a release
      // asserts when nobody sets it. Both sides of this are real assertions -- the first
      // version let macOS through on "not exit 2", which is vacuous on the one platform the
      // branch is about. `same1`/`other` are the same size, so on Darwin the expected
      // outcome is the unattributed failure and on ELF the byte failure; either way it must
      // fail, with the platform's own wording and without the hook's announcement.
      const real = run(same1, other, undefined)
      check(
        `verify-binaries: with NISH_UNAME_S unset the host's own platform decides the branch (${process.platform})`,
        real.status === 1 &&
          !real.stderr.includes("NISH_UNAME_S") &&
          (process.platform === "darwin"
            ? real.stderr.includes("UNATTRIBUTED")
            : real.stderr.includes("not byte-identical")),
        `exit ${real.status}\n${real.stdout}${real.stderr}`
      )
    }

    // ---- WP12: changelog ----------------------------------------------------------------
    // The release notes are generated from the commits, so what the generator keeps and what
    // it drops is a released artifact rather than a convenience. Driven against a throwaway
    // repository whose log is known: a conventional commit, one that predates the convention,
    // and a branch merged rather than squashed -- which is where the noise came from, because
    // every work-in-progress commit behind the merge used to become an entry of its own.
    if (!only || "changelog".includes(only) || "wp12".includes(only)) {
      const gen = path.join(root, "scripts", "changelog-gen.mjs")
      const repo = path.join(buildDir, "wp12-changelog")
      fs.rmSync(repo, { recursive: true, force: true })
      fs.mkdirSync(repo, { recursive: true })
      const g = (...args) =>
        spawnSync("git", args, {
          cwd: repo,
          encoding: "utf8",
          env: {
            ...process.env,
            GIT_AUTHOR_NAME: "T",
            GIT_AUTHOR_EMAIL: "t@example.com",
            GIT_COMMITTER_NAME: "T",
            GIT_COMMITTER_EMAIL: "t@example.com",
            GIT_AUTHOR_DATE: "2026-01-01T00:00:00Z",
            GIT_COMMITTER_DATE: "2026-01-01T00:00:00Z",
          },
        })
      /** Make a commit and return its sha, so a range can name it rather than guess it. */
      const commit = (message) => {
        fs.appendFileSync(path.join(repo, "f.txt"), `${message}\n`)
        g("add", "-A")
        g("commit", "-m", message)
        return g("rev-parse", "HEAD").stdout.trim()
      }

      g("init", "-q", "-b", "main")
      const feat = commit("feat(cli): accept a second input file")
      const wip = commit("wip: still poking at it")
      g("checkout", "-q", "-b", "side")
      commit("fix(codegen): widen the index before the bounds check")
      // A squash merge's subject ends in `(#N)` and its body is the prose. The
      // record keeps that prose; the rendered index does not, and links the pull
      // request instead -- which is the pair the checks below pin.
      commit(
        "perf(codegen): hoist the array header out of element loops (#12)\n\n" +
          "The header load moved out of the loop, so the body indexes a register.\n\n" +
          "Measured: 1.58x on an element loop\n" +
          `Checked-Locally: v1 tree=${"0".repeat(40)} node=26 tests=all rest=none\n`
      )
      commit("more wip")
      g("checkout", "-q", "main")
      const merge = g("merge", "--no-ff", "-m", "Merge branch 'side'", "side")
      check("changelog fixture: the throwaway repository builds", merge.status === 0, merge.stderr)

      // The generator walks the log of the repository it lives in, so it is copied beside the
      // fixture: `--from`/`--to` choose a range, never a repository.
      const genDir = path.join(repo, "scripts")
      fs.mkdirSync(genDir, { recursive: true })
      fs.copyFileSync(gen, path.join(genDir, "changelog-gen.mjs"))
      fs.writeFileSync(
        path.join(repo, "package.json"),
        `${JSON.stringify(
          {
            name: "fixture",
            version: "0.1.0",
            repository: { type: "git", url: "git+https://github.com/n/fix.git" },
          },
          null,
          2
        )}\n`
      )
      fs.writeFileSync(path.join(repo, "CHANGELOG.md"), "# Changelog\n\n## [Unreleased]\n")
      const run = (...args) =>
        spawnSync(process.execPath, [path.join(genDir, "changelog-gen.mjs"), ...args], {
          cwd: repo,
          encoding: "utf8",
        })

      const md = run("--version", "0.1.0")
      check("changelog: the generator succeeds over the fixture", md.status === 0, md.stderr)
      const recorded = run("--version", "0.1.0", "--stdout", "json")
      check(
        "changelog: a receipt's trailer is in neither the record nor the page",
        recorded.status === 0 &&
          recorded.stdout.includes("The header load moved") &&
          !/Checked-Locally/i.test(recorded.stdout + md.stdout),
        shown(recorded)
      )
      const headings = [...md.stdout.matchAll(/^### (.+)$/gm)].map((m) => m[1])
      check(
        "changelog: only the conventional commits become entries",
        headings.join(",") === "Added,Fixed,Performance",
        `headings: ${headings.join(", ") || "(none)"}\n${md.stdout}`
      )

      // The rendered notes are an index, not the prose: one line per change, the
      // title and a link to where the rest is. The body still has to survive into
      // the JSON, which is what the website renders, so both halves are checked --
      // a renderer that dropped the prose from the record would pass the first.
      const bullets = md.stdout.split("\n").filter((l) => l.startsWith("- "))
      check(
        "changelog: an entry renders as one line, its title and its pull request",
        bullets.length === 3 &&
          bullets.includes(
            "- codegen: Hoist the array header out of element loops ([#12](https://github.com/n/fix/pull/12))"
          ),
        bullets.join("\n") || "(no entries)"
      )
      check(
        "changelog: an entry that landed without a pull request links its commit",
        /^- cli: Accept a second input file \(\[`[0-9a-f]{7}`\]\(https:\/\/github\.com\/n\/fix\/commit\/[0-9a-f]{7}\)\)$/m.test(
          md.stdout
        ),
        md.stdout
      )
      check(
        "changelog: the commit body and its Measured: number stay out of the rendered index",
        !md.stdout.includes("indexes a register") && !md.stdout.includes("1.58x"),
        md.stdout
      )
      const record = run("--version", "0.1.0", "--stdout", "json")
      const entry = JSON.parse(record.stdout).entries.find((e) => e.pr === 12)
      check(
        "changelog: the record keeps the prose and the number the index leaves out",
        entry !== undefined &&
          entry.body.includes("indexes a register") &&
          entry.metrics.includes("1.58x on an element loop"),
        record.stdout
      )
      check(
        "changelog: the rendered notes open with a heading and end in one newline",
        md.stdout.startsWith("### ") && md.stdout.endsWith("\n") && !md.stdout.endsWith("\n\n"),
        JSON.stringify(md.stdout.slice(0, 40))
      )

      // The release pull request pastes those notes under a `---` rule, and `$(...)`
      // eats trailing newlines: appending the notes to a preamble that ends in the
      // rule is what rendered `---### Fixed` as one line of literal text. The fix is
      // structural -- the notes are an argument to the one printf that writes the
      // blank lines -- so that is what is checked, in the workflow rather than here.
      const trainYml = fs.readFileSync(path.join(root, ".github", "workflows", "release-pr.yml"), "utf8")
      check(
        "changelog: the release pull request separates the `---` rule from the notes it pastes",
        /\\n\\n---\\n\\n%s/.test(trainYml) && !/body="\$body\$\(/.test(trainYml),
        trainYml
          .split("\n")
          .filter((l) => l.includes("---") || l.includes("body="))
          .join("\n")
      )
      check(
        "changelog: the merge commit and the work-in-progress commits are not entries",
        !/wip|Merge branch/i.test(md.stdout),
        md.stdout
      )
      check(
        "changelog: every skipped subject is named on stderr, so nothing goes missing quietly",
        md.stderr.includes("skipped 2 commits") &&
          md.stderr.includes("wip: still poking at it") &&
          md.stderr.includes("more wip"),
        md.stderr
      )

      const all = run("--version", "0.1.0", "--include-unconventional")
      const allHeadings = [...all.stdout.matchAll(/^### (.+)$/gm)].map((m) => m[1])
      check(
        "changelog: --include-unconventional files the rest under Uncategorised",
        all.status === 0 && allHeadings.join(",") === "Added,Fixed,Performance,Uncategorised",
        `headings: ${allHeadings.join(", ")}\n${all.stderr}`
      )

      // The negative: a range whose commits all predate the convention is an error rather than
      // an empty release section, because a silently empty set of notes is the failure mode
      // the filter could otherwise introduce.
      const none = run("--version", "0.1.0", "--from", feat, "--to", wip)
      check(
        "changelog: a range with no conventional commit fails rather than rendering nothing",
        none.status === 1 && /no commit in .* carries a conventional subject/.test(none.stderr),
        `exit ${none.status}\n${none.stderr}`
      )

      const bad = run("--check-subject", "Add arrays")
      const ok = run("--check-subject", "perf(codegen)!: hoist the array header")
      check(
        "changelog: --check-subject is the same rule pr-title.yml enforces",
        bad.status === 1 && ok.status === 0,
        `bad exit ${bad.status}, ok exit ${ok.status}\n${bad.stderr}${ok.stderr}`
      )
    }
  }
}

export const sandboxGrantsSections = () => {
  // WP40 §2a at run time: a dependency's grant with arguments, held by the WP37
  // sandbox where the compiler could not read the value. Each fixture's
  // dependency reaches what the program's first argument names, so the build
  // accepts it (tests/link/caps_dep_arg_*_too_narrow is the same reach written
  // as a literal, refused at build), and `--sandbox` stops the reach the grant
  // does not cover: Landlock scopes `fs.read=<dir>` to the directory and takes
  // EXECUTE everywhere but the programs `process.spawn=<program>` names. The
  // same binaries built without `--sandbox` are the control.
  if (dealtHere("sandboxGrants")) {
    if (!only || "sandbox dependency grants".includes(only)) {
      const dir = path.join(buildDir, "sandbox-grants")
      fs.rmSync(dir, { recursive: true, force: true })
      fs.mkdirSync(dir, { recursive: true })
      if (process.platform !== "linux" || !HAS_CLANG) {
        skip(
          "sandbox dependency grants: --sandbox confines through Linux system calls, and this host is not Linux with clang"
        )
      } else {
        const abiProbe = path.join(dir, "abi")
        fs.writeFileSync(
          `${abiProbe}.c`,
          "#include <stdio.h>\n#include <unistd.h>\n#include <sys/syscall.h>\n" +
            'int main(void) { long r = syscall(444, NULL, 0, 1); printf("%ld\\n", r < 0 ? 0 : r); return 0; }\n'
        )
        const a = spawnSync("clang", ["-O2", `${abiProbe}.c`, "-o", abiProbe], { cwd: root })
        if (a.status !== 0) {
          check("sandbox dependency grants: the Landlock ABI probe compiles", false, shown(a))
        }
        const abi = a.status === 0 ? Number(spawnSync(abiProbe, { encoding: "utf8" }).stdout.trim()) : 0
        /** Builds <from>/<fixture> (tests/link by default) with `flags` into its own directory: the binary, or null and a FAIL. */
        const build = (fixture, flags, from = linkDir) => {
          const out = path.join(dir, `${fixture}${flags.length > 0 ? "-sandbox" : "-plain"}`)
          const exe = path.join(out, "app")
          const r = spawnNish(
            [path.join(from, fixture, "main.ts"), ...flags, "-o", out + path.sep, "--link", exe],
            { cwd: root, encoding: "utf8" }
          )
          if (r.status !== 0) {
            check(`sandbox dependency grants: ${fixture} ${flags.join(" ")} builds`, false, shown(r))
          }
          return r.status === 0 ? exe : null
        }
        const run = (exe, args) =>
          exe === null ? null : spawnSync(exe, args, { cwd: dir, encoding: "utf8", timeout: 60000 })
        const said = (r) => (r === null ? "not built" : shown(r))
        const ir = (fixture) => {
          const f = path.join(dir, `${fixture}-sandbox`, "main.ll")
          return fs.existsSync(f) ? fs.readFileSync(f, "utf8") : ""
        }
        if (abi < 1) {
          skip(`sandbox dependency grants: this kernel has no Landlock (ABI ${abi}); the checks did not run`)
        } else {
          const reader = "sandbox_dep_fs_scoped"
          const scoped = build(reader, ["--sandbox"])
          const plain = build(reader, [])
          const inside = path.join(linkDir, reader, "data", "in.txt")
          const rIn = run(scoped, [inside])
          const rOut = run(scoped, ["/etc/passwd"])
          const rPlain = run(plain, ["/etc/passwd"])
          check(
            "sandbox dependency grants: a dependency granted fs.read=<dir> reads inside it and not /etc/passwd",
            rIn !== null &&
              rIn.status === 0 &&
              rIn.stdout === "7\n" &&
              rOut !== null &&
              rOut.status !== 0 &&
              rOut.stderr.includes("cannot read /etc/passwd") &&
              rPlain !== null &&
              rPlain.status === 0,
            `${said(rIn)}\n--- outside\n${said(rOut)}\n--- without --sandbox\n${said(rPlain)}`
          )
          check(
            "sandbox dependency grants: the wrapper passes the grant's real directory as the fs.read scope",
            ir(reader).includes(`c"${fs.realpathSync(path.join(linkDir, reader, "data"))}\\00\\00"`) &&
              /call void @nish_sandbox\(i32 32, i32 1, i8\* getelementptr [^)]*@\.sandbox\.read[^)]*\), i8\* null, i8\* null, i32 0\)/.test(
                ir(reader)
              ),
            ir(reader)
          )
          // A write scope under strict `--sandbox` needs TRUNCATE, which Landlock
          // cannot grant beneath one directory below ABI 3: the program exits 126.
          if (abi < 3) {
            skip(
              `sandbox dependency grants: this kernel's Landlock is ABI ${abi} (<3); the fs.write=<dir> checks did not run`
            )
          } else {
            const writer = "sandbox_dep_fs_write_scoped"
            const wScoped = build(writer, ["--sandbox"])
            const wPlain = build(writer, [])
            const wInside = path.join(linkDir, writer, "out", "mark.txt")
            const wOutside = path.join(dir, "outside-mark.txt")
            const wOutsidePlain = path.join(dir, "outside-mark-plain.txt")
            const rwIn = run(wScoped, [wInside])
            const wroteIn = fs.existsSync(wInside) && fs.readFileSync(wInside, "utf8") === "x"
            fs.rmSync(wInside, { force: true })
            const rwOut = run(wScoped, [wOutside])
            const rwPlain = run(wPlain, [wOutsidePlain])
            check(
              "sandbox dependency grants: a dependency granted fs.write=<dir> writes inside it and not beside it",
              rwIn !== null &&
                rwIn.status === 0 &&
                rwIn.stdout === "1\n" &&
                wroteIn &&
                rwOut !== null &&
                rwOut.status !== 0 &&
                rwOut.stderr.includes(`cannot write ${wOutside}`) &&
                !fs.existsSync(wOutside) &&
                rwPlain !== null &&
                rwPlain.status === 0 &&
                fs.existsSync(wOutsidePlain),
              `${said(rwIn)}\n--- outside\n${said(rwOut)}\n--- without --sandbox\n${said(rwPlain)}`
            )
            check(
              "sandbox dependency grants: the wrapper passes the grant's real directory as the fs.write scope",
              ir(writer).includes(`c"${fs.realpathSync(path.join(linkDir, writer, "out"))}\\00\\00"`) &&
                /call void @nish_sandbox\(i32 64, i32 1, i8\* null, i8\* getelementptr [^)]*@\.sandbox\.write[^)]*\), i8\* null, i32 0\)/.test(
                  ir(writer)
                ),
              ir(writer)
            )
          }
          const runner = "sandbox_dep_exec_allowlist"
          const allow = build(runner, ["--sandbox"])
          const open = build(runner, [])
          const rTrue = run(allow, ["true"])
          const rEcho = run(allow, ["echo"])
          const rEchoPlain = run(open, ["echo"])
          // The allowlist holds the real file Landlock is given, which is not
          // always named `true`: some coreutils install it behind a symbolic link.
          const realOnPath = (name) => {
            const found = (process.env.PATH ?? "")
              .split(path.delimiter)
              .map((folder) => path.join(folder === "" ? "." : folder, name))
              .find((file) => {
                try {
                  fs.accessSync(file, fs.constants.X_OK)
                  return fs.statSync(file).isFile()
                } catch {
                  return false
                }
              })
            return found === undefined ? null : fs.realpathSync(found)
          }
          const trueReal = realOnPath("true")
          check(
            "sandbox dependency grants: a dependency granted process.spawn=true runs true and cannot exec echo",
            rTrue !== null &&
              rTrue.status === 0 &&
              rTrue.stdout === "0\n" &&
              rEcho !== null &&
              rEcho.status === 0 &&
              rEcho.stdout === "-1\n" &&
              rEchoPlain !== null &&
              rEchoPlain.stdout === "\n0\n",
            `${said(rTrue)}\n--- echo\n${said(rEcho)}\n--- without --sandbox\n${said(rEchoPlain)}`
          )
          check(
            "sandbox dependency grants: the exec allowlist names the granted program by its absolute path",
            trueReal !== null &&
              ir(runner).includes("@.sandbox.exec = ") &&
              ir(runner).includes(`c"${trueReal}\\00`),
            `the first \`true\` on PATH resolves to ${trueReal}\n${ir(runner)}`
          )
          // SBX-1, fixed (docs/security/sandbox.md): the allowlist must grant
          // EXECUTE on the granted program's ELF loader, which runs any binary it
          // is handed, so the compiler marks the loader `//` and the runtime
          // refuses it, by file identity, as a spawn target of its own.
          const execList = /@\.sandbox\.exec = [^"]*c"([^"]*)"/.exec(ir(runner))
          const loaders =
            execList === null ? [] : execList[1].split("\\00").filter((p) => p !== "" && p !== trueReal)
          // The program the loader is handed is one this check builds, not the
          // machine's `echo`: a multicall coreutils (uutils, as on CI's runners)
          // picks its utility from argv[0], which is the loader's path here, and
          // refuses to run.
          const ungranted = path.join(dir, "sbx-1-ungranted")
          const ungrantedSrc = `${ungranted}.c`
          fs.writeFileSync(ungrantedSrc, '#include <stdio.h>\nint main(void) { puts("sbx-1"); return 0; }\n')
          const ungrantedCc = spawnSync("clang", ["-O2", ungrantedSrc, "-o", ungranted], { encoding: "utf8" })
          if (loaders.length === 0 || ungrantedCc.status !== 0) {
            skip(
              `sandbox dependency grants: \`true\` here has no ELF loader on the allowlist (${loaders.length}) or clang could not build the ungranted program (${ungrantedCc.stderr ?? ungrantedCc.error}); SBX-1 is not checked`
            )
          } else {
            const loader = loaders[0].replace(/^\/\//, "/")
            const second = path.join(dir, "sbx-1-loader")
            fs.rmSync(second, { force: true })
            fs.symlinkSync(loader, second)
            const rLoader = run(allow, [loader, ungranted])
            const rSecond = run(allow, [second, ungranted])
            const rLoaderPlain = run(open, [loader, ungranted])
            check(
              "sandbox dependency grants: a granted program's ELF loader is refused as a spawn target (SBX-1)",
              loaders[0].startsWith("//") &&
                rLoader !== null &&
                rLoader.status === 0 &&
                rLoader.stdout === "-1\n" &&
                rLoaderPlain !== null &&
                rLoaderPlain.status === 0 &&
                rLoaderPlain.stdout === "sbx-1\n0\n",
              `${loaders[0]} ${ungranted}\n${said(rLoader)}\n--- without --sandbox\n${said(rLoaderPlain)}`
            )
            check(
              "sandbox dependency grants: a second name for the loader is refused too (SBX-1)",
              rSecond !== null && rSecond.status === 0 && rSecond.stdout === "-1\n",
              `${second} -> ${loader}\n${said(rSecond)}`
            )
          }
          // A `#!` script's interpreter is on the allowlist for the script's sake
          // and refused named directly, unless the grant names it as well.
          const script = (fixture) => fs.realpathSync(path.join(linkDir, fixture, "bin", "hello.sh"))
          const scripted = "sandbox_dep_exec_script"
          const sAllow = build(scripted, ["--sandbox"])
          const sOpen = build(scripted, [])
          const rScript = run(sAllow, [script(scripted)])
          const rSh = run(sAllow, ["sh", "-c", "echo sh-ran"])
          const rShPlain = run(sOpen, ["sh", "-c", "echo sh-ran"])
          check(
            "sandbox dependency grants: a granted #! script runs and its interpreter is refused as a spawn target (SBX-1)",
            rScript !== null &&
              rScript.status === 0 &&
              rScript.stdout === "script-ran\n0\n" &&
              rSh !== null &&
              rSh.status === 0 &&
              rSh.stdout === "-1\n" &&
              rShPlain !== null &&
              rShPlain.stdout === "sh-ran\n0\n",
            `${said(rScript)}\n--- sh\n${said(rSh)}\n--- without --sandbox\n${said(rShPlain)}\n${ir(scripted)}`
          )
          const both = "sandbox_dep_exec_interpreter_granted"
          const bAllow = build(both, ["--sandbox"])
          const rBothScript = run(bAllow, [script(both)])
          const rBothSh = run(bAllow, ["sh", "-c", "echo sh-ran"])
          check(
            "sandbox dependency grants: a program the grant names stays spawnable when it is also another's interpreter (SBX-1)",
            rBothScript !== null &&
              rBothScript.status === 0 &&
              rBothScript.stdout === "script-ran\n0\n" &&
              rBothSh !== null &&
              rBothSh.status === 0 &&
              rBothSh.stdout === "sh-ran\n0\n",
            `${said(rBothScript)}\n--- sh\n${said(rBothSh)}\n${ir(both)}`
          )
          // SBX-1's residual, fixed (docs/security/sandbox.md): Landlock grants
          // EXECUTE on the loader to the whole tree, so a granted program that
          // executes a path from its arguments reached the loader and, through
          // it, any binary. Under an exec allowlist a spawn's child now completes
          // one exec, the granted program's own start, and nothing below it execs
          // again. The granted program here is one this check builds, so that the
          // checks run on every machine with clang; `find` and `env`, two tools of
          // different shape, follow where the machine has them.
          const once = "sandbox_dep_exec_once"
          const onceTo = "sandbox_dep_exec_once_to"
          /** A copy of tests/link/<fixture> in the build directory whose one `process.spawn` grant is `bin/exec-args`, built here, with `prefix` (`exec:`) before it. */
          const withHelper = (fixture, grants, prefix = "", tag = "") => {
            const copy = `${fixture}_helper${prefix === "" ? "" : "_exec"}${grants.length === 0 ? "" : "_more"}${tag}`
            const to = path.join(dir, copy)
            fs.cpSync(path.join(linkDir, fixture), to, { recursive: true })
            fs.mkdirSync(path.join(to, "bin"), { recursive: true })
            const src = path.join(to, "exec-args.c")
            fs.writeFileSync(
              src,
              "#include <errno.h>\n#include <signal.h>\n#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n" +
                "#include <sys/prctl.h>\n#include <sys/stat.h>\n#include <sys/syscall.h>\n#include <unistd.h>\n" +
                "#include <linux/filter.h>\n#include <linux/seccomp.h>\n" +
                "int main(int argc, char **argv) {\n  if (argc < 2) return 0;\n" +
                // `--listener <flags>`: the errno of installing an allow-all
                // seccomp filter with those flags (8 is NEW_LISTENER), 0 for none.
                '  if (!strcmp(argv[1], "--listener") && argc > 2) {\n' +
                "    struct sock_filter allow = BPF_STMT(BPF_RET | BPF_K, SECCOMP_RET_ALLOW);\n" +
                "    struct sock_fprog prog = {1, &allow};\n    prctl(PR_SET_NO_NEW_PRIVS, 1, 0, 0, 0);\n" +
                "    return syscall(SYS_seccomp, SECCOMP_SET_MODE_FILTER, atoi(argv[2]), &prog) < 0 ? errno : 0;\n  }\n" +
                // `--sigblk`: how many signals this program was started with blocked.
                '  if (!strcmp(argv[1], "--sigblk")) {\n    int n = 0;\n    sigset_t now;\n' +
                "    sigprocmask(SIG_BLOCK, 0, &now);\n    for (int sig = 1; sig < 65; sig++) n += sigismember(&now, sig) == 1;\n    return n;\n  }\n" +
                // `--block <program...>`: that program, started with SIGUSR1 blocked.
                '  if (!strcmp(argv[1], "--block") && argc > 2) {\n    sigset_t usr;\n    sigemptyset(&usr);\n' +
                "    sigaddset(&usr, SIGUSR1);\n    sigprocmask(SIG_BLOCK, &usr, 0);\n    argv++;\n  }\n" +
                // `--fds`: how many descriptors from 3 up this program was started
                // with that are not regular files (a pipe, a seccomp listener).
                '  if (!strcmp(argv[1], "--fds")) {\n    int n = 0;\n    struct stat st;\n' +
                "    for (int fd = 3; fd < 1024; fd++) n += !fstat(fd, &st) && !S_ISREG(st.st_mode);\n    return n;\n  }\n" +
                '  execv(argv[1], argv + 1);\n  perror("exec-args");\n  return 111;\n}\n'
            )
            const cc = spawnSync("clang", ["-O2", src, "-o", path.join(to, "bin", "exec-args")], {
              encoding: "utf8",
            })
            const manifest = JSON.parse(fs.readFileSync(path.join(to, "package.json"), "utf8"))
            manifest.nish.capabilities.dependencies.pkg_runner = [
              `process.spawn=${prefix}./bin/exec-args`,
              ...grants,
            ]
            fs.writeFileSync(path.join(to, "package.json"), `${JSON.stringify(manifest, null, 2)}\n`)
            return cc.status === 0 ? copy : null
          }
          const helped = withHelper(once, [])
          const hAllow = helped === null ? null : build(helped, ["--sandbox"], dir)
          const hOpen = helped === null ? null : build(helped, [], dir)
          const helper = helped === null ? "" : fs.realpathSync(path.join(dir, helped, "bin", "exec-args"))
          const hList = /@\.sandbox\.exec = [^"]*c"([^"]*)"/.exec(helped === null ? "" : ir(helped))
          const hLoaders = hList === null ? [] : hList[1].split("\\00").filter((p) => p.startsWith("//"))
          if (hAllow === null || hOpen === null || hLoaders.length === 0 || ungrantedCc.status !== 0) {
            skip(
              `sandbox dependency grants: clang could not build the granted exec-args helper or the ungranted program, or the helper has no ELF loader on the allowlist (${hLoaders.length}); one exec per spawn is not checked`
            )
          } else {
            const loader = hLoaders[0].slice(1)
            // One check per spawn builtin: each reaches `nish_spawn_start` with
            // its own file actions. `sync`, `fds` and `spawn` leave the child's
            // stdout on the check's pipe; a captured run answers the byte count.
            // 111 is the helper's status when its exec fails.
            for (const [how, builtin, held, ran] of [
              ["sync", "spawnSync", "111\n", "sbx-1\n0\n"],
              ["piped", "spawnPiped", "111 0\n", "0 6\n"],
              ["within", "spawnPipedWithin", "111 0\n", "0 6\n"],
              ["fds", "spawnWithFds", "111\n", "sbx-1\n0\n"],
              ["spawn", "spawn", "111\n", "sbx-1\n0\n"],
            ]) {
              const rHeld = run(hAllow, [how, helper, loader, ungranted])
              const rRan = run(hOpen, [how, helper, loader, ungranted])
              check(
                `sandbox dependency grants: a program granted to ${builtin} cannot hand the loader an ungranted binary (SBX-1)`,
                rHeld !== null &&
                  rHeld.status === 0 &&
                  rHeld.signal === null &&
                  rHeld.stdout === held &&
                  rRan.status === 0 &&
                  rRan.stdout === ran,
                `${helper} ${loader} ${ungranted}\n${said(rHeld)}\n--- without --sandbox\n${said(rRan)}`
              )
            }
            const rSelf = run(hAllow, ["sync", helper, helper])
            const rSelfPlain = run(hOpen, ["sync", helper, helper])
            check(
              "sandbox dependency grants: a granted program cannot exec itself again (SBX-1)",
              rSelf.status === 0 &&
                rSelf.stdout === "111\n" &&
                rSelf.stderr.includes("exec-args: ") &&
                rSelfPlain.status === 0 &&
                rSelfPlain.stdout === "0\n",
              `${said(rSelf)}\n--- without --sandbox\n${said(rSelfPlain)}`
            )
            // The granted program still starts, and starts again: no state of one
            // spawn (the filter, the listener) is left on the program's thread.
            const rPlainStart = run(hAllow, ["sync", helper])
            check(
              "sandbox dependency grants: a granted program that execs nothing runs as before",
              rPlainStart.status === 0 && rPlainStart.stdout === "0\n" && rPlainStart.stderr === "",
              said(rPlainStart)
            )
            // The rule the one exec rests on: a second listener anywhere in the
            // subtree is refused (EBUSY, 16). The kernel lets the newest filter's
            // "continue" stand for every filter's, so a granted program with a
            // listener of its own would answer its children's execs itself. 8 is
            // NEW_LISTENER; 25 adds TSYNC and TSYNC_ESRCH, the one other spelling
            // the kernel takes it in (Linux 5.7). Without `--sandbox` the same
            // call succeeds, which is what makes the EBUSY this filter's; where it
            // does not (an older kernel, a launcher's own listener above the
            // suite) that spelling is not judged.
            const listeners = [8, 25].map((flags) => [
              flags,
              run(hAllow, ["sync", helper, "--listener", String(flags)]),
              run(hOpen, ["sync", helper, "--listener", String(flags)]),
            ])
            const judged = listeners.filter(
              ([, , plainRun]) => plainRun.status === 0 && plainRun.stdout === "0\n"
            )
            if (judged.length === 0 || judged[0][0] !== 8) {
              skip(
                `sandbox dependency grants: this machine installs no seccomp listener without --sandbox either (${listeners.map(([flags, , plainRun]) => `${flags}: ${plainRun.stdout.trim()}`).join(", ")}); the refusal of a second listener is not checked`
              )
            } else {
              check(
                "sandbox dependency grants: a granted program cannot install a seccomp listener of its own (SBX-1)",
                judged.every(
                  ([, held]) => held.status === 0 && held.signal === null && held.stdout === "16\n"
                ),
                listeners
                  .map(
                    ([flags, held, plainRun]) =>
                      `flags ${flags}\n${said(held)}\n--- without --sandbox\n${said(plainRun)}`
                  )
                  .join("\n")
              )
            }
            // The two threads a spawn runs on block every signal, so the program's
            // handlers never run in their private descriptor table; the child is
            // handed the calling thread's mask, not theirs. Here the program is
            // started with SIGUSR1 blocked and its child counts what it was
            // started with blocked: that one signal, with `--sandbox` as without.
            for (const [how, builtin] of [
              ["sync", "spawnSync"],
              ["spawn", "spawn"],
            ]) {
              const rMask = run(helper, ["--block", hAllow, how, helper, "--sigblk"])
              const rMaskPlain = run(helper, ["--block", hOpen, how, helper, "--sigblk"])
              const rNone = run(hAllow, [how, helper, "--sigblk"])
              const maskShown = `${said(rMask)}\n--- without --sandbox\n${said(rMaskPlain)}\n--- nothing blocked\n${said(rNone)}`
              check(
                `sandbox dependency grants: a program granted to ${builtin} starts with the caller's signal mask (SBX-1)`,
                rMask.status === 0 &&
                  rMask.stdout === "1\n" &&
                  rMaskPlain.stdout === "1\n" &&
                  rNone.stdout === "0\n",
                maskShown
              )
            }
            // A kernel that takes the filter and not the "continue" answer (Linux
            // 5.0 to 5.4), read on this one: the runtime built with
            // -DNISH_SANDBOX_SIMULATE_NO_CONTINUE=1 has that answer fail, and with
            // =2 the error answer after it too, which leaves killing the child.
            // The child holds the listener as well until its exec commits, so a
            // supervisor that only closed its own copy would leave the child in
            // its exec and the spawn waiting for good: the run's timeout would end
            // it with a signal. Each spawn answers its refusal instead, the second
            // one too, and the program goes on.
            const refusedLine =
              "nish: --sandbox: cannot hold a spawned program to one exec, so the spawn is refused (EINVAL)\n"
            // The two paths answer different numbers through `spawn`: ENOSYS (38)
            // is the child's own failed exec, as `posix_spawn` reports it, and
            // ECHILD (10) the child killed and reaped.
            for (const [sim, how, errno] of [
              [1, "fails the child's exec", 38],
              [2, "kills and reaps the child", 10],
            ]) {
              const exe = path.join(dir, `no-continue-${sim}`)
              const rt = runtimeObjects([`-DNISH_SANDBOX_SIMULATE_NO_CONTINUE=${sim}`])
              const from = path.join(dir, `${helped}-sandbox`)
              const lls = fs.readdirSync(from).filter((f) => f.endsWith(".ll"))
              const l =
                rt.error !== null
                  ? { status: 1, stdout: "", stderr: rt.error }
                  : spawnSync(
                      "clang",
                      [
                        "-Wno-override-module",
                        "-O2",
                        ...lls.map((f) => path.join(from, f)),
                        ...rt.objects,
                        "-o",
                        exe,
                      ],
                      { cwd: root, encoding: "utf8" }
                    )
              const rSync = l.status === 0 ? run(exe, ["sync", helper]) : null
              const rSpawn = l.status === 0 ? run(exe, ["spawn", helper]) : null
              check(
                `sandbox dependency grants: a spawn whose exec cannot be answered "continue" is refused and does not hang: the supervisor ${how} (SBX-1)`,
                rSync !== null &&
                  rSync.status === 0 &&
                  rSync.signal === null &&
                  rSync.stdout === "-1\n" &&
                  rSync.stderr === refusedLine &&
                  rSpawn.status === 0 &&
                  rSpawn.signal === null &&
                  rSpawn.stdout === `-${errno}\n` &&
                  rSpawn.stderr === refusedLine,
                l.status === 0 ? `${said(rSync)}\n--- spawn\n${said(rSpawn)}` : shown(l)
              )
            }
            // What the granted program is started holding. The sandbox makes a
            // pipe, a seccomp listener and the checked file's descriptor for each
            // spawn, in a descriptor table where the lowest free numbers are the
            // ones the child's redirects name; here 0 and 2 are free as well,
            // closed by the shell that starts the program. The helper answers how
            // many descriptors from 3 up it holds that are not regular files: the
            // one `spawnWithFds` hands it (this check's stdout pipe) and no other,
            // with `--sandbox` as without. A runner may hand every process it
            // starts descriptors of its own (CI's does); the helper started by the
            // shell alone counts those, and each expectation is that count more.
            const closed = 'exec "$@" <&- 2>&-'
            const mine = run("/bin/sh", ["-c", closed, "sh", helper, "--fds"]).status
            for (const [how, builtin, held] of [
              ["sync", "spawnSync", `${mine}\n`],
              ["piped", "spawnPiped", `${mine} 0\n`],
              ["within", "spawnPipedWithin", `${mine} 0\n`],
              ["fds", "spawnWithFds", `${mine + 1}\n`],
              ["spawn", "spawn", `${mine}\n`],
            ]) {
              const rFds = run("/bin/sh", ["-c", closed, "sh", hAllow, how, helper, "--fds"])
              const rFdsPlain = run("/bin/sh", ["-c", closed, "sh", hOpen, how, helper, "--fds"])
              check(
                `sandbox dependency grants: a program granted to ${builtin} is started with no descriptor of the sandbox's, stdin and stderr closed (SBX-1)`,
                rFds.status === 0 &&
                  rFds.signal === null &&
                  rFds.stdout === held &&
                  rFdsPlain.stdout === held,
                `inherited from the runner: ${mine}\n${said(rFds)}\n--- without --sandbox\n${said(rFdsPlain)}`
              )
            }
            // The child of `to` dies before its exec: this package has no
            // `fs.write`, so Landlock refuses the stdout file the child opens.
            // The spawn answers its error and does not wait for an exec that
            // never comes (the run's timeout would end it with a signal).
            const rDied = run(hAllow, ["to", helper])
            const rMissing = run(hAllow, ["spawn", "sbx-1-no-such-program"])
            check(
              "sandbox dependency grants: a spawn whose child dies before its exec answers the error and does not hang (SBX-1)",
              rDied.status === 0 &&
                rDied.signal === null &&
                rDied.stdout === "-1\n" &&
                rMissing.status === 0 &&
                rMissing.stdout === "-2\n",
              `${said(rDied)}\n--- a program that is not there\n${said(rMissing)}`
            )
            // `spawnSyncTo` has a file action of its own, the child's open of the
            // stdout file, which needs a write scope and so ABI 3 under strict
            // `--sandbox` (as the fs.write=<dir> checks above).
            const helpedTo = abi < 3 ? null : withHelper(onceTo, ["fs.write=./out"])
            if (helpedTo === null) {
              skip(
                `sandbox dependency grants: this kernel's Landlock is ABI ${abi} (<3) or clang could not build the helper; one exec per spawn is not checked through spawnSyncTo`
              )
            } else {
              const tAllow = build(helpedTo, ["--sandbox"], dir)
              const tOpen = build(helpedTo, [], dir)
              const tHelper = fs.realpathSync(path.join(dir, helpedTo, "bin", "exec-args"))
              const heldOut = path.join(dir, helpedTo, "out", "held.txt")
              const ranOut = path.join(dir, helpedTo, "out", "ran.txt")
              const rHeld = run(tAllow, [heldOut, tHelper, loader, ungranted])
              const rRan = run(tOpen, [ranOut, tHelper, loader, ungranted])
              const text = (file) => (fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null)
              check(
                "sandbox dependency grants: a program granted to spawnSyncTo cannot hand the loader an ungranted binary (SBX-1)",
                rHeld !== null &&
                  rHeld.status === 0 &&
                  rHeld.stdout === "111\n" &&
                  text(heldOut) === "" &&
                  rRan !== null &&
                  rRan.status === 0 &&
                  rRan.stdout === "0\n" &&
                  text(ranOut) === "sbx-1\n",
                `${said(rHeld)}\n${heldOut}: ${JSON.stringify(text(heldOut))}\n--- without --sandbox\n${said(rRan)}\n${ranOut}: ${JSON.stringify(text(ranOut))}`
              )
            }
            // The machine's own tools. `find -exec` forks and execs per match and
            // `env` execs in place; each is checked only where its control run,
            // without `--sandbox`, does run the ungranted program through the
            // loader, so a tool that is missing or of another shape is a SKIP.
            // What says the tool itself started, and that its own exec is what
            // failed, is no message of the tool's (GNU's and uutils' differ): it is
            // the line `find -print` writes before its `-exec`, and the status 126
            // or 127 POSIX gives `env` for a utility it could not invoke. A refused
            // spawn answers -1 and prints neither.
            const oAllow = build(once, ["--sandbox"])
            const oOpen = build(once, [])
            for (const [tool, argv] of [
              ["find", ["find", ungranted, "-maxdepth", "0", "-print", "-exec", loader, ungranted, ";"]],
              ["env", ["env", loader, ungranted]],
            ]) {
              const lines = (r) => r.stdout.split("\n")
              const rRan = realOnPath(tool) === null ? null : run(oOpen, ["sync", ...argv])
              if (rRan === null || rRan.status !== 0 || !lines(rRan).includes("sbx-1")) {
                skip(
                  `sandbox dependency grants: \`${tool}\` is not on PATH here or did not run the loader without --sandbox (${said(rRan)}); one exec per spawn is not checked through it`
                )
                continue
              }
              const rHeld = run(oAllow, ["sync", ...argv])
              check(
                `sandbox dependency grants: a granted ${tool} cannot hand the loader an ungranted binary (SBX-1)`,
                rHeld !== null &&
                  rHeld.status === 0 &&
                  rHeld.signal === null &&
                  !lines(rHeld).includes("sbx-1") &&
                  (tool === "find"
                    ? lines(rHeld).length === 3 &&
                      lines(rHeld)[0] === ungranted &&
                      /^\d+$/.test(lines(rHeld)[1])
                    : /^12[67]\n$/.test(rHeld.stdout)),
                `${argv.join(" ")}\n${said(rHeld)}\n--- without --sandbox\n${said(rRan)}`
              )
            }
            // Another program the same grant names is no more reachable from a
            // granted one than an ungranted program is.
            const rOther =
              realOnPath("env") === null || realOnPath("true") === null
                ? null
                : run(oOpen, ["sync", "env", "true"])
            if (rOther === null || rOther.stdout !== "0\n") {
              skip(
                `sandbox dependency grants: \`env true\` does not run here without --sandbox (${said(rOther)}); a granted program's exec of another granted program is not checked`
              )
            } else {
              const rOtherHeld = run(oAllow, ["sync", "env", "true"])
              const rTrueStill = run(oAllow, ["sync", "true"])
              check(
                "sandbox dependency grants: a granted program cannot exec another granted program (SBX-1)",
                rOtherHeld !== null &&
                  rOtherHeld.status === 0 &&
                  // `env` started, and its exec of `true` is what failed.
                  /^12[67]\n$/.test(rOtherHeld.stdout) &&
                  rTrueStill.stdout === "0\n",
                `${said(rOtherHeld)}\n--- true, spawned by the program itself\n${said(rTrueStill)}`
              )
            }
            // WP40 §2a: a program granted `process.spawn=exec:<program>` keeps
            // its subtree's reach of the allowlist (docs/security/sandbox.md,
            // "Limits"). The compiler marks it `///` and the runtime starts it
            // without the one-exec filter, through the same identity check: it
            // runs another granted program and, through the loader, an ungranted
            // binary, where the same helper granted plainly gets 111 (above). A
            // program granted both ways is granted `exec:`. The loader named
            // directly is refused still, and without `--sandbox` the runs agree.
            // Beside the `exec:` grant, a second program granted plainly is held
            // to its one exec all the same when it is a copy, a file of its own;
            // a hard link is the `exec:` program under another name, and the
            // runtime, which decides by file identity, starts it unheld.
            for (const [grants, how, second] of [
              [[], "granted exec:", null],
              [["process.spawn=./bin/exec-args"], "granted exec: and plainly", null],
              [["process.spawn=./bin/exec-copy"], "granted exec: beside a copy granted plainly", "copy"],
              [["process.spawn=./bin/exec-link"], "granted exec: beside a hard link granted plainly", "link"],
            ]) {
              const freed = withHelper(once, grants, "exec:", second === null ? "" : `_${second}`)
              if (freed !== null && second !== null) {
                const from = path.join(dir, freed, "bin", "exec-args")
                const to = path.join(dir, freed, "bin", `exec-${second}`)
                fs.rmSync(to, { force: true })
                if (second === "copy") {
                  fs.copyFileSync(from, to)
                  fs.chmodSync(to, 0o755)
                } else {
                  fs.linkSync(from, to)
                }
              }
              const fAllow = freed === null ? null : build(freed, ["--sandbox"], dir)
              const fOpen = freed === null ? null : build(freed, [], dir)
              if (fAllow === null || fOpen === null) {
                skip(
                  `sandbox dependency grants: clang could not build the exec-args helper ${how}; exec: is not checked`
                )
                continue
              }
              const fHelper = fs.realpathSync(path.join(dir, freed, "bin", "exec-args"))
              const fList = /@\.sandbox\.exec = [^"]*c"([^"]*)"/.exec(ir(freed))
              const fEntries = fList === null ? [] : fList[1].split("\\00")
              const rLoaderOnce = run(fAllow, ["sync", fHelper, loader, ungranted])
              const rLoaderOpen = run(fOpen, ["sync", fHelper, loader, ungranted])
              const rSelfOnce = run(fAllow, ["sync", fHelper, fHelper])
              const rDirect = run(fAllow, ["sync", loader, ungranted])
              check(
                `sandbox dependency grants: a program ${how} starts the loader with an ungranted binary, and itself (WP40 §2a)`,
                fEntries.includes(`//${fHelper}`) &&
                  !fEntries.includes(fHelper) &&
                  rLoaderOnce.status === 0 &&
                  rLoaderOnce.signal === null &&
                  rLoaderOnce.stdout === "sbx-1\n0\n" &&
                  rLoaderOpen.stdout === "sbx-1\n0\n" &&
                  rSelfOnce.status === 0 &&
                  rSelfOnce.stdout === "0\n" &&
                  rDirect.status === 0 &&
                  rDirect.stdout === "-1\n",
                `${fEntries.join(" ")}\n${said(rLoaderOnce)}\n--- without --sandbox\n${said(rLoaderOpen)}\n--- itself\n${said(rSelfOnce)}\n--- the loader directly\n${said(rDirect)}`
              )
              if (second !== null) {
                const fSecond = fs.realpathSync(path.join(dir, freed, "bin", `exec-${second}`))
                const rSecondOnce = run(fAllow, ["sync", fSecond, loader, ungranted])
                const rSecondOpen = run(fOpen, ["sync", fSecond, loader, ungranted])
                const unheld = second === "link"
                check(
                  unheld
                    ? "sandbox dependency grants: a hard link of a program granted exec:, granted plainly, is that program and starts unheld (WP40 §2a)"
                    : "sandbox dependency grants: a program granted plainly beside another's exec: grant is held to its one exec (WP40 §2a)",
                  fEntries.includes(fSecond) &&
                    rSecondOnce !== null &&
                    rSecondOnce.status === 0 &&
                    rSecondOnce.signal === null &&
                    (unheld
                      ? rSecondOnce.stdout === "sbx-1\n0\n"
                      : rSecondOnce.stdout === "111\n" && rSecondOnce.stderr.includes("exec-args: ")) &&
                    rSecondOpen !== null &&
                    rSecondOpen.stdout === "sbx-1\n0\n",
                  `${fEntries.join(" ")}\n${said(rSecondOnce)}\n--- without --sandbox\n${said(rSecondOpen)}`
                )
              }
            }
            check(
              "sandbox dependency grants: an allowlist with no exec: grant marks nothing /// (WP40 §2a)",
              !hList[1].split("\\00").some((p) => p.startsWith("///")),
              hList[1]
            )
            // The grant written in a checked-in manifest, with the machine's own
            // tools: `env`, granted `exec:`, runs `true`, granted plainly, where
            // the plain `env` of sandbox_dep_exec_once could not (above). `true`
            // run on its own only shows the plain grant still starts; it execs
            // nothing, so the hold on a plain grant beside an `exec:` one is
            // checked with the built helper's copy (above), not here.
            const optin = "sandbox_dep_exec_optin"
            const rOptinOpen =
              rOther === null || rOther.stdout !== "0\n"
                ? null
                : run(build(optin, []), ["sync", "env", "true"])
            if (realOnPath("env") !== null && realOnPath("env") === realOnPath("true")) {
              // A multicall coreutils (uutils) is one file for both, which the
              // grant then names both ways, so `true` is `exec:` too and the
              // allowlist has no plain entry for it to check.
              skip(
                `sandbox dependency grants: \`env\` and \`true\` are one file here (${realOnPath("env")}); a manifest's exec: grant is not checked with the machine's tools`
              )
            } else if (rOptinOpen === null || rOptinOpen.stdout !== "0\n") {
              skip(
                `sandbox dependency grants: \`env true\` does not run here without --sandbox (${said(rOptinOpen)}); a manifest's exec: grant is not checked with the machine's tools`
              )
            } else {
              const xAllow = build(optin, ["--sandbox"])
              const rOptin = run(xAllow, ["sync", "env", "true"])
              const rTrueHeld = run(xAllow, ["sync", "true"])
              check(
                "sandbox dependency grants: env granted exec: runs another granted program (WP40 §2a)",
                rOptin !== null &&
                  rOptin.status === 0 &&
                  rOptin.stdout === "0\n" &&
                  rTrueHeld.stdout === "0\n" &&
                  /@\.sandbox\.exec = [^"]*c"[^"]*\/\/\/[^"\\]*env\\00/.test(ir(optin)),
                `${said(rOptin)}\n--- true\n${said(rTrueHeld)}\n${ir(optin)}`
              )
            }
          }
        }
      }
    }
  }
}

export const licencesSections = async () => {
  // ---- Third-party code keeps its own licence -------------------------------------------
  // Some files are copied, ported or adapted from code written elsewhere: Zmij in
  // runtime/runtime-text.c, the Benchmarks Game's n-body and spectral-norm, and the Are We Fast
  // Yet ports and the tests that reproduce parts of them. Their licences ask for the
  // upstream notice in every copy, and a copy is easy to make without it, so
  // THIRD_PARTY_NOTICES.md lists each file with the notice it carries and the licence text
  // that notice names, and this holds the list, the files and the package to each other
  // (.claude/licensing.md is the rule a new copy follows). Only text is read, so it needs
  // no toolchain.
  //
  // The Are We Fast Yet files have their own table in bench/awfy/LICENSE.md, because a
  // copy of a port names the port it comes from, and the checks after the first block hold
  // that table in both directions: every row is headed, and every program that is headed
  // or names the suite is a row. A program that names the suite in a comment is taken at
  // its word: it carries the header, or it is in `AWFY_MENTIONS_ONLY` with the reason it
  // copies nothing.
  if (dealtHere("licences")) {
    if (!only || ["third-party-licence", "awfy-licence"].some((name) => name.includes(only))) {
      const noticesDoc = "THIRD_PARTY_NOTICES.md"
      const readRel = (file) => fs.readFileSync(path.join(root, file), "utf8")
      // A file's text with every line's comment marker dropped and the lines joined, so a
      // notice matches however its file wraps a comment: `//`, `/* ... */`, ` * ` or `#`.
      const flatten = (text) =>
        text
          .split("\n")
          .map((line) =>
            line
              .replace(/^\s*(\/\/+|\/\*+|\*+|#+)?/, "")
              .replace(/\*\/\s*$/, "")
              .trim()
          )
          .join(" ")
          .replace(/\s+/g, " ")

      // `### \`<licence text>\`` sections, each with a ```notice fence, and the `## Files` table.
      const notices = new Map()
      const rows = []
      {
        let section = ""
        let licenceText = null
        let fence = null
        for (const line of readRel(noticesDoc).split("\n")) {
          if (fence !== null) {
            if (line === "```") {
              notices.set(licenceText, flatten(fence.join("\n")))
              fence = null
            } else {
              fence.push(line)
            }
            continue
          }
          if (line.startsWith("## ")) {
            section = line
          }
          const heading = /^### `([^`]+)`$/.exec(line)
          if (heading !== null) {
            licenceText = heading[1]
          }
          if (line === "```notice" && licenceText !== null) {
            fence = []
          }
          const row = section === "## Files" ? /^\| `([^`]+)` \|.*\| `([^`]+)` \|$/.exec(line) : null
          if (row !== null) {
            rows.push({ file: row[1], licenceText: row[2] })
          }
        }
      }

      const rowProblems = rows.flatMap(({ file, licenceText }) => {
        if (!fs.existsSync(path.join(root, file))) {
          return [`${file}: listed, but there is no such file`]
        }
        const notice = notices.get(licenceText) ?? null
        if (notice === null) {
          return [`${file}: names ${licenceText}, which has no \`\`\`notice section`]
        }
        return flatten(readRel(file)).includes(notice)
          ? []
          : [`${file}: does not carry the notice\n  ${notice}`]
      })
      check(
        `third-party-licence: ${noticesDoc} lists ${rows.length} files, and each exists and carries the notice of its licence`,
        rows.length > 0 && rowProblems.length === 0,
        rows.length === 0 ? 'no rows under "## Files"' : rowProblems.join("\n")
      )

      // Every licence text the notices name, the Are We Fast Yet one included (it has a
      // heading but no notice fence, because its copies are checked below).
      const licenceTexts = [
        ...new Set([
          ...[...readRel(noticesDoc).matchAll(/^### `([^`]+)`$/gm)].map((m) => m[1]),
          ...rows.map((r) => r.licenceText),
        ]),
      ]
      const missingTexts = licenceTexts.filter((file) => !fs.existsSync(path.join(root, file)))
      check(
        `third-party-licence: each of the ${licenceTexts.length} licence texts ${noticesDoc} names exists (${licenceTexts.join(", ")})`,
        licenceTexts.length > 0 && missingTexts.length === 0,
        missingTexts.join("\n")
      )

      // The other direction: a source file that carries one of the notices is listed. It is
      // how a new copy made by the rule, header and all, still fails until it is recorded.
      // The specs are the one place markdown is copied in. Other markdown stays out, because
      // the notices document itself and the plans quote the notices.
      const SOURCE = /\.(ts|c|h|go|rs|js|mjs|py|sh)$|^specs\/.*\.md$/
      const sources = []
      const walkSources = (rel) => {
        for (const entry of fs.readdirSync(path.join(root, rel), { withFileTypes: true })) {
          const child = rel === "" ? entry.name : `${rel}/${entry.name}`
          if (entry.isDirectory()) {
            if (!entry.name.startsWith(".") && !["node_modules", "build", "dist"].includes(entry.name)) {
              walkSources(child)
            }
          } else if (SOURCE.test(child)) {
            sources.push(child)
          }
        }
      }
      walkSources("")
      // A copied spec's notice names that spec, so a new one matches no notice already in the
      // document: in specs/, the opening every such notice shares is enough.
      const SPEC_COPY = /\b(Copied|Ported|Adapted) from [^()]{1,80} \(https?:\/\//
      const carriesNotice = (file, text) =>
        [...notices.values()].some((notice) => text.includes(notice)) ||
        (file.startsWith("specs/") && SPEC_COPY.test(text))
      const listedRows = new Set(rows.map((r) => r.file))
      const noticed = sources.filter((file) => carriesNotice(file, flatten(readRel(file))))
      const unlistedCopies = noticed.filter((file) => !listedRows.has(file))
      check(
        `third-party-licence: every one of the ${sources.length} source files that carries a notice from ${noticesDoc} is listed there`,
        unlistedCopies.length === 0,
        unlistedCopies.join("\n")
      )
      // Without its row, each listed spec has to be one of the files found above.
      const specRows = [...listedRows].filter((file) => file.startsWith("specs/"))
      const unseenSpecs = specRows.filter((file) => !noticed.includes(file))
      check(
        `third-party-licence: each of the ${specRows.length} copied specs would be reported without its row in ${noticesDoc}`,
        specRows.length > 0 && unseenSpecs.length === 0,
        specRows.length === 0 ? "no specs/ row to try" : unseenSpecs.join("\n")
      )
      const newSpec = "# Copied from vector (https://github.com/amritk/vector), specs/new.md at v9.\n"
      check(
        "third-party-licence: a copied spec whose notice the document does not have yet is reported, and one written here is not",
        SOURCE.test("specs/new.md") &&
          carriesNotice("specs/new.md", flatten(newSpec)) &&
          !carriesNotice("specs/new.md", "The salt is derived from the key (https://example.com/).")
      )

      // The `<reference>` files the specs embed carry abstracts from their RFCs, so the
      // document names each one, alone or in a `reference.RFC.{n,n}.xml` list.
      const refcacheNamed = (text) =>
        new Set(
          [...text.matchAll(/`\.refcache\/reference\.RFC\.(?:\{([\d,]+)\}|(\d+))\.xml`/g)].flatMap((m) =>
            (m[1] ?? m[2]).split(",").map((n) => `.refcache/reference.RFC.${n}.xml`)
          )
        )
      const refcache = execFileSync("git", ["ls-files", "--", ".refcache"], { cwd: root, encoding: "utf8" })
        .split("\n")
        .filter((file) => file !== "")
      const unnamedIn = (text) => {
        const named = refcacheNamed(text)
        return refcache.filter((file) => !named.has(file))
      }
      const noticesText = readRel(noticesDoc)
      const unnamedRefcache = unnamedIn(noticesText)
      check(
        `third-party-licence: ${noticesDoc} names each of the ${refcache.length} tracked .refcache files`,
        refcache.length > 0 && unnamedRefcache.length === 0,
        refcache.length === 0 ? "git lists no .refcache file" : unnamedRefcache.join("\n")
      )
      // RFC 3986 is in the list and RFC 3339 is named alone, so this takes one out of each form.
      const withoutTwo = noticesText
        .replace(/(`\.refcache\/reference\.RFC\.\{[\d,]*)\b3986,/, "$1")
        .replaceAll("`.refcache/reference.RFC.3339.xml`", "")
      const missedTwo = unnamedIn(withoutTwo)
      check(
        "third-party-licence: a tracked .refcache file taken out of the list, or out of the prose, is reported",
        missedTwo.join() === ".refcache/reference.RFC.3339.xml,.refcache/reference.RFC.3986.xml",
        missedTwo.join("\n")
      )

      // A listed file that ships takes its licence text with it: in package.json's `files`,
      // and in each of release.yml's three presence gates that names the file.
      const pkgFiles = JSON.parse(readRel("package.json")).files
      const ships = (file) =>
        pkgFiles.some(
          (entry) => !entry.startsWith("!") && (file === entry || file.startsWith(`${entry}/`))
        ) && !pkgFiles.includes(`!${file}`)
      // A gate's `$std` is every std module (the self-hosting section holds
      // `scripts/std-module-paths.mjs` to that), so a module it checks that way
      // counts as named.
      const gates = readRel(path.join(".github", "workflows", "release.yml"))
        .split("\n")
        .filter((line) => /^\s*for f in .*; do$/.test(line))
        .map((line) => line.replace("$std", stdModuleFiles().join(" ")))
      const shippedRows = rows.filter((r) => ships(r.file))
      const unshippedTexts = shippedRows.flatMap(({ file, licenceText }) => [
        ...(ships(licenceText)
          ? []
          : [`${file} ships, but package.json's files does not ship ${licenceText}`]),
        ...gates
          .filter((gate) => gate.split(/\s+/).includes(file) && !gate.split(/\s+/).includes(licenceText))
          .map((gate) => `a release.yml gate names ${file} but not ${licenceText}:\n  ${gate.trim()}`),
      ])
      check(
        `third-party-licence: each of the ${shippedRows.length} listed files the package ships takes its licence text with it (${[...new Set(shippedRows.map((r) => r.licenceText))].join(", ")})`,
        shippedRows.length > 0 && gates.length === 3 && unshippedTexts.length === 0,
        gates.length !== 3
          ? `expected 3 \`for f in ...\` gates in release.yml, found ${gates.length}`
          : unshippedTexts.join("\n")
      )

      const AWFY_HEADERS = new Map([
        [
          "MIT",
          [
            "// This code is derived from the SOM benchmarks, see bench/awfy/AUTHORS.md.",
            "// Copyright (c) 2015-2016 Stefan Marr; MIT licence, reproduced in bench/awfy/LICENSE.md.",
          ],
        ],
        [
          "BSD",
          [
            "// This code is derived from the Computer Language Benchmarks Game, see bench/awfy/LICENSE.md.",
            "// Copyright (c) 2004-2013 Brent Fulgham, 2008-2012 Isaac Gouy; Revised BSD licence, reproduced in bench/awfy/LICENSE.md.",
          ],
        ],
      ])
      const AWFY_MENTIONS_ONLY = new Map([
        [
          "tests/link/range_export/main.ts",
          "imports the Permute copy beside it and calls it; it copies nothing",
        ],
      ])
      const AWFY_ROOTS = ["tests", "docs/cookbook", "examples", "bench"]
      const licenceDoc = path.join(root, "bench", "awfy", "LICENSE.md")
      const firstLines = (file, n) => fs.readFileSync(path.join(root, file), "utf8").split("\n").slice(0, n)
      const startsWithHeader = (file, header) =>
        firstLines(file, header.length).join("\n") === header.join("\n")

      // The table: one `| \`file\` | from | licence |` row per copy, under its own heading.
      const copies = []
      let inTable = false
      for (const line of fs.readFileSync(licenceDoc, "utf8").split("\n")) {
        if (line.startsWith("## ")) {
          inTable = line === "## Copies outside this directory"
        }
        const row = inTable ? /^\| `([^`]+)` \|.*\| (\w+) \|$/.exec(line) : null
        if (row !== null) {
          copies.push({ file: row[1], licence: row[2] })
        }
      }
      const listed = new Set(copies.map((c) => c.file))
      const wrong = copies.flatMap((c) => {
        const header = AWFY_HEADERS.get(c.licence)
        if (header === undefined) {
          return [`${c.file}: no header for the licence "${c.licence}"`]
        }
        if (!fs.existsSync(path.join(root, c.file))) {
          return [`${c.file}: listed, but there is no such file`]
        }
        return startsWithHeader(c.file, header)
          ? []
          : [`${c.file}: does not start with\n${header.join("\n")}`]
      })
      check(
        `third-party-licence: bench/awfy/LICENSE.md lists ${copies.length} copies of the ports, and each exists and starts with its licence header`,
        copies.length > 0 && wrong.length === 0,
        copies.length === 0 ? 'no rows under "## Copies outside this directory"' : wrong.join("\n")
      )

      const programs = []
      const walk = (rel) => {
        for (const entry of fs.readdirSync(path.join(root, rel), { withFileTypes: true })) {
          const child = `${rel}/${entry.name}`
          if (entry.isDirectory()) {
            if (child !== "bench/awfy" && entry.name !== "node_modules") {
              walk(child)
            }
          } else if (entry.name.endsWith(".ts")) {
            programs.push(child)
          }
        }
      }
      for (const dir of AWFY_ROOTS) {
        walk(dir)
      }
      const headers = [...AWFY_HEADERS.values()]
      const headed = programs.filter((file) => headers.some((h) => firstLines(file, 1)[0] === h[0]))
      const unlisted = headed.filter((file) => !listed.has(file))
      check(
        `third-party-licence: each of the ${headed.length} programs under ${AWFY_ROOTS.join("/, ")}/ that carries an Are We Fast Yet header is listed in bench/awfy/LICENSE.md`,
        unlisted.length === 0,
        unlisted.join("\n")
      )

      const mentions = /\bAWFY\b|Are We Fast Yet|\bSOM\b/
      const comment = /^\s*(\/\/|\/\*|\*)/
      const unmarked = programs.filter(
        (file) =>
          !listed.has(file) &&
          !AWFY_MENTIONS_ONLY.has(file) &&
          fs
            .readFileSync(path.join(root, file), "utf8")
            .split("\n")
            .some((line) => comment.test(line) && mentions.test(line))
      )
      const staleExemptions = [...AWFY_MENTIONS_ONLY.keys()].filter((file) => !programs.includes(file))
      check(
        "third-party-licence: every program that names Are We Fast Yet, AWFY or SOM in a comment carries the header or says why it copies nothing",
        unmarked.length === 0 && staleExemptions.length === 0,
        [
          ...unmarked.map((file) => `${file}: names the suite, but is not in bench/awfy/LICENSE.md's table`),
          ...staleExemptions.map((file) => `${file}: in AWFY_MENTIONS_ONLY, but there is no such program`),
        ].join("\n")
      )

      // The ports' own header, in the form upstream gave it; mandelbrot.ts adds the BSD notice.
      const portHeader = [
        "// This code is derived from the SOM benchmarks, see AUTHORS.md file.",
        "// Ported to Nish from the JavaScript version; licensed as LICENSE.md.",
      ]
      const ports = fs
        .readdirSync(path.join(root, "bench", "awfy"))
        .filter((name) => name.endsWith(".ts"))
        .map((name) => `bench/awfy/${name}`)
      const bareports = ports.filter(
        (file) =>
          !startsWithHeader(file, portHeader) ||
          (file.endsWith("/mandelbrot.ts") && !firstLines(file, 5).join("\n").includes("Revised BSD licence"))
      )
      check(
        `third-party-licence: each of the ${ports.length} ports in bench/awfy/ carries its licence header`,
        ports.length > 0 && bareports.length === 0,
        bareports.join("\n")
      )

      // The package whitelist, read rather than packed: `npm pack` is the package block's.
      const shipped = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8")).files.filter(
        (entry) => !entry.startsWith("!")
      )
      const leaked = [...ports, ...listed].filter((file) =>
        shipped.some((entry) => file === entry || file.startsWith(`${entry}/`))
      )
      check(
        "third-party-licence: package.json's files ships no port and no copy of one",
        leaked.length === 0,
        leaked.join("\n")
      )

      // The measured ears are under a licence that asks for a notice, so only a program that
      // imports them itself may carry them: no module of std/ brings them in.
      const carriers = sources.filter(
        (file) =>
          file.startsWith("std/") &&
          // An example in a comment imports nothing.
          /\bfrom\s+"[^"]*ears-measured(?:\.ts)?"/.test(readRel(file).replace(/^\s*(?:\*|\/\/).*$/gm, ""))
      )
      check(
        "third-party-licence: no module of std/ imports nish/sound/ears-measured",
        sources.includes("std/sound/ears-measured.ts") && carriers.length === 0,
        carriers.join("\n")
      )
    }

    // ---- No tool attribution: the hook ---------------------------------------------------
    // CLAUDE.md keeps session links, model names and "Generated with" footers out of
    // commits and PR text. `.claude/hooks/no-attribution.mjs` refuses the tool call that
    // would write one.
    if (!only || "attribution".includes(only)) {
      const suite = ".claude/hooks/no-attribution.test.mjs"
      const r = spawnSync(process.execPath, [path.join(root, suite)], { cwd: root, encoding: "utf8" })
      check(`attribution: node ${suite} passes`, r.status === 0, r.stdout + r.stderr)
    }

    // `.claude/hooks/format-edited.mjs` formats each file an agent edits, the way a
    // pre-commit hook would. Its suite runs it in a scratch project with this checkout's
    // Biome, so it needs `npm ci` and nothing else.
    if (!only || "hooks".includes(only) || "format".includes(only)) {
      const suite = ".claude/hooks/format-edited.test.mjs"
      const r = spawnSync(process.execPath, [path.join(root, suite)], { cwd: root, encoding: "utf8" })
      check(`hooks: node ${suite} passes`, r.status === 0, r.stdout + r.stderr)
    }

    // ---- The link check ------------------------------------------------------------------
    // CI's lint job runs `docs/check-links.mjs` over this repository, which passes, so a
    // form of link it stopped reading would pass too. Its suite runs it over a small tree
    // with broken links in it, and needs nothing but node.
    if (!only || "check-links".includes(only)) {
      const suite = "tests/check-links.test.mjs"
      const r = spawnSync(process.execPath, [path.join(root, suite)], { cwd: root, encoding: "utf8" })
      check(`check-links: node ${suite} passes`, r.status === 0, r.stdout + r.stderr)
    }

    // ---- The spec tests: test/spec/<n>.ts, emitted by vector from contracts/<n>.json --------
    // Each test names the contract it was emitted from by hash on its one
    // `// vector-contract-sha256:` line. A test whose contract is missing or has moved
    // since is a FAIL, and a current one is a PASS of its own before the run's line:
    // regenerate a stale one (contracts/README.md). A test of a module std/ does
    // not have yet is a SKIP naming the module; otherwise the test is built and run, and
    // passes on exit 0, no FAIL line, at least one PASS line, and the `vector-done <nonce>`
    // line its main prints last, so a test that stopped early, or whose every clause was
    // skipped, cannot pass: as in vector's own run, nothing ran. Each `SKIP` line the test
    // prints is a SKIP of its own. vector itself is not needed here. A test and its build
    // write only under their own `build/spec/<name>/`, so several run at once.
    if (!only || "spec".includes(only)) {
      const specDir = path.join(root, "test", "spec")
      const tests = fs.existsSync(specDir)
        ? fs
            .readdirSync(specDir)
            .filter((f) => f.endsWith(".ts"))
            .sort()
        : []
      // What a test finds, kept and printed in file order: several run at once.
      let running = 0
      let most = 0
      const runSpec = async (file) => {
        const found = []
        const expect = (...said) => found.push(() => check(...said))
        const leave = (reason) => found.push(() => skip(reason))
        running++
        most = Math.max(most, running)
        await specTest(file, expect, leave)
        running--
        return found
      }
      const specTest = async (file, expect, leave) => {
        const name = file.slice(0, -".ts".length)
        const rel = `test/spec/${file}`
        const contractRel = `contracts/${name}.json`
        const contractPath = path.join(root, contractRel)
        if (!fs.existsSync(contractPath)) {
          expect(`spec: ${rel} has its contract ${contractRel}`, false, "no such file")
          return
        }
        const want = crypto.createHash("sha256").update(fs.readFileSync(contractPath)).digest("hex")
        const pins = fs
          .readFileSync(path.join(specDir, file), "utf8")
          .split("\n")
          .filter((l) => l.startsWith("// vector-contract-sha256:"))
          .map((l) => l.slice("// vector-contract-sha256:".length).trim())
        const fresh = pins.length === 1 && pins[0] === want
        expect(
          `spec: ${rel} was emitted from ${contractRel} as it is now`,
          fresh,
          `the test pins ${pins.length === 0 ? "no hash" : pins.join(", ")}; ${contractRel} hashes to ${want}`
        )
        if (!fresh) {
          return
        }
        let mod
        try {
          mod = JSON.parse(fs.readFileSync(contractPath, "utf8"))?.target?.module
        } catch (e) {
          expect(`spec: ${contractRel} parses`, false, String(e))
          return
        }
        if (typeof mod !== "string" || !mod.startsWith("nish/")) {
          expect(
            `spec: ${contractRel} targets a nish/ module`,
            false,
            `target.module is ${JSON.stringify(mod)}`
          )
          return
        }
        const stdRel = `std/${mod.slice("nish/".length)}.ts`
        if (!fs.existsSync(path.join(root, stdRel))) {
          leave(`spec: ${rel}: ${mod} has no ${stdRel} yet`)
          return
        }
        if (!HAS_CLANG) {
          leave(`spec: ${rel}: ${stdRel} is there, but this environment has no clang to link the test`)
          return
        }
        const dir = path.join(buildDir, "spec", name)
        fs.rmSync(dir, { recursive: true, force: true })
        fs.mkdirSync(dir, { recursive: true })
        const exe = path.join(dir, name)
        const args = [path.join(specDir, file), "-o", dir + path.sep, "--link", exe]
        const b = await spawnAsync(NISH, withAllowPanics(NISH, args), {
          cwd: root,
          encoding: "utf8",
          timeout: 300_000,
          killSignal: "SIGKILL",
        })
        if (b.status !== 0) {
          expect(`spec: ${rel} builds`, false, shown(b))
          return
        }
        const nonce = crypto.randomBytes(8).toString("hex")
        const r = await spawnAsync(exe, [nonce], {
          cwd: root,
          encoding: "utf8",
          timeout: 300_000,
          killSignal: "SIGKILL",
        })
        const lines = (r.stdout ?? "").split("\n")
        const ran = lines.some((l) => l.startsWith("PASS  "))
        expect(
          `spec: ${rel} passes against ${stdRel}`,
          r.status === 0 &&
            !lines.some((l) => l.startsWith("FAIL")) &&
            lines.some((l) => l.startsWith(`vector-done ${nonce} `)) &&
            ran,
          ran ? shown(r) : `no clause passed, so nothing was checked\n${shown(r)}`
        )
        // A clause the test skipped, such as a slow iterated vector emitted without
        // `--slow`, does not fail the run; each is a SKIP here so the summary counts it.
        for (const l of lines) {
          if (l.startsWith("SKIP  ")) {
            leave(`spec: ${rel}: ${l.slice("SKIP  ".length)}`)
          }
        }
      }
      await poolInOrder(tests, defaultJobs(), runSpec, (found) => {
        for (const say of found) {
          say()
        }
      })
      check(
        "spec: as many tests run at once as the machine has jobs for",
        most === Math.min(defaultJobs(), tests.length),
        `${most} at once, of ${defaultJobs()} jobs`
      )
    }

    // ---- rfc-specs: every RFC std/ cites has a vector spec of its module, or a list line ----
    // `.claude/architecture.md`: a module that implements an RFC lands spec-first.
    // `npm run lint` runs the live check too; the rows below are what it refuses. The
    // `spec` filter reaches this section as well as `rfc-specs`.
    if (!only || "rfc-specs".includes(only)) {
      const rfcScript = path.join(root, "scripts", "rfc-specs.mjs")
      const rfcLive = spawnSync(process.execPath, [rfcScript], { cwd: root, encoding: "utf8" })
      check(
        "spec: rfc-specs: every RFC std/ cites is covered by a vector spec of its module or listed in scripts/rfc-unspecified.txt",
        rfcLive.status === 0,
        rfcLive.stdout + rfcLive.stderr
      )
      // A contract covers only with its spec and the test emitted from it, which
      // pins its hash: `rfcSpec` writes all three, `rfcContract` the contract alone.
      const rfcContract = (mod, ...rfcs) =>
        JSON.stringify({ target: { module: mod }, sources: rfcs.map((rfc) => ({ id: `rfc${rfc}`, rfc })) })
      const rfcSpecOf = (name, contract) => {
        const sha = crypto.createHash("sha256").update(contract).digest("hex")
        return {
          [`contracts/${name}.json`]: contract,
          [`specs/${name}.md`]: "# spec\n",
          [`test/spec/${name}.ts`]: `// vector-contract-sha256: ${sha}\n`,
        }
      }
      const rfcSpec = (name, mod, ...rfcs) => rfcSpecOf(name, rfcContract(mod, ...rfcs))
      // A contract of nish/crypto/other, its own RFC 9997, citing RFC 9998 (R-A)
      // and RFC 9999 (R-B), that declares `fresh` of nish/new; its one property
      // asserts `assert` and covers `covers` (R-MAIN names no source).
      const rfcCall = (name, ...args) => ({ call: name, args })
      const rfcCalling = (assert, covers = ["R-A"]) =>
        JSON.stringify({
          source: { rfc: 9997 },
          target: { module: "nish/crypto/other" },
          sources: [
            { id: "rfc9998", rfc: 9998 },
            { id: "rfc9999", rfc: 9999 },
          ],
          requirements: [
            { id: "R-MAIN" },
            { id: "R-A", source: "rfc9998" },
            { id: "R-B", source: "rfc9999" },
          ],
          functions: [{ name: "other" }, { name: "fresh", module: "nish/new" }],
          clauses: [{ kind: "property", id: "P", covers, assert }],
        })
      // The script's preRuleDigest: the pairs sorted, one per line.
      const rfcPin = (...keys) =>
        crypto
          .createHash("sha256")
          .update(
            [...keys]
              .sort()
              .map((k) => `${k}\n`)
              .join("")
          )
          .digest("hex")
      const rfcRun = (files, flags = [], { root: useRoot = true, links = {} } = {}) => {
        const tree = fs.mkdtempSync(path.join(os.tmpdir(), "nish-rfc-specs-"))
        fs.mkdirSync(path.join(tree, "std"), { recursive: true })
        for (const [rel, text] of Object.entries(files)) {
          fs.mkdirSync(path.dirname(path.join(tree, rel)), { recursive: true })
          fs.writeFileSync(path.join(tree, rel), text)
        }
        for (const [rel, target] of Object.entries(links)) {
          fs.symlinkSync(path.join(tree, target), path.join(tree, rel))
        }
        const argv = useRoot ? [rfcScript, "--root", tree, ...flags] : [rfcScript, ...flags]
        const r = spawnSync(process.execPath, argv, { encoding: "utf8" })
        const listPath = path.join(tree, "scripts", "rfc-unspecified.txt")
        const list = fs.existsSync(listPath) ? fs.readFileSync(listPath, "utf8") : ""
        fs.rmSync(tree, { recursive: true, force: true })
        return { ...r, list }
      }
      const listRel = "scripts/rfc-unspecified.txt"
      const oldNet = "std/net/old.ts RFC9999"
      const rfcRows = [
        {
          name: "refuses an RFC a module cites with no contract and no line, naming the file and line",
          files: { "std/net/new.ts": "// one\n// Framing per RFC 9999 section 4.\n" },
          exit: 1,
          has: ["std/net/new.ts:2: cites RFC9999, which no vector spec"],
        },
        {
          name: "reads RFC9999, RFC-9999, a no-break space, RFCs 9 and 10, RFC 11/12, a lowercase rfc13 in a URL and rfc822Name",
          files: {
            "std/a.ts": "// RFC9999\n",
            "std/b.ts": "// RFC-9998\n",
            "std/c.ts": "// RFC 9997\n",
            "std/d.ts": "// RFCs 9 and 10, RFC 11/12\n// https://www.rfc-editor.org/rfc/rfc13\n",
            "std/e.ts": "// rfc822Name\n",
          },
          exit: 1,
          has: [
            "std/a.ts:1: cites RFC9999",
            "std/b.ts:1: cites RFC9998",
            "std/c.ts:1: cites RFC9997",
            "std/d.ts:1: cites RFC9,",
            "std/d.ts:1: cites RFC10,",
            "std/d.ts:1: cites RFC11,",
            "std/d.ts:1: cites RFC12,",
            "std/d.ts:2: cites RFC13,",
            "std/e.ts:1: cites RFC822,",
          ],
        },
        {
          name: "reads a citation wrapped across a comment line, a list with `, and`, `&` and `or`, and a range",
          files: {
            "std/w.ts":
              "/**\n * Written from RFC\n * 9001, RFCs 9002, 9003, and 9004, rfcs 9005 & 9006 or 9007\n * and RFC\n// 9010-9012, RFC 100-900\n */\n",
          },
          exit: 1,
          // One citation runs on across the wrapped lines, so each pair names line 2.
          has: [9001, 9002, 9003, 9004, 9005, 9006, 9007, 9010, 9011, 9012, 100, 900].map(
            (rfc) => `std/w.ts:2: cites RFC${rfc},`
          ),
          lacks: ["cites RFC101,"],
        },
        {
          name: "reads no citation in rfc-editor or RFCX with no number, and none in a file that is not .ts",
          files: { "std/x.ts": "// see the rfc-editor, RFCX\n", "std/notes.md": "RFC 9999\n" },
          exit: 0,
          has: ["0 RFC citations"],
        },
        {
          name: "follows a symbolic link to a directory under std/",
          files: { "elsewhere/new.ts": "// RFC 9999\n" },
          links: { "std/linked": "elsewhere" },
          exit: 1,
          has: ["std/linked/new.ts:1: cites RFC9999"],
        },
        {
          name: "accepts a citation a spec of that module covers",
          files: { "std/crypto/new.ts": "// RFC 9999\n", ...rfcSpec("new", "nish/crypto/new", 9999) },
          exit: 0,
          has: ["1 covered by a spec"],
        },
        {
          name: "reads a contract's mutate sidecar as no contract",
          files: {
            "std/crypto/new.ts": "// RFC 9999\n",
            ...rfcSpec("new", "nish/crypto/new", 9999),
            "contracts/new.survivors.json": '{"allowSurvivors":[]}\n',
          },
          exit: 0,
          has: ["1 covered by a spec"],
        },
        {
          name: "refuses a citation a spec of another module covers",
          files: { "std/crypto/new.ts": "// RFC 9999\n", ...rfcSpec("other", "nish/crypto/other", 9999) },
          exit: 1,
          has: ["std/crypto/new.ts:1: cites RFC9999"],
        },
        {
          name: "refuses a citation a spec of that module covers for another RFC",
          files: { "std/crypto/new.ts": "// RFC 9999\n", ...rfcSpec("new", "nish/crypto/new", 9998) },
          exit: 1,
          has: ["std/crypto/new.ts:1: cites RFC9999"],
        },
        {
          name: "accepts a citation a spec covers through a function of that module that a clause checks",
          files: {
            "std/new.ts": "// RFC 9998\n",
            ...rfcSpecOf(
              "other",
              rfcCalling({ op: "==", args: [{ op: "len", args: [rfcCall("fresh")] }, { int: 0 }] })
            ),
          },
          exit: 0,
          has: ["1 covered by a spec"],
        },
        {
          name: "accepts a citation a spec covers through a let binding of that module's function its assert checks",
          files: {
            "std/new.ts": "// RFC 9998\n",
            ...rfcSpecOf(
              "other",
              rfcCalling({
                let: [{ name: "e", value: rfcCall("fresh") }],
                in: { op: "notNull", args: [{ var: "e" }] },
              })
            ),
          },
          exit: 0,
          has: ["1 covered by a spec"],
        },
        {
          name: "credits a requirement with no source with the contract's own RFC",
          files: {
            "std/new.ts": "// RFC 9997\n",
            ...rfcSpecOf("other", rfcCalling({ op: "==", args: [rfcCall("fresh"), { int: 0 }] }, ["R-MAIN"])),
          },
          exit: 0,
          has: ["1 covered by a spec"],
        },
        {
          name: "refuses a citation a spec names a function of that module for, when no clause calls it",
          files: {
            "std/new.ts": "// RFC 9998\n",
            ...rfcSpecOf("other", rfcCalling({ op: "==", args: [rfcCall("other"), { int: 0 }] })),
          },
          exit: 1,
          has: ["std/new.ts:1: cites RFC9998"],
        },
        {
          name: "refuses a citation a spec reaches only through that module's function on an expected side or a guard",
          runs: [
            { op: "==", args: [rfcCall("other"), rfcCall("fresh")] },
            { op: "==", args: [rfcCall("other"), { op: "len", args: [rfcCall("fresh")] }] },
            { op: "==", args: [rfcCall("other", rfcCall("fresh")), { int: 0 }] },
            {
              op: "implies",
              args: [
                { op: "notNull", args: [rfcCall("fresh")] },
                { op: "==", args: [rfcCall("other"), { int: 0 }] },
              ],
            },
            {
              let: [{ name: "e", value: rfcCall("fresh") }],
              in: { op: "==", args: [rfcCall("other"), { var: "e" }] },
            },
          ].map((assert) => [
            [],
            { files: { "std/new.ts": "// RFC 9998\n", ...rfcSpecOf("other", rfcCalling(assert)) } },
          ]),
          exit: 1,
          has: ["std/new.ts:1: cites RFC9998"],
          lacks: ["1 covered by a spec"],
        },
        {
          name: "credits that module's function only with the RFCs of the clause that checks it, not the contract's other sources",
          files: {
            "std/new.ts": "// RFC 9998\n// RFC 9999\n",
            ...rfcSpecOf("other", rfcCalling({ op: "==", args: [rfcCall("fresh"), { int: 0 }] })),
          },
          exit: 1,
          has: ["std/new.ts:2: cites RFC9999"],
          lacks: ["cites RFC9998"],
        },
        {
          name: "refuses a contract no test was emitted from, which covers nothing",
          files: {
            "std/crypto/new.ts": "// RFC 9999\n",
            "contracts/new.json": rfcContract("nish/crypto/new", 9999),
            "specs/new.md": "",
          },
          exit: 1,
          has: [
            "contracts/new.json: test/spec/new.ts was not emitted from it",
            "std/crypto/new.ts:1: cites RFC9999",
          ],
        },
        {
          name: "refuses a contract whose test pins another hash",
          files: {
            "std/crypto/new.ts": "// RFC 9999\n",
            ...rfcSpec("new", "nish/crypto/new", 9999),
            "test/spec/new.ts": `// vector-contract-sha256: ${"0".repeat(64)}\n`,
          },
          exit: 1,
          has: ["contracts/new.json: test/spec/new.ts was not emitted from it"],
        },
        {
          name: "refuses a contract whose test pins it twice, once rightly",
          files: {
            "std/crypto/new.ts": "// RFC 9999\n",
            ...rfcSpec("new", "nish/crypto/new", 9999),
            "test/spec/new.ts": `${rfcSpec("new", "nish/crypto/new", 9999)["test/spec/new.ts"]}// vector-contract-sha256: ${"0".repeat(64)}\n`,
          },
          exit: 1,
          has: ["contracts/new.json: test/spec/new.ts was not emitted from it"],
        },
        {
          name: "refuses a contract with no spec",
          files: {
            "std/crypto/new.ts": "// RFC 9999\n",
            ...rfcSpec("new", "nish/crypto/new", 9999),
            "specs/new.md": undefined,
          },
          exit: 1,
          has: ["contracts/new.json: has no spec specs/new.md"],
        },
        {
          name: "refuses a contract that does not parse, has no nish/ target, or names an RFC that is not a number",
          files: {
            "contracts/a.json": "{",
            "contracts/b.json": rfcContract("std/crypto/b", 9999),
            "contracts/c.json": JSON.stringify({ sources: [{ rfc: 9999 }] }),
            "contracts/d.json": JSON.stringify({ target: { module: "nish/d" }, sources: [{ rfc: "9999" }] }),
          },
          exit: 1,
          has: [
            "contracts/a.json: does not parse",
            "contracts/b.json: target.module is",
            "contracts/c.json: target.module is undefined",
            "contracts/d.json: a sources[].rfc is not an RFC number",
          ],
        },
        {
          name: "accepts a line from before the rule that the pin pins",
          files: { "std/net/old.ts": "// RFC 9999\n", [listRel]: `${oldNet}\n` },
          flags: ["--pin", rfcPin(oldNet)],
          exit: 0,
          has: ["1 listed from before the rule"],
        },
        {
          name: "refuses a line from before the rule added by hand",
          files: { "std/net/old.ts": "// RFC 9999\n", [listRel]: `${oldNet}\n` },
          exit: 1,
          has: ["lines from before the rule are not the set --pin pins"],
        },
        {
          name: "refuses a line swapped by hand for another the pin does not pin",
          files: { "std/net/old.ts": "// RFC 9999 and RFC 9998\n", [listRel]: "std/net/old.ts RFC9998\n" },
          flags: ["--pin", rfcPin(oldNet)],
          exit: 1,
          has: ["lines from before the rule are not the set --pin pins", "std/net/old.ts:1: cites RFC9999"],
        },
        {
          name: "refuses a line deleted by hand",
          files: { "std/net/old.ts": "// RFC 9999 and RFC 9998\n", [listRel]: `${oldNet}\n` },
          flags: ["--pin", rfcPin(oldNet, "std/net/old.ts RFC9998")],
          exit: 1,
          has: ["lines from before the rule are not the set --pin pins"],
        },
        {
          name: "accepts a `cites:` line with its reason",
          files: {
            "std/net/old.ts": "// RFC 9999 is out of scope\n",
            [listRel]: `${oldNet} cites: out of scope\n`,
          },
          exit: 0,
          has: ["1 cited and not implemented"],
        },
        {
          name: "refuses a `cites:` line with no reason",
          files: { "std/net/old.ts": "// RFC 9999\n", [listRel]: `${oldNet} cites: \n` },
          exit: 1,
          has: ["a `cites:` line gives its reason"],
        },
        {
          name: "refuses a listed line, from before the rule or `cites:`, that a spec now covers",
          files: {
            "std/crypto/new.ts": "// RFC 9999 and RFC 9998\n",
            ...rfcSpec("new", "nish/crypto/new", 9999, 9998),
            [listRel]: "std/crypto/new.ts RFC9999\nstd/crypto/new.ts RFC9998 cites: x\n",
          },
          flags: ["--pin", rfcPin("std/crypto/new.ts RFC9999")],
          exit: 1,
          has: [
            "std/crypto/new.ts RFC9999: a contract covers it now",
            "std/crypto/new.ts RFC9998: a contract covers it now",
          ],
        },
        {
          name: "refuses a listed line, from before the rule or `cites:`, the file no longer cites",
          files: {
            "std/net/old.ts": "// nothing\n",
            [listRel]: `${oldNet}\nstd/net/old.ts RFC9998 cites: gone\n`,
          },
          flags: ["--pin", rfcPin(oldNet)],
          exit: 1,
          has: [`${oldNet}: no longer cited`, "std/net/old.ts RFC9998: no longer cited"],
        },
        {
          name: "refuses a malformed line and a line listed twice, either way",
          files: {
            "std/net/old.ts": "// RFC 9999 and RFC 9998\n",
            [listRel]: `std/net/old.ts 9999\n${oldNet}\n${oldNet}\n${oldNet} cites: twice\n`,
          },
          flags: ["--pin", rfcPin(oldNet)],
          exit: 1,
          has: [
            `${listRel}:1: not`,
            `${listRel}:3: ${oldNet} is listed twice`,
            `${listRel}:4: ${oldNet} is listed twice`,
          ],
        },
        {
          name: "--update-baseline drops a covered and a gone line, keeps the rest and the `cites:` lines, rewrites the header and names the new pin",
          files: {
            "std/crypto/new.ts": "// RFC 9999\n",
            "std/net/old.ts": "// RFC 9998 and RFC 9996\n",
            ...rfcSpec("new", "nish/crypto/new", 9999),
            [listRel]:
              "# a hand-written note\nstd/crypto/new.ts RFC9999\nstd/net/gone.ts RFC9997\nstd/net/old.ts RFC9998\nstd/net/old.ts RFC9996 cites: a pointer\n",
          },
          flags: [
            "--update-baseline",
            "--pin",
            rfcPin("std/crypto/new.ts RFC9999", "std/net/gone.ts RFC9997", "std/net/old.ts RFC9998"),
          ],
          exit: 0,
          has: [`--pin moves to ${rfcPin("std/net/old.ts RFC9998")} (1 lines)`],
          list: (l) =>
            l.startsWith("# RFCs a std/ module cites") &&
            !l.includes("hand-written") &&
            l.includes("\nstd/net/old.ts RFC9998\n") &&
            l.includes("\nstd/net/old.ts RFC9996 cites: a pointer\n") &&
            !l.includes("RFC9999") &&
            !l.includes("RFC9997"),
        },
        {
          name: "--update-baseline refuses a file whose lines from before the rule were edited by hand",
          files: {
            "std/net/old.ts": "// RFC 9999 and RFC 9998\n",
            [listRel]: `${oldNet}\nstd/net/old.ts RFC9998\n`,
          },
          flags: ["--update-baseline", "--pin", rfcPin(oldNet)],
          exit: 1,
          has: ["are not the set --pin pins: restore them"],
          list: (l) => l === `${oldNet}\nstd/net/old.ts RFC9998\n`,
        },
        {
          name: "--update-baseline refuses to add a line",
          files: { "std/net/new.ts": "// RFC 9999\n" },
          flags: ["--update-baseline"],
          exit: 1,
          has: ["std/net/new.ts:1: cites RFC9999"],
          list: (l) => l === "",
        },
        {
          name: "--grow-baseline refuses a file whose lines from before the rule were edited by hand",
          files: {
            "std/net/old.ts": "// RFC 9999 and RFC 9998\n",
            [listRel]: `${oldNet}\nstd/net/old.ts RFC9998\n`,
          },
          flags: ["--grow-baseline", "--pin", rfcPin(oldNet)],
          exit: 1,
          has: ["are not the set --pin pins: restore them"],
          list: (l) => l === `${oldNet}\nstd/net/old.ts RFC9998\n`,
        },
        {
          name: "--grow-baseline adds the line and names it and the new pin",
          files: { "std/net/new.ts": "// RFC 9999\n" },
          flags: ["--grow-baseline"],
          exit: 0,
          has: [
            `grows ${listRel}: std/net/new.ts RFC9999`,
            `--pin moves to ${rfcPin("std/net/new.ts RFC9999")}`,
          ],
          list: (l) => l.includes("\nstd/net/new.ts RFC9999\n"),
        },
        {
          name: "exits 2 on an unknown flag, a positional argument, --root with no value or no std/, and --pin without --root",
          runs: [
            [["--bogus"], {}],
            [["update-baseline"], {}],
            [["--pin", rfcPin()], { root: false }],
          ],
          exit: 2,
          has: ["unknown argument --bogus", "unknown argument update-baseline", "--pin is for a --root tree"],
        },
      ]
      const rfcScriptBefore = fs.readFileSync(rfcScript, "utf8")
      for (const row of rfcRows) {
        const files = Object.fromEntries(Object.entries(row.files ?? {}).filter(([, v]) => v !== undefined))
        const runs = row.runs ?? [[row.flags ?? [], { links: row.links }]]
        const results = runs.map(([flags, opts]) => rfcRun(opts?.files ?? files, flags, opts))
        const out = results.map((r) => r.stdout + r.stderr).join("\n")
        check(
          `spec: rfc-specs: ${row.name}`,
          results.every((r) => r.status === row.exit) &&
            (row.has ?? []).every((h) => out.includes(h)) &&
            !(row.lacks ?? []).some((h) => out.includes(h)) &&
            (!row.list || results.every((r) => row.list(r.list))),
          `exit ${results.map((r) => r.status).join(", ")}\n${out}${row.list ? `\n${listRel}:\n${results.map((r) => r.list).join("\n")}` : ""}`
        )
      }
      // The --update-baseline and --grow-baseline rows above moved their tree's pin:
      // under --root that is --pin's, and the script's own PRE_RULE_SHA256 stays.
      check(
        "spec: rfc-specs: an --update-baseline or --grow-baseline run under --root leaves scripts/rfc-specs.mjs as it was",
        fs.readFileSync(rfcScript, "utf8") === rfcScriptBefore,
        "scripts/rfc-specs.mjs changed during the fixture runs"
      )
      {
        // On its own tree, --update-baseline re-pins the script's constants: a copy of
        // the script in a scratch tree's scripts/ is that tree's live script.
        const tree = fs.mkdtempSync(path.join(os.tmpdir(), "nish-rfc-specs-"))
        const put = (rel, text) => {
          fs.mkdirSync(path.dirname(path.join(tree, rel)), { recursive: true })
          fs.writeFileSync(path.join(tree, rel), text)
        }
        const kept = "std/net/old.ts RFC9998"
        put("std/net/old.ts", "// RFC 9998\n")
        put(listRel, `${oldNet}\n${kept}\n`)
        put(
          "scripts/rfc-specs.mjs",
          rfcScriptBefore
            .replace(/^const PRE_RULE_LINES = \d+$/m, "const PRE_RULE_LINES = 2")
            .replace(
              /^const PRE_RULE_SHA256 = "[0-9a-f]+"$/m,
              `const PRE_RULE_SHA256 = "${rfcPin(oldNet, kept)}"`
            )
        )
        const copy = path.join(tree, "scripts", "rfc-specs.mjs")
        const r = spawnSync(process.execPath, [copy, "--update-baseline"], { encoding: "utf8" })
        const after = fs.readFileSync(copy, "utf8")
        const again = spawnSync(process.execPath, [copy], { encoding: "utf8" })
        fs.rmSync(tree, { recursive: true, force: true })
        check(
          "spec: rfc-specs: --update-baseline on its own tree re-pins PRE_RULE_LINES and PRE_RULE_SHA256, and the check then passes",
          r.status === 0 &&
            after.includes("\nconst PRE_RULE_LINES = 1\n") &&
            after.includes(`\nconst PRE_RULE_SHA256 = "${rfcPin(kept)}"\n`) &&
            again.status === 0,
          `exit ${r.status}, then ${again.status}\n${r.stdout}${r.stderr}${again.stdout}${again.stderr}`
        )
      }
      {
        // --root with no value, and a --root with no std/ under it, are usage errors too.
        const noValue = spawnSync(process.execPath, [rfcScript, "--root"], { encoding: "utf8" })
        const empty = fs.mkdtempSync(path.join(os.tmpdir(), "nish-rfc-specs-"))
        const noStd = spawnSync(process.execPath, [rfcScript, "--root", empty], { encoding: "utf8" })
        fs.rmSync(empty, { recursive: true, force: true })
        check(
          "spec: rfc-specs: exits 2 on --root with no value and on a --root tree with no std/",
          noValue.status === 2 &&
            noValue.stderr.includes("--root needs a value") &&
            noStd.status === 2 &&
            noStd.stderr.includes("has no std/ directory"),
          `exit ${noValue.status}, ${noStd.status}\n${noValue.stderr}${noStd.stderr}`
        )
      }
    }

    // ---- The release train's version: the implied bump and the `Release-As:` trailer -----
    // `scripts/changelog-gen.mjs --next` is the number the Release PR proposes and every
    // file it bumps. Its suite builds throwaway repositories, so it needs git and nothing else.
    if (!only || "release".includes(only) || "changelog".includes(only)) {
      const suite = "scripts/changelog-gen.test.mjs"
      const r = spawnSync(process.execPath, [path.join(root, suite)], { cwd: root, encoding: "utf8" })
      check(`release: node ${suite} passes`, r.status === 0, r.stdout + r.stderr)
    }

    // ---- WP19 G2.4: the frozen rewrites the WP13 oracle keeps once stage0 is gone -------
    // `tests/differential/rewrite.js` typed its rewrite with stage0's own `Compilation`, so
    // the differential comparison against Node -- the only oracle here about runtime
    // semantics rather than emitted text -- would have gone with stage0's `src/`.
    // `tests/differential/goldens/rewrites.txt` is that rewrite written down while stage0
    // existed, and what outlives it is **freshness**: every program's sources still hash to
    // what they hashed when it was frozen, which is the reason a stale golden reads as a
    // failure rather than as a verdict. `--fresh` asks that alone, with no rewriter in the
    // picture. Nothing here is compiled or run, so it needs no toolchain.
    if (!only || "differential".includes(only) || "goldens".includes(only)) {
      const rewrites = spawnSync(
        "node",
        [path.join(import.meta.dirname, "..", "differential", "goldens.js"), "--fresh"],
        { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }
      )
      // The tool's own last line, whole: it names which of the two halves ran --
      // `the store is byte-identical to the live rewrite` or `store comparison
      // skipped (no rewriter)` -- and a check name that asserted the stronger one
      // in fixed text would read the same either way. That is the failure mode
      // `lib.js` refuses for the runs themselves.
      const summary = rewrites.stdout.trim().split("\n").pop() ?? ""
      check(
        `differential: the frozen rewrites (${summary || "no summary"})`,
        rewrites.status === 0,
        rewrites.stdout + rewrites.stderr
      )
    }

    // ---- Object spread: a lowering, not a construct of its own ----
    // `{ ...b, x: 1 }` is stored as the fields of `b` the literal does not write over, then the
    // fields it writes, so it owes the program written out by hand the same IR. The goldens
    // cannot say so: each `obj_spread_*` golden matches only itself. `obj_spread_twin_written.ts`
    // is `obj_spread_twin.ts` with every spread written out; the two must emit the same module once
    // value names are set aside, a local literal must be an `alloca` in both, and the one that
    // escapes through the return must still be allocated in the arena in both -- a spread that
    // stopped being seen as a fresh literal, or one that started copying through a temporary
    // struct, moves one of those counts.
    if (!only || "spread".includes(only)) {
      const fixtures = path.join(root, "tests", "cases")
      const out = path.join(buildDir, "spread-twin")
      const emit = (name) => {
        const dir = path.join(out, name)
        fs.mkdirSync(dir, { recursive: true })
        const run = spawnNish([path.join(fixtures, `${name}.ts`), "-o", `${dir}/`], {
          cwd: root,
          encoding: "utf8",
        })
        const ll = path.join(dir, `${name}.ll`)
        return run.status === 0 && fs.existsSync(ll) ? stripHeader(fs.readFileSync(ll, "utf8")) : null
      }
      // `%5`, `%t3`, `%p.addr` and the like name a value; `%struct.*` names a type and stays.
      const unnamed = (ir) => ir.replace(/%(?!struct\.)[\w.]+/g, "%v")
      const spread = emit("obj_spread_twin")
      const written = emit("obj_spread_twin_written")
      check(
        "object spread: a spread literal and its written-out twin emit the same IR, value names aside",
        spread !== null && written !== null && unnamed(spread) === unnamed(written),
        spread === null || written === null ? "a fixture did not compile" : "the two modules differ"
      )
      const count = (ir, re) => (ir === null ? -1 : (ir.match(re) || []).length)
      const arena = /call i8\* @nish_alloc_struct\(/g
      check(
        "object spread: only the literal that escapes is allocated in the arena, in both spellings",
        count(spread, arena) === 1 && count(written, arena) === 1,
        `nish_alloc_struct calls: spread ${count(spread, arena)}, written ${count(written, arena)}`
      )
      // `firstX` reads its argument only through `{ ...b }`: were the spread's loads left out
      // of its memory facts, it would be `readnone`, and LLVM could fold two calls across a
      // store to `b`.
      const groupOf = (ir, fn) => {
        const def =
          ir === null ? null : ir.match(new RegExp(`^define [^\\n]*@${fn}\\([^\\n]*\\) #(\\d+)`, "m"))
        const group =
          def === null ? null : ir.match(new RegExp(`^attributes #${def[1]} = \\{([^}]*)\\}`, "m"))
        return group === null ? "" : group[1]
      }
      const firstX = groupOf(spread, "firstX")
      check(
        "object spread: a function that reads its argument only through a spread reads memory",
        /\breadonly\b|memory\(read/.test(firstX) && !/\breadnone\b/.test(firstX),
        `@firstX attributes: { ${firstX} }`
      )
      const local = /= alloca %struct\.Point,/g
      check(
        "object spread: the literal that stays local is an alloca, in both spellings",
        count(spread, local) >= 1 && count(spread, local) === count(written, local),
        `Point allocas: spread ${count(spread, local)}, written ${count(written, local)}`
      )
    }

    // ---- WP22 §2: the two spellings, and the codemod that rewrites one into the other ----
    // Stage A was declared done on "the two spellings of one program emit byte-identical IR",
    // and until now nothing in `npm test` asked. The claim is structural rather than lucky --
    // the emitter iterates checked `FunctionSig`s and there is no `isFunctionDeclaration`
    // anywhere in stage0's `src/codegen/` -- which is exactly why it is worth a check: a pass that
    // started reading the declaration's syntax kind would break it silently, and the goldens
    // would not notice, because every golden is written in one spelling or the other and each
    // would go on matching itself.
    //
    // The same pair pins `scripts/arrowify.mjs`, the codemod stage C's `src/` rewrite runs.
    // `arrow.ts` is `declared.ts` written out by hand, so the codemod owes the two fixtures
    // the same relationship a reader sees between them: everything below the header comment,
    // character for character. That is a stronger statement about the tool than any IR
    // comparison, because it is checked against a file somebody wrote rather than against the
    // tool's own output. Nothing here is assembled or run, so it needs no toolchain.
    if (!only || "arrow".includes(only) || "spelling".includes(only)) {
      const ts = require("typescript")
      const fixtures = path.join(root, "tests", "differential", "arrow-parity")
      const out = path.join(buildDir, "arrow-spelling")
      const emit = (name) => {
        const dir = path.join(out, name)
        fs.mkdirSync(dir, { recursive: true })
        const run = spawnNish([path.join(fixtures, `${name}.ts`), "-o", `${dir}/`], {
          cwd: root,
          encoding: "utf8",
        })
        const ll = path.join(dir, `${name}.ll`)
        return run.status === 0 && fs.existsSync(ll) ? stripHeader(fs.readFileSync(ll, "utf8")) : null
      }
      const declared = emit("declared")
      const arrow = emit("arrow")
      check(
        "WP22: the `function` and arrow spellings of one program emit identical IR",
        declared !== null && declared === arrow,
        declared === null || arrow === null ? "a fixture did not compile" : "the two modules differ"
      )

      // Each fixture explains itself in its own header comment, so the two are required to
      // agree from the first declaration onwards and not before it. The sentinel that finds
      // that point has to be *found*: `indexOf` answers -1 for a fixture that was renamed or
      // truncated, `slice(-1)` is then the last byte of each file, and the check would go on
      // passing while comparing one newline with another.
      const SENTINEL = "const label"
      const program = (text) => text.slice(text.indexOf(SENTINEL))
      const rewritten = arrowify(fs.readFileSync(path.join(fixtures, "declared.ts"), "utf8"), "declared.ts")
      const byHand = fs.readFileSync(path.join(fixtures, "arrow.ts"), "utf8")
      const anchored = rewritten.text.includes(SENTINEL) && byHand.includes(SENTINEL)
      check(
        "WP22: `scripts/arrowify.mjs` rewrites the `function` fixture into its hand-written arrow twin",
        anchored && program(rewritten.text) === program(byHand),
        anchored
          ? `rewrote ${rewritten.changed} declaration(s)`
          : `neither fixture may lose \`${SENTINEL}\`: the rewrite ${
              rewritten.text.includes(SENTINEL) ? "kept" : "lost"
            } it, arrow.ts ${byHand.includes(SENTINEL) ? "kept" : "lost"} it`
      )

      // WP22 §9: `declare function` defines nothing, so it is not a competing spelling and
      // the codemod may not reach for it -- the arrow form would need a function type, which
      // Phase 0 forbids. `ffi_scalar` is the case that has both in one file, and every
      // number here is counted off that file rather than written down, including how many
      // definitions it has: stage C converts `tests/cases/` next, so a check that required
      // this case to still contain a `function` would go red on the migration it exists to
      // enable. What must hold either way is that the ambient lines survive verbatim, that
      // exactly the definitions present were rewritten, and that none is left behind.
      const ffiSource = fs.readFileSync(path.join(casesDir, "ffi_scalar.ts"), "utf8")
      const ambient = ffiSource.split("\n").filter((l) => l.startsWith("declare function "))
      const before22 = ffiSource.split("\n").filter((l) => /^(export )?function /.test(l))
      const ffi = arrowify(ffiSource, "ffi_scalar.ts")
      const kept = ambient.every((line) => ffi.text.includes(line))
      const definitions = ffi.text.split("\n").filter((l) => /^(export )?function /.test(l))
      check(
        "WP22 §9: the codemod leaves `declare function` alone and rewrites the definitions beside it",
        ambient.length > 0 && kept && ffi.changed === before22.length && definitions.length === 0,
        `${ambient.length} ambient (${kept ? "kept" : "LOST"}), ${ffi.changed} rewritten of ` +
          `${before22.length} definition(s), ${definitions.length} left`
      )

      // The three forms with no arrow spelling at all. Each is a `reject_*` case, and each
      // was rewritten by an earlier draft of the codemod into something that *compiled* --
      // `declare const h = () => {...}`, an ordinary function where `function* g` had been,
      // and `export default const f`, which is not a sentence. A codemod that turns a
      // refused program into a compiling one is the worst thing one of these can do, because
      // every gate downstream reads the program it was handed and not the program somebody
      // wrote. These three cases are the shapes that say so, and none of them is in `src/`,
      // which is why the rewrite that matters would never have found them.
      // The claim is about the one declaration, not about the whole file -- `reject_ffi_body`
      // also has an ordinary `main` the codemod is right to convert -- so each row names the
      // shape and the line carrying it has to survive the rewrite verbatim.
      for (const [name, shape, why] of [
        [
          "reject_ffi_body",
          /^declare function /m,
          "a `declare function` that wrongly carries a body is still ambient",
        ],
        ["reject_generator", /^function\* /m, "`function*` keeps its asterisk"],
        [
          "reject_export_default",
          /^export default function /m,
          "`export default function` has no arrow spelling",
        ],
      ]) {
        const before = fs.readFileSync(path.join(casesDir, `${name}.ts`), "utf8")
        const line = (before.split("\n").find((l) => shape.test(l)) ?? "").trim()
        const after = arrowify(before, `${name}.ts`)
        check(
          `WP22: the codemod leaves \`${name}\` alone -- ${why}`,
          line.length > 0 && after.text.includes(line),
          line.length > 0
            ? `\`${line}\` did not survive the rewrite`
            : `no line in ${name}.ts matches ${shape}`
        )
      }

      // `--concise` drops the braces, and the grammar then decides what has to be put back:
      // `ConciseBody` is `[lookahead != {] ExpressionBody`, so a body whose *first token* is
      // `{` re-parses as a block. Asking instead whether the returned node is an object
      // literal answers that only for the expression that is one to its last byte, and turns
      // `return { a: 1 } as Pair;` into `=> { a: 1 } as Pair`, which is two parse errors and
      // a corrupted source file. That is the same mistake as the `declare` rule above, one
      // node deeper, so each row is parsed back rather than string-matched: a rewrite whose
      // output does not re-parse is the failure this is watching for.
      // nish-function: arrowify's own unit cases
      for (const [what, source] of [
        ["an object literal", "function mk(): Pair {\n  return { first: 1, second: 2 };\n}\n"],
        [
          "an object literal in a cast",
          "function mk(): Pair {\n  return { first: 1, second: 2 } as Pair;\n}\n",
        ],
        ["a field read off one", "function first(): i32 {\n  return { first: 1, second: 2 }.first;\n}\n"],
        [
          "an arrow that was already an arrow",
          "const mk = (): Pair => {\n  return { first: 1, second: 2 } as Pair;\n};\n",
        ],
      ]) {
        const collapsed = arrowify(source, "concise.ts", { concise: true })
        const reparsed = ts.createSourceFile("concise.ts", collapsed.text, ts.ScriptTarget.Latest, true)
        check(
          `WP22: \`--concise\` parenthesises a body that begins with \`{\` -- ${what}`,
          reparsed.parseDiagnostics.length === 0 && collapsed.text.includes("=> ({"),
          collapsed.text.trim()
        )
      }

      // Every position the splice cuts at comes from the tree, because a comment can contain
      // the syntax a search would find first: the word `function` in a leading comment, a
      // parenthesis in a comment after the name or inside the parameter list. Locating an
      // edit by `indexOf` put the splice inside the comment and wrote back a file that no
      // longer parses, with exit 0 -- the worst thing a codemod can do to a file nobody is
      // reading line by line. Where the comment sits in the one region the rewrite discards
      // -- from `async` or `function` to the parameter list, which becomes `const NAME = ` -- there
      // is nowhere to put it, so the declaration is refused instead of quietly losing it.
      // nish-function: arrowify's own unit cases
      for (const [what, source, expected] of [
        [
          "the keyword inside a leading comment",
          "export /* the function below */ function f(): i32 {\n  return 1;\n}\n",
          "rewritten",
        ],
        ["a `)` inside a parameter comment", "function h(a: i32 /* ) */ ) {\n  use(a);\n}\n", "rewritten"],
        [
          "a comment between `function` and the name",
          "function /* named */ k(): i32 {\n  return 1;\n}\n",
          "refused",
        ],
        [
          "a comment between the name and the `(`",
          "function g /* ( a ) */ (): i32 {\n  return 1;\n}\n",
          "refused",
        ],
        [
          "`async`, which moves in front of the signature",
          "export async function w(): Promise<i32> {\n  return 1;\n}\n",
          "rewritten",
        ],
        [
          "a comment between `async` and `function`",
          "async /* later */ function w(): Promise<i32> {\n  return 1;\n}\n",
          "refused",
        ],
      ]) {
        const spliced = arrowify(source, "splice.ts")
        const reparsed = ts.createSourceFile("splice.ts", spliced.text, ts.ScriptTarget.Latest, true)
        const wasRewritten = spliced.changed === 1 && spliced.skipped.length === 0
        const refused = spliced.changed === 0 && spliced.skipped.length === 1 && spliced.text === source
        check(
          `WP22: the codemod splices from the tree, not from a text search -- ${what}`,
          reparsed.parseDiagnostics.length === 0 && (expected === "rewritten" ? wasRewritten : refused),
          `${spliced.changed} rewritten, ${spliced.skipped.length} left alone, ` +
            `${reparsed.parseDiagnostics.length} parse error(s): ${JSON.stringify(spliced.text)}`
        )
      }

      // The CLI's own refusals. `--check` answers with an exit code and `--stdout` with a
      // file, so asking for both used to answer 0 with the rewrites still pending; and a
      // misspelled `--concise` was ignored, which is a collapse pass that did not happen in
      // a recipe whose whole point is which pass ran.
      const cli22 = (...args) =>
        spawnSync("node", [path.join(root, "scripts", "arrowify.mjs"), ...args], {
          cwd: root,
          encoding: "utf8",
        }).status
      // The fixture is written here rather than copied from `tests/cases/`, for two
      // reasons. The flag these ask about is one an unfixed codemod *ignores*, and an
      // ignored flag means the run rewrites whatever it was handed, so pointing it at a
      // golden case would overwrite one on the way to failing. And `--check` answers 1
      // only while something is left to rewrite: stage C converts `tests/cases/` next, so
      // a corpus file as the subject would take this check red exactly when the migration
      // succeeds.
      const oneFunction = path.join(buildDir, "arrow-flags.ts")
      // nish-function: arrowify's own unit cases
      fs.writeFileSync(oneFunction, "export function twice(n: i32): i32 {\n  return n * 2;\n}\n")
      check(
        "WP22: the codemod refuses a flag it does not have, and a pair of flags it cannot answer both of",
        cli22("--consise", oneFunction) === 2 &&
          cli22("--check", "--stdout", oneFunction) === 2 &&
          cli22("--stdout", oneFunction, oneFunction) === 2 &&
          cli22("--check", oneFunction) === 1,
        "expected 2, 2, 2 and 1"
      )

      // The verifier answers for its own flags the same way, and for the same reason: a
      // `--debg` that silently drops `-g`, or a `--rev=HEAD~1` that silently compares
      // against HEAD, is a sweep reporting on something other than what it was asked about.
      // These stop before any compiling, so they cost three process starts.
      const verify22 = (...args) =>
        spawnSync("node", [path.join(root, "scripts", "arrow-verify.mjs"), ...args], {
          cwd: root,
          encoding: "utf8",
        }).status
      // The sweep compiles a *copy* of the tracked tree, and a tracked symlink has to
      // arrive in it as a symlink. `tests/link/package_symlink` is a package reached a
      // second time through a link, and what the compiler answers there is what the link
      // resolves to, so following it while copying would compile a tree the repository
      // does not have. `copyFileSync` does not even get that far on a link to a
      // directory: it throws `EISDIR`, which took the whole sweep down the first time
      // `src/` was verified against a tree that had one.
      const linkRoot = path.join(root, "build", "test", "wp22-symlink")
      fs.rmSync(linkRoot, { recursive: true, force: true })
      fs.mkdirSync(path.join(linkRoot, "src", "pkg"), { recursive: true })
      fs.symlinkSync("pkg", path.join(linkRoot, "src", "link"))
      fs.symlinkSync("gone", path.join(linkRoot, "src", "broken"))
      fs.symlinkSync("/etc", path.join(linkRoot, "src", "absolute"))
      fs.symlinkSync("../../outside", path.join(linkRoot, "src", "climbing"))
      const copyRoot = path.join(linkRoot, "copy")
      fs.mkdirSync(copyRoot, { recursive: true })
      // `copyInto` is given the copy root, because that is the boundary a link has
      // to land inside of; the link itself sits directly in it here.
      const copyLink = (name) => {
        try {
          return copyInto(path.join(linkRoot, "src", name), path.join(copyRoot, name), copyRoot)
        } catch (error) {
          return `threw ${error.code}`
        }
      }
      const copiedAs = copyLink("link")
      check(
        "WP22: the verifier copies a tracked symlink as a symlink",
        copiedAs === "link" &&
          fs.lstatSync(path.join(copyRoot, "link")).isSymbolicLink() &&
          fs.readlinkSync(path.join(copyRoot, "link")) === "pkg",
        `copied as: ${copiedAs}`
      )

      // `git ls-files` names the index, and a tracked link whose target is gone is
      // still a link the tree holds. `lstat` rather than `existsSync` is what keeps
      // it from being counted as a missing file and dropped out of the copy.
      const brokenAs = copyLink("broken")
      check(
        "WP22: the verifier copies a tracked symlink whose target is gone",
        brokenAs === "link" &&
          fs.lstatSync(path.join(copyRoot, "broken")).isSymbolicLink() &&
          fs.readlinkSync(path.join(copyRoot, "broken")) === "gone" &&
          !fs.existsSync(path.join(copyRoot, "broken")),
        `copied as: ${brokenAs}`
      )

      check(
        "WP22: a tracked symlink whose target is gone is still in the tree, not a missing file",
        presentInTree(path.join(linkRoot, "src", "broken")) === true &&
          presentInTree(path.join(linkRoot, "src", "nothing-here")) === false,
        "a broken link is present; an absent path is not"
      )

      // A link that resolves out of the copy would make a compile read the live
      // working tree instead of the reverted copy, so the `before` side of an
      // `--applied` sweep would compile the rewrite it is supposed to be comparing
      // against. Both shapes of escape are refused rather than reproduced.
      const absoluteAs = copyLink("absolute")
      const climbingAs = copyLink("climbing")
      check(
        "WP22: the verifier refuses a symlink that resolves outside the copy",
        absoluteAs === "escapes" &&
          climbingAs === "escapes" &&
          !fs.existsSync(path.join(copyRoot, "absolute")) &&
          !fs.existsSync(path.join(copyRoot, "climbing")),
        `absolute: ${absoluteAs}, climbing: ${climbingAs}`
      )

      check(
        "WP22: the verifier refuses a flag it does not have, and a `--rev` without a revision",
        verify22("--debg", "tests/parser") === 2 &&
          verify22("--applied", "--rev", "--verbose", "tests/parser") === 2 &&
          verify22("--help") === 0,
        "expected 2, 2 and 0"
      )

      // WP22 §9 keeps `declare function` legal because it defines nothing. A body-less
      // declaration *without* `declare` is not that: it is an overload signature, which the
      // language does not have, and the checker refuses the line
      // (`tests/wordings/nl2204_function_without_body.ts`). The codemod leaves both alone, so
      // the only thing it can get wrong is what it tells the migrator -- and reporting the
      // second under the first's reason says the line is legal syntax when it is about to be
      // rejected.
      const overload = arrowify(
        fs.readFileSync(path.join(root, "tests", "wordings", "nl2204_function_without_body.ts"), "utf8"),
        "nl2204_function_without_body.ts"
      )
      const ambientReason = arrowify("declare function h(): i32;\n", "ambient.ts").skipped[0]?.reason ?? ""
      check(
        "WP22: the codemod does not report a body-less declaration as legal ambient syntax",
        overload.skipped.length === 1 &&
          overload.skipped[0].reason !== ambientReason &&
          !overload.skipped[0].reason.includes("stays legal"),
        `reported as: ${overload.skipped[0]?.reason ?? "nothing at all"}`
      )

      // `scripts/arrow-verify.mjs` is what the 721-declaration rewrite of `src/` will be
      // done on the say-so of, so the two places it could report success over ground it did
      // not check are pinned here rather than left to the sweep that takes half an hour.
      //
      // The first: the module comparison walks the *union* of the two sides. Iterating the
      // before side alone makes a module that only exists after the rewrite invisible, and
      // that is the difference most worth seeing -- it means the rewrite changed what the
      // program is, not how it is spelled.
      const sameBytes = Buffer.from("; ModuleID = 'a.ts'\n")
      const onlyAfter = diffEmitted(
        new Map([["main.ll", sameBytes]]),
        new Map([
          ["main.ll", sameBytes],
          ["extra.ll", Buffer.from("; ModuleID = 'extra.ts'\n")],
        ])
      )
      const onlyBefore = diffEmitted(new Map([["main.ll", sameBytes]]), new Map())
      check(
        "WP22: the verifier notices a module that exists only after the rewrite",
        onlyAfter.length === 1 && onlyAfter[0].name === "extra.ll" && onlyBefore.length === 1,
        `${onlyAfter.length} found after, ${onlyBefore.length} found before`
      )

      // And the exit path both halves of the sweep now go through, because five review
      // rounds found the same defect five times in it: a subject counted as covered and
      // then never compared. Four of those were in the loop over programs and the fifth in
      // the loop over rejections -- a "rejection" that is not refused under the flags the
      // sweep passes compared empty with empty and continued -- so there is one loop and
      // one verdict now, and this is the table of what it may answer. A subject that
      // produced nothing at all is `blind`, which fails the run; nothing else may quietly
      // mean "no difference".
      const side = (over) => ({ status: 0, stdout: "", said: "", emitted: new Map(), ...over })
      const bytes = (text) => new Map([["main.ll", Buffer.from(text)]])
      const warn = (line) => `{"severity":"performance","code":"NL9001","message":"m","line":${line}}`
      for (const [what, a, b, expected, differences, moved] of [
        [
          "identical modules",
          side({ emitted: bytes("x") }),
          side({ emitted: bytes("x") }),
          "emitted",
          0,
          false,
        ],
        [
          "a module that differs",
          side({ emitted: bytes("x") }),
          side({ emitted: bytes("y") }),
          "emitted",
          1,
          false,
        ],
        ["a dump on stdout", side({ stdout: "tree" }), side({ stdout: "tree" }), "dump", 0, false],
        ["refused on one side only", side({ status: 1, said: "{}" }), side({}), "status", 0, false],
        [
          "refused on both, same words",
          side({ status: 1, said: '{"code":"NL2204","message":"m","line":3}' }),
          side({ status: 1, said: '{"code":"NL2204","message":"m","line":9}' }),
          "refusal",
          0,
          true,
        ],
        [
          "refused on both, different words",
          side({ status: 1, said: '{"code":"NL2204","message":"m"}' }),
          side({ status: 1, said: "" }),
          "reworded",
          0,
          false,
        ],
        ["compiled clean and produced nothing", side({}), side({}), "blind", 0, false],
        ["refused on both with nothing to read", side({ status: 1 }), side({ status: 1 }), "blind", 0, false],
        // The branch that needs two files to reach in a real sweep: a corpus file nobody
        // staged is enumerated from the working tree by `programs()` and not copied by
        // `copyTree`, which reads the index -- so it is absent on both sides, and the answer
        // is that there was nothing to compile rather than that the two sides agreed.
        [
          "absent on both sides",
          side({ absent: true, status: null }),
          side({ absent: true, status: null }),
          "blind",
          0,
          false,
        ],
        // A file added since the revision has no `<rev>:<path>`, so `--applied` empties it
        // out of the copy for the before compile -- and reading it anyway ended the sweep in
        // a stack trace at the exact moment §8b's recipe needs a verdict, which is what
        // Phase 2 splitting or adding a `src/` module looks like.
        [
          "a subject added since the revision",
          side({ absent: true, status: null }),
          side({ emitted: bytes("x") }),
          "absent",
          0,
          false,
        ],
        [
          "a subject deleted since the revision",
          side({ emitted: bytes("x") }),
          side({ absent: true, status: null }),
          "absent",
          0,
          false,
        ],
        // A compile that succeeded still has a diagnostic surface, and it was read on
        // neither side: a `performance:` warning could move, change or disappear under a
        // rewrite and the sweep reported `0 difference(s)`. 76 corpus programs warn, most of
        // `src/` among them, and `--concise` moves every warning below a collapsed
        // declaration -- so the silence was pointed straight at the migration.
        [
          "a warning that only moved",
          side({ emitted: bytes("x"), said: warn(9) }),
          side({ emitted: bytes("x"), said: warn(7) }),
          "emitted",
          0,
          true,
        ],
        [
          "a warning that disappeared",
          side({ emitted: bytes("x"), said: warn(9) }),
          side({ emitted: bytes("x") }),
          "emitted",
          1,
          false,
        ],
      ]) {
        const answer = verdict(a, b)
        const found = (answer.differences ?? []).length
        check(
          `WP22: the verifier gives every subject one verdict -- ${what} is \`${expected}\``,
          answer.kind === expected && found === differences && (answer.moved ?? false) === moved,
          `answered \`${answer.kind}\` with ${found} difference(s), moved=${answer.moved ?? false}`
        )
      }

      // A subject is only evidence about a rewrite if the rewrite reached the
      // modules it compiles. Counting one that did not is how a sweep over a slice that is
      // already migrated reports `0 difference(s)` for compiling the same source twice.
      check(
        "WP22: the verifier counts a program as evidence only when the change reached it",
        sitsOnChange("tests/link/std_testing/main.ts", new Set(["std/testing.ts"])) &&
          sitsOnChange("tests/link/std_testing/main.ts", new Set(["tests/link/std_testing/main.ts"])) &&
          !sitsOnChange("tests/link/std_testing/main.ts", new Set(["src/syntax/lexer.ts"])),
        "an imported module counts, an unrelated file does not"
      )

      // The third: a rejection is compared by its words with every position stripped, so a
      // `reject_*` case that starts compiling, or is refused under a different rule, differs
      // and fails the run -- while a caret that moved is only reported, because under
      // `--concise` the lines move by construction (WP22 §8c).
      const said = (line, code, message) =>
        JSON.stringify({ file: "x.ts", line, column: 3, severity: "error", code, message })
      check(
        "WP22: the verifier fails a rejection whose words changed and tolerates one that only moved",
        diagnosticWords(said(4, "NL2204", "Functions must have a body")) ===
          diagnosticWords(said(9, "NL2204", "Functions must have a body")) &&
          diagnosticWords(said(4, "NL2204", "Functions must have a body")) !== diagnosticWords("") &&
          diagnosticWords(said(4, "NL2204", "Functions must have a body")) !==
            diagnosticWords(said(4, "NL1002", "`function*` is not supported")),
        "positions must normalise away and codes must not"
      )
    }
  }
}

export const sandboxSections = () => {
  if (!picks("sandbox")) {
    return
  }
  // WP37 stage 1: `--sandbox` confines a native program to main's capability set
  // (docs/security/sandbox.md). The fixtures in tests/link/sandbox_fixtures are
  // Nish programs whose main reaches a chosen set of capabilities and hands its
  // first argument to `sb_probe` (probe.c), which tries one thing the sandbox
  // decides and prints what the kernel answered. A program the seccomp filter
  // kills ends by SIGSYS, which a shell reports as status 159; `spawnSync` reports
  // it as the signal.
  if (!only || "sandbox".includes(only)) {
    const fixtures = path.join(linkDir, "sandbox_fixtures")
    const probeC = path.join(fixtures, "probe.c")
    const dir = path.join(buildDir, "sandbox")
    const W = path.join(dir, "work")
    fs.rmSync(dir, { recursive: true, force: true })
    fs.mkdirSync(W, { recursive: true })
    const compile = (fixture, flags, out) =>
      spawnNish([path.join(fixtures, `${fixture}.ts`), ...flags, "-o", out], {
        cwd: root,
        encoding: "utf8",
      })
    /** Compiles a fixture with `flags` and links it with probe.c (or alone): the binary, or null and a FAIL. */
    const built = new Map()
    const build = (name, fixture, flags, { driver = probeC, defines = [] } = {}) => {
      if (built.has(name)) {
        return built.get(name)
      }
      const ll = path.join(dir, `${name}.ll`)
      const exe = path.join(dir, name)
      const c = compile(fixture, flags, ll)
      const l = c.status === 0 ? linkNative(exe, ll, { driver, defines }) : c
      const ok = l.status === 0
      if (!ok) {
        check(`sandbox: ${fixture}.ts ${flags.join(" ")} compiles and links`, false, shown(l))
      }
      built.set(name, ok ? exe : null)
      return ok ? exe : null
    }
    const run = (exe, args, options = {}) =>
      exe === null
        ? null
        : spawnSync(exe, args, {
            cwd: W,
            encoding: "utf8",
            timeout: 60000,
            ...options,
          })
    const said = (r) => (r === null ? "not built" : shown(r))
    const killed = (r) => r !== null && r.signal === "SIGSYS"

    if (process.platform !== "linux" || !HAS_CLANG) {
      skip("sandbox: --sandbox confines through Linux system calls, and this host is not Linux with clang")
    } else {
      const abiProbe = path.join(dir, "abi")
      fs.writeFileSync(
        `${abiProbe}.c`,
        "#include <stdio.h>\n#include <unistd.h>\n#include <sys/syscall.h>\n" +
          'int main(void) { long r = syscall(444, NULL, 0, 1); printf("%ld\\n", r < 0 ? 0 : r); return 0; }\n'
      )
      const a = spawnSync("clang", ["-O2", `${abiProbe}.c`, "-o", abiProbe], {
        cwd: root,
      })
      if (a.status !== 0) {
        check("sandbox: the Landlock ABI probe compiles", false, shown(a))
      }
      const abi = a.status === 0 ? Number(spawnSync(abiProbe, { encoding: "utf8" }).stdout.trim()) : 0

      // The filter kills each of these in every mode when main does not reach
      // what they need. The calls into another process aim at a `sleep` started
      // here, so a filter that let one through would reach it, not this runner.
      const sleeper = spawn("sleep", ["600"], { stdio: "ignore" })
      const victim = String(sleeper.pid)
      const withheld = [
        ["fork", [], "fork from ffi without process.spawn dies of SIGSYS"],
        ["execve", [], "execve from ffi without process.spawn dies of SIGSYS"],
        ["execveat", [], "execveat from ffi without process.spawn dies of SIGSYS"],
        ["socket", [], "socket from ffi without net dies of SIGSYS"],
        ["connect", [], "connect from ffi without net dies of SIGSYS"],
        ["socketpair", [], "socketpair from ffi without net dies of SIGSYS"],
        ["accept4", [], "accept4 from ffi without net dies of SIGSYS"],
        ["io_uring_setup", [], "io_uring_setup from ffi without net dies of SIGSYS"],
        ["thread-socket", [], "socket from a second thread without net dies of SIGSYS"],
      ]
      // These are killed whatever main reaches, so they also run against a
      // program that holds fs.read, fs.write and process.spawn.
      const always = [
        ["process_vm_writev", [victim], "process_vm_writev into another process dies of SIGSYS"],
        ["process_vm_readv", [victim], "process_vm_readv from another process dies of SIGSYS"],
        ["ptrace", [victim], "ptrace(PTRACE_ATTACH) on another process dies of SIGSYS"],
        ["pidfd_getfd", [], "pidfd_getfd dies of SIGSYS"],
      ]
      const plain = build("none-plain", "none", [])
      if (process.arch === "x64") {
        withheld.push(
          ["raw-fork", [], "the raw fork system call without process.spawn dies of SIGSYS"],
          ["raw-vfork", [], "the raw vfork system call without process.spawn dies of SIGSYS"]
        )
        always.push(["x32-socket", [], "an x32 socket from ffi dies of SIGSYS"])
        // The arch row: a 32-bit entry reports AUDIT_ARCH_I386 and is killed
        // before any number is read. A kernel without IA32 emulation cannot make
        // the call at all, which the unconfined run shows.
        const i386 = run(plain, ["i386"])
        if (i386 !== null && i386.status === 0 && i386.stdout === "i386: start\ni386: ok\n") {
          always.push(["i386", [], "a 32-bit system call from a 64-bit program dies of SIGSYS"])
        } else {
          skip(
            `sandbox: this kernel runs no 32-bit system call; the arch check did not run (${said(i386).trim()})`
          )
        }
      } else {
        skip("sandbox: x32, raw fork and the 32-bit entry are x86-64's; those checks did not run")
      }
      for (const [mode, flag] of [
        ["strict", "--sandbox"],
        ["best-effort", "--sandbox=best-effort"],
      ]) {
        const none = build(`none-${mode}`, "none", [flag])
        const every = build(`every-${mode}`, "every", [flag])
        for (const [exe, holds, rows] of [
          [none, "", [...withheld, ...always]],
          [every, ", holding fs and process.spawn", always],
        ]) {
          for (const [op, args, why] of rows) {
            const r = run(exe, [op, ...args])
            check(`sandbox: ${why} (${mode}${holds})`, killed(r) && r.stdout === `${op}: start\n`, said(r))
          }
        }
      }
      sleeper.kill("SIGKILL")

      // The control: the same program without the flag forks, so the kill above
      // is the sandbox's and not the probe's.
      const forked = run(plain, ["fork"])
      check(
        "sandbox: without --sandbox the same probe forks (the control)",
        forked !== null && forked.status === 0 && forked.stdout === "fork: start\nfork: ok\n",
        said(forked)
      )
      const spawner = build("spawn-strict", "spawn", ["--sandbox"])
      const child = run(spawner, ["fork"])
      check(
        "sandbox: a process.spawn-granted program runs a child",
        child !== null && child.status === 0 && child.stdout === "fork: start\nfork: ok\n",
        said(child)
      )

      // clone3's flags are out of the filter's sight, so without process.spawn
      // it answers ENOSYS and the C library falls back to clone, which it reads.
      const clone3 = run(built.get("none-strict"), ["clone3"])
      const clone3Plain = run(plain, ["clone3"])
      const clone3Spawn = run(spawner, ["clone3"])
      check(
        "sandbox: clone3 without process.spawn answers ENOSYS, and with it reaches the kernel",
        clone3 !== null &&
          clone3.stdout === "clone3: ENOSYS\n" &&
          clone3Plain !== null &&
          clone3Plain.status === 0 &&
          clone3Plain.stdout !== "clone3: ENOSYS\n" &&
          clone3Spawn !== null &&
          clone3Spawn.stdout === clone3Plain.stdout,
        `${said(clone3)}\n--- without --sandbox\n${said(clone3Plain)}\n--- with process.spawn\n${said(clone3Spawn)}`
      )

      // WP63 S3: under --sandbox with net granted and process.spawn withheld,
      // the rings a `NET_LISTEN_RING` listen takes are made before the filter
      // loads, restricted to the opcodes and submission flags a listener uses,
      // and the filter then kills io_uring_setup and io_uring_register while it
      // lets io_uring_enter through (docs/security/net-uring.md). probe.c reaches
      // a premade ring through the runtime's test-only hook, built in here with
      // -DNISH_URING_TEST_HOOKS, and prints the completion's res for one entry.
      const hooks = { defines: ["-DNISH_URING_TEST_HOOKS"] }
      const ringIr = (file, flags) => {
        const out = path.join(dir, `${path.basename(path.dirname(file))}-${path.basename(file, ".ts")}-ir.ll`)
        const c = spawnNish([file, ...flags, "-o", out], { cwd: root, encoding: "utf8" })
        return { c, ir: c.status === 0 ? fs.readFileSync(out, "utf8") : "" }
      }
      const ringCall = (ir) => (ir.match(/call void @nish_sandbox\([^\n]*, i32 (\d+)\)/) || [null, "none"])[1]
      for (const [fixture, flags, want, why] of [
        ["ring", ["--sandbox"], "1", "a main that reaches NET_LISTEN_RING with net asks for 1 ring"],
        ["net", ["--sandbox"], "0", "a main that reaches net but never the ring bit asks for no ring"],
        ["ringspawn", ["--sandbox"], "1", "a main that also reaches process.spawn passes its ring count on"],
        ["none", ["--sandbox"], "0", "a main without net asks for no ring"],
      ]) {
        const { c, ir } = ringIr(path.join(fixtures, `${fixture}.ts`), flags)
        const got = ringCall(ir)
        check(
          `sandbox: ${why} (nish_sandbox's last operand is ${want})`,
          got === want,
          c.status === 0 ? `operand ${got}` : shown(c)
        )
      }
      // The fold: a literal or `|` of constants without bit 8 asks for none; a
      // flags value the compiler cannot fold may set it, so it asks.
      const folds = path.join(dir, "folds")
      fs.mkdirSync(folds, { recursive: true })
      for (const [name, flags, want] of [
        ["literal8", "8", "1"],
        ["literal1", "1", "0"],
        ["or", "NET_LISTEN_RING | 1", "1"],
        ["paren", "(1 | 2)", "0"],
        ["unknown", "toI32(process.argv.length)", "1"],
      ]) {
        const file = path.join(folds, `${name}.ts`)
        fs.writeFileSync(
          file,
          `import { NET_LISTEN_RING, tcpListenFlags } from "nish:net"\n` +
            `export const main = (): i32 => tcpListenFlags("127.0.0.1", 0, 1, ${flags}) + NET_LISTEN_RING\n`
        )
        const { c, ir } = ringIr(file, ["--sandbox"])
        const got = ringCall(ir)
        check(
          `sandbox: tcpListenFlags flags \`${flags}\` ask for ${want} ring${want === "1" ? "" : "s"}`,
          got === want,
          c.status === 0 ? `operand ${got}` : shown(c)
        )
      }
      // D2: the count is the root package.json's `nish.netRings`, 1 to 64.
      const counts = (name, value) => {
        const at = path.join(dir, `rings-${name}`)
        fs.mkdirSync(at, { recursive: true })
        fs.writeFileSync(
          path.join(at, "package.json"),
          `{ "name": "rings-${name}", "private": true, "nish": { "netRings": ${value} } }\n`
        )
        fs.copyFileSync(path.join(fixtures, "ring.ts"), path.join(at, "ring.ts"))
        return path.join(at, "ring.ts")
      }
      for (const [name, value, want] of [
        ["3", "3", "3"],
        ["64", "64", "64"],
      ]) {
        const { c, ir } = ringIr(counts(name, value), ["--sandbox"])
        const got = ringCall(ir)
        check(
          `sandbox: \`nish.netRings\` ${value} asks for ${want} rings`,
          got === want,
          c.status === 0 ? `operand ${got}` : shown(c)
        )
      }
      for (const [name, value] of [
        ["0", "0"],
        ["65", "65"],
        ["neg", "-1"],
        ["frac", "1.5"],
        ["word", '"4"'],
      ]) {
        const { c } = ringIr(counts(name, value), ["--sandbox"])
        check(
          `sandbox: \`nish.netRings\` ${value} is refused where package.json writes it`,
          c.status === 1 &&
            c.stderr.includes(`rings-${name}/package.json:1:`) &&
            c.stderr.includes(`\`nish.netRings\` is \`${value}\``) &&
            c.stderr.includes("an integer from 1 to 64"),
          shown(c)
        )
      }

      const plainRing = build("ring-plain", "ring", [], hooks)
      const unconfined = run(plainRing, ["io_uring_setup"])
      const ringsWork =
        unconfined !== null &&
        unconfined.status === 0 &&
        unconfined.stdout === "io_uring_setup: start\nio_uring_setup: ok\n"
      const enterPlain = run(plainRing, ["io_uring_enter"])
      const registerPlain = run(plainRing, ["io_uring_register"])
      const countPlain = run(plainRing, ["ring-count"])
      check(
        "sandbox: without --sandbox a ring program premakes no ring (the control)",
        countPlain !== null && countPlain.status === 0 && countPlain.stdout === "ring-count: 0\n",
        said(countPlain)
      )
      check(
        "sandbox: without --sandbox io_uring_register and io_uring_enter reach the kernel (the control)",
        enterPlain !== null &&
          enterPlain.status === 0 &&
          enterPlain.stdout.startsWith("io_uring_enter: start\nio_uring_enter: ") &&
          registerPlain !== null &&
          registerPlain.status === 0 &&
          registerPlain.stdout.startsWith("io_uring_register: start\nio_uring_register: "),
        `${said(enterPlain)}\n${said(registerPlain)}`
      )
      if (!ringsWork) {
        skip(
          `sandbox: this kernel refuses io_uring_setup unconfined; the premade-ring checks did not run (${said(unconfined).trim()})`
        )
      } else {
        const inheritPlain = run(plainRing, ["inherit-ring", plainRing])
        check(
          "sandbox: without --sandbox a ring inherited across exec is entered (the control)",
          inheritPlain !== null &&
            inheritPlain.status === 0 &&
            inheritPlain.stdout === "foreign-enter: start\nforeign-enter: ok\ninherit-ring: exit 0\n",
          said(inheritPlain)
        )
      }
      // A refused opcode or flag on a restricted ring completes with -EACCES.
      const refusedOps = [
        [45, "SOCKET"],
        [16, "CONNECT"],
        [18, "OPENAT"],
        [22, "READ"],
        [23, "WRITE"],
        [9, "SENDMSG"],
        [40, "MSG_RING"],
        [46, "URING_CMD"],
      ]
      const refusedFlags = [
        [2, "IO_DRAIN"],
        [4, "IO_LINK"],
        [8, "IO_HARDLINK"],
        [16, "ASYNC"],
      ]
      // The allowed opcodes on no file reach the kernel, which answers for the
      // descriptor, never the restriction.
      const allowedOps = [
        ["13:0", "ACCEPT"],
        ["27:0", "RECV"],
        ["26:0", "SEND"],
        ["19:0", "CLOSE"],
        ["14:0", "ASYNC_CANCEL"],
        ["34:0", "SHUTDOWN"],
        ["27:1", "RECV with FIXED_FILE"],
        ["27:32", "RECV with BUFFER_SELECT"],
        ["27:64", "RECV with CQE_SKIP_SUCCESS"],
      ]
      for (const [mode, flag] of [
        ["strict", "--sandbox"],
        ["best-effort", "--sandbox=best-effort"],
      ]) {
        const ring = build(`ring-${mode}`, "ring", [flag], hooks)
        const netBuild = build(`net-${mode}`, "net", [flag], hooks)
        const both = build(`ringspawn-${mode}`, "ringspawn", [flag], hooks)
        const none = built.get(`none-${mode}`)
        for (const [op, why] of [
          ["io_uring_setup", "io_uring_setup from ffi with net and without process.spawn dies of SIGSYS"],
          [
            "io_uring_register",
            "io_uring_register from ffi with net and without process.spawn dies of SIGSYS",
          ],
        ]) {
          const r = run(ring, [op])
          check(`sandbox: ${why} (${mode})`, killed(r) && r.stdout === `${op}: start\n`, said(r))
        }
        for (const [op, why] of [
          ["io_uring_register", "io_uring_register from ffi without net dies of SIGSYS"],
          ["io_uring_enter", "io_uring_enter from ffi without net dies of SIGSYS"],
        ]) {
          const r = run(none, [op])
          check(`sandbox: ${why} (${mode})`, killed(r) && r.stdout === `${op}: start\n`, said(r))
        }
        // io_uring_enter is allowed on the premade rings' descriptors alone:
        // on any other, or with no ring made, the filter kills it.
        for (const [exe, why] of [
          [ring, "io_uring_enter from ffi with net on a descriptor that is no premade ring dies of SIGSYS"],
          [netBuild, "io_uring_enter from ffi with net and no ring premade dies of SIGSYS"],
        ]) {
          const r = run(exe, ["io_uring_enter"])
          check(`sandbox: ${why} (${mode})`, killed(r) && r.stdout === "io_uring_enter: start\n", said(r))
        }
        const bothEnter = run(both, ["io_uring_enter"])
        check(
          `sandbox: with net and process.spawn io_uring_enter from ffi reaches the kernel (${mode})`,
          bothEnter !== null &&
            enterPlain !== null &&
            bothEnter.status === 0 &&
            bothEnter.stdout === enterPlain.stdout,
          said(bothEnter)
        )
        const probe = run(none, ["ring-probe"])
        check(
          `sandbox: without net the ring probe answers the refusal, not SIGSYS (${mode})`,
          probe !== null && probe.status === 0 && probe.stdout === "ring-probe: start\nring-probe: -1\n",
          said(probe)
        )
        const noneCount = run(none, ["ring-count"])
        const netCount = run(netBuild, ["ring-count"])
        check(
          `sandbox: a main without net, or with net and never the ring bit, makes no ring (${mode})`,
          noneCount !== null &&
            noneCount.stdout === "ring-count: 0\n" &&
            netCount !== null &&
            netCount.stdout === "ring-count: 0\n",
          `${said(noneCount)}\n${said(netCount)}`
        )
        // Without fs.write the metadata rule covers io_uring too, so a program
        // with net and process.spawn makes no ring of its own: EPERM, not a
        // kill, so a child that would use one goes on without it. The listener's
        // ring is made before the filter loads, as without process.spawn.
        for (const op of ["io_uring_setup", "io_uring_register"]) {
          const r = run(both, [op])
          check(
            `sandbox: with net and process.spawn and without fs.write ${op} from ffi fails EPERM (${mode})`,
            r !== null && r.status === 0 && r.stdout === `${op}: start\n${op}: EPERM\n`,
            said(r)
          )
        }
        if (!ringsWork) {
          continue
        }
        const foreign = run(plainRing, ["inherit-ring", ring])
        check(
          `sandbox: a ring a parent made unconfined and passed across exec cannot be entered: SIGSYS (${mode})`,
          foreign !== null &&
            foreign.status === 0 &&
            foreign.stdout === "foreign-enter: start\ninherit-ring: SIGSYS\n",
          said(foreign)
        )
        const count = run(ring, ["ring-count"])
        check(
          `sandbox: a main that reaches NET_LISTEN_RING holds 1 premade ring and its keeper (${mode})`,
          count !== null && count.status === 0 && count.stdout === "ring-count: 2\n",
          said(count)
        )
        // NURING-36: a premade ring's number cannot be made to name another
        // ring. close, dup2 and dup3 onto a ring's or the keeper's number die
        // of SIGSYS, close_range answers ENOSYS, and a freed ring's number holds
        // the keeper, so a duplicate takes another number.
        const swaps = [
          ["dup3-ring", "dup3 of an inherited ring onto premade ring 0's number"],
          ["close-dup", "close of premade ring 0's descriptor, to free its number for F_DUPFD"],
        ]
        if (process.arch === "x64") {
          swaps.push(["dup2-ring", "dup2 of an inherited ring onto premade ring 0's number"])
        }
        for (const [op, why] of swaps) {
          const r = run(plainRing, [`inherit:${op}`, ring])
          check(
            `sandbox: ${why} dies of SIGSYS (NURING-36, ${mode})`,
            r !== null && r.status === 0 && r.stdout === `${op}: start\ninherit:${op}: SIGSYS\n`,
            said(r)
          )
        }
        const freedDup = run(plainRing, ["inherit:freed", ring])
        check(
          `sandbox: a ring a closed listener freed keeps its number on the keeper, and a duplicate takes another (NURING-36, ${mode})`,
          freedDup !== null &&
            freedDup.status === 0 &&
            freedDup.stdout ===
              "freed-dup: the duplicate took another number; the number holds another ring\nfreed-dup: ok\ninherit:freed: exit 0\n",
          said(freedDup)
        )
        for (const [op, args, want, why] of [
          ["keeper-enter", [], null, "io_uring_enter on the keeper's number dies of SIGSYS"],
          ["close-range", [], "ENOSYS", "close_range over a premade ring's number answers ENOSYS"],
          ["uring-close", ["ring"], "EBADF", "IORING_OP_CLOSE of a premade ring's own number answers EBADF"],
          ["uring-close", ["keeper"], "EBADF", "IORING_OP_CLOSE of the keeper's number answers EBADF"],
          ["uring-close", ["pipe"], "ok", "IORING_OP_CLOSE of a pipe's descriptor closes it (the control)"],
          [
            "fd-ops",
            [],
            "ok",
            "dup2, dup3, close and F_DUPFD on descriptors that are no ring work (the control)",
          ],
        ]) {
          const r = run(ring, [op, ...args])
          const ok =
            want === null
              ? killed(r) && r.stdout === `${op}: start\n`
              : r !== null && r.status === 0 && r.stdout === `${op}: start\n${op}: ${want}\n`
          check(`sandbox: ${why} (NURING-36, ${mode})`, ok, said(r))
        }
        const control = run(ring, ["ring-sqe", "0:0"])
        check(
          `sandbox: a premade ring completes a NOP (${mode}, the control)`,
          control !== null && control.status === 0 && control.stdout === "ring-sqe: start\nring-sqe: ok\n",
          said(control)
        )
        for (const [code, name] of refusedOps) {
          const r = run(ring, ["ring-sqe", `${code}:0`])
          check(
            `sandbox: a premade ring refuses IORING_OP_${name} with EACCES (${mode})`,
            r !== null && r.status === 0 && r.stdout === "ring-sqe: start\nring-sqe: EACCES\n",
            said(r)
          )
        }
        for (const [bit, name] of refusedFlags) {
          const r = run(ring, ["ring-sqe", `0:${bit}`])
          check(
            `sandbox: a premade ring refuses IOSQE_${name} with EACCES (${mode})`,
            r !== null && r.status === 0 && r.stdout === "ring-sqe: start\nring-sqe: EACCES\n",
            said(r)
          )
        }
        for (const [sqe, name] of allowedOps) {
          const r = run(ring, ["ring-sqe", sqe])
          check(
            `sandbox: a premade ring takes ${name} past its restriction (${mode})`,
            r !== null &&
              r.status === 0 &&
              r.stdout.startsWith("ring-sqe: start\nring-sqe: ") &&
              !r.stdout.includes("EACCES") &&
              !r.stdout.includes("no hook"),
            said(r)
          )
        }
        const serve = run(ring, ["serve"])
        check(
          `sandbox: a sandboxed NET_LISTEN_RING listener serves a loopback connection through a premade ring (${mode})`,
          serve !== null && serve.status === 0 && serve.stdout === "serve: ok\n",
          said(serve)
        )
        const bothCount = run(both, ["ring-count"])
        check(
          `sandbox: with net and process.spawn and without fs.write a main that reaches NET_LISTEN_RING holds 1 premade ring and its keeper (${mode})`,
          bothCount !== null && bothCount.status === 0 && bothCount.stdout === "ring-count: 2\n",
          said(bothCount)
        )
      }
      // ring.ts with more capabilities reached, by calls that are never made:
      // process.spawn alone, and process.spawn with fs.write, granted for every
      // directory or for one.
      const ringMeta = path.join(W, "ring-meta.txt")
      fs.writeFileSync(ringMeta, "x")
      const ringWith = (name, calls, flags, fixture = "ring") => {
        const file = path.join(dir, `${name}.src`, `${fixture}.ts`)
        fs.mkdirSync(path.dirname(file), { recursive: true })
        const text = fs.readFileSync(path.join(fixtures, `${fixture}.ts`), "utf8")
        const entry = "  const args = process.argv\n"
        if (text.split(entry).length !== 2) {
          throw new Error(`${fixture}.ts has no single \`const args = process.argv\` line`)
        }
        fs.writeFileSync(
          file,
          text.replace(
            entry,
            `${entry}  if (args.length > 9) {\n${calls.map((c) => `    ${c}\n`).join("")}  }\n`
          )
        )
        return build(name, path.relative(fixtures, file).replace(/\.ts$/, ""), flags, hooks)
      }
      const spawns = "console.log(spawnSync([args[3]]))"
      const writes = 'if (writeFileSync(args[3], "x").isErr()) return 1'
      // The rule holds with no premade ring too: net.ts opens no ring listener.
      for (const [mode, flag] of [
        ["strict", "--sandbox"],
        ["best-effort", "--sandbox=best-effort"],
      ]) {
        const bare = ringWith(`net-spawn-${mode}`, [spawns], [flag], "net")
        const setup = run(bare, ["io_uring_setup"])
        const register = run(bare, ["io_uring_register"])
        const premade = run(bare, ["ring-count"])
        check(
          `sandbox: with net and process.spawn, without fs.write and with no ring listener, io_uring_setup and io_uring_register fail EPERM (${mode})`,
          setup !== null &&
            setup.status === 0 &&
            setup.stdout === "io_uring_setup: start\nio_uring_setup: EPERM\n" &&
            register !== null &&
            register.status === 0 &&
            register.stdout === "io_uring_register: start\nio_uring_register: EPERM\n" &&
            premade !== null &&
            premade.stdout === "ring-count: 0\n",
          `${said(setup)}\n${said(register)}\n${said(premade)}`
        )
      }
      const tagPlain = run(plainRing, ["ring-meta", ringMeta])
      const tagWorks =
        tagPlain !== null && tagPlain.status === 0 && tagPlain.stdout === "ring-meta setxattr: ok\n"
      if (!ringsWork) {
        skip(
          "sandbox: this kernel refuses io_uring_setup unconfined; the ring checks with net and process.spawn did not run"
        )
      } else {
        for (const [mode, flag] of [
          ["strict", "--sandbox"],
          ["best-effort", "--sandbox=best-effort"],
        ]) {
          const serves = run(ringWith(`ring-spawn-${mode}`, [spawns], [flag]), ["serve"])
          check(
            `sandbox: with net and process.spawn and without fs.write a NET_LISTEN_RING listener serves through a premade ring (${mode})`,
            serves !== null && serves.status === 0 && serves.stdout === "serve: ok\n",
            said(serves)
          )
          const refused = run(built.get(`ring-spawn-${mode}`), ["ring-meta", ringMeta])
          check(
            `sandbox: with net and process.spawn and without fs.write file metadata stays as it is through io_uring: EPERM (${mode})`,
            refused !== null && refused.status === 0 && refused.stdout === "ring-meta setup: EPERM\n",
            said(refused)
          )
          // Whole fs.write lifts the metadata rule, and with it this one.
          const whole = ringWith(`ring-spawn-write-${mode}`, [spawns, writes], [flag])
          const wholeSetup = run(whole, ["io_uring_setup"])
          const wholeCount = run(whole, ["ring-count"])
          check(
            `sandbox: with net, process.spawn and fs.write io_uring_setup from ffi is not refused and no ring is premade (${mode})`,
            wholeSetup !== null &&
              wholeSetup.status === 0 &&
              wholeSetup.stdout === unconfined.stdout &&
              wholeCount !== null &&
              wholeCount.stdout === "ring-count: 0\n",
            `${said(wholeSetup)}\n${said(wholeCount)}`
          )
          const wholeServes = run(whole, ["serve"])
          check(
            `sandbox: with net, process.spawn and fs.write a NET_LISTEN_RING listener serves through a ring it makes (${mode})`,
            wholeServes !== null && wholeServes.status === 0 && wholeServes.stdout === "serve: ok\n",
            said(wholeServes)
          )
          if (!tagWorks) {
            continue
          }
          const wholeTag = run(whole, ["ring-meta", ringMeta])
          check(
            `sandbox: with net, process.spawn and fs.write the same probe tags the file through io_uring (${mode}, the control)`,
            wholeTag !== null && wholeTag.status === 0 && wholeTag.stdout === "ring-meta setxattr: ok\n",
            said(wholeTag)
          )
        }
        if (!tagWorks) {
          skip(
            `sandbox: io_uring sets no user attribute here unconfined; its control did not run (${said(tagPlain).trim()})`
          )
        }
        if (abi < 3) {
          skip(
            `sandbox: this kernel's Landlock is ABI ${abi} (<3); the fs.write=<dir> ring checks did not run`
          )
        } else {
          const inScope = ringWith(
            "ring-spawn-scoped",
            [spawns, writes],
            ["--sandbox", "--allow", `ffi,net,process.spawn,fs.write=${W}`]
          )
          const scopedTag = run(inScope, ["ring-meta", ringMeta])
          const scopedServes = run(inScope, ["serve"])
          check(
            "sandbox: with net, process.spawn and fs.write=<dir> file metadata inside the scope stays as it is through io_uring, and a ring listener serves",
            scopedTag !== null &&
              scopedTag.status === 0 &&
              scopedTag.stdout === "ring-meta setup: EPERM\n" &&
              scopedServes !== null &&
              scopedServes.status === 0 &&
              scopedServes.stdout === "serve: ok\n",
            `${said(scopedTag)}\n${said(scopedServes)}`
          )
        }
      }
      if (ringsWork) {
        const three = path.join(dir, "rings-3", "ring.ll")
        const c3 = spawnNish([path.join(dir, "rings-3", "ring.ts"), "--sandbox", "-o", three], {
          cwd: root,
          encoding: "utf8",
        })
        const exe3 = path.join(dir, "rings-3", "ring")
        const l3 = c3.status === 0 ? linkNative(exe3, three, { driver: probeC, ...hooks }) : c3
        const n3 = l3.status === 0 ? run(exe3, ["ring-count"]) : null
        check(
          "sandbox: `nish.netRings` 3 premakes 3 rings and their keeper",
          n3 !== null && n3.status === 0 && n3.stdout === "ring-count: 4\n",
          l3.status === 0 ? said(n3) : shown(l3)
        )
      }
      // A kernel without DEFER_TASKRUN (6.0 and older) takes a restricted
      // ring, which drops it; the stand-in refuses the flag as such a kernel
      // does, and the pool keeps the probe's floor and makes none (NURING-33).
      // A NET_LISTEN_RING listener there serves descriptors, sandboxed in
      // either mode: the fallback a program gets wherever no ring is premade.
      for (const [mode, flag] of [
        ["strict", "--sandbox"],
        ["best-effort", "--sandbox=best-effort"],
      ]) {
        const old = build(`ring-old-kernel-${mode}`, "ring", [flag], {
          defines: [
            ...hooks.defines,
            "-DUR_SYS_SETUP(e,p)=((p)->flags & (1u << 13) ? (errno = EINVAL, -1L) : syscall(__NR_io_uring_setup, e, p))",
          ],
        })
        if (ringsWork) {
          const oldCount = run(old, ["ring-count"])
          const oldProbe = run(old, ["ring-probe"])
          check(
            `sandbox: on a kernel that refuses DEFER_TASKRUN no ring is premade and the probe answers EINVAL (NURING-33, ${mode})`,
            oldCount !== null &&
              oldCount.stdout === "ring-count: 0\n" &&
              oldProbe !== null &&
              oldProbe.stdout === "ring-probe: start\nring-probe: -22\n",
            `${said(oldCount)}\n${said(oldProbe)}`
          )
        }
        const fallback = run(old, ["fallback"])
        check(
          `sandbox: where no ring is premade a NET_LISTEN_RING listener accepts a descriptor and netRingState() is negative (${mode})`,
          fallback !== null &&
            fallback.status === 0 &&
            /^fallback: a descriptor, netRingState\(\) -\d+\n$/.test(fallback.stdout),
          said(fallback)
        )
      }

      // seccomp answers EPERM to the metadata calls Landlock does not decide, so
      // a program without fs.write cannot chmod, touch or tag a file.
      const target = path.join(W, "meta.txt")
      fs.writeFileSync(target, "x")
      fs.chmodSync(target, 0o600)
      fs.utimesSync(target, 1000000, 1000000)
      const before = fs.statSync(target)
      const meta = run(built.get("none-strict"), ["meta", target])
      const after = fs.statSync(target)
      check(
        "sandbox: chmod, utimensat, setxattr and file_setattr without fs.write fail EPERM",
        meta !== null &&
          meta.status === 0 &&
          meta.stdout === "chmod: EPERM\nutimensat: EPERM\nsetxattr: EPERM\nfile_setattr: EPERM\n" &&
          after.mode === before.mode &&
          after.mtimeMs === before.mtimeMs,
        said(meta)
      )
      // The control: unconfined, the same probe changes the mode and the times.
      // The extended attribute is left to the filesystem, which may not keep one,
      // and file_setattr to the kernel, which answers ENOSYS before 6.17: no
      // line answers EPERM, so the sandboxed run's EPERM is the filter's.
      const metaPlain = run(plain, ["meta", target])
      check(
        "sandbox: without --sandbox the same probe chmods and touches the file (the control)",
        metaPlain !== null &&
          metaPlain.status === 0 &&
          metaPlain.stdout.startsWith("chmod: ok\nutimensat: ok\nsetxattr: ") &&
          !metaPlain.stdout.includes("EPERM") &&
          fs.statSync(target).mtimeMs !== before.mtimeMs,
        said(metaPlain)
      )

      // The kernel keyring is the user's, shared with their other processes,
      // and no capability in the mask names it, so add_key, request_key and
      // keyctl answer EPERM whatever main reaches. A host that refuses the
      // keyring itself (a container runtime's own profile) answers EPERM
      // unconfined too, and there the run cannot tell its answer from the
      // filter's. What request_key and keyctl answer unconfined is the host's
      // (no such key, a revoked keyring); only EPERM would be the filter's.
      const keysPlain = run(plain, ["keyring"])
      if (keysPlain !== null && keysPlain.status === 0 && keysPlain.stdout.includes("EPERM")) {
        skip(
          `sandbox: this host refuses the kernel keyring unconfined; the keyring checks did not run (${said(keysPlain).trim()})`
        )
      } else {
        // A host whose keyring is full or compiled out (EDQUOT, ENOSYS) answers
        // add_key with neither "ok" nor EPERM: the filter's EPERM is still its
        // own there, so only the control is skipped.
        const keysShape = /^add_key: [^\n]+\nrequest_key: [^\n]+\nkeyctl: [^\n]+\n$/
        if (
          keysPlain !== null &&
          keysPlain.status === 0 &&
          keysShape.test(keysPlain.stdout) &&
          !keysPlain.stdout.startsWith("add_key: ok\n")
        ) {
          skip(
            `sandbox: unconfined add_key did not succeed on this host; the keyring control did not run (${said(keysPlain).trim()})`
          )
        } else {
          check(
            "sandbox: without --sandbox add_key, request_key and keyctl reach the keyring (the control)",
            keysPlain !== null &&
              keysPlain.status === 0 &&
              keysShape.test(keysPlain.stdout) &&
              keysPlain.stdout.startsWith("add_key: ok\n") &&
              !keysPlain.stdout.includes("EPERM"),
            said(keysPlain)
          )
        }
        for (const key of ["none-strict", "none-best-effort", "every-strict", "every-best-effort"]) {
          const keys = run(built.get(key), ["keyring"])
          check(
            `sandbox: add_key, request_key and keyctl fail EPERM (${key})`,
            keys !== null &&
              keys.status === 0 &&
              keys.stdout === "add_key: EPERM\nrequest_key: EPERM\nkeyctl: EPERM\n",
            said(keys)
          )
        }
      }

      if (a.status !== 0) {
        skip("sandbox: the Landlock ABI probe did not build; the fs checks did not run")
      } else if (abi < 1) {
        skip(`sandbox: this kernel has no Landlock (ABI ${abi}); the fs checks did not run`)
      } else {
        const none = built.get("none-strict")
        const open = run(none, ["open", "/etc/passwd"])
        check(
          "sandbox: open from ffi without fs.read is refused",
          open !== null && open.status === 0 && open.stdout === "open: EACCES\n",
          said(open)
        )
        const read = build("read-strict", "read", ["--sandbox"])
        const opened = run(read, ["open", "/etc/passwd"])
        check(
          "sandbox: a program whose main reaches fs.read opens /etc/passwd",
          opened !== null && opened.status === 0 && opened.stdout === "open: ok\n",
          said(opened)
        )

        // The constructor and the probe's own `.preinit_array` entry both run
        // after the wrapper's entry, which is linked first, so both are refused.
        const ctor = run(none, ["ctor"])
        const ctorPlain = run(plain, ["ctor"])
        check(
          "sandbox: a constructor in an ffi object runs confined, and the sandbox's preinit entry runs first",
          ctor !== null &&
            ctor.stdout === "ctor: EACCES, preinit: EACCES\n" &&
            ctorPlain !== null &&
            ctorPlain.stdout === "ctor: ok, preinit: ok\n",
          `${said(ctor)}\n--- without --sandbox\n${said(ctorPlain)}`
        )

        // IOCTL_DEV is handled from ABI 5: a device opened for reading answers
        // EACCES to an ioctl where the unconfined program hears ENOTTY.
        if (abi < 5) {
          skip("sandbox: this kernel has no IOCTL_DEV (ABI <5); the ioctl check did not run")
        } else {
          const readPlain = build("read-plain", "read", [])
          const io = run(read, ["ioctl"])
          const ioPlain = run(readPlain, ["ioctl"])
          check(
            "sandbox: a device ioctl without process.spawn is refused",
            io !== null &&
              io.stdout === "open: ok\nioctl: EACCES\n" &&
              ioPlain !== null &&
              ioPlain.stdout === "open: ok\nioctl: ENOTTY\n",
            `${said(io)}\n--- without --sandbox\n${said(ioPlain)}`
          )
        }

        // The child inherits the Landlock domain, so the redirect it opens is
        // refused there, nothing is created, and spawnSyncTo answers -1, as for a
        // child that could not be started.
        const spawnto = build("spawnto", "spawnto", ["--sandbox"], {
          driver: null,
        })
        const redirect = path.join(W, "redirect.txt")
        const to = run(spawnto, ["true", redirect])
        check(
          "sandbox: a spawn redirect without fs.write fails in the child",
          to !== null && to.status === 0 && to.stdout === "status -1\n" && !fs.existsSync(redirect),
          said(to)
        )

        // The Unix-domain calls (tests/link/net_unix_sandbox): granted `net`
        // alone, abstract names work and a pathname bind is -13, since Landlock
        // counts making the socket file as a write; granted `fs.write` too, it
        // binds. On ABI 6 a connect to an abstract listener outside the sandbox
        // is -1, the scope's EPERM; below it the connect goes through. The
        // listener outside is the same fixture built without the sandbox,
        // waiting in `pollWait` until it is killed, under a name with this
        // run's pid, and the check needs it seen in /proc/net/unix first.
        const unixBuild = (name, fixture, flags) =>
          build(name, `../net_unix_sandbox/${fixture}`, flags, { driver: null })
        const serveExe = unixBuild("unix-net-plain", "net", [])
        const netExe = unixBuild("unix-net-sandbox", "net", ["--sandbox"])
        const writeExe = unixBuild("unix-write-sandbox", "write", ["--sandbox"])
        const outside = `@nish-net-unix-sandbox-outside-${process.pid}`
        const server = serveExe !== null ? spawn(serveExe, ["serve", outside], { stdio: "ignore" }) : null
        const pause = new Int32Array(new SharedArrayBuffer(4))
        let serving = false
        for (let k = 0; k < 200 && server !== null && !serving; k++) {
          serving = fs.readFileSync("/proc/net/unix", "utf8").includes(outside)
          if (!serving) {
            Atomics.wait(pause, 0, 0, 50)
          }
        }
        const unixNet = run(netExe, ["probe", outside])
        if (server !== null) {
          server.kill()
        }
        check(
          `sandbox: granted net alone, abstract Unix sockets work and a pathname bind is -13, and an abstract listener outside is ${abi >= 6 ? "-1" : "reached (ABI <6)"}`,
          serving &&
            unixNet !== null &&
            unixNet.status === 0 &&
            unixNet.stdout ===
              `abstract true true\npathname -13\noutside ${abi >= 6 ? "-1" : "connected"}\n` &&
            !fs.existsSync(path.join(W, "net.sock")),
          `listener outside seen: ${serving}\n${said(unixNet)}`
        )
        const unixWrite = run(writeExe, [])
        check(
          "sandbox: granted net and fs.write, a pathname Unix listener binds and is unlinked",
          unixWrite !== null &&
            unixWrite.status === 0 &&
            unixWrite.stdout === "pathname true true\nunlink true\n" &&
            !fs.existsSync(path.join(W, "write.sock")),
          said(unixWrite)
        )

        // The scopes: `--allow fs.read=<dir>` grants reading beneath the
        // directory and nothing beside it. A main that reaches ffi alone is
        // widened by the policy's grant (open question 13), so the probe's own
        // open is held to the scope too.
        const scopeDir = (name, file) => {
          const d = path.join(W, name)
          fs.mkdirSync(d, { recursive: true })
          if (file) {
            fs.writeFileSync(path.join(d, file), "x")
          }
          return d
        }
        const inside = scopeDir("scope-read", "in.txt")
        const insideFile = path.join(inside, "in.txt")
        const outsideFile = path.join(W, "out.txt")
        fs.writeFileSync(outsideFile, "x")
        const readScoped = build("read-scoped", "read", ["--sandbox", "--allow", `ffi,fs.read=${inside}`])
        const rIn = run(readScoped, ["open", insideFile])
        const rOut = run(readScoped, ["open", outsideFile])
        const rEtc = run(readScoped, ["open", "/etc/passwd"])
        check(
          "sandbox: fs.read=<dir> reads inside and not outside",
          rIn !== null &&
            rIn.status === 0 &&
            rIn.stdout === "open: ok\n" &&
            rOut !== null &&
            rOut.stdout === "open: EACCES\n" &&
            rEtc !== null &&
            rEtc.stdout === "open: EACCES\n",
          `${said(rIn)}\n--- outside\n${said(rOut)}\n--- /etc/passwd\n${said(rEtc)}`
        )
        // `fileOpenNoLinks` makes openat2 itself rather than through libc: the
        // system-call filter lets it through, Landlock holds it to the scope, and
        // a scope gives it nothing beyond `fs.read`.
        const noLinks = build(
          "nolinks-scoped",
          "nolinks",
          ["--sandbox", "--allow", `clock,fs.read=${inside}`],
          {
            driver: null,
          }
        )
        const insideLink = path.join(inside, "link.txt")
        fs.rmSync(insideLink, { force: true })
        fs.symlinkSync(insideFile, insideLink)
        const nIn = run(noLinks, [insideFile])
        const nLink = run(noLinks, [insideLink])
        const nOut = run(noLinks, [outsideFile])
        const nEtc = run(noLinks, ["/etc/passwd"])
        check(
          "sandbox: fileOpenNoLinks opens inside fs.read=<dir>, refuses a link there, and is EACCES outside",
          nIn !== null &&
            nIn.status === 0 &&
            nIn.stdout === "open: ok, a time true\n" &&
            nLink !== null &&
            nLink.stdout === "open: 40\n" &&
            nOut !== null &&
            nOut.stdout === "open: 13\n" &&
            nEtc !== null &&
            nEtc.stdout === "open: 13\n",
          `${said(nIn)}\n--- a link\n${said(nLink)}\n--- outside\n${said(nOut)}\n--- /etc/passwd\n${said(nEtc)}`
        )
        const ffiScoped = build("none-scoped", "none", ["--sandbox", "--allow", `ffi,fs.read=${inside}`])
        const fIn = run(ffiScoped, ["open", insideFile])
        const fOut = run(ffiScoped, ["open", outsideFile])
        check(
          "sandbox: an ffi main is widened by the policy's fs.read=<dir>, and held to it",
          fIn !== null && fIn.stdout === "open: ok\n" && fOut !== null && fOut.stdout === "open: EACCES\n",
          `${said(fIn)}\n--- outside\n${said(fOut)}`
        )

        // A scope is the directory's real path, resolved at build time: a path
        // through `..`, one relative to the compiler's working directory and a
        // symbolic link to a directory each name the target itself, in the
        // constant and in the rule, so a read through the link is granted.
        const linkTarget = scopeDir("scope-target", "t.txt")
        const targetReal = fs.realpathSync(linkTarget)
        const targetConst = targetReal.replace(/\\/g, "\\5C").replace(/"/g, "\\22")
        const link = path.join(W, "scope-link")
        fs.symlinkSync(linkTarget, link)
        for (const [form, scope] of [
          ["`..`", path.join(inside, "..", "scope-target")],
          ["relative", path.relative(root, linkTarget)],
          ["symlinked", link],
        ]) {
          const name = `read-canon-${form.replace(/`/g, "").replace(".", "dot")}`
          const exe = build(name, "read", ["--sandbox", "--allow", `ffi,fs.read=${scope}`])
          const ll = exe === null ? "" : fs.readFileSync(path.join(dir, `${name}.ll`), "utf8")
          const viaLink = run(exe, ["open", path.join(link, "t.txt")])
          const direct = run(exe, ["open", path.join(targetReal, "t.txt")])
          const beside = run(exe, ["open", insideFile])
          check(
            `sandbox: a ${form} fs.read=<dir> is its real path, in the IR and at run time`,
            ll.includes(`c"${targetConst}\\00\\00"`) &&
              viaLink !== null &&
              viaLink.stdout === "open: ok\n" &&
              direct !== null &&
              direct.stdout === "open: ok\n" &&
              beside !== null &&
              beside.stdout === "open: EACCES\n",
            `${scope}\n${ll
              .split("\n")
              .filter((l) => l.startsWith("@.sandbox"))
              .join(
                "\n"
              )}\n--- through the link\n${said(viaLink)}\n--- the target\n${said(direct)}\n--- beside\n${said(beside)}`
          )
        }

        // A scope directory gone between the build and the run: strict refuses
        // naming it, best-effort names it once and grants nothing beneath it.
        const gone = scopeDir("scope-gone")
        const goneStrict = build("read-gone", "read", ["--sandbox", "--allow", `ffi,fs.read=${gone}`])
        const goneLenient = build("read-gone-be", "read", [
          "--sandbox=best-effort",
          "--allow",
          `ffi,fs.read=${gone}`,
        ])
        fs.rmSync(gone, { recursive: true, force: true })
        const gs = run(goneStrict, ["open", insideFile])
        check(
          "sandbox: a missing scope directory refuses strict, naming it",
          gs !== null &&
            gs.status === 126 &&
            gs.stdout === "" &&
            gs.stderr === `nish: --sandbox: cannot open the directory ${gone} (ENOENT)\n`,
          said(gs)
        )
        const gl = run(goneLenient, ["open", insideFile])
        const goneLine =
          `nish: --sandbox: the scope directory ${gone} cannot be opened, ` +
          "so the program gets no access beneath it\n"
        check(
          "sandbox: best-effort names a missing scope directory once and reads nothing",
          gl !== null &&
            gl.status === 0 &&
            gl.stdout === "open: EACCES\n" &&
            gl.stderr.split(goneLine).length === 2,
          said(gl)
        )

        // `--allow fs.write=<dir>`: a file is created inside and not beside it,
        // and the metadata calls stay EPERM inside it (open question 1). Strict
        // needs TRUNCATE, which a scope cannot grant beneath `/` below ABI 3.
        if (abi < 3) {
          skip(`sandbox: this kernel's Landlock is ABI ${abi} (<3); the fs.write=<dir> checks did not run`)
        } else {
          const out = scopeDir("scope-write", "meta.txt")
          const writeScoped = build("write-scoped", "write", ["--sandbox", "--allow", `ffi,fs.write=${out}`])
          const made = path.join(out, "made.txt")
          const beside = path.join(W, "beside.txt")
          const wIn = run(writeScoped, ["create", made])
          const wOut = run(writeScoped, ["create", beside])
          check(
            "sandbox: fs.write=<dir> creates inside and not outside",
            wIn !== null &&
              wIn.status === 0 &&
              wIn.stdout === "create: ok\n" &&
              fs.existsSync(made) &&
              wOut !== null &&
              wOut.stdout === "create: EACCES\n" &&
              !fs.existsSync(beside),
            `${said(wIn)}\n--- outside\n${said(wOut)}`
          )
          const metaIn = run(writeScoped, ["meta", path.join(out, "meta.txt")])
          check(
            "sandbox: chmod, utimensat, setxattr and file_setattr inside an fs.write=<dir> scope still fail EPERM",
            metaIn !== null &&
              metaIn.status === 0 &&
              metaIn.stdout === "chmod: EPERM\nutimensat: EPERM\nsetxattr: EPERM\nfile_setattr: EPERM\n",
            said(metaIn)
          )
        }

        // What main is granted runs the same: a file written and read back, a
        // child and the CPU count, with and without the sandbox and the pool.
        const grantedDir = (name) => {
          const d = path.join(W, name)
          fs.mkdirSync(d, { recursive: true })
          return d
        }
        const gPlain = run(build("granted-plain", "granted", [], { driver: null }), [grantedDir("plain")])
        const gSandbox = run(build("granted-sandbox", "granted", ["--sandbox"], { driver: null }), [
          grantedDir("sandbox"),
        ])
        check(
          "sandbox: a granted program runs as it does unsandboxed",
          gPlain !== null &&
            gPlain.status === 0 &&
            gPlain.stdout === "written and read back\nchild 0\ncpus true\n" &&
            gSandbox !== null &&
            gSandbox.status === 0 &&
            gSandbox.stdout === gPlain.stdout &&
            gSandbox.stderr === "",
          `${said(gSandbox)}\n--- without --sandbox\n${said(gPlain)}`
        )

        // The simulated ABI: the runtime built with -DNISH_SANDBOX_SIMULATE_ABI
        // answers the probe with that ABI, so the refusals and the best-effort
        // line are read on a kernel that has every right.
        const prefix = "nish: --sandbox: "
        const noLandlock = `${prefix}this kernel has no Landlock; build with --sandbox=best-effort to run with seccomp alone\n`
        const noTruncate = `${prefix}this kernel's Landlock cannot withhold TRUNCATE; build with --sandbox=best-effort to run without it\n`
        for (const sim of [0, 1, 2]) {
          const defines = [`-DNISH_SANDBOX_SIMULATE_ABI=${sim}`]
          const strict = run(build(`none-abi${sim}`, "none", ["--sandbox"], { defines }), [
            "open",
            "/etc/passwd",
          ])
          check(
            `sandbox: ${sim === 0 ? "strict refuses without Landlock" : "strict refuses below ABI 3 without fs.write"} (ABI ${sim})`,
            strict !== null &&
              strict.status === 126 &&
              strict.stdout === "" &&
              strict.stderr === (sim === 0 ? noLandlock : noTruncate),
            said(strict)
          )
          const lenient = run(
            build(`none-be-abi${sim}`, "none", ["--sandbox=best-effort"], {
              defines,
            }),
            ["open", "/etc/passwd"]
          )
          const warning =
            sim === 0
              ? `${prefix}no Landlock, files are not confined\n`
              : `${prefix}this kernel's Landlock cannot withhold TRUNCATE, IOCTL_DEV, the signal and abstract socket scopes, so they are not confined\n`
          check(
            `sandbox: ${sim === 0 ? "best-effort warns without Landlock" : "best-effort names TRUNCATE below ABI 3, and still confines the open"} (ABI ${sim})`,
            lenient !== null &&
              lenient.status === 0 &&
              lenient.stderr === warning &&
              lenient.stdout === (sim === 0 ? "open: ok\n" : "open: EACCES\n"),
            said(lenient)
          )
          // Whatever Landlock lacks, the seccomp filter is still loaded.
          const still = run(built.get(`none-be-abi${sim}`), ["socket"])
          check(
            `sandbox: best-effort still loads the seccomp filter (ABI ${sim})`,
            killed(still) && still.stdout === "socket: start\n",
            said(still)
          )
        }
        const writeAbi2 = run(
          build("write-abi2", "write", ["--sandbox"], {
            defines: ["-DNISH_SANDBOX_SIMULATE_ABI=2"],
          }),
          ["ctor"]
        )
        check(
          "sandbox: strict runs below ABI 3 with fs.write, which grants TRUNCATE anyway (ABI 2)",
          writeAbi2 !== null && writeAbi2.status === 0 && writeAbi2.stderr === "",
          said(writeAbi2)
        )
        const scopedAbi2 = run(
          build("write-scoped-abi2", "write", ["--sandbox", "--allow", `ffi,fs.write=${W}`], {
            defines: ["-DNISH_SANDBOX_SIMULATE_ABI=2"],
          }),
          ["ctor"]
        )
        check(
          "sandbox: strict refuses below ABI 3 with fs.write=<dir>, which grants nothing beneath / (ABI 2)",
          scopedAbi2 !== null &&
            scopedAbi2.status === 126 &&
            scopedAbi2.stdout === "" &&
            scopedAbi2.stderr === noTruncate,
          said(scopedAbi2)
        )
      }

      // The wrapper checks in main that `.preinit_array` ran: IR with the entry
      // taken out links, and refuses to run.
      const helloLl = fs.readFileSync(path.join(casesDir, "sandbox_hello.ll"), "utf8")
      const strippedLl = path.join(dir, "no-preinit.ll")
      fs.writeFileSync(
        strippedLl,
        helloLl
          .split("\n")
          .filter((l) => !l.startsWith("@.sandbox.preinit") && !l.startsWith("@llvm.used"))
          .join("\n")
      )
      const noPreinit = path.join(dir, "no-preinit")
      const np = linkNative(noPreinit, strippedLl)
      const npRun = np.status === 0 ? run(noPreinit, []) : np
      check(
        "sandbox: a libc that skips .preinit_array fails closed",
        npRun.status === 126 &&
          npRun.stdout === "" &&
          npRun.stderr ===
            "nish: --sandbox: the C library did not run .preinit_array, so the program was not confined\n",
        said(npRun)
      )

      // The capability drop: in a user namespace the process holds every
      // capability, and the sandbox gives them all up.
      const userns = has("unshare") ? spawnSync("unshare", ["-r", "true"]) : null
      if (userns === null || userns.status !== 0) {
        skip("sandbox: no unprivileged user namespace; the capability drop did not run")
      } else {
        const caps = (r) =>
          r === null
            ? []
            : r.stdout
                .split("\n")
                .filter((l) => /^Cap(Inh|Prm|Eff|Bnd|Amb):/.test(l))
                .map((l) => l.split(/\s+/)[1])
        const inNs = (exe) =>
          exe === null
            ? null
            : spawnSync("unshare", ["-r", exe, "status"], {
                cwd: W,
                encoding: "utf8",
              })
        const confined = inNs(build("read-strict", "read", ["--sandbox"]))
        const control = inNs(build("read-plain", "read", []))
        check(
          "sandbox: a process holding capabilities drops them",
          caps(confined).length === 5 &&
            caps(confined).every((c) => /^0+$/.test(c)) &&
            caps(control).some((c) => !/^0+$/.test(c)) &&
            /NoNewPrivs:\s+1/.test(confined.stdout) &&
            /Seccomp:\s+2/.test(confined.stdout),
          `${said(confined)}\n--- without --sandbox\n${said(control)}`
        )
      }

      // The pool under the sandbox: the CPU count is primed before the filter
      // refuses the cgroup read, and NISH_NUM_THREADS still lowers it.
      const threadsBuild = (name, flags, fixture = "threads") => {
        const out = path.join(dir, name) + path.sep
        const exe = path.join(dir, `${name}-app`)
        const c = spawnNish([path.join(fixtures, `${fixture}.ts`), "--threads", ...flags, "-o", out], {
          cwd: root,
          encoding: "utf8",
        })
        const lls =
          c.status === 0
            ? fs
                .readdirSync(out)
                .filter((f) => f.endsWith(".ll"))
                .map((f) => path.join(out, f))
            : []
        const l =
          c.status === 0
            ? spawnSync(
                "bash",
                ["scripts/build.sh", ...lls, "runtime/runtime.c", probeC, "-o", exe, "--threads"],
                {
                  cwd: root,
                  encoding: "utf8",
                }
              )
            : c
        if (l.status !== 0) {
          check(`sandbox: ${fixture}.ts ${flags.join(" ")} --threads compiles and links`, false, shown(l))
        }
        return l.status === 0 ? exe : null
      }
      const tSandbox = threadsBuild("threads-sandbox", ["--sandbox"])
      const tPlain = threadsBuild("threads-plain", [])
      const threadsLine = (r) => (r === null ? null : (/Threads:\s+(\d+)/.exec(r.stdout) ?? [])[1])
      const pooled = run(tSandbox, ["status"])
      check(
        "sandbox: a threaded program without process.spawn still runs its pool",
        pooled !== null && pooled.status === 0 && pooled.stdout.startsWith("1999998\n"),
        said(pooled)
      )
      for (const n of ["1", "3"]) {
        const env = { ...process.env, NISH_NUM_THREADS: n }
        const s = run(tSandbox, ["status"], { env })
        const p = run(tPlain, ["status"], { env })
        check(
          `sandbox: NISH_NUM_THREADS still lowers the pool (${n})`,
          threadsLine(s) !== undefined && threadsLine(s) === threadsLine(p),
          `${said(s)}\n--- without --sandbox\n${said(p)}`
        )
      }
      // The primed count, read where it matters: pool.ts does not reach fs.read,
      // so once confined it cannot read the cgroup quota, and only the count
      // primed before confinement keeps its pool to the quota. A tmpfs over
      // /sys/fs/cgroup in a private mount namespace sets one at the root, as
      // runtime-parallel's quota check does; `tasks` counts the threads, the
      // pool's workers and main, without a file.
      const cpus = os.availableParallelism()
      const userCgroup = has("unshare")
        ? spawnSync("unshare", ["-rm", "sh", "-c", "mount -t tmpfs none /sys/fs/cgroup"], {
            encoding: "utf8",
          })
        : null
      // Past 65 CPUs the quota sits above the pool's own cap (NISH_PAR_MAX, 64),
      // which would decide the count instead.
      if (cpus < 3 || cpus > 65 || userCgroup === null || userCgroup.status !== 0) {
        let why = "no mount namespace with a cgroup tmpfs"
        if (cpus < 3) {
          why = `${cpus} CPUs leave no quota below the count`
        } else if (cpus > 65) {
          why = `${cpus} CPUs put the quota above the pool's cap of 64`
        }
        skip(`sandbox: ${why}; the primed CPU count was not checked`)
      } else {
        const ceiling = cpus - 1
        const underQuota = (exe) =>
          exe === null
            ? null
            : spawnSync(
                "unshare",
                [
                  "-rm",
                  "sh",
                  "-c",
                  `set -e\nmount -t tmpfs none /sys/fs/cgroup\nprintf '%s\\n' '${ceiling * 100000} 100000' > /sys/fs/cgroup/cpu.max\nexec '${exe}' tasks`,
                ],
                { cwd: W, encoding: "utf8", timeout: 60000, env: envWithThreads(null) }
              )
        const tasks = (r) => (r === null ? null : (/^tasks: (\d+)$/m.exec(r.stdout) ?? [])[1])
        const quotaSandbox = underQuota(threadsBuild("pool-sandbox", ["--sandbox"], "pool"))
        const quotaPlain = underQuota(threadsBuild("pool-plain", [], "pool"))
        check(
          `sandbox: a pool without fs.read keeps to a cgroup quota of ${ceiling} CPUs, primed before confinement`,
          tasks(quotaSandbox) === String(ceiling) && tasks(quotaPlain) === String(ceiling),
          `${said(quotaSandbox)}\n--- without --sandbox\n${said(quotaPlain)}`
        )
      }

      // `nish run --sandbox` builds and runs the confined program.
      const viaRun = spawnNish(["run", "--sandbox", path.join(fixtures, "status.ts")], {
        cwd: root,
        encoding: "utf8",
        timeout: 120000,
      })
      check(
        "sandbox: nish run --sandbox runs the program, and the child it starts, with no_new_privs and a seccomp filter",
        viaRun.status === 0 && /NoNewPrivs:\s+1/.test(viaRun.stdout) && /Seccomp:\s+2/.test(viaRun.stdout),
        shown(viaRun)
      )
      // The control: without the flag the program and its child hold what this
      // runner holds, which on a runner with neither is no_new_privs off and no
      // filter, so the lines above are the sandbox's.
      const runnerStatus = fs.readFileSync("/proc/self/status", "utf8")
      const runnerLine = (key) => (new RegExp(`^${key}:\\s+(\\d+)`, "m").exec(runnerStatus) ?? [])[1]
      const runPlain = spawnNish(["run", path.join(fixtures, "status.ts")], {
        cwd: root,
        encoding: "utf8",
        timeout: 120000,
      })
      check(
        "sandbox: nish run without --sandbox leaves no_new_privs and the filter as the runner has them (the control)",
        runPlain.status === 0 &&
          runPlain.stdout.includes(`NoNewPrivs:\t${runnerLine("NoNewPrivs")}\n`) &&
          runPlain.stdout.includes(`Seccomp:\t${runnerLine("Seccomp")}\n`),
        shown(runPlain)
      )
    }

    // What holds on every host: wasm emits no call, a wasm profile refuses
    // sandboxed IR, and no golden moves without the flag.
    const hello = path.join(casesDir, "sandbox_hello.ts")
    for (const target of ["wasm32", "wasm32-wasi"]) {
      const out = path.join(dir, `hello-${target}.ll`)
      const r = spawnNish([hello, "--sandbox", "--target", target, "-o", out], {
        cwd: root,
        encoding: "utf8",
      })
      check(
        `sandbox: the wasm targets emit no call (${target})`,
        r.status === 0 && !fs.readFileSync(out, "utf8").includes("nish_sandbox"),
        shown(r)
      )
    }
    const refused = spawnSync(
      "bash",
      [
        "scripts/build.sh",
        path.join(casesDir, "sandbox_hello.ll"),
        "-o",
        path.join(dir, "hello.wasm"),
        "--profile",
        "wasm",
      ],
      { cwd: root, encoding: "utf8" }
    )
    check(
      "sandbox: the wasm profile refuses sandboxed IR",
      refused.status === 2 &&
        refused.stderr.includes("was compiled with --sandbox, and a wasm module has no sandbox"),
      shown(refused)
    )
    // The scopes in the IR: each list is the resolved directories, each ended
    // by a NUL, and one NUL more; a capability granted whole passes null. The
    // directory's name has a quote and a backslash, which the constant escapes.
    // The probe's main reaches ffi, so the policy widens its set by fs.read and
    // fs.write (open question 13): 16 | 32 | 64.
    const odd = path.join(dir, 'scope "q\\')
    fs.mkdirSync(odd, { recursive: true })
    const oddReal = fs.realpathSync(odd)
    const scopedLl = path.join(dir, "hello-scoped.ll")
    const sc = spawnNish(
      [
        path.join(linkDir, "sandbox_fixtures", "read.ts"),
        "--sandbox",
        "--allow",
        `ffi,fs.read=${oddReal},fs.write=${oddReal}`,
        "--allow",
        "fs.write",
        "-o",
        scopedLl,
      ],
      { cwd: root, encoding: "utf8" }
    )
    const scopedText = sc.status === 0 ? fs.readFileSync(scopedLl, "utf8") : ""
    const escaped = oddReal.replace(/\\/g, "\\5C").replace(/"/g, "\\22")
    const bytes = Buffer.byteLength(oddReal) + 2
    const as =
      HAS_LLVM_AS && sc.status === 0
        ? spawnSync("llvm-as", [scopedLl, "-o", "/dev/null"], { encoding: "utf8" })
        : null
    const operand = `getelementptr inbounds ([${bytes} x i8], [${bytes} x i8]* @.sandbox.read, i64 0, i64 0)`
    check(
      "sandbox: a scope is a NUL-ended list constant passed to nish_sandbox, and llvm-as accepts it",
      sc.status === 0 &&
        scopedText.includes(
          `@.sandbox.read = private unnamed_addr constant [${bytes} x i8] c"${escaped}\\00\\00"\n`
        ) &&
        !scopedText.includes("@.sandbox.write") &&
        scopedText.includes(
          `call void @nish_sandbox(i32 112, i32 1, i8* ${operand}, i8* null, i8* null, i32 0)`
        ) &&
        (as === null || as.status === 0),
      sc.status === 0
        ? `${scopedText
            .split("\n")
            .filter((l) => l.includes("sandbox"))
            .join("\n")}\n${as === null ? "" : shown(as)}`
        : shown(sc)
    )
    const plainHello = path.join(dir, "hello-plain.ll")
    const ph = spawnNish([hello, "-o", plainHello], {
      cwd: root,
      encoding: "utf8",
    })
    const sandboxedLines = fs.readFileSync(path.join(casesDir, "sandbox_hello.ll"), "utf8").split("\n")
    const added = []
    let at = 0
    if (ph.status === 0) {
      // The header names the source path, which the case golden leaves out.
      const lines = fs.readFileSync(plainHello, "utf8").split("\n")
      const body = lines.slice(lines.findIndex((l) => l.startsWith("@") || l.startsWith("declare")))
      for (const line of body) {
        while (at < sandboxedLines.length && sandboxedLines[at] !== line) {
          added.push(sandboxedLines[at++])
        }
        at++
      }
    }
    added.push(...sandboxedLines.slice(at))
    check(
      "sandbox: without the flag the IR is the sandboxed IR less the sandbox's lines",
      ph.status === 0 &&
        at <= sandboxedLines.length &&
        added.every((l) => l === "" || /sandbox|llvm\.used|^entry:$|^ {2}ret void$|^\}$/.test(l)),
      ph.status === 0 ? added.join("\n") : shown(ph)
    )
  }
}

export const hardeningSections = () => {
  if (!picks("hardening")) {
    return
  }
  // ---- Binary hardening -----------------------------------------------------------------
  // scripts/build.sh links every native program with full RELRO, a non-executable
  // stack and control-flow protection, and compiles the runtime with the stack
  // protector (docs/security/runtime.md, RT-HARDEN). The flags are only the
  // cause: scripts/check-hardening.mjs reads the effect from the binary's own
  // headers, for a link in each native profile and for a `nish run` binary.
  // Only a debug link is sure to import __stack_chk_fail; in speed and size the
  // optimiser leaves hello no runtime function with a protected frame.
  if (!only || "hardening".includes(only)) {
    const hardDir = path.join(buildDir, "hardening")
    fs.rmSync(hardDir, { recursive: true, force: true })
    fs.mkdirSync(hardDir, { recursive: true })
    if (!HAS_CLANG || process.platform === "win32") {
      skip("hardening: no clang to link with")
    } else {
      const env = { ...process.env, XDG_CACHE_HOME: path.join(hardDir, "cache") }
      const linked = ["debug", "speed", "size"].map((profile) => {
        const exe = path.join(hardDir, `hello-${profile}`)
        const r = spawnNish(["examples/hello.ts", "--link", exe, "--profile", profile], {
          cwd: root,
          encoding: "utf8",
          env,
        })
        return {
          what: `a --profile ${profile} link`,
          exe,
          r,
          imports: profile === "debug" ? ["__stack_chk_fail"] : [],
        }
      })
      const ran = spawnNish(["run", "examples/hello.ts"], { cwd: root, encoding: "utf8", env })
      const runDir = path.join(hardDir, "cache", "nish", "run")
      const runEntries = fs.existsSync(runDir) ? fs.readdirSync(runDir) : []
      const runExe =
        runEntries.length === 1
          ? fs
              .readdirSync(path.join(runDir, runEntries[0]))
              .map((name) => path.join(runDir, runEntries[0], name))
              .find((file) => path.basename(file) !== "key" && (fs.statSync(file).mode & 0o111) !== 0)
          : undefined
      linked.push({ what: "a nish run binary", exe: runExe ?? "", r: ran, imports: [] })
      for (const { what, exe, r, imports } of linked) {
        const result = r.status === 0 && exe !== "" ? hardeningProblems(exe, imports) : null
        if (result !== null && result.skip !== null) {
          skip(`hardening: ${what} (${result.skip})`)
          continue
        }
        check(
          `hardening: ${what} of hello is PIE, full RELRO, a non-executable stack and control-flow protected`,
          result !== null && result.problems.length === 0,
          result === null ? `${r.status}: ${r.stderr} ${exe}` : result.problems.join("\n")
        )
      }
      // And the reading can fail: a program linked with each protection turned
      // off is reported on every count, so a pass above is not a reader that
      // cannot see.
      if (process.platform === "linux") {
        const bareC = path.join(hardDir, "bare.c")
        const bare = path.join(hardDir, "bare")
        fs.writeFileSync(bareC, "int main(void) { return 0; }\n")
        const cc = spawnSync(
          "clang",
          [bareC, "-o", bare, "-no-pie", "-fcf-protection=none", "-Wl,-z,norelro,-z,lazy,-z,execstack"],
          { encoding: "utf8" }
        )
        const result = cc.status === 0 ? hardeningProblems(bare, ["__stack_chk_fail"]) : null
        const said = result === null ? [] : result.problems
        check(
          "hardening: a link with every protection off is reported for PIE, RELRO, binding, the stack, CET and the import",
          result !== null &&
            (result.skip !== null ||
              (said.length === 6 &&
                ["DYN", "GNU_RELRO", "bind now", "executable", "feature", "__stack_chk_fail"].every((word) =>
                  said.some((problem) => problem.includes(word))
                ))),
          result === null ? cc.stderr : said.join("\n")
        )
      }
    }
  }
}

export const capabilitiesSections = () => {
  if (!picks("capabilities")) {
    return
  }
  // ---- #432: the `unsafe` capability, reported ----------------------------------------
  // A call to a `nish:unsafe` export carries `unsafe` (`builtinCapability`), and
  // the bit travels through callers, modules and packages like every other: here
  // read off `--emit-capabilities` for a direct call, a call two frames up, a
  // module with no unsafe call, each of the ten exports, and a dependency that
  // imports `nish:unsafe` when the entry package does not.
  if (!only || "capabilities".includes(only) || only.startsWith("caps_")) {
    const unsafeDir = path.join(buildDir, "caps-unsafe")
    fs.rmSync(unsafeDir, { recursive: true, force: true })
    const program = {
      "leaf.ts":
        'import { uncheckedGet } from "nish:unsafe";\n\n' +
        "export const first = (xs: i32[]): i32 => (xs.length > 0 ? uncheckedGet(xs, 0) : 0);\n",
      "mid.ts":
        'import { first } from "./leaf";\n\nexport const firstTwice = (xs: i32[]): i32 => first(xs) + first(xs);\n',
      "pure.ts":
        "export const sum = (xs: i32[]): i32 => {\n  let s = 0;\n  for (const x of xs) {\n    s = s + x;\n  }\n  return s;\n};\n",
      "main.ts":
        'import { firstTwice } from "./mid";\nimport { sum } from "./pure";\n\n' +
        "export const main = (): i32 => firstTwice([3, 4]) + sum([1, 2]);\n",
      "each.ts":
        "import { cErrno, readCBytes, readCString, readStruct, uncheckedGet, uncheckedSet, wrappingAdd, wrappingMul, " +
        'wrappingSub, writeCBytes } from "nish:unsafe";\n\n' +
        "declare class Rec {\n  n: i32\n}\n\n" +
        "declare function cbuf(): CPtr | null;\n\n" +
        "export const get = (xs: i32[]): i32 => uncheckedGet(xs, 0);\n" +
        "export const set = (xs: i32[]): void => {\n  uncheckedSet(xs, 0, 1);\n};\n" +
        "export const add = (a: i32): i32 => wrappingAdd(a, 1);\n" +
        "export const sub = (a: i32): i32 => wrappingSub(a, 1);\n" +
        "export const mul = (a: i32): i32 => wrappingMul(a, 2);\n" +
        'export const str = (): string => {\n  const p = cbuf();\n  return p !== null ? readCString(p) : "";\n};\n' +
        "export const rec = (): i32 => {\n  const p = cbuf();\n  if (p === null) {\n    return 0;\n  }\n" +
        "  const r: Rec = readStruct(p);\n  return r.n;\n};\n" +
        "export const err = (): i32 => cErrno();\n" +
        "export const bytes = (): u8[] => {\n  const p = cbuf();\n  return p !== null ? readCBytes(p, 4) : [];\n};\n" +
        "export const put = (xs: u8[]): void => {\n  const p = cbuf();\n  if (p !== null) {\n    writeCBytes(p, xs);\n  }\n};\n",
      // The root grants `pkg_fast` its `unsafe` (docs/wp40-dependency-capabilities.md).
      "package.json":
        '{ "name": "caps-unsafe", "private": true, "nish": { "capabilities": { "dependencies": { "pkg_fast": ["unsafe"] } } } }\n',
      "node_modules/pkg_fast/package.json":
        '{ "name": "pkg_fast", "version": "1.0.0", "exports": { ".": { "nish": "./src/index.ts" } } }\n',
      "node_modules/pkg_fast/src/index.ts":
        'import { wrappingMul } from "nish:unsafe";\n\n' +
        "const mix = (h: i32): i32 => wrappingMul(h, 31);\n\n" +
        "export const hash = (xs: i32[]): i32 => {\n  let h = 7;\n  for (const x of xs) {\n    h = mix(h) ^ x;\n  }\n  return h;\n};\n",
      "dep.ts":
        'import { hash } from "pkg_fast";\nimport { sum } from "./pure";\n\n' +
        "export const main = (): i32 => (hash([1, 2]) & 0) + sum([1]);\n",
    }
    for (const [file, text] of Object.entries(program)) {
      fs.mkdirSync(path.dirname(path.join(unsafeDir, file)), { recursive: true })
      fs.writeFileSync(path.join(unsafeDir, file), text)
    }
    /** Compile `entry` in the program's directory; the report parsed, or null with the run beside it. */
    const unsafeReport = (entry, extra = []) => {
      const stem = path.basename(entry, ".ts")
      const json = path.join(unsafeDir, `${stem}.caps.json`)
      const r = spawnNish(
        [
          entry,
          "-o",
          `${path.join(unsafeDir, `${stem}.ir`)}${path.sep}`,
          "--emit-capabilities",
          json,
          ...extra,
        ],
        { cwd: unsafeDir, encoding: "utf8" }
      )
      return {
        r,
        report: r.status === 0 && fs.existsSync(json) ? JSON.parse(fs.readFileSync(json, "utf8")) : null,
      }
    }
    const moduleOf = (report, file) =>
      report?.packages.flatMap((p) => p.modules).find((m) => m.path === file) ?? null
    const fnOf = (report, file, name) =>
      moduleOf(report, file)?.functions.find((f) => f.name === name) ?? null
    const chainOf = (fn) => (fn?.witnesses.unsafe ?? []).map((w) => `${w.function}->${w.calls}`).join(" ")

    const direct = unsafeReport("main.ts", ["--capabilities"])
    check(
      "capabilities: a direct `uncheckedGet` call carries `unsafe`, its witness the call itself",
      JSON.stringify(fnOf(direct.report, "leaf.ts", "first")?.capabilities) === '["unsafe"]' &&
        chainOf(fnOf(direct.report, "leaf.ts", "first")) === "first->uncheckedGet",
      shown(direct.r)
    )
    check(
      "capabilities: `unsafe` reaches a caller two frames up, with the whole chain as its witness",
      chainOf(fnOf(direct.report, "main.ts", "main")) ===
        "main->firstTwice firstTwice->first first->uncheckedGet" &&
        JSON.stringify(moduleOf(direct.report, "mid.ts")?.capabilities) === '["unsafe"]' &&
        JSON.stringify(direct.report?.capabilities) === '["unsafe"]',
      shown(direct.r)
    )
    check(
      "capabilities: a module with no `nish:unsafe` call carries no `unsafe`",
      JSON.stringify(moduleOf(direct.report, "pure.ts")?.capabilities) === "[]",
      shown(direct.r)
    )
    check(
      "capabilities: `unsafe` keeps a program deterministic, and `--capabilities` names it",
      direct.report?.deterministic === true &&
        direct.r.stderr.includes("capabilities: unsafe (deterministic)"),
      shown(direct.r)
    )

    const each = unsafeReport("each.ts")
    const exportsSeen = [
      ["get", "uncheckedGet"],
      ["set", "uncheckedSet"],
      ["add", "wrappingAdd"],
      ["sub", "wrappingSub"],
      ["mul", "wrappingMul"],
      ["str", "readCString"],
      ["rec", "readStruct"],
      ["err", "cErrno"],
      ["bytes", "readCBytes"],
      ["put", "writeCBytes"],
    ].filter(([fn, callee]) => chainOf(fnOf(each.report, "each.ts", fn)) === `${fn}->${callee}`)
    check(
      "capabilities: each of the ten `nish:unsafe` exports carries `unsafe` at its call",
      exportsSeen.length === 10,
      `${exportsSeen.map(([, callee]) => callee).join(", ")}\n${shown(each.r)}`
    )

    const dep = unsafeReport("dep.ts")
    const depPackage = dep.report?.packages.find((p) => p.name === "pkg_fast")
    check(
      "capabilities: a dependency that imports `nish:unsafe` gives `unsafe` to its package and to the entry that calls it",
      JSON.stringify(depPackage?.capabilities) === '["unsafe"]' &&
        chainOf(fnOf(dep.report, "dep.ts", "main")) === "main->hash hash->mix mix->wrappingMul" &&
        JSON.stringify(moduleOf(dep.report, "pure.ts")?.capabilities) === "[]",
      shown(dep.r)
    )
    const depDenied = spawnNish(
      ["dep.ts", "-o", `${path.join(unsafeDir, "dep-denied.ir")}${path.sep}`, "--deny", "unsafe"],
      { cwd: unsafeDir, encoding: "utf8" }
    )
    check(
      "capabilities: `--deny unsafe` refuses an `unsafe` reached only through a dependency, naming the chain into it",
      depDenied.status === 1 &&
        depDenied.stderr.includes("`main` reaches `unsafe`, which the capability policy does not grant") &&
        depDenied.stderr.includes("node_modules/pkg_fast/src/index.ts:3:30 calls wrappingMul"),
      shown(depDenied)
    )
  }
}
