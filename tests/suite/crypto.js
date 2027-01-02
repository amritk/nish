/**
 * std/crypto: its vectors, its constant-time code and its benches.
 */
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { pathToFileURL } from "node:url"
import { CT_TARGETS, ctSpecs, ctViolations, functionBody } from "../ct-asm.js"
import { ctAtLevel, ctTargetName, moduleReadings, weightedAsm } from "../ct-asm-runtime.js"
import { missingTools as ctMemcheckMissing, runCtMemcheck } from "../ct-memcheck.js"
import { runWipeChecks } from "../wipes/index.js"
import { runLinkedWipeCheck } from "../wipes/linked.js"
import {
  HAS_CLANG,
  HAS_OPT,
  NISH,
  RUNTIME_C,
  WASI_SYSROOT,
  buildDir,
  caseArgs,
  caseLl,
  cases,
  casesDir,
  check,
  dealtHere,
  delegate,
  doNothing,
  has,
  linkDir,
  only,
  require,
  root,
  runCaseUnderPrelude,
  selects,
  shown,
  skip,
  spawnNish,
  picks,
} from "./harness.js"

export const cryptoBenchSections = async () => {
  // ---- crypto-bench: the crypto twins ------------------------------------------------
  // bench/crypto/run.mjs --validate builds every family under bench/crypto/ (a
  // directory with a family.json) in Nish, OpenSSL, Go, Rust and Node, requires
  // every program to print the checksums its expected.txt pins, and proves the
  // portable columns portable. Each family must report every kernel size matched,
  // found by listing the directories, so a new family is checked without an edit
  // here. A missing toolchain is the runner's note and a column of —, not a
  // failure; so is a family that needs a loopback socket the machine refuses, and
  // a portable column this host cannot prove. Those notes and unproved lines are
  // printed under the check on a pass too, so a green run says what it left out.
  //
  // It is dealt like the link programs (`DEALT_SECTIONS`) rather than left to
  // shard 1: it builds every twin of five families, four and a half minutes of
  // a CI shard, and reads nothing another section writes.
  // `--delegate-bench-timing` hands the crypto twins' timed portable proofs to
  // the run release-lock.yml dispatches for the Release PR, of this same `test`
  // job. ci.yml's Test step passes the flag on every event and it is honoured on
  // a `pull_request` alone (GITHUB_EVENT_NAME), so that run, the merge queue and
  // a workflow_call still time them. Under it `bench/crypto/run.mjs --validate`
  // gets `--no-proofs`: every build, every checksum against expected.txt, the
  // column account and the exact half of each portable proof (a portable
  // column's own binary is other bytes) still run here; what goes is the
  // calibrated, interleaved rounds that measure each portable column slower,
  // and the two curves copies whose paired rounds test that measurement. Like
  // `--delegate-sanitizers` it is honoured only in a GitHub Actions run, and the
  // guard on ci.yml (with the other ci.yml checks) fails if the `test` job
  // stops running when dispatched.
  const DELEGATE_BENCH_TIMING =
    process.argv.includes("--delegate-bench-timing") &&
    process.env.GITHUB_ACTIONS === "true" &&
    process.env.GITHUB_EVENT_NAME === "pull_request"
  const BENCH_TIMING_LANE =
    "the run of ci.yml's `test` job that release-lock.yml dispatches for the Release PR, which times the code as it is released"

  if (dealtHere("cryptoBench")) {
    // bench/run.mjs carries a section over only when its marker matches
    // `<!-- ([a-z-]+):begin -->`, so a marker with a digit or a capital is
    // silently dropped by the next full rewrite of docs/BENCHMARKS.md.
    const markers = [
      ...fs.readFileSync(path.join(root, "docs", "BENCHMARKS.md"), "utf8").matchAll(/<!-- (\S+):begin -->/g),
    ].map((m) => m[1])
    check(
      "crypto-bench: every <!-- name:begin --> section of docs/BENCHMARKS.md has a name bench/run.mjs carries over ([a-z-]+)",
      markers.every((m) => /^[a-z-]+$/.test(m)),
      `markers: ${markers.join(", ")}`
    )
    // The paired-rounds decision on run 43086306918's numbers: a mask that
    // changed nothing passed its fourth set at 36 of 48 and 1.000x, the count's
    // bound having covered two sets of the four two cases may take. Split over
    // all four the count is 37, and a tie fails whatever the count; the real
    // mask's lowest CI ratio, 1.029x, with 40 rounds still passes.
    const { pairedProves, pairedWant } = await import("../../bench/crypto/paired.mjs")
    const want2 = pairedWant(2)
    const tie = [36, 48].map((lost) => pairedProves(lost, want2, 1.0))
    // run.mjs splits the bound over the family's own cases (curves has two), and
    // the ratio's margin is a hard floor.
    const runSrc = fs.readFileSync(path.join(root, "bench", "crypto", "run.mjs"), "utf8")
    const curvesCases = JSON.parse(
      fs.readFileSync(path.join(root, "bench", "crypto", "curves", "family.json"), "utf8")
    ).portableProof
    check(
      "crypto-bench: run.mjs asks for the count over the family's cases, curves' two need 37, and the ratio floor is 1.01",
      runSrc.includes("pairedWant(cases.length)") &&
        curvesCases.length === 2 &&
        pairedWant(curvesCases.length) === 37 &&
        !pairedProves(48, want2, 1.009) &&
        pairedProves(48, want2, 1.011),
      `pairedWant(cases.length) in run.mjs ${runSrc.includes("pairedWant(cases.length)")}; curves cases ${curvesCases.length}; 1.009x ${pairedProves(48, want2, 1.009)}; 1.011x ${pairedProves(48, want2, 1.011)}`
    )
    check(
      "crypto-bench: the paired rounds fail CI's tie (36 of 48 at 1.000x over two cases) and pass the real mask's 40 at 1.029x",
      want2 === 37 &&
        tie.every((p) => !p) &&
        !pairedProves(36, want2, 1.029) &&
        pairedProves(40, want2, 1.029),
      `want ${want2} of 48; 36 and 48 at 1.000x prove ${tie}; 36 at 1.029x ${pairedProves(36, want2, 1.029)}; 40 at 1.029x ${pairedProves(40, want2, 1.029)}`
    )
    if (HAS_CLANG) {
      const families = fs
        .readdirSync(path.join(root, "bench", "crypto"))
        .filter((d) => fs.existsSync(path.join(root, "bench", "crypto", d, "family.json")))
        .sort()
      const proved = families.filter(
        (f) =>
          JSON.parse(fs.readFileSync(path.join(root, "bench", "crypto", f, "family.json"), "utf8"))
            .portableProof !== undefined
      )
      // The families whose Nish portable column (the runtime's kernels pinned to
      // `soft`) has a proof of its own.
      const nishProved = families.filter(
        (f) =>
          JSON.parse(fs.readFileSync(path.join(root, "bench", "crypto", f, "family.json"), "utf8"))
            .nishPortableProof !== undefined
      )
      const v = spawnSync(
        "node",
        [
          path.join(root, "bench", "crypto", "run.mjs"),
          "--compiler",
          path.relative(root, NISH),
          "--validate",
          ...(DELEGATE_BENCH_TIMING ? ["--no-proofs"] : []),
        ],
        { cwd: root, encoding: "utf8" }
      )
      // The runner accounts for every column of every family it validated: a
      // `<family>: ran …` line, and for each other column `<family> has no <id>:`
      // (the family's own word) or `<family> did not run <id>:` (this machine's
      // reason). The test takes that account rather than probing toolchains
      // itself, which disagreed with the runner on a host whose Go was older
      // than go.mod or whose cargo could not fetch. The column list is the
      // runner's own `crypto: columns …` line; without it the check fails.
      const COLUMNS = (/^crypto: columns (.+)$/m.exec(v.stdout)?.[1] ?? "")
        .split(", ")
        .filter((id) => id !== "")
      const validated = families.filter((f) => !new RegExp(`^${f}: skipped `, "m").test(v.stdout))
      const unaccounted = validated.flatMap((f) => {
        const ran = (new RegExp(`^${f}: ran (.*)$`, "m").exec(v.stdout)?.[1] ?? "").split(", ")
        return COLUMNS.filter(
          (id) => !ran.includes(id) && !new RegExp(`^${f} (?:has no|did not run) ${id}: `, "m").test(v.stdout)
        ).map((id) => `${f} ${id}`)
      })
      // GitHub's x86-64 Linux runner has every twin's toolchain and the
      // extensions their portable builds give up, so there a column this machine
      // did not run, or an `unproved` line, means a gate failed open: every twin
      // must run and the OpenSSL, Go and Nish portable proofs must be measured
      // ones (the Nish one unless the CPU lacks every extension it pins off).
      const strict =
        process.env.GITHUB_ACTIONS === "true" && process.platform === "linux" && os.arch() === "x64"
      // Under the delegation a measured proof reads `not timed (--no-proofs)`
      // instead, and must: a column that printed `unproved` is still one whose
      // proof was blocked here, not one that was timed elsewhere.
      const provedLine = (f, id) =>
        DELEGATE_BENCH_TIMING
          ? new RegExp(`^portable ${f} ${id}: not timed \\(--no-proofs\\)$`, "m")
          : new RegExp(`^portable ${f} ${id}: \\d+\\.\\d{3}x the time of `, "m")
      check(
        `crypto-bench: every family (${families.join(", ")}) prints its expected.txt checksums from every twin, and its portable columns are portable`,
        v.status === 0 &&
          families.length > 0 &&
          COLUMNS.length > 0 &&
          families.every((f) =>
            new RegExp(
              `^${f}: (?:(\\d+) of \\1 kernel size\\(s\\) match expected\\.txt|skipped \\(needs loopback\\))$`,
              "m"
            ).test(v.stdout)
          ) &&
          unaccounted.length === 0 &&
          proved.every((f) =>
            ["openssl-portable", "go-purego", "rust-soft"].every((id) =>
              new RegExp(`^portable ${f} ${id}: `, "m").test(v.stdout)
            )
          ) &&
          nishProved.length > 0 &&
          nishProved.every((f) => new RegExp(`^portable ${f} nish-portable: `, "m").test(v.stdout)) &&
          (!strict ||
            (validated.length === families.length &&
              !/ did not run /.test(v.stdout) &&
              proved.every((f) =>
                ["openssl-portable", "go-purego"].every((id) => provedLine(f, id).test(v.stdout))
              ) &&
              // Not every runner CPU has SHA-NI, so a CPU without the family's
              // flags is the one reason the Nish proof may go unmeasured there.
              nishProved.every(
                (f) =>
                  provedLine(f, "nish-portable").test(v.stdout) ||
                  new RegExp(`^portable ${f} nish-portable: unproved \\(this CPU has none of `, "m").test(
                    v.stdout
                  )
              ))),
        `columns: ${COLUMNS.join(", ") || "none printed"}; unaccounted for: ${unaccounted.join(", ") || "none"}${strict ? `; strict: every twin must run and the OpenSSL, Go and Nish portable proofs must be ${DELEGATE_BENCH_TIMING ? "reached (timed by the Release PR's run)" : "measured"}` : ""}\n${v.stdout}${v.stderr}`
      )
      if (DELEGATE_BENCH_TIMING) {
        delegate(
          "crypto-bench: the portable columns are measurably slower than their twins' (timed proofs)",
          BENCH_TIMING_LANE
        )
      }
      for (const line of `${v.stdout}${v.stderr}`.split("\n")) {
        if (line.startsWith("note: ") || / unproved \(/.test(line) || / did not run /.test(line)) {
          console.log(`      ${line}`)
        }
        // Off CI's runner a twin or a proof this machine could not run is passed
        // over above, so it is a skip and not only a note. `rust-soft` is the one
        // proof CI does not demand either.
        if (
          !strict &&
          (/ did not run |: skipped \(needs loopback\)$/.test(line) ||
            (/ unproved \(/.test(line) && !line.includes(" rust-soft: ")))
        ) {
          skip(`crypto-bench: ${line}`)
        }
      }
      // --validate fails, not only passes: a copy of the curves family, read
      // through --families, passes as committed and fails once one line of its
      // expected.txt is altered. Nish and OpenSSL alone, at x25519's one size.
      const copies = path.join(buildDir, "crypto-bench", "families")
      const copyCurves = (name, edit) => {
        const dir = path.join(copies, name)
        fs.rmSync(dir, { recursive: true, force: true })
        // main.ts imports ../lib/gen, so the shared library comes along.
        for (const d of ["curves", "lib"]) {
          fs.cpSync(path.join(root, "bench", "crypto", d), path.join(dir, d), { recursive: true })
        }
        edit(path.join(dir, "curves"))
        return dir
      }
      const validateCopy = (dir, onlyCurve) =>
        spawnSync(
          "node",
          [
            path.join(root, "bench", "crypto", "run.mjs"),
            "--compiler",
            path.relative(root, NISH),
            "--families",
            dir,
            "--only",
            onlyCurve,
            "--no-go",
            "--no-rust",
            "--no-node",
            "--validate",
          ],
          { cwd: root, encoding: "utf8" }
        )
      const clean = validateCopy(copyCurves("clean", doNothing), "x25519")
      const altered = validateCopy(
        copyCurves("altered", (dir) => {
          const file = path.join(dir, "expected.txt")
          const text = fs.readFileSync(file, "utf8")
          // The checksum's last hex digit, moved by one: still a well-formed line.
          const next = text.replace(
            /^(x25519 32 \d+ [0-9a-f]{7})([0-9a-f])$/m,
            (_, head, d) => `${head}${((Number.parseInt(d, 16) + 1) % 16).toString(16)}`
          )
          fs.writeFileSync(file, next === text ? `${text}# no x25519 32 line to alter\n` : next)
        }),
        "x25519"
      )
      check(
        "crypto-bench: --validate exits 1 with a CHECKSUM MISMATCH line when one expected.txt line is altered, and 0 on the unaltered copy",
        clean.status === 0 &&
          /^curves: 1 of 1 kernel size\(s\) match expected\.txt$/m.test(clean.stdout) &&
          altered.status === 1 &&
          /^CHECKSUM MISMATCH x25519 32 nish: printed [0-9a-f]{8}, expected\.txt has [0-9a-f]{8}$/m.test(
            altered.stdout
          ) &&
          /^crypto: \d+ mismatch\(es\); nothing is timed$/m.test(altered.stdout),
        `unaltered: exit ${clean.status}\n${clean.stdout}${clean.stderr}\naltered: exit ${altered.status}\n${altered.stdout}${altered.stderr}`
      )
      // The paired-rounds proof (portableRounds) on two more copies, each with a
      // ratio floor no mask reaches so the rounds alone decide: the real mask
      // must pass; a mask that clears only AVX, which X25519 does not use, must
      // fail (its ratio alone would pass it on a noisy run, as 1.098x once did).
      // That mask names its second word as `~0x0`: OpenSSL reads a missing second
      // word as zero, which would clear BMI2 and ADX too. Each needs a CPU with
      // the flags its mask clears; GitHub's runner has them. The verdict line
      // names whichever proof case decided, the last one when all fall short.
      const withFamily = (edit) => (dir) => {
        const file = path.join(dir, "family.json")
        const spec = JSON.parse(fs.readFileSync(file, "utf8"))
        edit(spec)
        fs.writeFileSync(file, `${JSON.stringify(spec, null, 2)}\n`)
      }
      const pairedLine = (pairVerdict) =>
        new RegExp(
          `^${pairVerdict} curves openssl-portable: \\d+\\.\\d{3}x the time of openssl at [\\w-]+@\\d+, slower in \\d+ of \\d+ paired rounds `,
          "m"
        )
      const paired = [
        {
          name: "crypto-bench: portableRounds proves the curves family's OpenSSL mask by its paired rounds when the ratio falls short",
          dir: "paired-real",
          edit: (spec) => {
            spec.portableMinRatio.openssl = 100
          },
          status: 0,
          line: pairedLine("portable"),
        },
        {
          name: "crypto-bench: portableRounds fails an OpenSSL mask that clears nothing X25519 uses (AVX only)",
          dir: "paired-avx",
          edit: (spec) => {
            spec.portableMinRatio.openssl = 100
            spec.twins.openssl.portable.env.OPENSSL_ia32cap = "~0x1000000000000000:~0x0"
            spec.portableProofFlags = ["avx"]
          },
          status: 1,
          line: pairedLine("NOT PORTABLE"),
        },
      ]
      for (const c of paired) {
        if (DELEGATE_BENCH_TIMING) {
          delegate(c.name, BENCH_TIMING_LANE)
          continue
        }
        const r = validateCopy(copyCurves(c.dir, withFamily(c.edit)), "curves")
        const unproved = /^portable curves openssl-portable: unproved \((.*)\)$/m.exec(r.stdout)
        if (unproved !== null && !strict) {
          skip(`${c.name} (${unproved[1]})`)
          continue
        }
        check(
          c.name,
          r.status === c.status && c.line.test(r.stdout),
          `exit ${r.status}\n${r.stdout}${r.stderr}`
        )
      }
      fs.rmSync(copies, { recursive: true, force: true })
      // `bench/run.mjs --only crypto` hands the run to bench/crypto/run.mjs: the
      // compiler it was given reaches the child, and the child's status comes
      // back. A wrapper answers --version from the compiler under test and fails
      // the first build with 3, which bench/crypto/run.mjs reports as its exit 1.
      // That build is whichever family sorts first, so the log may name any
      // family's main.ts.
      const wrapDir = path.join(buildDir, "crypto-bench")
      const wrapper = path.join(wrapDir, "nish-wrapper")
      const wrapLog = path.join(wrapDir, "wrapper.log")
      fs.mkdirSync(wrapDir, { recursive: true })
      fs.rmSync(wrapLog, { force: true })
      fs.writeFileSync(
        wrapper,
        `#!/bin/sh\nif [ "$1" = --version ]; then exec '${path.resolve(NISH)}' --version; fi\necho "$@" >> '${wrapLog}'\nexit 3\n`,
        { mode: 0o755 }
      )
      const deleg = spawnSync(
        "node",
        [path.join(root, "bench", "run.mjs"), "--compiler", wrapper, "--only", "crypto", "--validate"],
        { cwd: root, encoding: "utf8" }
      )
      const forwarded = fs.existsSync(wrapLog) ? fs.readFileSync(wrapLog, "utf8") : ""
      check(
        "crypto-bench: bench/run.mjs --only crypto forwards --compiler to bench/crypto/run.mjs and exits with its status",
        deleg.status === 1 && /bench[\\/]crypto[\\/][a-z0-9-]+[\\/]main\.ts/.test(forwarded),
        `exit ${deleg.status}\n${deleg.stdout}${deleg.stderr}\nwrapper log: ${forwarded}`
      )
      // bench/run.mjs rewrites docs/BENCHMARKS.md whole, and must carry over the
      // section bench/crypto/run.mjs --record writes there: fib(20), Nish and C
      // only, one run, into a copy of the file.
      const out = path.join(buildDir, "crypto-bench", "benchmarks.md")
      const section = "<!-- crypto:begin -->\n## kept\n<!-- crypto:end -->"
      fs.mkdirSync(path.dirname(out), { recursive: true })
      fs.writeFileSync(out, `# Benchmarks\n\nstale table\n\n${section}\n`)
      const r = spawnSync(
        "node",
        [
          path.join(root, "bench", "run.mjs"),
          "--compiler",
          path.relative(root, NISH),
          "--only",
          "fib",
          "--n",
          "fib=20",
          "--runs",
          "1",
          "--warmup",
          "0",
          "--no-rust",
          "--no-go",
          "--out",
          out,
        ],
        { cwd: root, encoding: "utf8" }
      )
      const text = r.status === 0 ? fs.readFileSync(out, "utf8") : ""
      check(
        "crypto-bench: bench/run.mjs rewriting docs/BENCHMARKS.md keeps the section bench/crypto/run.mjs --record wrote, once",
        text.includes(section) &&
          text.split("<!-- crypto:begin -->").length === 2 &&
          !text.includes("stale table"),
        r.status === 0 ? text.slice(-400) : `${r.stdout}${r.stderr}`
      )
    } else {
      skip("crypto-bench: bench/crypto/run.mjs --validate (no clang)")
    }
  }
}

export const p256SeamsSections = () => {
  if (dealtHere("p256Seams")) {
    // #628: P-256's fixed-base comb (`p256BaseMult`, which `p256PublicKey` and
    // `p256Sign` use) against its variable-base window (`p256ScalarMult` on G, which
    // `p256Verify` uses), byte for byte, on Wycheproof's scalars, RFC 6979 A.2.5's,
    // the edges and a seeded corpus of 10,000. Neither multiply is exported, so the
    // program reaches them through a test-only seam: this copies std/crypto/p256.ts
    // with `tests/link/crypto_p256_agree/seam.ts.in` appended beside the program,
    // as `./p256`, and the two fixture directories it imports beside that. The
    // program's header says what it runs; its expected.out ends in a checksum of
    // every comb output. Natively, and as a `--profile wasi` module under Node.
    // The wasi run segfaults in Node 22 unless V8's fast API calls are off, which
    // examples/wasi-host.mjs now does itself: a collection inside WASI's
    // `fd_write` fast call crashes its frame walk. On Node 22.22.0, 16 of 20 runs
    // crashed with no flag, 1 of 50 with the `--single-threaded-gc` this check
    // used to pass, and none of 50 with the host turning the calls off.
    // #732 tracks the Node bug and when the host can drop the flag.
    /**
     * Builds `tests/link/<program>`'s `main` (from `source`) beside a copy of
     * std/crypto/p256.ts with the program's `seam.ts.in` appended, as `./p256`,
     * natively and as a `--profile wasi` module under Node, and checks that each
     * prints its expected.out: `label` names the checks, `dir` the scratch, and
     * `extra` the directories of `tests/link` copied beside it.
     */
    const p256SeamProgram = ({ label, dir, program, source, extra, nativeName }) => {
      const seamDir = path.join(buildDir, dir)
      const programDir = path.join(seamDir, program)
      fs.rmSync(seamDir, { recursive: true, force: true })
      fs.mkdirSync(path.join(seamDir, "crypto_p256"), { recursive: true })
      fs.mkdirSync(programDir, { recursive: true })
      for (const name of extra) {
        fs.cpSync(path.join(linkDir, name), path.join(seamDir, name), { recursive: true })
      }
      fs.copyFileSync(
        path.join(linkDir, "crypto_p256", "hex.ts"),
        path.join(seamDir, "crypto_p256", "hex.ts")
      )
      fs.copyFileSync(path.join(linkDir, program, source), path.join(programDir, "main.ts"))
      fs.writeFileSync(
        path.join(programDir, "p256.ts"),
        fs.readFileSync(path.join(root, "std", "crypto", "p256.ts"), "utf8") +
          fs.readFileSync(path.join(linkDir, program, "seam.ts.in"), "utf8")
      )
      const want = fs.readFileSync(path.join(linkDir, program, "expected.out"), "utf8")
      const entry = path.join(programDir, "main.ts")
      if (only !== "wasi") {
        const exe = path.join(seamDir, "app")
        // Speed, not `linkProfile`'s debug: on CI the agree corpus ran 73.7 s debug, 9.7 s speed.
        const built = spawnNish(
          [entry, "-o", path.join(seamDir, "native") + path.sep, "--link", exe, "--profile", "speed"],
          { cwd: root, encoding: "utf8" }
        )
        const ran = built.status === 0 ? spawnSync(exe, [], { encoding: "utf8" }) : built
        check(nativeName, built.status === 0 && ran.status === 0 && ran.stdout === want, shown(ran))
      }
      if (WASI_SYSROOT && has("wasm-ld")) {
        const wasm = path.join(seamDir, "app.wasm")
        const built = spawnNish(
          [entry, "-o", path.join(seamDir, "wasi") + path.sep, "--link", wasm, "--profile", "wasi"],
          { cwd: root, encoding: "utf8" }
        )
        const ran =
          built.status === 0
            ? spawnSync("node", ["--no-warnings", "examples/wasi-host.mjs", wasm], {
                cwd: root,
                encoding: "utf8",
              })
            : built
        check(
          `${label}: the \`--profile wasi\` build (sysroot ${WASI_SYSROOT}) prints the same expected.out under Node's WASI`,
          built.status === 0 && ran.status === 0 && ran.stdout === want,
          shown(ran)
        )
      } else {
        skip(
          `skipped: ${label}: no WASI sysroot${has("wasm-ld") ? "" : " and no wasm-ld"} (set WASI_SYSROOT): the wasi build of ${program} is not run`
        )
      }
    }
    if (!only || ["p256 agree", "crypto_p256_agree", "wasi"].some((name) => name.includes(only))) {
      p256SeamProgram({
        label: "p256 agree",
        dir: "p256-agree",
        program: "crypto_p256_agree",
        source: "agree.ts",
        extra: ["crypto_wycheproof"],
        nativeName:
          "p256 agree: the fixed-base comb and the variable-base window give the same bytes for every scalar of tests/link/crypto_p256_agree, natively",
      })
    }

    // #758: the scalar inverse by safegcd (`p256ScalarInverse`, which both
    // signing paths and `p256Verify` use) against Fermat's a^(n-2), which the
    // seam keeps as the reference, byte for byte, on the edges and a seeded
    // corpus of 10,000 scalars. The inversion is not exported, so the program reaches it
    // through `tests/link/crypto_p256_inverse/seam.ts.in`, appended to a copy of
    // std/crypto/p256.ts beside it as `./p256`, as the "p256 agree" check does, through `p256SeamProgram`.
    // #1430 adds the field: `p256FieldInvert` (safegcd) against Fermat's a^(p-2)
    // on 0, 1, p-1, p, every 2^k and 2^k-1 and 1,000 seeded values, and the
    // verify's width-5 wNAF pass (`p256DoubleMultPublic`) against two
    // `p256ScalarMult`s and a `p256PointAdd`, on n-1, n-2, zero, the identity
    // and seeded sums. Its expected.out ends in a checksum of every result. Natively, and as a
    // `--profile wasi` module under Node.
    if (!only || ["p256 inverse", "crypto_p256_inverse", "wasi"].some((name) => name.includes(only))) {
      p256SeamProgram({
        label: "p256 inverse",
        dir: "p256-inverse",
        program: "crypto_p256_inverse",
        source: "inverse.ts",
        extra: [],
        nativeName:
          "p256 inverse: safegcd and Fermat give the same inverse for every scalar and field element, and the wNAF pass the comb's sum, in tests/link/crypto_p256_inverse, natively",
      })
    }

    // The comb table in std/crypto/p256.ts is what scripts/gen-p256-table.mjs
    // computes from SEC 2's G, limb for limb: a hand edit to one entry would put a
    // wrong point in every key and signature that reads it, and only the scalars
    // whose digits name that entry would show it.
    if (!only || "p256 gen-p256-table".includes(only)) {
      const r = spawnSync("node", ["scripts/gen-p256-table.mjs", "--check"], { cwd: root, encoding: "utf8" })
      check(
        "p256: the comb table in std/crypto/p256.ts is what scripts/gen-p256-table.mjs generates",
        r.status === 0 && r.stdout === "gen-p256-table: 5632 limbs, as generated\n",
        shown(r)
      )
    }

    // The power-of-five table in std/json-tokenizer.ts is what
    // scripts/gen-json-pow5.mjs computes with exact integer arithmetic, word for
    // word: a hand edit to one entry would round every number whose exponent reads
    // it to the wrong double, and only a number with that exponent would show it.
    if (!only || "json gen-json-pow5".includes(only)) {
      const r = spawnSync("node", ["scripts/gen-json-pow5.mjs", "--check"], { cwd: root, encoding: "utf8" })
      check(
        "json: the power-of-five table in std/json-tokenizer.ts is what scripts/gen-json-pow5.mjs generates",
        r.status === 0 && r.stdout === "gen-json-pow5: 1302 words, as generated\n",
        shown(r)
      )
    }
  }
}

export const cryptoChecksSections = async () => {
  if (dealtHere("cryptoChecks")) {
    // `nish:secret`: the wipe survives `-O2`, as CLAUDE.md requires of every wipe in
    // `std/crypto`. `secret_wipe_o2` wipes a stack array nothing reads again, which is
    // the store an optimiser deletes, and `secret_wipe_o2_plain` zeroes the same array
    // with `fill(0)`: after `opt -O2` the twin's `main` must hold no store at all, which
    // is what shows the deletion happens, and the wiped one must still hold a volatile
    // store of zero for every byte of the array (SROA splits the volatile `llvm.memset`
    // into one per byte; a volatile memset left whole counts as all eight). Both are
    // compiled here, fresh, so a filtered run cannot read a `.ll` another section wrote
    // (.claude/testing.md, the `existsSync` trap).
    if (!only || "secret wipe survives -O2".includes(only)) {
      if (!has("opt")) {
        skip("nish:secret: no opt to show the wipe survives -O2")
      } else {
        const o2Dir = path.join(buildDir, "secret-o2")
        fs.rmSync(o2Dir, { recursive: true, force: true })
        fs.mkdirSync(o2Dir, { recursive: true })
        /** `main` of `name` after `opt -O2`, or the failure to get it. */
        const optimisedMain = (name) => {
          const ll = path.join(o2Dir, `${name}.ll`)
          const c = spawnNish([path.join(casesDir, `${name}.ts`), "-o", ll], {
            cwd: root,
            encoding: "utf8",
          })
          if (c.status !== 0) {
            return { ok: false, text: c.stderr }
          }
          const o = spawnSync("opt", ["-O2", "-S", "-mtriple=x86_64-unknown-linux-gnu", ll], {
            encoding: "utf8",
          })
          const body = o.status === 0 ? o.stdout.match(/define[^\n]*@nish_main\([\s\S]*?\n\}/) : null
          return body === null ? { ok: false, text: o.stderr || o.stdout } : { ok: true, text: body[0] }
        }
        const wiped = optimisedMain("secret_wipe_o2")
        const plain = optimisedMain("secret_wipe_o2_plain")
        const volatileZeros = wiped.ok ? (wiped.text.match(/store volatile i8 0,/g) || []).length : 0
        const volatileMemset = wiped.ok && /call void @llvm\.memset[^\n]*i64 8, i1 true\)/.test(wiped.text)
        const plainStores = plain.ok ? (plain.text.match(/\bstore\b|@llvm\.memset/g) || []).length : -1
        check(
          "nish:secret: the wipe survives opt -O2 (a volatile zero for each of the 8 bytes nothing reads again), where the twin's fill(0) is deleted",
          wiped.ok && plain.ok && (volatileZeros === 8 || volatileMemset) && plainStores === 0,
          `wiped: ${volatileZeros} volatile zero stores, volatile memset ${volatileMemset}\n${wiped.text}\n--- plain: ${plainStores} stores\n${plain.text}`
        )
        // A holder's key lives in the arena, which `opt` cannot see freed, so the
        // twin's `fill(0)` is not deleted here: what the pair shows is that the
        // holder's `wipe()` reaches `-O2` as a volatile memset, which no pass may
        // drop, where the plain zeroing of the same bytes is an ordinary one.
        const held = optimisedMain("secret_field_wipe_o2")
        const heldPlain = optimisedMain("secret_field_wipe_o2_plain")
        const volatileSet = /call void @llvm\.memset[^\n]*, i1 true\)/
        check(
          "nish:secret: a holder's wipe survives opt -O2 (a volatile memset of its key), where the twin's fill(0) is an ordinary one",
          held.ok && heldPlain.ok && volatileSet.test(held.text) && !volatileSet.test(heldPlain.text),
          `held:\n${held.text}\n--- plain:\n${heldPlain.text}`
        )
        // A `Secret` bound with no annotation (#613) is one whose struct the module
        // defines through `secret`'s inferred result alone: its wipe is the same
        // volatile memset, where the twin's `fill(0)` of the same bytes is deleted.
        const inferred = optimisedMain("secret_wipe_o2_inferred")
        const inferredPlain = optimisedMain("secret_wipe_o2_inferred_plain")
        const inferredPlainStores = inferredPlain.ok
          ? (inferredPlain.text.match(/\bstore\b|@llvm\.memset/g) || []).length
          : -1
        check(
          "nish:secret: an inferred `Secret`'s wipe survives opt -O2 (a volatile memset of its key), where the twin's fill(0) is deleted",
          inferred.ok && inferredPlain.ok && volatileSet.test(inferred.text) && inferredPlainStores === 0,
          `inferred:\n${inferred.text}\n--- plain: ${inferredPlainStores} stores\n${inferredPlain.text}`
        )
      }
    }

    // `std/crypto/sha3.ts` (SHA3-3 in docs/security/crypto-sha3.md): every sponge is
    // wiped when it is done with, since ML-KEM hashes its seed and shared secret
    // through it. The one-shot's sponge and a stream's `reset` must each still hold a
    // volatile memset of the lanes and of the block after `opt -O2`; an ordinary
    // zeroing of a sponge nothing reads again is the store the optimiser deletes.
    if (!only || "crypto_sha3 sponge wipe survives -O2".includes(only)) {
      if (!has("opt")) {
        skip("crypto_sha3: no opt to show the sponge wipe survives -O2")
      } else {
        const spongeDir = path.join(buildDir, "sha3-wipe-o2")
        fs.rmSync(spongeDir, { recursive: true, force: true })
        fs.mkdirSync(spongeDir, { recursive: true })
        const c = spawnNish(
          [
            "--allow-panics",
            path.join(root, "tests/link/crypto_sha3/main.ts"),
            "-o",
            `${spongeDir}${path.sep}`,
          ],
          { cwd: root, encoding: "utf8" }
        )
        const o =
          c.status === 0
            ? spawnSync(
                "opt",
                ["-O2", "-S", "-mtriple=x86_64-unknown-linux-gnu", path.join(spongeDir, "sha3.ll")],
                {
                  encoding: "utf8",
                }
              )
            : { status: 1, stdout: "", stderr: c.stderr }
        const bodyOf = (name) => {
          const m =
            o.status === 0
              ? o.stdout.match(new RegExp(`define[^\\n]*@nish\\.${name}\\([\\s\\S]*?\\n\\}`))
              : null
          return m === null ? "" : m[0]
        }
        const volatileSets = (text) => (text.match(/call void @llvm\.memset[^\n]*, i1 true\)/g) || []).length
        const bodies = ["sha3OneShot", "Shake128\\.reset", "Shake256\\.reset"].map((name) => [
          name,
          bodyOf(name),
        ])
        check(
          "crypto_sha3: the sponge wipe survives opt -O2 (a volatile memset of the lanes and of the block in sha3OneShot and in each stream's reset)",
          bodies.every(([, text]) => volatileSets(text) === 2),
          o.status === 0
            ? bodies
                .map(([name, text]) => `${name}: ${volatileSets(text)} volatile memsets\n${text}`)
                .join("\n")
            : o.stderr || o.stdout
        )
      }
    }

    // `std/crypto/mlkem.ts` (docs/security/crypto-mlkem.md): every secret
    // intermediate is wiped before its function returns. After `opt -O2` each
    // function must still hold one volatile memset per array it wipes. `opt` may
    // inline `mlkemDecrypt` into its one caller, so the two are counted together.
    if (!only || "crypto_mlkem wipe survives -O2".includes(only)) {
      if (!has("opt")) {
        skip("crypto_mlkem: no opt to show the wipe survives -O2")
      } else {
        const mlkemDir = path.join(buildDir, "mlkem-wipe-o2")
        fs.rmSync(mlkemDir, { recursive: true, force: true })
        fs.mkdirSync(mlkemDir, { recursive: true })
        const c = spawnNish(
          [
            "--allow-panics",
            path.join(root, "tests/link/crypto_mlkem/main.ts"),
            "-o",
            `${mlkemDir}${path.sep}`,
          ],
          { cwd: root, encoding: "utf8" }
        )
        const o =
          c.status === 0
            ? spawnSync(
                "opt",
                ["-O2", "-S", "-mtriple=x86_64-unknown-linux-gnu", path.join(mlkemDir, "mlkem.ll")],
                {
                  encoding: "utf8",
                }
              )
            : { status: 1, stdout: "", stderr: c.stderr }
        const setsIn = (name) => {
          const m =
            o.status === 0
              ? o.stdout.match(new RegExp(`define[^\\n]*@nish\\.${name}\\([\\s\\S]*?\\n\\}`))
              : null
          return m === null ? 0 : (m[0].match(/call void @llvm\.memset[^\n]*, i1 true\)/g) || []).length
        }
        const wipes = [
          ["mlkemCbd", setsIn("mlkemCbd"), 2],
          ["mlkemEncrypt", setsIn("mlkemEncrypt"), 6],
          ["mlkemKeyGen", setsIn("mlkemKeyGen"), 6],
          ["mlkemEncapsulationKeyExposed", setsIn("mlkemEncapsulationKeyExposed"), 1],
          ["mlkemEncaps", setsIn("mlkemEncaps"), 2],
          ["mlkemEncapsCiphertextExposed", setsIn("mlkemEncapsCiphertextExposed"), 1],
          ["mlkemDecapsExposed and mlkemDecrypt", setsIn("mlkemDecapsExposed") + setsIn("mlkemDecrypt"), 8],
        ]
        check(
          "crypto_mlkem: every wipe survives opt -O2 (a volatile memset per wiped array in mlkemCbd, mlkemEncrypt, mlkemKeyGen, mlkemEncaps, Decaps and the Exposed helpers)",
          wipes.every(([, got, want]) => got === want),
          o.status === 0
            ? wipes.map(([name, got, want]) => `${name}: ${got} volatile memsets, want ${want}`).join("\n")
            : o.stderr || o.stdout
        )
      }
    }

    // `nish/crypto/bcrypt` against libxcrypt's `crypt_r` on random passwords (NULs,
    // 8-bit bytes and keys past 72 bytes among them) and salts at cost 4 to 6, both
    // ways: Nish makes crypt_r's `$2b$` hash, crypt_r accepts Nish's, and Nish
    // answers crypt_r's `$2a$`, `$2b$` and `$2y$` hashes and a wrong password as
    // crypt_r does, one at a time and batched two to six at a time through
    // `bcryptHashN` and `bcryptVerifyN` (tests/differential/bcrypt.js). Without a C compiler or
    // libxcrypt it skips and says which.
    if (!only || ["bcrypt differential", "crypto_bcrypt"].some((name) => name.includes(only))) {
      const r = spawnSync(
        "node",
        [path.join(root, "tests", "differential", "bcrypt.js"), "--compiler", NISH],
        {
          cwd: root,
          encoding: "utf8",
        }
      )
      const summary = r.stdout.trimEnd().split("\n").at(-1) ?? ""
      if (r.status === 2) {
        skip(summary.replace(/^SKIP {2}/, ""))
      } else {
        check(
          "bcrypt differential: Nish and libxcrypt crypt_r agree on random passwords and salts, both ways",
          r.status === 0,
          r.status === 0 ? summary : `${r.stdout}${r.stderr}`
        )
      }
    }

    // The single path's half-rounds keep `x ^ P[n]` off the critical path
    // (std/crypto/bcrypt.ts, `bcryptBody`; docs/security/crypto-bcrypt.md,
    // "Speed"): it sits behind the value barrier as `ctSelect(0xffffffff, x ^ P[n],
    // 0)`, and after `opt -O3`, which unrolls the 16 half-rounds as the speed
    // profile's `-O3` does, each still ends in one XOR of `F(y)` with an `and` of
    // the barrier's answer: 16 of them, from one hoisted barrier. A plain
    // `x ^ P[n] ^ F(y)` leaves no barrier and no such `and`, so the count is 0.
    if (!only || ["bcrypt barrier", "crypto_bcrypt"].some((name) => name.includes(only))) {
      if (!HAS_OPT) {
        skip("bcrypt barrier: no opt, so nothing shows the barrier keeps P off bcryptBody's critical path")
      } else {
        const dir = path.join(buildDir, "bcrypt-barrier")
        fs.rmSync(dir, { recursive: true, force: true })
        const c = spawnNish([path.join(linkDir, "crypto_bcrypt", "main.ts"), "-o", `${dir}/`], {
          cwd: root,
          encoding: "utf8",
        })
        const o =
          c.status === 0
            ? spawnSync(
                "opt",
                ["-O3", "-S", "-mtriple=x86_64-unknown-linux-gnu", path.join(dir, "bcrypt.ll")],
                {
                  encoding: "utf8",
                  maxBuffer: 64 * 1024 * 1024,
                }
              )
            : c
        const body = String(o.stdout).match(/^define [^\n]*@nish\.bcryptBody\([\s\S]*?\n\}/m)?.[0] ?? ""
        const hidden = new Set([...body.matchAll(/(%[\w.]+) = (?:tail )?call i32 asm ""/g)].map((m) => m[1]))
        const masked = new Set(
          [...body.matchAll(/(%[\w.]+) = and i32 (%[\w.]+), (%[\w.]+)/g)]
            .filter((m) => hidden.has(m[2]) || hidden.has(m[3]))
            .map((m) => m[1])
        )
        const closing = [...body.matchAll(/= xor i32 (%[\w.]+), (%[\w.]+)/g)].filter(
          (m) => masked.has(m[1]) || masked.has(m[2])
        ).length
        check(
          `bcrypt barrier: after opt -O3 all 16 of bcryptBody's half-rounds end in one XOR with the barrier's \`and\` (${closing})`,
          o.status === 0 && closing === 16,
          o.status !== 0 ? o.stderr : body
        )
      }
    }

    // Builds `source` as a `--profile wasi` module and holds what it prints under
    // Node's WASI to `expected`; `unrun` words the skip where there is no sysroot.
    const checkWasi = (source, expected, build, label, unrun) => {
      if (!WASI_SYSROOT || !has("wasm-ld")) {
        skip(unrun(`no WASI sysroot${has("wasm-ld") ? "" : " and no wasm-ld"} (set WASI_SYSROOT)`))
        return
      }
      const dir = path.join(buildDir, build)
      const wasm = path.join(dir, "app.wasm")
      const built = spawnNish([source, "-o", `${dir}${path.sep}`, "--link", wasm, "--profile", "wasi"], {
        cwd: root,
        encoding: "utf8",
      })
      const ran =
        built.status === 0
          ? spawnSync("node", ["--no-warnings", "examples/wasi-host.mjs", wasm], {
              cwd: root,
              encoding: "utf8",
            })
          : built
      check(
        label,
        built.status === 0 && ran.status === 0 && ran.stdout === fs.readFileSync(expected, "utf8"),
        shown(ran)
      )
    }

    // The bcrypt vectors of tests/link/crypto_bcrypt, the four-lane batch of
    // tests/link/crypto_bcrypt_batch and the widths one to six of
    // tests/link/crypto_bcrypt_width, as `--profile wasi` modules under Node's
    // WASI: all three build for wasm32 and answer every case there as natively.
    // WP48: the compact-class programs build for wasm32 too, where a link stays
    // a full 32-bit pointer (nothing to compress), and print what they print
    // natively.
    // WP109 S9: wasm32 has no wide multiply, so the RSA signer takes its 32-bit
    // loop there at every size; the NIST, Wycheproof and library vectors of
    // tests/link/crypto_rsa_sign and tests/link/crypto_rsa_sign_interop answer
    // for it at 2048, 3072 and 4096 bits, which natively take 64-bit digits.
    // WP41 S2: X25519 takes its ten-limb field there for the same reason, so the
    // RFC 7748 vectors answer for that field on wasm32. The five-limb field is
    // not linked there; `ct_asm_x25519`'s wasi build below runs a copy of it.
    // WP41 S3: Poly1305 takes its 26-bit limbs there, which no native build of
    // the module reaches, so the AEAD's vectors answer for them on wasm32.
    for (const [program, what, area] of [
      ["crypto_bcrypt", "the bcrypt vectors", "bcrypt"],
      ["crypto_bcrypt_batch", "the bcrypt batch", "bcrypt"],
      ["crypto_bcrypt_width", "the bcrypt widths", "bcrypt"],
      ["compact_modules", "the compact classes across modules", "compact"],
      ["compact_json", "the compact JSON round trip", "compact"],
      ["crypto_rsa_sign", "the RSA signing vectors", "rsa"],
      ["crypto_rsa_sign_interop", "the RSA signing vectors of NIST and other libraries", "rsa"],
      ["crypto_x25519", "the X25519 vectors", "x25519"],
      ["crypto_chacha20poly1305", "the ChaCha20-Poly1305 vectors", "chacha20poly1305"],
    ]) {
      if (only && ![program, area, "wasi"].some((name) => name.includes(only))) {
        continue
      }
      checkWasi(
        path.join(linkDir, program, "main.ts"),
        path.join(linkDir, program, "expected.out"),
        `wasi_${program}`,
        `link/${program}: the \`--profile wasi\` build (sysroot ${WASI_SYSROOT}) prints expected.out under Node's WASI`,
        (why) => `skipped: link/${program}: ${why}: the wasi build of ${what} is not run`
      )
    }

    // `ct_asm_x25519`'s `main` runs RFC 7748's vectors over its copies of both of
    // X25519's fields, so its wasi build says what the five-limb one answers where
    // `mulHigh` is made of 32-bit multiplies.
    if (!only || ["ct_asm_x25519", "wasi"].some((name) => name.includes(only))) {
      checkWasi(
        path.join(casesDir, "ct_asm_x25519.ts"),
        path.join(casesDir, "ct_asm_x25519.out"),
        "wasi_ct_asm_x25519",
        `x25519: the \`--profile wasi\` build of ct_asm_x25519 (sysroot ${WASI_SYSROOT}) answers RFC 7748's vectors on both fields`,
        (why) => `skipped: ct_asm_x25519: ${why}: the five-limb X25519 field is not run on wasm32`
      )
    }

    // `isPureRuntime` lets code inside `expose` call the byte-class runs of
    // `nish/bytes` and `nish_str_index_of_any`, which take time that depends on the
    // bytes they scan. `std/crypto` keeps out of them (docs/security/bytes.md,
    // BYTES-2): no module's IR names one. `std_bytes_runs` is the control that
    // shows the pattern still matches what a caller of the runs declares.
    if (!only || "std/crypto calls no variable-time scan".includes(only)) {
      const scanDir = path.join(buildDir, "crypto-scans")
      fs.rmSync(scanDir, { recursive: true, force: true })
      const scan = /@(nish_bytes_skip_\w+|nish_str_index_of_any)\b/g
      /** Each scan kernel the IR of `file` and its imports names, or the failure to compile it. */
      const scansOf = (file, dir) => {
        const c = spawnNish([file, "-o", `${dir}/`], { cwd: root, encoding: "utf8" })
        if (c.status !== 0) {
          return [`${file}: ${c.stderr}`]
        }
        return fs
          .readdirSync(dir)
          .flatMap((ll) =>
            (fs.readFileSync(path.join(dir, ll), "utf8").match(scan) || []).map((m) => `${ll}: ${m}`)
          )
      }
      const cryptoFiles = fs.readdirSync(path.join(root, "std", "crypto")).filter((f) => f.endsWith(".ts"))
      const found = [
        ...new Set(
          cryptoFiles.flatMap((f) => scansOf(path.join("std", "crypto", f), path.join(scanDir, "crypto")))
        ),
      ]
      const control = scansOf(
        path.join("tests", "link", "std_bytes_runs", "main.ts"),
        path.join(scanDir, "control")
      )
      check(
        `std/crypto: no module's IR calls a variable-time scan kernel (${cryptoFiles.length} modules; std_bytes_runs, the control, names ${control.length})`,
        found.length === 0 && control.some((m) => m.includes("@nish_bytes_skip_")),
        `std/crypto names:\n${found.join("\n")}\ncontrol names:\n${control.join("\n")}`
      )
    }

    // The wipes of key material in `std/` survive `-O2`: one check per group of
    // roots in the area files of `tests/wipes/` (`tests/wipes/index.js` says what a
    // group is and how a root's wipes are counted).
    runWipeChecks({ only, has, check, skip, nish: NISH, root, buildDir })
    await runLinkedWipeCheck({ only, has, check, skip, nish: NISH, root, buildDir, runtime: RUNTIME_C })

    // The three wipes of `p256Safegcd` (#758) that `tests/wipes/` cannot count:
    // `opt` promotes f, the modulus, g, the signed-30 copy of the secret, and t,
    // the matrix derived from them, to stack slots, and their wipes reach -O2 as
    // one volatile `i32` zero store per limb rather than as a memset. Each array's
    // stores share an SROA base (`%arr.data.N.sroa.*`), so the body must hold two
    // groups of nine for f and g and one of four for t; deleting `wipe(f)`,
    // `wipe(g)` or `wipe(t)` removes its group. The `p256`,
    // `crypto`, `wipe` and `crypto_p256` filters all run it.
    {
      const name =
        "crypto: the wipes survive opt -O2 (p256Safegcd's f, g and t, nine, nine and four volatile i32 zero stores)"
      if (!only || [name, "crypto_p256"].some((selector) => selector.includes(only))) {
        if (!has("opt")) {
          skip("crypto: no opt to show p256Safegcd's promoted wipes survive -O2")
        } else {
          const dir = path.join(buildDir, "wipes-o2", "p256-scalar-inverse")
          fs.rmSync(dir, { recursive: true, force: true })
          fs.mkdirSync(dir, { recursive: true })
          const c = spawnNish([path.join(root, "tests/link/crypto_p256/main.ts"), "-o", `${dir}/`], {
            cwd: root,
            encoding: "utf8",
          })
          const o =
            c.status === 0
              ? spawnSync(
                  "opt",
                  ["-O2", "-S", "-mtriple=x86_64-unknown-linux-gnu", path.join(dir, "p256.ll")],
                  {
                    encoding: "utf8",
                    maxBuffer: 64 * 1024 * 1024,
                  }
                )
              : c
          const body =
            o.status === 0
              ? (o.stdout.match(/^define [^\n]*@"?nish\.p256Safegcd"?\([\s\S]*?\n\}/m) ?? [""])[0]
              : ""
          const groups = new Map()
          for (const m of body.matchAll(/store volatile i32 0, ptr %([\w.]+?)\.sroa\.\d+,/g)) {
            groups.set(m[1], (groups.get(m[1]) ?? 0) + 1)
          }
          const sizes = [...groups.values()].sort((x, y) => y - x)
          let detail = `volatile i32 zero stores by array: ${JSON.stringify([...groups])}`
          if (o.status !== 0) {
            detail = o.stderr
          } else if (body === "") {
            detail = "nish.p256Safegcd: not in the optimised p256.ll"
          }
          check(name, sizes.length === 3 && sizes[0] === 9 && sizes[1] === 9 && sizes[2] === 4, detail)
        }
      }
    }

    // The two wipes of `ed25519Reduce` (#788) that `tests/wipes/` cannot count:
    // `opt` promotes `acc` and `diff`, eight `u64` limbs each, to stack slots, and
    // their wipes reach -O2 as one volatile `i64` zero store per limb rather than as
    // a memset. Each array's stores share an SROA base, so the body must hold two
    // groups of eight; deleting `wipe(acc)` or `wipe(diff)` removes its group. The
    // `ed25519`, `crypto`, `wipe` and `crypto_ed25519` filters all run it.
    {
      const name =
        "crypto: the wipes survive opt -O2 (ed25519Reduce's acc and diff, eight volatile i64 zero stores each)"
      if (!only || [name, "crypto_ed25519"].some((selector) => selector.includes(only))) {
        if (!has("opt")) {
          skip("crypto: no opt to show ed25519Reduce's promoted wipes survive -O2")
        } else {
          const dir = path.join(buildDir, "wipes-o2", "ed25519-reduce")
          fs.rmSync(dir, { recursive: true, force: true })
          fs.mkdirSync(dir, { recursive: true })
          const c = spawnNish([path.join(root, "tests/link/crypto_ed25519/main.ts"), "-o", `${dir}/`], {
            cwd: root,
            encoding: "utf8",
          })
          const o =
            c.status === 0
              ? spawnSync(
                  "opt",
                  ["-O2", "-S", "-mtriple=x86_64-unknown-linux-gnu", path.join(dir, "ed25519.ll")],
                  {
                    encoding: "utf8",
                  }
                )
              : c
          const body =
            o.status === 0
              ? (o.stdout.match(/^define [^\n]*@"?nish\.ed25519Reduce"?\([\s\S]*?\n\}/m) ?? [""])[0]
              : ""
          const groups = new Map()
          for (const m of body.matchAll(/store volatile i64 0, ptr %([\w.]+?)\.sroa\.\d+,/g)) {
            groups.set(m[1], (groups.get(m[1]) ?? 0) + 1)
          }
          const sizes = [...groups.values()]
          let detail = `volatile i64 zero stores by array: ${JSON.stringify([...groups])}`
          if (o.status !== 0) {
            detail = o.stderr
          } else if (body === "") {
            detail = "nish.ed25519Reduce: not in the optimised ed25519.ll"
          }
          check(name, sizes.length === 2 && sizes.every((n) => n === 8), detail)
        }
      }
    }

    // The wipes of RSA signing (`std/crypto/rsa-sign.ts`) and of RSA key loading
    // (`std/crypto/x509.ts`) survive `-O2`, counted in each function's own
    // optimised body as a volatile `llvm.memset` (`i1 true`): `rsaSignPrivateOp`
    // wipes the two primes, the two half exponents, `qInv`, the four Montgomery
    // constants made from the primes, the product scratch, the window table, the
    // selected entry, the power of `m`, the selection scratch, the two halves'
    // results and the joined signature (seventeen); `rsaSignKeySound` the CRT
    // check's primes, half exponents, `qInv`, R^2 mod `p`, product and scratch
    // (eight, `rsaSignCrtSound` inlined) and the full-exponent check's
    // signature (one, `rsaSignFullOpens` inlined); `rsaSignFullOp`, which that
    // check and a first-form key's signature call, `d`, scratch, table, entry,
    // power, selection and accumulator (seven); `rsaSignPrecompute` the prime, its two
    // constants and the scratch (four);
    // `RsaSignScratch.saltInto` its hasher's state, block and schedule (three);
    // `rsaSignPssSha256` and `rsaSignPssSha256Into`, the one the TLS and QUIC
    // servers' `TlsRsaSigner` calls, each the exponent copy the salt derivation
    // took, which `opt` inlines from `rsaSignSaltInto` (one each);
    // `rsaParsePrivateKey` a key that fails its soundness check (one); and
    // `x509ParseRsaPrivateKey` the decoded PKCS#1 and PKCS#8 blocks, the two
    // `x509WipeBlocks` loops `opt` inlines (two). `TlsKeySigner.sign` and
    // `TlsRsaSigner.sign` borrow the key and copy none of it, so the exponent
    // copy is the signing path's only one. The program is the RSA server's,
    // which reaches every root. The count is exact, as in `tests/wipes/`:
    // deleting a wipe, or one `opt` removes, lowers it. The `rsa`, `crypto`,
    // `wipe`, `x509`, `crypto_rsa_sign` and `net_tls_rsa_server` filters all run it.
    {
      const name =
        "crypto: the wipes survive opt -O2 (rsaSignPrivateOp seventeen, rsaSignKeySound nine, rsaSignFullOp seven, rsaSignPrecompute four, RsaSignScratch.saltInto three, rsaSignPssSha256 one, rsaSignPssSha256Into one, rsaParsePrivateKey one, x509ParseRsaPrivateKey two)"
      if (
        !only ||
        [name, "crypto_rsa_sign", "net_tls_rsa_server"].some((selector) => selector.includes(only))
      ) {
        if (!has("opt")) {
          skip("crypto: no opt to show RSA signing's and RSA key loading's wipes survive -O2")
        } else {
          const dir = path.join(buildDir, "wipes-o2", "rsa-sign")
          fs.rmSync(dir, { recursive: true, force: true })
          fs.mkdirSync(dir, { recursive: true })
          const c = spawnNish(
            [path.join(root, "tests/link/net_tls_rsa_server/main.ts"), "--allow-panics", "-o", `${dir}/`],
            { cwd: root, encoding: "utf8" }
          )
          const optimise = (module) =>
            c.status === 0
              ? spawnSync(
                  "opt",
                  ["-O2", "-S", "-mtriple=x86_64-unknown-linux-gnu", path.join(dir, `${module}.ll`)],
                  {
                    encoding: "utf8",
                    maxBuffer: 64 * 1024 * 1024,
                  }
                )
              : c
          const modules = { "rsa-sign": optimise("rsa-sign"), x509: optimise("x509") }
          const want = [
            ["rsa-sign", "rsaSignPrivateOp", 17],
            ["rsa-sign", "rsaSignKeySound", 9],
            ["rsa-sign", "rsaSignFullOp", 7],
            ["rsa-sign", "rsaSignPrecompute", 4],
            ["rsa-sign", "RsaSignScratch.saltInto", 3],
            ["rsa-sign", "rsaSignPssSha256", 1],
            ["rsa-sign", "rsaSignPssSha256Into", 1],
            ["rsa-sign", "rsaParsePrivateKey", 1],
            ["x509", "x509ParseRsaPrivateKey", 2],
          ]
          const failed = Object.values(modules).find((o) => o.status !== 0)
          const got = want.map(([module, symbol]) => {
            const o = modules[module]
            const body =
              o.status === 0
                ? o.stdout.match(
                    new RegExp(
                      `^define [^\\n]*@"?nish\\.${symbol.replace(".", "\\.")}"?\\([\\s\\S]*?\\n\\}`,
                      "m"
                    )
                  )
                : null
            return body === null
              ? null
              : (body[0].match(/call void @llvm\.memset[^\n]*i1 true\)/g) ?? []).length
          })
          check(
            name,
            failed === undefined && want.every(([, , count], i) => got[i] === count),
            failed === undefined
              ? want
                  .map(
                    ([module, symbol, count], i) =>
                      `${symbol}: ${got[i] ?? `not in ${module}.ll`}, want ${count}`
                  )
                  .join("\n")
              : failed.stderr
          )
        }
      }
    }

    // The message-length guard of `ed25519Sign` and `ed25519Verify` (#788): a
    // message longer than 2^31 - 1 bytes does not survive `toI32` under
    // `--number-mode f64`, so both would hash a prefix and a signature would verify
    // for a longer message that shares it. A 2 GiB test is impractical, so this
    // reads the f64 IR instead: each function must compare the length against
    // 2^31 - 1 and refuse, `ed25519Sign` with `null` and `ed25519Verify` with
    // `false`. Deleting either guard fails it.
    {
      const name =
        "crypto: ed25519Sign answers null and ed25519Verify false on a message longer than 2^31 - 1 bytes (--number-mode f64)"
      if (!only || [name, "crypto_ed25519"].some((selector) => selector.includes(only))) {
        const dir = path.join(buildDir, "ed25519-length-guard")
        fs.rmSync(dir, { recursive: true, force: true })
        fs.mkdirSync(dir, { recursive: true })
        const c = spawnNish(
          [path.join(root, "tests/link/crypto_ed25519_f64/main.ts"), "--number-mode", "f64", "-o", `${dir}/`],
          { cwd: root, encoding: "utf8" }
        )
        const ir = c.status === 0 ? fs.readFileSync(path.join(dir, "ed25519.ll"), "utf8") : ""
        const refusals = { ed25519Sign: "%struct\\.nish_array\\* null", ed25519Verify: "i1 false" }
        const missing = Object.entries(refusals)
          .filter(([fn, ret]) => {
            const body = (ir.match(
              new RegExp(`^define [^\\n]*@"?nish\\.${fn}"?\\([\\s\\S]*?\\n\\}`, "m")
            ) ?? [""])[0]
            const guard = new RegExp(
              `fcmp ogt double %\\d+, 0x41DFFFFFFFC00000\\n\\s+br i1 %\\d+, label %(if\\.then[\\w.]*), label[^\\n]*\\n\\n\\1:\\n\\s+ret ${ret}\\n`
            )
            return !guard.test(body)
          })
          .map(([fn]) => fn)
        check(
          name,
          c.status === 0 && missing.length === 0,
          c.status === 0 ? `no guard in: ${missing.join(", ")}` : c.stderr
        )
      }
    }

    // WP83 S5: `chacha20Poly1305Seal` refuses a plaintext whose sealed form, sixteen bytes
    // longer, would not be an array length. Under `--number-mode f64` a length of 2^31 or
    // more saturates to 2^31 - 1 in `toI32`, which the guard refuses, so the sum it bounds
    // (`len + POLY1305_TAG_SIZE`) never wraps. A 2 GiB test is impractical, so this reads
    // the f64 IR, as the ed25519 check above does: Seal must compare the length against
    // 2^31 - 17 and answer `null`. Deleting the guard fails it.
    {
      const name =
        "crypto: chacha20Poly1305Seal answers null on a plaintext longer than 2^31 - 17 bytes (--number-mode f64)"
      if (!only || [name, "crypto_chacha20poly1305"].some((selector) => selector.includes(only))) {
        const dir = path.join(buildDir, "chacha20poly1305-length-guard")
        fs.rmSync(dir, { recursive: true, force: true })
        fs.mkdirSync(dir, { recursive: true })
        const c = spawnNish(
          [
            path.join(root, "tests/link/crypto_chacha20poly1305_f64/main.ts"),
            "--number-mode",
            "f64",
            "--allow-panics",
            "-o",
            `${dir}/`,
          ],
          { cwd: root, encoding: "utf8" }
        )
        const ir = c.status === 0 ? fs.readFileSync(path.join(dir, "chacha20poly1305.ll"), "utf8") : ""
        const body = (ir.match(/^define [^\n]*@"?nish\.chacha20Poly1305Seal"?\([\s\S]*?\n\}/m) ?? [""])[0]
        const guard =
          /fptosi\.sat\.i32\.f64[^\n]*\n[^\n]*\n\s+(%\d+) = load i32, i32\* %len\.addr[^\n]*\n\s+(%\d+) = icmp sgt i32 \1, 2147483631\n\s+br i1 \2, label %(if\.then[\w.]*), label[^\n]*\n\n\3:\n\s+ret %struct\.nish_array\* null\n/
        check(
          name,
          c.status === 0 && guard.test(body),
          c.status === 0 ? `no guard in:\n${body.slice(0, 1500)}` : c.stderr
        )
      }
    }

    // `nish:secret` under `runtime/nish.mjs`: the specifier resolves to the shim, where a
    // `Secret` is a plain wrapper and `wipe` zero-fills it, so `secret_wipe` prints what
    // the native binary prints.
    if (!only || "secret_wipe under the prelude".includes(only)) {
      const r = runCaseUnderPrelude("secret_wipe", [])
      const want = fs.readFileSync(path.join(casesDir, "secret_wipe.out"), "utf8")
      check(
        "nish:secret: secret_wipe under runtime/nish.mjs prints secret_wipe.out",
        r.status === 0 && r.stdout === want,
        `exit ${r.status}\n--- want\n${want}\n--- got\n${r.stdout}${r.stderr}`
      )
    }

    // WP34 N2: under `runtime/nish.mjs` an `i64` or `u64` is a bigint, and a bigint offset
    // of `set` or `fill` throws a `TypeError`, as `docs/LANGUAGE.md` says. `fill` is
    // `Array.prototype.fill`, which throws by itself; `set` is the prelude's own, and a
    // conversion that accepted the bigint would copy silently, rounding past 2^53.
    if (!only || "bytes_prelude_bigint".includes(only)) {
      const probe = [
        "const tryIt = (f) => { try { f(); return 'no error'; } catch (e) { return e.constructor.name; } };",
        "const a = [0, 0, 0, 0, 0];",
        "process.stdout.write([",
        "  tryIt(() => a.set([7], 3n)),",
        "  tryIt(() => a.set([7], 2n ** 53n + 1n)),",
        "  tryIt(() => a.fill(9, 3n)),",
        "  tryIt(() => a.fill(9, 0, 3n)),",
        "  a.join(' '),",
        "].join('\\n'));",
      ].join("\n")
      const r = spawnSync("node", ["--import", path.join(root, "runtime", "nish.mjs"), "-e", probe], {
        cwd: root,
        encoding: "utf8",
      })
      const want = "TypeError\nTypeError\nTypeError\nTypeError\n0 0 0 0 0"
      check(
        "bytes_prelude_bigint: under runtime/nish.mjs a bigint offset of set or fill throws a TypeError and writes nothing",
        r.status === 0 && r.stdout === want,
        `exit ${r.status}\n--- want\n${want}\n--- got\n${r.stdout}${r.stderr}`
      )
    }

    // ---- WP33 R3: the runtime's hosts ----------------------------------------------
    //
    // `runtime/shim.mjs` is the host-agnostic core (`runtime/core.mjs` and
    // `runtime/core/*.mjs`) with the Node host (`runtime/node.mjs`) installed. The
    // frozen rewrites import the shim's exports by name, so none of the names it
    // had before the split may go; `tests/runtime/shim-exports.txt` is that list.
    // And the core may reach the world only through its host, so no module it
    // imports names a `node:` module, `process` or `Buffer`.
    if (!only || "runtime-hosts".includes(only)) {
      const runtimeDir = path.join(root, "runtime")
      const exportsOf = (file) =>
        spawnSync(
          "node",
          [
            "--input-type=module",
            "-e",
            `const m = await import(${JSON.stringify(pathToFileURL(file).href)}); console.log(Object.keys(m).sort().join("\\n"))`,
          ],
          { cwd: root, encoding: "utf8" }
        )
      const pinned = fs
        .readFileSync(path.join(root, "tests", "runtime", "shim-exports.txt"), "utf8")
        .split("\n")
        .filter(Boolean)
      const shim = exportsOf(path.join(runtimeDir, "shim.mjs"))
      const now = new Set(shim.stdout.split("\n").filter(Boolean))
      const lost = pinned.filter((name) => !now.has(name))
      check(
        "runtime-hosts: shim.mjs exports every name it exported before the split",
        shim.status === 0 && pinned.length > 0 && lost.length === 0,
        shim.status === 0 ? `no longer exported: ${lost.join(", ")}` : shim.stderr
      )

      // The scan reads code, not comments: a block comment, or a `//` comment that
      // starts a line or follows whitespace, may name `process` to say what the
      // core stands in for. Every import must be relative, so the walk from
      // `core.mjs` reaches every module the core loads.
      const codeOf = (text) => text.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|\s)\/\/.*$/gm, "$1")
      const offences = (text) => {
        const code = codeOf(text)
        const found = []
        for (const m of code.matchAll(/\b(?:from|import)\s*\(?\s*["']([^"']+)["']/g)) {
          if (!m[1].startsWith("./") && !m[1].startsWith("../")) {
            found.push(`imports "${m[1]}"`)
          }
        }
        for (const word of ["process", "Buffer"]) {
          if (new RegExp(`\\b${word}\\b`).test(code)) {
            found.push(`names ${word}`)
          }
        }
        return found
      }
      const seen = new Set()
      const problems = []
      const walk = (file) => {
        if (seen.has(file)) {
          return
        }
        seen.add(file)
        const text = fs.readFileSync(file, "utf8")
        for (const o of offences(text)) {
          problems.push(`${path.relative(root, file)} ${o}`)
        }
        for (const m of codeOf(text).matchAll(/\b(?:from|import)\s*["'](\.{1,2}\/[^"']+)["']/g)) {
          walk(path.resolve(path.dirname(file), m[1]))
        }
      }
      walk(path.join(runtimeDir, "core.mjs"))
      const coreDir = path.join(runtimeDir, "core")
      const unreached = fs
        .readdirSync(coreDir)
        .filter((f) => f.endsWith(".mjs"))
        .map((f) => path.join(coreDir, f))
        .filter((f) => !seen.has(f))
      // The scan's own two answers: a Node import and a `process` in code are
      // caught, and the same words in comments are not.
      const caught = offences('import fs from "node:fs";\nprocess.exit(1)\n').length === 2
      const spared = offences("/** `process.exit` */\n// Buffer\nconst a = 1 // node:fs\n").length === 0
      check(
        "runtime-hosts: the core imports no node: module and names no process or Buffer",
        problems.length === 0 && unreached.length === 0 && seen.size > 1 && caught && spared,
        [
          ...problems,
          ...unreached.map((f) => `${path.relative(root, f)} is not reached from runtime/core.mjs`),
          caught ? "" : "the scan misses a node: import or process",
          spared ? "" : "the scan reads comments",
        ]
          .filter(Boolean)
          .join("\n")
      )

      // With no adapter imported, the core still loads and its pure half answers,
      // and the first call that needs the world throws a `NishNoHost` naming it.
      const probe = [
        `const core = await import(${JSON.stringify(pathToFileURL(path.join(runtimeDir, "core.mjs")).href)});`,
        "const tryIt = (f) => { try { return String(f()); } catch (e) { return e.name + ' ' + e.requested; } };",
        "console.log([core.strLen('h\\u00e9'), core.toI32(2 ** 40), tryIt(() => core.log(1)), tryIt(() => core.readFileSync('x')), tryIt(() => core.exit(0))].join('\\n'));",
      ].join("\n")
      const r = spawnSync("node", ["--input-type=module", "-e", probe], { cwd: root, encoding: "utf8" })
      const want = "3\n2147483647\nNishNoHost writeOut\nNishNoHost readFileSync\nNishNoHost exit\n"
      check(
        "runtime-hosts: runtime/core.mjs alone computes, and throws NishNoHost at the first call that needs a host",
        r.status === 0 && r.stdout === want,
        `exit ${r.status}\n--- want\n${want}\n--- got\n${r.stdout}${r.stderr}`
      )

      // The core and the browser adapter in a vm context holding only web globals,
      // linked by a loader that refuses `node:`: the script asserts the console
      // lines, each `NishExit` code, and the browser's file-system panic.
      const web = spawnSync(
        "node",
        ["--experimental-vm-modules", path.join(root, "tests", "runtime", "web-context.mjs")],
        {
          cwd: root,
          encoding: "utf8",
        }
      )
      check(
        "runtime-hosts: the core and the browser adapter run with only web globals",
        web.status === 0 && web.stdout === "web-context: ok\n",
        `exit ${web.status}\n${web.stdout}${web.stderr}`
      )

      // A package that depends on `nish` reaches the three entry points by name; a
      // self-reference from inside the checkout resolves through the same
      // `exports` map.
      const entries = {
        "nish/runtime": "core.mjs",
        "nish/runtime/node": "node.mjs",
        "nish/runtime/browser": "browser.mjs",
      }
      const resolved = spawnSync(
        "node",
        [
          "--input-type=module",
          "-e",
          `for (const s of ${JSON.stringify(Object.keys(entries))}) console.log(import.meta.resolve(s))`,
        ],
        { cwd: root, encoding: "utf8" }
      )
      const wantResolved = Object.values(entries)
        .map((f) => `${pathToFileURL(path.join(runtimeDir, f)).href}\n`)
        .join("")
      check(
        "runtime-hosts: the package resolves nish/runtime, /node and /browser",
        resolved.status === 0 && resolved.stdout === wantResolved,
        `exit ${resolved.status}\n--- want\n${wantResolved}--- got\n${resolved.stdout}${resolved.stderr}`
      )

      // The declarations: `core.d.ts` declares exactly the values `core.mjs`
      // exports; a program importing the three entry points by name typechecks
      // under `nodenext`, each through its own `types` condition; and every function both `core/*.d.ts` and
      // `runtime/nish.d.ts` declare has the same overloads, width for width, once
      // `bigint` (what the core's i64 and u64 are at run time) reads as `number`.
      const ts = require("typescript")
      const probePath = path.join(root, "runtime-hosts-probe.mts")
      const probeText = [
        'import { Ok, toI64, type Result, type i64 } from "nish/runtime";',
        // A bare `import "nish/runtime/node"` goes unchecked; a namespace import
        // of a module without declarations is an error under `strict`.
        'import * as node from "nish/runtime/node";',
        'import * as browser from "nish/runtime/browser";',
        "const r: Result<i64, string> = Ok(toI64(3));",
        "export const n: i64 = r.ok ? r.value : 0n;",
        "export const hosts = [node, browser];",
      ].join("\n")
      const options = {
        strict: true,
        noEmit: true,
        module: ts.ModuleKind.NodeNext,
        moduleResolution: ts.ModuleResolutionKind.NodeNext,
        target: ts.ScriptTarget.ES2022,
        lib: ["lib.es2022.d.ts"],
        types: [],
        noUncheckedSideEffectImports: true,
      }
      const host = ts.createCompilerHost(options)
      const { fileExists, readFile, getSourceFile } = host
      host.fileExists = (f) => f === probePath || fileExists(f)
      host.readFile = (f) => (f === probePath ? probeText : readFile(f))
      host.getSourceFile = (f, ...rest) =>
        f === probePath
          ? ts.createSourceFile(f, probeText, ts.ScriptTarget.ES2022, true)
          : getSourceFile(f, ...rest)
      const coreDts = path.join(runtimeDir, "core.d.ts")
      const program = ts.createProgram([probePath, coreDts], options, host)
      const diagnostics = ts
        .getPreEmitDiagnostics(program)
        .map((d) => ts.flattenDiagnosticMessageText(d.messageText, "\n"))
      const checker = program.getTypeChecker()
      const declared = new Set(
        checker
          .getExportsOfModule(checker.getSymbolAtLocation(program.getSourceFile(coreDts)))
          .filter((s) => ts.skipAlias(s, checker).flags & ts.SymbolFlags.Value)
          .map((s) => s.name)
      )
      const exported = exportsOf(path.join(runtimeDir, "core.mjs"))
      const runtimeNames = exported.stdout.split("\n").filter(Boolean)
      const undeclared = runtimeNames.filter((name) => !declared.has(name))
      const unexported = [...declared].filter((name) => !runtimeNames.includes(name))

      const typeText = (node) => {
        if (!node) {
          return "any"
        }
        if (ts.isParenthesizedTypeNode(node)) {
          return typeText(node.type)
        }
        if (ts.isUnionTypeNode(node)) {
          return [...new Set(node.types.map(typeText))].sort().join(" | ")
        }
        if (node.kind === ts.SyntaxKind.BigIntKeyword) {
          return "number"
        }
        if (ts.isArrayTypeNode(node)) {
          return `${typeText(node.elementType)}[]`
        }
        if (ts.isTypeOperatorNode(node)) {
          return `${ts.tokenToString(node.operator)} ${typeText(node.type)}`
        }
        if (ts.isFunctionTypeNode(node)) {
          return `(${node.parameters.map(paramText).join(", ")}) => ${typeText(node.type)}`
        }
        if (ts.isTypeReferenceNode(node)) {
          const name = node.typeName.getText()
          return node.typeArguments ? `${name}<${node.typeArguments.map(typeText).join(", ")}>` : name
        }
        return node.getText().replace(/\s+/g, " ")
      }
      const paramText = (p) =>
        `${p.dotDotDotToken ? "..." : ""}${p.questionToken ? "?" : ""}${typeText(p.type)}`
      const signature = (fn) => {
        const generics = (fn.typeParameters ?? []).map((t) =>
          t.constraint ? `${t.name.text} extends ${typeText(t.constraint)}` : t.name.text
        )
        return `<${generics.join(", ")}>(${fn.parameters.map(paramText).join(", ")}): ${typeText(fn.type)}`
      }
      // Every function declaration in a file, at the top or in a `declare module`,
      // by name: the set of its overloads' signatures. `nish:async` is not the
      // runtime's: the compiler lowers `spawn`, `awaitAll` and `raceAll` itself (WP49),
      // and its `spawn` is not `nish:process`'s, which the core does export.
      const COMPILER_MODULES = new Set(["nish:async"])
      const functionsOf = (file, text) => {
        const found = new Map()
        const visit = (node) => {
          if (ts.isModuleDeclaration(node) && COMPILER_MODULES.has(node.name.text)) {
            return
          }
          if (ts.isFunctionDeclaration(node) && node.name) {
            if (!found.has(node.name.text)) {
              found.set(node.name.text, new Set())
            }
            found.get(node.name.text).add(signature(node))
          }
          if (ts.isModuleDeclaration(node) || ts.isModuleBlock(node) || ts.isSourceFile(node)) {
            ts.forEachChild(node, visit)
          }
        }
        visit(ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true))
        return found
      }
      // `arena()` is `Disposable` in nish.d.ts, which declares that interface for
      // itself; the core's declarations cannot assume a `lib` that has it.
      const DIFFERS = new Set(["arena"])
      const disagreements = (core, nish) =>
        [...core]
          .filter(([name]) => nish.has(name) && !DIFFERS.has(name))
          .filter(([name, sigs]) => [...sigs].sort().join("\n") !== [...nish.get(name)].sort().join("\n"))
          .map(
            ([name, sigs]) =>
              `${name}: core.d.ts ${[...sigs].join(" / ")}, nish.d.ts ${[...nish.get(name)].join(" / ")}`
          )
      const coreFunctions = new Map()
      for (const f of fs.readdirSync(coreDir).filter((name) => name.endsWith(".d.ts"))) {
        for (const [name, sigs] of functionsOf(f, fs.readFileSync(path.join(coreDir, f), "utf8"))) {
          coreFunctions.set(name, sigs)
        }
      }
      const nishFunctions = functionsOf(
        "nish.d.ts",
        fs.readFileSync(path.join(runtimeDir, "nish.d.ts"), "utf8")
      )
      const disagreeing = disagreements(coreFunctions, nishFunctions)
      const shared = [...coreFunctions.keys()].filter((name) => nishFunctions.has(name)).length
      // The comparison's own two answers: a `bigint` the core also takes agrees
      // with `number`, and one width in place of another does not.
      const pair = (a, b) => disagreements(functionsOf("a.d.ts", a), functionsOf("b.d.ts", b)).length
      const agrees =
        pair("declare function f(x: number | bigint): i64;", "declare function f(x: number): i64;") === 0
      const differs = pair("declare function f(x: f64): f64;", "declare function f(x: f64): i64;") === 1
      check(
        "runtime-hosts: core.d.ts declares every name the core exports, and agrees with nish.d.ts",
        exported.status === 0 &&
          diagnostics.length === 0 &&
          undeclared.length === 0 &&
          unexported.length === 0 &&
          disagreeing.length === 0 &&
          shared > 20 &&
          agrees &&
          differs,
        [
          exported.status === 0 ? "" : exported.stderr,
          ...diagnostics,
          ...undeclared.map((name) => `core.mjs exports ${name}, which core.d.ts does not declare`),
          ...unexported.map((name) => `core.d.ts declares ${name}, which core.mjs does not export`),
          ...disagreeing,
          shared > 20 ? "" : `only ${shared} functions compared`,
          agrees ? "" : "the comparison reads `bigint` as other than `number`",
          differs ? "" : "the comparison reads one width as another",
        ]
          .filter(Boolean)
          .join("\n")
      )
    }

    // ---- WP34 N6: constant time -------------------------------------------------------

    // The TypeScript reading of `ctSelect` and `ctEq` over `u64`, which no unmodified run
    // reaches: a `u64` is a BigInt under `runtime/nish.mjs`, where `ct_u64.ts` cannot run
    // as written, because its bare literals are numbers there. So this computes the same
    // table from BigInts and compares it with the native program's `.out`, line for
    // line — the two tables must be kept in step — and then holds the prelude to the two
    // things LANGUAGE.md says of it: a number mixed with a BigInt throws a `TypeError`,
    // and a `u32` that JavaScript's `&` has made negative still answers in range.
    if (!only || "ct_prelude".includes(only)) {
      const probe = [
        "const tryIt = (f) => { try { return String(f()); } catch (e) { return e.constructor.name; } };",
        "const ones = (1n << 64n) - 1n, top = 1n << 63n;",
        "const values = [0n, 1n, top, ones, top - 1n];",
        "const lines = [];",
        "for (const a of values) for (const b of values)",
        // biome-ignore lint/suspicious/noTemplateCurlyInString: JavaScript source for the probe; the template is its own
        "  lines.push(`${a} ${b}: ${ctEq(a, b)} ${ctSelect(ones, a, b)} ${ctSelect(0n, a, b)} ${ctSelect(ctEq(a, b), a, 7n)}`);",
        "lines.push(String(ctSelect(top - 1n, ones, 0n)), String(ctEq(0n, ones - ones)));",
        "lines.push(tryIt(() => ctEq(1n, 1)), tryIt(() => ctSelect(0, 1n, 2n)), tryIt(() => ctSelect(1n, 1, 2)));",
        "lines.push(tryIt(() => ctEq(-1, 0xffffffff)), tryIt(() => ctSelect(-1, 7, 9)), tryIt(() => ctSelect(0xffffffff, -2147483648, 0)));",
        "process.stdout.write(lines.join('\\n') + '\\n');",
      ].join("\n")
      const r = spawnSync("node", ["--import", path.join(root, "runtime", "nish.mjs"), "-e", probe], {
        cwd: root,
        encoding: "utf8",
      })
      const want = `${fs.readFileSync(path.join(casesDir, "ct_u64.out"), "utf8")}TypeError\nTypeError\nTypeError\n4294967295\n7\n2147483648\n`
      check(
        "ct_prelude: under runtime/nish.mjs ctSelect and ctEq on BigInts print ct_u64.out, and a number mixed with a BigInt throws a TypeError",
        r.status === 0 && r.stdout === want,
        `exit ${r.status}\n--- want\n${want}\n--- got\n${r.stdout}${r.stderr}`
      )
    }

    // The promise `ctSelect` and `ctEq` make is about machine code, which no golden `.ll`
    // shows: `opt -O2` and `llc` must not turn the barriered mask back into a branch. Every
    // `tests/cases/ct_asm_*.ts` is compiled here, fresh, to `.s` for x86-64 and aarch64
    // with `clang -O2`, and each function its `// ct-check:` lines name is read by symbol
    // and held to tests/ct-asm.js: no conditional branch, no call, no load or store at an
    // address a secret reaches. `ct_asm_refused` holds one function written to fail each
    // way, and must fail exactly that way, so a check that read nothing cannot pass.
    // Section A compiled these cases too, but a filtered run may not have, and reading its
    // `.ll` would be the `existsSync` trap .claude/testing.md describes; three compiles buy
    // a count that does not depend on what ran before.
    if (!only || "ct_asm constant time assembly".includes(only)) {
      if (!HAS_CLANG) {
        skip("ct_asm: no clang to compile the constant-time fixtures to assembly")
      } else {
        const workDir = path.join(buildDir, "ct-asm")
        // Emptied first, so a fixture that fails to compile cannot leave the checks below
        // reading the `.ll` an earlier run wrote.
        fs.rmSync(workDir, { recursive: true, force: true })
        fs.mkdirSync(workDir, { recursive: true })
        /** `clang -O2 -S` of `ll` for `triple`, with `flags` (a level's `-march=`) added. */
        const clangAsm = (ll, triple, flags = []) =>
          spawnSync(
            "clang",
            ["-O2", "-S", "-Wno-override-module", `--target=${triple}`, ...flags, ll, "-o", "-"],
            {
              encoding: "utf8",
              maxBuffer: 64 * 1024 * 1024,
            }
          )
        // Each fixture is read at the baseline on both targets, and on x86-64 again at
        // the one level `--cpu` accepts (docs/LANGUAGE.md, "The CPU level"), since a
        // program linked with `--cpu x86-64-v3` runs that assembly instead (CT-16).
        const readTargets = [...CT_TARGETS, ctAtLevel("x86-64-v3")]
        /** Whether `cc` failed because clang was built without the target it was asked for. */
        const noTarget = (cc) => cc.status !== 0 && /unknown target|No available targets/i.test(cc.stderr)
        // The promise is read on both targets, so a clang that lacks one fails here
        // rather than skipping that half: every tool is present, and a counted skip
        // would leave `npm test` green with only a note (CT-15). Keyed by target:
        // `null` once clang has compiled for it, clang's answer once it could not,
        // so the failure is said once, not once per fixture.
        const targeted = new Map()
        const fixtures = fs
          .readdirSync(casesDir)
          .filter((f) => /^ct_asm_\w+\.ts$/.test(f))
          .sort()
        const all = []
        for (const file of fixtures) {
          const name = file.slice(0, -".ts".length)
          const specs = ctSpecs(fs.readFileSync(path.join(casesDir, file), "utf8"))
          all.push(...specs.map((spec) => ({ ...spec, fixture: name })))
          const ll = path.join(workDir, `${name}.ll`)
          const built = spawnNish([path.join(casesDir, file), ...caseArgs(name), "-o", ll], {
            cwd: root,
            encoding: "utf8",
          })
          if (built.status !== 0) {
            check(`ct_asm: ${name} compiles`, false, built.stderr)
            continue
          }
          for (const target of readTargets) {
            const at = ctTargetName(target)
            if (typeof targeted.get(at) === "string") {
              continue
            }
            const cc = clangAsm(ll, target.triple, target.flags)
            if (noTarget(cc)) {
              targeted.set(at, cc.stderr.trim())
              continue
            }
            targeted.set(at, null)
            if (cc.status !== 0) {
              check(`ct_asm: ${name} compiles to ${at} assembly`, false, cc.stderr)
              continue
            }
            const lines = cc.stdout.split("\n")
            // A spec that could not be read exactly fails below, in the fixture check,
            // rather than being run here with a secret it lost.
            for (const spec of specs.filter((sp) => sp.problems.length === 0)) {
              const body = functionBody(lines, spec.name, target, { labels: spec.loops })
              const found = body === null ? [] : ctViolations(body, spec, target)
              const kinds = [...new Set(found.map((v) => v.kind))]
              check(
                `ct_asm: ${name} ${spec.name} on ${at}: ${spec.promise}`,
                body !== null && (spec.expect === null ? found.length === 0 : kinds.includes(spec.expect)),
                body === null
                  ? `no symbol ${spec.name} in ${name}'s ${at} assembly: a check that read nothing proves nothing`
                  : `${found.map((v) => `${v.kind}: ${v.line}`).join("\n") || "no violation found"}\n---\n${body.join("\n")}`
              )
            }
            // The same promises under the weights a profile can carry. The seeded
            // failures are left out: what each must fail on is pinned above.
            const kept = specs.filter((sp) => sp.problems.length === 0 && sp.expect === null)
            if (kept.length > 0) {
              const profiled = weightedAsm(fs.readFileSync(ll, "utf8"), target)
              const broken = profiled.ok
                ? profiled.sides.flatMap((side) =>
                    kept.flatMap((spec) => {
                      const body = functionBody(side, spec.name, target, { labels: spec.loops })
                      return body === null
                        ? [`no symbol ${spec.name}`]
                        : ctViolations(body, spec, target).map((v) => `${spec.name}: ${v.kind}: ${v.line}`)
                    })
                  )
                : [profiled.why]
              check(
                `ct_asm: ${name} on ${at} keeps its promises when a profile weights every choice, each way (${profiled.selects} selects, ${profiled.branches} branches)`,
                broken.length === 0,
                broken.join("\n")
              )
            }
          }
        }

        for (const target of readTargets) {
          check(
            `ct_asm: clang targets ${ctTargetName(target)} (${target.triple}), so that ${target.level === undefined ? "half" : "level"} of the check runs`,
            targeted.get(ctTargetName(target)) === null,
            targeted.has(ctTargetName(target))
              ? `clang -O2 --target=${target.triple}: ${targeted.get(ctTargetName(target))}\n` +
                  "the constant-time fixtures are read on both targets; a clang without this one is a toolchain to fix, not a check to skip"
              : "no fixture compiled, so clang was never asked"
          )
        }

        const primitivesLl = path.join(workDir, "ct_asm_primitives.ll")
        if (fs.existsSync(primitivesLl)) {
          // The barrier is load-bearing, and this is where that shows. After `opt -O2`
          // the mask of `pickU32` is still an `and`/`or` blend of an opaque value; with
          // each barrier replaced by its own operand the same IR becomes one `select` on
          // `a === b`, which `llc` is free to lower as a branch. If LLVM ever learns to see
          // through the asm, the first half fails; if the lowering stops needing it, the
          // second does, and the rule's reason for the barrier is out of date. The barrier
          // is matched by its empty string alone, and the count replaced is asserted, so a
          // change to its constraint or attributes cannot quietly turn the second half off.
          if (!HAS_OPT) {
            skip(
              "ct_asm: no opt, so nothing shows that the barrier is what keeps pickU32 from becoming a select"
            )
          } else {
            const pickOf = (module) => {
              const o = spawnSync("opt", ["-O2", "-S", "-"], { input: module, encoding: "utf8" })
              const fn = String(o.stdout).match(/define[^\n]*@pickU32\([\s\S]*?\n\}/)
              return fn === null ? `opt failed: ${o.stderr}` : fn[0]
            }
            const ir = fs.readFileSync(primitivesLl, "utf8")
            const barrier = /call (i\d+) asm "", "[^"]*"\(i\d+ ([^)]*)\)[^\n]*/g
            const barriers = [...ir.matchAll(barrier)].length
            const barriered = pickOf(ir)
            const stripped = pickOf(ir.replace(barrier, "add $1 $2, 0"))
            check(
              `ct_asm: opt -O2 keeps pickU32 a bitwise blend behind the barrier, and makes it a select without one (${barriers} barriers)`,
              barriers > 0 &&
                /asm ""/.test(barriered) &&
                !/\bselect\b/.test(barriered) &&
                /\bselect i1\b/.test(stripped),
              `--- with the barrier\n${barriered}\n--- without\n${stripped}`
            )
          }
          // The weighted reading above finds a branch where there is one: `pickU32`
          // without its barrier is a `select`, and the weight turns it into a jump, whichever way it leans. Only
          // x86-64 shows it: clang keeps this one a `csel` on generic AArch64 whatever
          // the weight, so there the reading guards against a later clang.
          {
            const ir = fs.readFileSync(primitivesLl, "utf8")
            const bare = ir.replace(/call (i\d+) asm "", "[^"]*"\(i\d+ ([^)]*)\)[^\n]*/g, "add $1 $2, 0")
            for (const target of readTargets.filter(
              (t) => /^x86/.test(t.triple) && targeted.get(ctTargetName(t)) === null
            )) {
              const spec = ctSpecs(fs.readFileSync(path.join(casesDir, "ct_asm_primitives.ts"), "utf8")).find(
                (sp) => sp.name === "pickU32"
              )
              const branchesOf = (module) => {
                const weighted = weightedAsm(module, target)
                const bodies = weighted.sides.map(
                  (side) => functionBody(side, "pickU32", target, { labels: false }) ?? []
                )
                return bodies.length === 0 || bodies.some((body) => body.length === 0)
                  ? { found: [], text: weighted.why }
                  : {
                      found: bodies.map((body) => ctViolations(body, spec, target).length),
                      text: bodies.map((body) => body.join("\n")).join("\n--- and the other way\n"),
                    }
              }
              const withBarrier = branchesOf(ir)
              const without = branchesOf(bare)
              check(
                `ct_asm: a weighted select branches in pickU32 on ${ctTargetName(target)} without the barrier, and not with it`,
                withBarrier.found.length > 0 &&
                  withBarrier.found.every((n) => n === 0) &&
                  without.found.length > 0 &&
                  without.found.every((n) => n > 0),
                `--- with the barrier\n${withBarrier.text}\n--- without\n${without.text}`
              )
            }
          }
          // wasm32 is not read for branches (the engine compiles the module again, so this
          // `.s` is not what runs), but the rule says the builtins compile there with the
          // same barrier, and that sentence needs something that could fail.
          // It stays a counted skip without the target, unlike the two read above.
          const wasm = clangAsm(primitivesLl, "wasm32-unknown-wasi")
          if (noTarget(wasm)) {
            skip(`ct_asm: wasm32: clang cannot target wasm32-unknown-wasi (${wasm.stderr.trim()})`)
          } else {
            check(
              "ct_asm: the constant-time fixtures compile for wasm32, barrier and all",
              wasm.status === 0 && /^pickU32:/m.test(wasm.stdout) && /#APP/.test(wasm.stdout),
              wasm.stderr
            )
          }
        }

        // The model's own corners, on hand-written assembly: each of these hides a secret
        // from a model that is one rule short — flags a `not` leaves alone, a bit-set that
        // writes its operand, a byte write that keeps the upper bits, a spill reloaded after
        // the stack pointer moved, a tail call — and each must still be refused. Beside
        // them, a jump that must not be over-read: a size-suffixed `jmpq` is a jump, never
        // a conditional branch.
        const [x86, arm] = CT_TARGETS
        const corners = [
          [
            x86,
            "a,b",
            "load",
            ["cmpl %esi, %edi", "notl %ecx", "sbbl %eax, %eax", "movl (%rdx,%rax,4), %eax"],
          ],
          [x86, "b", "load", ["btsl %esi, %eax", "movl (%rdi,%rax,4), %ecx"]],
          [x86, "b", "load", ["movl %esi, %ecx", "movb $0, %cl", "movl (%rdi,%rcx,4), %eax"]],
          [
            x86,
            "b",
            "load",
            ["pushq %rsi", "subq $8, %rsp", "movq 8(%rsp), %rax", "movl (%rdi,%rax,4), %eax"],
          ],
          [x86, "a", "call", ["jmp helper"]],
          // A size-suffixed jump is still a jump: out of the function it is a call,
          // and to a local label it is nothing at all, never a conditional branch.
          [x86, "a", "call", ["jmpq *%rax"]],
          [x86, "a", null, ["jmpq .LBB0_2"]],
          [arm, "a,b", "load", ["cmp w0, w1", "mls w8, w9, w10, w11", "csetm x2, eq", "ldr w3, [x4, x2]"]],
          [
            arm,
            "a",
            "load",
            ["str w0, [sp, #8]", "stp x29, x30, [sp, #-16]!", "ldr w5, [sp, #24]", "ldr w6, [x4, x5]"],
          ],
          [arm, "a", "call", ["b helper"]],
        ]
        // A `null` kind is a shape that must come through with no violation at all.
        const missed = corners.filter(([target, secret, kind, body]) => {
          const [spec] = ctSpecs(
            `// ct-check: f secret=${secret}\nexport const f = (a: u32, b: u32): u32 => a\n`
          )
          const found = ctViolations(body, spec, target)
          return kind === null ? found.length > 0 : !found.some((v) => v.kind === kind)
        })
        check(
          `ct_asm: tests/ct-asm.js reads ${corners.length} hand-written snippets at the corners of its model as it should`,
          missed.length === 0,
          missed
            .map(
              ([target, , kind, body]) =>
                `${target.name}, expected ${kind ?? "no violation"}:\n  ${body.join("\n  ")}`
            )
            .join("\n")
        )

        // The fixtures themselves: every `ct-check` reads exactly (a function the source
        // declares, each secret a parameter in a register), and the set still holds a
        // positive case for each builtin and width and one refusal of each kind, so
        // deleting a fixture cannot quietly narrow the check.
        const unreadable = all.flatMap((spec) =>
          spec.problems.map((p) => `${spec.fixture}: ${spec.name}: ${p}`)
        )
        const names = new Set(all.map((spec) => spec.name))
        const wanted = ["selectU32", "selectU64", "eqU32", "eqU64", "macEqual"].filter((n) => !names.has(n))
        const expects = new Set(all.map((spec) => spec.expect))
        check(
          `ct_asm: the fixtures name ${all.length} functions, covering both builtins, both widths, the MAC compare, and a refusal of each kind`,
          unreadable.length === 0 && wanted.length === 0 && expects.has("branch") && expects.has("load"),
          [
            ...unreadable,
            wanted.length > 0 ? `no ct-check for ${wanted.join(", ")}` : "",
            expects.has("branch") ? "" : "no fixture expects a branch",
            expects.has("load") ? "" : "no fixture expects a secret-indexed load",
          ]
            .filter((line) => line.length > 0)
            .join("\n")
        )

        // ct_asm_p256's `p256Divsteps30` is the module's thirty-step loop written out, as a
        // rolled loop is a back-edge the reading refuses. Each of its blocks must be the
        // module's loop body, line for line, or the check reads a function the signer no
        // longer runs. (The matrix updates are written out at literal indices, so their
        // text differs; the fixture's `.out` holds them to the module's inverses.)
        const moduleSource = fs.readFileSync(path.join(root, "std", "crypto", "p256.ts"), "utf8")
        const fixtureSource = fs.readFileSync(path.join(casesDir, "ct_asm_p256.ts"), "utf8")
        const loopBody = moduleSource.match(
          /\nconst p256Divsteps30 = [^\n]*\n[\s\S]*?\n {2}for \(let i: i32 = 0; i < 30; i\+\+\) \{\n([\s\S]*?)\n {2}\}\n/
        )?.[1]
        const unrolled =
          fixtureSource.match(/\nexport const p256Divsteps30 = [^\n]*\n([\s\S]*?)\n\}\n/)?.[1] ?? ""
        const blocks = [...unrolled.matchAll(/\n {2}\{\n([\s\S]*?)\n {2}\}(?=\n)/g)].map((m) => m[1])
        const stray = blocks.filter((b) => b !== loopBody)
        check(
          "ct_asm: ct_asm_p256's p256Divsteps30 is thirty copies of std/crypto/p256.ts's divstep loop body",
          loopBody !== undefined && blocks.length === 30 && stray.length === 0,
          loopBody === undefined
            ? "no `for (let i: i32 = 0; i < 30; i++)` loop in std/crypto/p256.ts's p256Divsteps30"
            : `${blocks.length} blocks, ${stray.length} unlike the module's loop body:\n${stray[0] ?? ""}\n--- module:\n${loopBody}`
        )

        // ct_asm_chacha20poly1305's loop and 64-bit-limb copies are the module's text with a `ct`
        // prefix and an `export`, so a module edit the copy misses fails here, not
        // silently. `ctPoly1305AbsorbWhole` is the head of poly1305Absorb up to the
        // end of its whole-blocks loop; the padded tail stays discipline.
        const chachaSource = fs.readFileSync(path.join(root, "std", "crypto", "chacha20poly1305.ts"), "utf8")
        const chachaFixture = fs
          .readFileSync(path.join(casesDir, "ct_asm_chacha20poly1305.ts"), "utf8")
          .replace(/\bct(Chacha20|Poly1305)/g, (_m, word) => word.toLowerCase())
          .replace(/\bCT_POLY1305_/g, "POLY1305_")
          .replace(/\nexport const /g, "\nconst ")
        const bodyOf = (source, name) =>
          source.match(
            new RegExp(`\\nconst ${name} = (?:[^\\n]*\\{\\n[\\s\\S]*?\\n\\}\\n|[^\\n]*[^{\\n]\\n)`)
          )?.[0]
        const drifted = []
        for (const name of [
          "chacha20Rotl",
          "chacha20Core",
          "chacha20XorInto",
          "poly1305Clamp64",
          "poly1305Blocks64",
          "poly1305Finish64",
          "poly1305Blocks26",
          "poly1305Blocks",
        ]) {
          const copy = bodyOf(chachaFixture, name)
          if (copy === undefined || copy !== bodyOf(chachaSource, name)) {
            drifted.push(name)
          }
        }
        const absorbHead = bodyOf(chachaFixture, "poly1305AbsorbWhole")
          ?.replace("poly1305AbsorbWhole", "poly1305Absorb")
          .replace(", len: i32): void", ", len: i32, zeroPad: boolean): void")
          .replace(/\}\n$/, "")
        if (absorbHead === undefined || !bodyOf(chachaSource, "poly1305Absorb")?.startsWith(absorbHead)) {
          drifted.push("poly1305Absorb's whole-blocks loop")
        }
        if (!chachaSource.includes("\nconst POLY1305_HIGH_BIT: i32 = 0x1000000\n")) {
          drifted.push("POLY1305_HIGH_BIT")
        }
        check(
          "ct_asm: ct_asm_chacha20poly1305's loop copies match std/crypto/chacha20poly1305.ts",
          drifted.length === 0,
          `differs from the module: ${drifted.join(", ")}`
        )

        // ct_asm_aes's loop copies keep the module's names, so only `export` differs.
        const aesSource = fs.readFileSync(path.join(root, "std", "crypto", "aes.ts"), "utf8")
        const aesFixture = fs
          .readFileSync(path.join(casesDir, "ct_asm_aes.ts"), "utf8")
          .replace(/\nexport const /g, "\nconst ")
        const aesDrifted = [
          "aesBytes",
          "aesSwapBits",
          "aesTranspose",
          "aesPack",
          "aesUnpack",
          "aesEncryptBatch",
          "aesSubWord",
          "gcmHashKeySet",
        ].filter((name) => {
          const copy = bodyOf(aesFixture, name)
          return copy === undefined || copy !== bodyOf(aesSource, name)
        })
        check(
          "ct_asm: ct_asm_aes's loop copies match std/crypto/aes.ts",
          aesDrifted.length === 0,
          `differs from the module: ${aesDrifted.join(", ")}`
        )

        // ct_asm_rsa's copies keep the module's names and text, so only `export`
        // differs. `rsaSignWindowStep` puts its parameters on lines of their own,
        // so a copy runs to the first `}` at the start of a line, the function's
        // own close, as `bodyOf` does for its block form; a blank line inside a
        // body is compared, not a stop. The fixture's `rsaSignMontMulAt` and
        // `rsaSignWindowStepAt` are its own stand-ins (a fixed odd `n0inv`, 64
        // limbs) and are not compared with `rsaSignPrivateOp`'s call sites, which
        // pass the key's `n0inv` and `count`: the check covers the copied bodies.
        const rsaBody = (source, name) =>
          source.match(new RegExp(`\\nconst ${name} = [\\s\\S]*?\\n\\}\\n`))?.[0]
        const rsaSource = fs.readFileSync(path.join(root, "std", "crypto", "rsa-sign.ts"), "utf8")
        const rsaFixture = fs
          .readFileSync(path.join(casesDir, "ct_asm_rsa.ts"), "utf8")
          .replace(/\nexport const /g, "\nconst ")
        const rsaDrifted = [
          "rsaSignReduce",
          "montInverse64",
          "columnCarry",
          "montMul64",
          "montSqr64",
          "rsaSignMontMul",
          "montSqr",
          "rsaSignWindowStep",
          "rsaSignModAdd",
          "rsaSignModSub",
          "rsaSignLess",
          "rsaSignMul",
        ].filter((name) => {
          const copy = rsaBody(rsaFixture, name)
          return copy === undefined || copy !== rsaBody(rsaSource, name)
        })
        check(
          "ct_asm: ct_asm_rsa's copies match std/crypto/rsa-sign.ts",
          rsaDrifted.length === 0,
          `differs from the module: ${rsaDrifted.join(", ")}`
        )

        // ct_asm_x25519's copies are std/crypto/x25519.ts put through the rewrites
        // the fixture's header names: the module's names mapped to the fixture's,
        // the short-array early returns, comments and blank lines dropped, and
        // each `a[i]` written through `nish:unsafe`. `ladderStep` and `ladderLoop`
        // put their parameters on lines of their own, which `bodyOf`'s one-line
        // form would stop at, so a line ending in `(` opens a block here.
        const x25519Body = (source, name) =>
          source.match(new RegExp(`\\nconst ${name} = (?:[^\\n]*[^{(\\n]\\n|[\\s\\S]*?\\n\\}\\n)`))?.[0]
        const x25519Module = fs
          .readFileSync(path.join(root, "std", "crypto", "x25519.ts"), "utf8")
          .replace(/\nexport const /g, "\nconst ")
          .replace(/\bf25519Swap\b/g, "condSwap")
          .replace(/\bx25519Ladder(Step|Loop)\b/g, (_m, word) => `ladder${word}`)
          .replace(/\bf25519(\w)/g, (_m, c) => `field${c}`)
          .replace(/\bX25519_A24\b/g, "toI64(121665)")
          .replace(/\bfieldZero\(\)/g, "new Array<i64>(10)")
        const x25519Fixture = fs
          .readFileSync(path.join(casesDir, "ct_asm_x25519.ts"), "utf8")
          .replace(/\nexport const /g, "\nconst ")
        const x25519Drifted = [
          "fieldAdd64",
          "fieldSub64",
          "fieldMul64",
          "fieldWidth",
          "fieldLimbMask",
          "fieldCopy",
          "fieldCarryChain",
          "fieldCarry",
          "fieldAdd",
          "fieldSub",
          "fieldMulRow",
          "fieldMul",
          "fieldSquare",
          "fieldSquareTimes",
          "fieldMulA24",
          "fieldPow250",
          "fieldInvert",
          "condSwap",
          "fieldDecode",
          "fieldDecodeInto",
          "fieldEncode",
          "fieldEncodeInto",
          "ladderStep",
          "ladderLoop",
          "fieldFold51",
          "fieldMul51",
          "fieldSquare51",
          "fieldSquareTimes51",
          "fieldMulSmall51",
          "fieldAdd51",
          "fieldSub51",
          "fieldSwap51",
          "fieldLoad64",
          "fieldDecode51",
          "fieldStore64",
          "fieldEncode51",
          "fieldInvert51",
          "fieldLadderStep51",
          "fieldLadderLoop51",
        ].filter((name) => {
          const copy = x25519Body(x25519Fixture, name)
          const want = x25519Body(x25519Module, name)
            ?.replace(/\n {2}if \(toI32\([^\n]*\.length\) < \d+[^\n]*\{\n {4}return[^\n]*\n {2}\}/g, "")
            .replace(/\n\s*\/\/[^\n]*/g, "")
            .replace(/ \/\/ [^\n]*/g, "")
            .replace(/\n\s*(?=\n)/g, "")
            .replace(/^(\s*)(\w+)\[([^\]\n]+)\] = ([^\n]*)$/gm, "$1uncheckedSet($2, $3, $4);")
            .replace(/\b(\w+)\[([^[\]\n]+)\]/g, "uncheckedGet($1, $2)")
          return copy === undefined || want === undefined || copy !== want
        })
        check(
          "ct_asm: ct_asm_x25519's copies match std/crypto/x25519.ts",
          x25519Drifted.length === 0,
          `differs from the module: ${x25519Drifted.join(", ")}`
        )

        // The five-limb field writes into arrays its caller hands it, and the
        // ladder's are allocated once, before the loop: an allocation in any of
        // these would run up to 2,550 times a scalar multiplication. Read from
        // the module's own IR, before LLVM could hide one.
        {
          const dir = path.join(buildDir, "x25519-alloc")
          fs.rmSync(dir, { recursive: true, force: true })
          const built = spawnNish(
            [
              path.join(linkDir, "crypto_x25519", "plain.ts"),
              "-o",
              `${dir}${path.sep}`,
              "--target",
              "x86_64-unknown-linux-gnu",
            ],
            { cwd: root, encoding: "utf8" }
          )
          const ll = path.join(dir, "x25519.ll")
          const text = built.status === 0 && fs.existsSync(ll) ? fs.readFileSync(ll, "utf8") : ""
          const allocates = /@nish_(?:alloc|arena|array)\w*/
          const irBody = (name) =>
            text.match(new RegExp(`\\ndefine [^\\n]*@nish\\.${name}\\([\\s\\S]*?\\n\\}\\n`))?.[0]
          // Every five-limb function but the ladder itself, which allocates and is the control.
          const loop = [...text.matchAll(/\ndefine [^\n]*@nish\.(f25519(?:\w*51|Load64|Store64))\(/g)]
            .map((match) => match[1])
            .filter((name) => name !== "f25519Ladder51")
          const wrong = loop.filter((name) => allocates.test(irBody(name) ?? "@nish_alloc: no such function"))
          check(
            "ct_asm: no function of x25519's five-limb ladder loop allocates",
            loop.includes("f25519LadderLoop51") &&
              loop.includes("f25519Mul51") &&
              loop.includes("f25519Load64") &&
              loop.includes("f25519Store64") &&
              wrong.length === 0 &&
              allocates.test(irBody("f25519Ladder51") ?? ""),
            built.status === 0 ? `allocates: ${wrong.join(", ")}; read: ${loop.join(", ")}` : shown(built)
          )
        }

        // ct_asm_p256's fiat functions are the module's put through the same
        // rewrite: the length guard dropped and each `a[i]` written through
        // `nish:unsafe`. `mulHigh` is in that text, so a copy that goes back to a
        // high product of its own fails here. `p256FiatSelectznz` (a loop there,
        // unrolled in the module), the point operations, the table reads and the
        // safegcd updates are a different shape and are not in the list. Three of
        // these arrows put their body on the line after the `=>`, where
        // `x25519Body` would stop at the signature, so `p256Body` reads on.
        const p256Body = (source, name) =>
          source.match(new RegExp(`\\nconst ${name} = [^\\n]*=>\\n(?: [^\\n]*\\n)+`))?.[0] ??
          x25519Body(source, name)
        const p256Module = moduleSource.replace(/\nexport const /g, "\nconst ")
        const p256Fixture = fixtureSource.replace(/\nexport const /g, "\nconst ")
        const p256Drifted = [
          "p256FiatAddcarryxU32",
          "p256FiatSubborrowxU32",
          "p256FiatMulxU32",
          "p256FiatCmovznzU32",
          "p256FiatWord64",
          "p256FiatAddcarryxU64",
          "p256FiatAddcarryxU64Out2",
          "p256FiatSubborrowxU64",
          "p256FiatSubborrowxU64Out2",
          "p256FiatCmovznzU64",
          "p256FiatMul",
          "p256FiatSquare",
          "p256FiatAdd",
          "p256FiatSub",
          "p256FiatScalarMul",
          "p256FiatScalarAdd",
        ].filter((name) => {
          const copy = p256Body(p256Fixture, name)
          const want = p256Body(p256Module, name)
            ?.replace(/\n {2}if \(toI32\([^\n]*\.length\) < \d+[^\n]*\{\n {4}return[^\n]*\n {2}\}/g, "")
            .replace(/^(\s*)(\w+)\[([^\]\n]+)\] = ([^\n]*)$/gm, "$1uncheckedSet($2, $3, $4);")
            .replace(/\b(\w+)\[([^[\]\n]+)\]/g, "uncheckedGet($1, $2)")
          return copy === undefined || want === undefined || copy !== want
        })
        check(
          "ct_asm: ct_asm_p256's fiat copies match std/crypto/p256.ts",
          p256Drifted.length === 0,
          `differs from the module: ${p256Drifted.join(", ")}`
        )

        // ct_asm_mlkem's copies keep std/crypto/mlkem.ts's names, text and
        // comments, so only `export` differs. A one-line arrow function is its
        // own line; a block runs to the first `}` at the start of a line, as for
        // ct_asm_x25519. `mlkemSelectKeyBranching` is the fixture's seeded
        // branching compare and has no twin in the module.
        const mlkemSource = fs
          .readFileSync(path.join(root, "std", "crypto", "mlkem.ts"), "utf8")
          .replace(/\nexport const /g, "\nconst ")
        const mlkemFixture = fs
          .readFileSync(path.join(casesDir, "ct_asm_mlkem.ts"), "utf8")
          .replace(/\nexport const /g, "\nconst ")
        const mlkemDrifted = [
          "mlkemCsub",
          "mlkemReduce",
          "mlkemMul",
          "mlkemAdd",
          "mlkemSub",
          "mlkemCompress",
          "mlkemDecompress",
          "mlkemEncode",
          "mlkemDecode",
          "addMessage",
          "mlkemSelectKey",
        ].filter((name) => {
          const copy = x25519Body(mlkemFixture, name)
          return copy === undefined || copy !== x25519Body(mlkemSource, name)
        })
        check(
          "ct_asm: ct_asm_mlkem's copies match std/crypto/mlkem.ts",
          mlkemDrifted.length === 0,
          `differs from the module: ${mlkemDrifted.join(", ")}`
        )

        // ct_asm_tls_record's scan is std/net/tls/record.ts's, `export` aside.
        const tlsScanOf = (file) =>
          x25519Body(
            fs.readFileSync(path.join(root, file), "utf8").replace(/\nexport const /g, "\nconst "),
            "innerEnd"
          )
        const tlsScan = tlsScanOf("tests/cases/ct_asm_tls_record.ts")
        check(
          "ct_asm: ct_asm_tls_record's innerEnd matches std/net/tls/record.ts",
          tlsScan !== undefined && tlsScan === tlsScanOf("std/net/tls/record.ts"),
          "differs from the module"
        )

        // ct_asm_bcrypt's maps are the module's, comments aside, and so is the range
        // mask of ct_asm_k1_base64url's. bcrypt's step of the key
        // schedule and ct_asm_ed25519's loops are cut out of longer functions, so what
        // is compared there is each line that makes or uses a mask, with the module's
        // indices put through `nish:unsafe` as the copies' are. The blend reads each
        // limb once in the copy and twice in the module, so its line is named for each,
        // and its mask may be read by that line's `hidden` alone.
        const unexported = (file) =>
          fs
            .readFileSync(path.join(root, file), "utf8")
            .replace(/\nexport const /g, "\nconst ")
            .replace(/\n *\/\/[^\n]*/g, "")
        const bcryptModule = unexported("std/crypto/bcrypt.ts")
        const bcryptFixture = unexported("tests/cases/ct_asm_bcrypt.ts")
        const ed25519Module = unexported("std/crypto/ed25519.ts")
          .replace(/^(\s*)(\w+)\[([^\]\n]+)\] = ([^\n]*)$/gm, "$1uncheckedSet($2, $3, $4);")
          .replace(/\b(\w+)\[([^[\]\n]+)\]/g, "uncheckedGet($1, $2)")
        const ed25519Fixture = unexported("tests/cases/ct_asm_ed25519.ts")
        const maskDrifted = [
          ...["bcryptRangeMask", "bcryptCharOf", "bcryptSextetOf"].filter((name) => {
            const copy = x25519Body(bcryptFixture, name)
            return copy === undefined || copy !== x25519Body(bcryptModule, name)
          }),
          ...["base64urlRangeMask"].filter((name) => {
            const copy = x25519Body(unexported("tests/cases/ct_asm_k1_base64url.ts"), name)
            return copy === undefined || copy !== x25519Body(unexported("std/crypto/base64url.ts"), name)
          }),
          ...[
            ["toI32(ctSelect(ctEq(toU32(c), 0), 0, toU32(q + 1)))", bcryptFixture, bcryptModule],
            ...[
              "  const hidden: i64 = toI64(ctSelect(toU64(mask), 0xffffffffffffffff, 0))\n",
              "    const keep: u64 = borrow - toU64(1)\n",
              "uncheckedSet(acc, j, ctSelect(keep, uncheckedGet(diff, j), uncheckedGet(acc, j)));\n",
              "borrow = v >> toU64(63)\n",
            ].map((line) => [line, ed25519Fixture, ed25519Module]),
          ]
            .filter(([line, copy, module]) => !copy.includes(line) || !module.includes(line))
            .map(([line]) => line.trim()),
          ...[
            [ed25519Fixture, "kept ^ (hidden & (kept ^ uncheckedGet(src, j)))"],
            [
              ed25519Module,
              "uncheckedGet(dst, j) ^ (hidden & (uncheckedGet(dst, j) ^ uncheckedGet(src, k)))",
            ],
          ].flatMap(([source, blended]) => {
            const body = x25519Body(source, "ed25519Blend") ?? ""
            const stores = body.match(/uncheckedSet\([^\n]*/g) ?? []
            return stores.length === 1 &&
              stores[0] === `uncheckedSet(dst, j, ${blended});` &&
              // The parameter, and the `hidden` line above.
              body.match(/\bmask\b/g)?.length === 2
              ? []
              : [`ed25519Blend: ${stores.join(" ")}`]
          }),
        ]
        check(
          "ct_asm: ct_asm_bcrypt's, ct_asm_ed25519's and ct_asm_k1_base64url's masks match std/crypto/bcrypt.ts, ed25519.ts and base64url.ts",
          maskDrifted.length === 0,
          `differs from the module: ${maskDrifted.join("\n")}`
        )

        // ct_asm_mlkem_sha3's copies of std/crypto/sha3.ts, read the same way;
        // `sha3XorBlockBranching` is its seeded branching absorb.
        const sha3Source = fs.readFileSync(path.join(root, "std", "crypto", "sha3.ts"), "utf8")
        const sha3Fixture = fs
          .readFileSync(path.join(casesDir, "ct_asm_mlkem_sha3.ts"), "utf8")
          .replace(/\nexport const /g, "\nconst ")
        const sha3Drifted = ["sha3RoundConstant", "sha3Permute", "sha3XorBlock"].filter((name) => {
          const copy = x25519Body(sha3Fixture, name)
          return copy === undefined || copy !== x25519Body(sha3Source, name)
        })
        check(
          "ct_asm: ct_asm_mlkem_sha3's copies match std/crypto/sha3.ts",
          sha3Drifted.length === 0,
          `differs from the module: ${sha3Drifted.join(", ")}`
        )

        // tests/ct-timing.js's class 0. The harness runs with the fewest samples it
        // takes and its exit status is not read: the readings are the weekly job's,
        // and what is checked is the driver it writes and the filler that driver calls.
        const preparesOf = (fixture, ...flags) => {
          const driver = path.join(root, "build", "ct-timing", `${fixture}.c`)
          fs.rmSync(driver, { force: true })
          const run = spawnSync(
            process.execPath,
            [
              path.join(root, "tests", "ct-timing.js"),
              ...["--nish", NISH, "--samples", "1000", "--seed", "1", "--no-aa", ...flags, fixture],
            ],
            { cwd: root, encoding: "utf8", timeout: 300000 }
          )
          if (!fs.existsSync(driver)) {
            return { problem: `${fixture}: no driver written:\n${run.stderr}\n`, functions: [] }
          }
          const text = fs.readFileSync(driver, "utf8")
          const functions = text
            .split("_prepare(int c) {\n")
            .slice(1)
            .map((part) => ({
              called: part.match(/_call\(void\) \{ (?:sink = )?(?:\(\w+\))*(\w+)\(/)?.[1] ?? "?",
              words: [...part.matchAll(/^ {2}ct_fill\(.*, c, (\w+)\);$/gm)].map((m) => m[1]),
              publics: [...part.matchAll(/^ {2}ct_fill\(.*, 0, (\w+)\);$/gm)].map((m) => m[1]),
              narrowed: [...part.matchAll(/^ {2}f\d+_s(\d+) (&= \d+|= 0 - \(.*\));$/gm)].map(
                (m) => `${m[1]} ${m[2].replace(/\(.*\)/, "bit 0")}`
              ),
              index: part.match(/static void f(\d+)_call/)?.[1],
            }))
            .map((f) => ({
              ...f,
              length: text.match(new RegExp(`ct_array f${f.index}_a\\d+ = \\{ (\\d+),`))?.[1],
            }))
          return { problem: "", functions }
        }
        const zeroStops = [
          "aesPackToZeroByte",
          "ctChacha20XorIntoToZero",
          "innerEndBranching",
          "ct_first_nonzero",
          "ct_work_if",
        ]
        const halfRuns = [
          "ct_asm_aes",
          "ct_asm_chacha20poly1305",
          "ct_asm_x25519",
          "ct_asm_mlkem_sha3",
          "ct_asm_tls_record",
        ].map((fixture) => preparesOf(fixture))
        const zeroRun = preparesOf("ct_asm_aes", "--fixed-class", "zero")
        const timedFunctions = halfRuns.flatMap((run) => run.functions)
        const wordsOf = (functions) => functions.flatMap((f) => f.words)
        const isZeroStop = (f) => zeroStops.includes(f.called)
        const halfWords = wordsOf(timedFunctions.filter((f) => !isZeroStop(f)))
        const fixedWord = halfWords[0] ?? "0"
        const wordBytes = [
          ...Buffer.from(BigInt(fixedWord.replace(/u$/, "")).toString(16).padStart(16, "0"), "hex"),
        ]
        const weightOf = (byte) => byte.toString(2).replaceAll("0", "").length
        const drivers = `${[...halfRuns, zeroRun].map((run) => run.problem).join("")}\n${timedFunctions
          .map((f) => `${f.called}: ${f.words.join(" ")}; public ${f.publics.join(" ")}`)
          .join("\n")}\n--fixed-class zero: ${wordsOf(zeroRun.functions).join(" ")}`
        check(
          "ct_asm: tests/ct-timing.js fixes class 0 to one word with four bits set in every byte, and to zero under --fixed-class zero",
          halfRuns.every((run) => wordsOf(run.functions.filter((f) => !isZeroStop(f))).length > 0) &&
            halfWords.every((word) => word === fixedWord) &&
            wordBytes.every((byte) => weightOf(byte) === 4) &&
            wordsOf(zeroRun.functions).length === wordsOf(halfRuns[0].functions).length &&
            wordsOf(zeroRun.functions).every((word) => word === "0"),
          drivers
        )
        check(
          "ct_asm: tests/ct-timing.js keeps class 0 zero for the three controls that stop at a zero and for a domain's own controls",
          zeroStops.every((name) => timedFunctions.some((f) => f.called === name && f.words.length > 0)) &&
            wordsOf(timedFunctions.filter(isZeroStop)).every((word) => word === "0"),
          drivers
        )
        check(
          "ct_asm: tests/ct-timing.js times innerEnd over the whole of its array",
          timedFunctions.some((f) => f.called === "innerEnd" && f.publics.includes(f.length)),
          drivers
        )
        check(
          "ct_asm: tests/ct-timing.js times sha3XorBlock and its branching control at SHA3-256's rate",
          ["sha3XorBlock", "sha3XorBlockBranching"].every((name) =>
            timedFunctions.some((f) => f.called === name && f.publics.includes("136"))
          ),
          drivers
        )

        // A secret that picks a path (a digit, a flag, a mask) has to be one its
        // callers can pass, in both classes: as a plain word it picks nothing, or the
        // same thing, in both. And an array has to be as long as the path reads.
        const pathSecrets = [
          ["ct_asm_k1_base64url", "base64urlSextetOf", "0 &= 127", undefined],
          ["ct_asm_mac", "tableLookup", "1 &= 7", "256"],
          ["ct_asm_p256", "p256FiatCmovznzU32", "0 &= 1", undefined],
          ["ct_asm_p256", "p256FiatCmovznzU64", "0 &= 1", undefined],
          ["ct_asm_p256", "p256TableMove", "3 &= 1", "256"],
          ["ct_asm_p256", "p256TableSelect", "4 &= 15", "384"],
          ["ct_asm_p256", "p256WindowStep", "4 &= 15", "384"],
          ["ct_asm_p256", "p256BaseMove", "4 = 0 - bit 0", "256"],
          ["ct_asm_p256", "p256BaseSelect", "4 &= 63", "512"],
          ["ct_asm_p256", "p256BaseStep", "", "512"],
          ["ct_asm_primitives", "selectU32", "0 = 0 - bit 0", undefined],
          ["ct_asm_primitives", "selectU64", "0 = 0 - bit 0", undefined],
          ["ct_asm_rsa", "rsaSignWindowStepAt", "3 &= 15", "1024"],
        ]
        const pathRuns = new Map(
          [...new Set(pathSecrets.map(([fixture]) => fixture))].map((fixture) => [
            fixture,
            preparesOf(fixture),
          ])
        )
        const unnarrowed = pathSecrets.flatMap(([fixture, name, narrowed, length]) => {
          const f = pathRuns.get(fixture).functions.find((timed) => timed.called === name)
          return f !== undefined && f.narrowed.join(", ") === narrowed && f.length === length
            ? []
            : [
                `${name}: ${f === undefined ? "not timed" : `argument ${f.narrowed.join(", ")}; arrays of ${f.length}`}`,
              ]
        })
        check(
          "ct_asm: tests/ct-timing.js gives a digit, a flag and a mask only values their callers pass, and arrays as long as they index",
          unnarrowed.length === 0,
          `${[...pathRuns.values()].map((run) => run.problem).join("")}${unnarrowed.join("\n")}`
        )

        // The filler: class 0 is the word it is given, repeated, whatever the length;
        // class 1 is not; and both take the same draws, so the next secret is the same.
        const fillC = path.join(workDir, "ct-fill.c")
        const fillExe = path.join(workDir, "ct-fill")
        fs.writeFileSync(
          fillC,
          [
            "#define main dudect_main",
            `#include "${path.join(root, "tests", "ct-timing", "dudect.c")}"`,
            "#undef main",
            "const ct_function ct_functions[] = { { 0, 0, 0 } };",
            "const int ct_function_count = 0;",
            "int main(void) {",
            "  unsigned char fixed[13], random[13];",
            "  uint64_t start = ct_state, word = 0x0123456789abcdefu;",
            "  ct_fill(fixed, sizeof fixed, 0, word);",
            "  uint64_t after = ct_state;",
            "  ct_state = start;",
            "  ct_fill(random, sizeof random, 1, word);",
            "  if (memcmp(fixed, &word, 8) != 0 || memcmp(fixed + 8, &word, 5) != 0) return 11;",
            "  if (memcmp(random, fixed, sizeof fixed) == 0) return 12;",
            "  if (ct_state != after || after == start) return 13;",
            "  return 0;",
            "}",
            "",
          ].join("\n")
        )
        const fillBuilt = spawnSync("clang", ["-O2", fillC, "-lm", "-o", fillExe], {
          encoding: "utf8",
          timeout: 60000,
        })
        const fillRun = spawnSync(fillExe, [], { encoding: "utf8", timeout: 60000 })
        check(
          "ct_asm: tests/ct-timing/dudect.c fills class 0 with the fixed word it is given, and draws the same for both classes",
          fillBuilt.status === 0 && fillRun.status === 0,
          `clang exit ${fillBuilt.status}: ${fillBuilt.stderr}\nexit ${fillRun.status} (11 the fixed word, 12 the random class, 13 the draws)`
        )
      }
    }

    // The shipped std/crypto under Valgrind with its secrets undefined
    // (tests/ct-memcheck.js). CI installs what it needs on both targets, so a tool
    // missing there is a failure: a skip would read as a pass nobody ran.
    if (!only || "ct_memcheck".includes(only)) {
      const missing = ctMemcheckMissing()
      const inCi = process.env.GITHUB_ACTIONS === "true" && process.platform === "linux"
      if (missing.length === 0) {
        runCtMemcheck({
          nish: NISH,
          workDir: path.join(buildDir, "ct-memcheck"),
          check,
          note: (line) => console.log(`  ${line}`),
        })
      } else if (inCi) {
        check("ct_memcheck: CI has the tools the check runs on", false, `not found: ${missing.join(", ")}`)
      } else {
        skip(`ct_memcheck: not found: ${missing.join(", ")}`)
      }
    }

    // ---- WP41: mulHigh ----------------------------------------------------------------
    // What the `mul_high_*` goldens cannot say. Their `.ll` is the IR; the promise
    // is about machine code: on x86-64 one `mul` and on AArch64 one `umulh`, with
    // no call, and on wasm32 no `__multi3` (the libcall an i128 multiply becomes
    // there). `mul_high_basic.out` is recomputed here with BigInt, so the golden
    // cannot drift from exact arithmetic, and the wasi build of the same program
    // must print it byte for byte. The TypeScript reading is held to the native
    // table and to its refusal of a number operand.
    if (selects("mul_high", "wasi")) {
      const workDir = path.join(buildDir, "mul-high")
      fs.rmSync(workDir, { recursive: true, force: true })
      fs.mkdirSync(workDir, { recursive: true })
      const basicOut = fs.readFileSync(path.join(casesDir, "mul_high_basic.out"), "utf8")

      // The program's own lines, recomputed: the edge pairs, then the fold of
      // 10^6 xorshift64 pairs from the seed `mul_high_basic.ts` starts from.
      const MASK = (1n << 64n) - 1n
      const edges = [
        [0n, 0n],
        [0n, MASK],
        [1n, 1n],
        [1n, MASK],
        [1n << 32n, 1n << 32n],
        [(1n << 32n) - 1n, (1n << 32n) - 1n],
        [(1n << 32n) + 1n, MASK],
        [1n << 63n, 2n],
        [MASK, 2n],
        [MASK, MASK],
        [(1n << 32n) - 1n, MASK],
        [MASK, (1n << 32n) - 1n],
        [(1n << 33n) - 1n, MASK],
        [MASK, (1n << 33n) - 1n],
        [(1n << 33n) - 1n, (1n << 33n) - 1n],
      ]
      let x = (20529n << 42n) | 1234567n
      const step = () => {
        x ^= (x << 13n) & MASK
        x ^= x >> 7n
        x ^= (x << 17n) & MASK
      }
      let fold = 0n
      for (let i = 0; i < 1000000; i++) {
        step()
        const a = x
        step()
        fold = (((fold << 1n) & MASK) | (fold >> 63n)) ^ ((a * x) >> 64n)
      }
      const exact = `${edges.map(([a, b]) => `${a} * ${b} -> ${(a * b) >> 64n}`).join("\n")}\npairs 1000000 wrong 0 fold ${fold}\n`
      check(
        "mul_high: mul_high_basic.out is the BigInt high product of every pair, the 10^6 seeded ones folded",
        basicOut === exact,
        `--- want\n${exact}--- got\n${basicOut}`
      )

      if (!HAS_CLANG) {
        skip("mul_high: no clang to compile mulHigh to x86-64, AArch64 and wasm32 machine code")
      } else {
        /** The IR `nish` writes for `name`'s case with `args`, or the failed spawn. */
        const ir = (name, args) => {
          const ll = path.join(workDir, `${name}.${args.length > 0 ? args[1] : "host"}.ll`)
          const r = spawnNish([path.join(casesDir, `${name}.ts`), "-o", ll, ...args], {
            cwd: root,
            encoding: "utf8",
          })
          return r.status === 0 ? { ll, text: fs.readFileSync(ll, "utf8") } : { error: shown(r) }
        }
        /** `clang -O2 -S` of `ll` for `triple`: the assembly, or "" with the reason in `error`. */
        const asmOf = (ll, triple) =>
          spawnSync("clang", ["-O2", "-S", "-Wno-override-module", `--target=${triple}`, ll, "-o", "-"], {
            encoding: "utf8",
            maxBuffer: 64 * 1024 * 1024,
          })
        /** The instruction lines of `symbol`'s body in `asm`, from its label to the next `.Lfunc_end`. */
        const body = (asm, symbol) => {
          const start = asm.search(new RegExp(`^_?${symbol}:`, "m"))
          if (start < 0) {
            return []
          }
          const end = asm.indexOf("func_end", start)
          return asm
            .slice(start, end < 0 ? undefined : end)
            .split("\n")
            .slice(1)
            .map((line) => line.trim())
            .filter(
              (line) =>
                line !== "" && !line.startsWith(".") && !line.startsWith("//") && !line.startsWith("#")
            )
        }
        const mnemonic = (line) => line.split(/\s+/)[0]

        const host = ir("mul_high_native", ["--target", "x86_64-unknown-linux-gnu"])
        const x86 = host.ll
          ? asmOf(host.ll, "x86_64-unknown-linux-gnu")
          : { status: 1, stdout: "", stderr: host.error }
        const x86Body = body(x86.stdout, "high")
        const x86Muls = x86Body.filter((line) => /^i?mul/.test(mnemonic(line)))
        check(
          "mul_high: on x86-64 `high` is one `mul` and no call",
          x86.status === 0 &&
            x86Muls.length === 1 &&
            !x86Body.some((line) => /^(call|jmp)/.test(mnemonic(line))),
          `${x86.stderr}\n${x86Body.join("\n")}`
        )

        const arm = ir("mul_high_aarch64", ["--target", "aarch64-unknown-linux-gnu"])
        const a64 = arm.ll
          ? asmOf(arm.ll, "aarch64-unknown-linux-gnu")
          : { status: 1, stdout: "", stderr: arm.error }
        const a64Body = body(a64.stdout, "high")
        check(
          "mul_high: on AArch64 `high` is one `umulh` and no call",
          a64.status === 0 &&
            a64Body.filter((line) => mnemonic(line) === "umulh").length === 1 &&
            !a64Body.some((line) => /^(bl|blr|b)$/.test(mnemonic(line))),
          `${a64.stderr}\n${a64Body.join("\n")}`
        )

        // The constant-time promise std/crypto/p256.ts leans on: both operands
        // secret, `high` has no branch, call or secret-addressed memory access on
        // either target (tests/ct-asm.js, the reader the ct_asm fixtures use).
        for (const [name, built, asm, target] of [
          ["mul_high_native", host, x86, CT_TARGETS[0]],
          ["mul_high_aarch64", arm, a64, CT_TARGETS[1]],
        ]) {
          const [spec] = ctSpecs(fs.readFileSync(path.join(casesDir, `${name}.ts`), "utf8"))
          const ctBody = asm.status === 0 ? functionBody(asm.stdout.split("\n"), "high", target) : null
          const found = ctBody === null || spec.problems.length > 0 ? [] : ctViolations(ctBody, spec, target)
          check(
            `mul_high: ${name}'s \`high\` on ${target.name} is constant time in both operands`,
            ctBody !== null && spec.problems.length === 0 && found.length === 0,
            ctBody === null
              ? `no symbol high in ${name}'s ${target.name} assembly${built.error ? `\n${built.error}` : ""}`
              : `${spec.problems.join("\n")}${found.map((v) => `${v.kind}: ${v.line}`).join("\n")}\n---\n${ctBody.join("\n")}`
          )
        }

        // The whole of `mul_high_basic` for wasm32, the loop of 10^6 included:
        // no i128 in the IR, and no `__multi3` once LLVM has optimised it.
        const wasmIr = ir("mul_high_basic", ["--target", "wasm32"])
        const wasmAsm = wasmIr.ll
          ? asmOf(wasmIr.ll, "wasm32-wasi")
          : { status: 1, stdout: "", stderr: wasmIr.error }
        check(
          "mul_high: for wasm32 mul_high_basic has no i128 in its IR and no __multi3 in its machine code",
          wasmAsm.status === 0 && !wasmIr.text.includes("i128") && !wasmAsm.stdout.includes("__multi3"),
          `${wasmAsm.stderr}${wasmIr.text?.includes("i128") ? "\nthe IR has an i128" : ""}${
            wasmAsm.stdout.includes("__multi3") ? "\nthe machine code calls __multi3" : ""
          }`
        )

        // The std modules that take their high products from `mulHigh`, as a
        // wasm32 build of a program that imports each one writes them: no i128
        // in a module's IR, and no `__multi3` in P-256's or X25519's machine code
        // or in the tokenizer's `jsonTokEiselLemire`, its one caller of `mulHigh`. The
        // rest of the tokenizer is not held to it: `integerScan`'s checked i64
        // multiply is an `smul.with.overflow.i64`, which wasm32 lowers to a
        // `__multi3` call, and has nothing to do with `mulHigh`.
        for (const [program, module, symbol] of [
          ["tests/link/crypto_p256/plain.ts", "p256", ""],
          ["tests/link/crypto_x25519/plain.ts", "x25519", ""],
          ["tests/link/json_enum_string/main.ts", "json-tokenizer", "nish.jsonTokEiselLemire"],
        ]) {
          const dir = path.join(workDir, `wasm32-${module}`)
          fs.rmSync(dir, { recursive: true, force: true })
          const built = spawnNish(
            [path.join(root, program), "-o", `${dir}${path.sep}`, "--target", "wasm32"],
            {
              cwd: root,
              encoding: "utf8",
            }
          )
          const ll = path.join(dir, `${module}.ll`)
          const text = built.status === 0 && fs.existsSync(ll) ? fs.readFileSync(ll, "utf8") : ""
          const asm = text === "" ? { status: 1, stdout: "", stderr: shown(built) } : asmOf(ll, "wasm32-wasi")
          const lines =
            symbol === "" ? asm.stdout.split("\n") : body(asm.stdout, symbol.replaceAll(".", "\\."))
          const calls = lines.some((line) => line.includes("__multi3"))
          const where = symbol === "" ? "its machine code" : `\`${symbol}\``
          check(
            `mul_high: for wasm32 std's ${module} module has no i128 in its IR and ${where} no __multi3`,
            asm.status === 0 && lines.length > 0 && !text.includes("i128") && !calls,
            `${asm.stderr}${text.includes("i128") ? "\nthe IR has an i128" : ""}${
              calls ? "\nthe machine code calls __multi3" : ""
            }${lines.length === 0 ? `\nno ${symbol} in the machine code` : ""}`
          )
          // X25519 keeps its ten-limb field where the wide multiply is not
          // native, so a wasm32 module does not carry the five-limb one.
          if (module === "x25519") {
            const linked = [...new Set(asm.stdout.match(/^nish\.f25519(?:\w*51|Load64|Store64):/gm) ?? [])]
            check(
              "mul_high: for wasm32 std's x25519 module leaves its five-limb field out of the machine code",
              asm.status === 0 && asm.stdout.includes("nish.x25519") && linked.length === 0,
              `${asm.stderr}\n${linked.join("\n")}`
            )
          }
        }
      }

      if (WASI_SYSROOT && has("wasm-ld")) {
        for (const [name, want] of [
          ["mul_high_basic", basicOut],
          ["mul_high_wasm32", "18446744073709551614 false\n"],
        ]) {
          const module = path.join(workDir, `${name}.wasm`)
          const built = spawnNish(
            [
              path.join(casesDir, `${name}.ts`),
              "-o",
              workDir + path.sep,
              "--link",
              module,
              "--profile",
              "wasi",
            ],
            { cwd: root, encoding: "utf8" }
          )
          const ran =
            built.status === 0
              ? spawnSync("node", ["--no-warnings", "examples/wasi-host.mjs", module], {
                  cwd: root,
                  encoding: "utf8",
                })
              : built
          check(
            `mul_high: the \`--profile wasi\` build of ${name} (sysroot ${WASI_SYSROOT}) prints ${JSON.stringify(want.split("\n")[0])}${name === "mul_high_basic" ? " and the rest of its .out" : ""}`,
            ran.status === 0 && ran.stdout === want,
            shown(ran)
          )
        }
      } else {
        skip(
          `skipped: mul_high: no WASI sysroot${has("wasm-ld") ? "" : " and no wasm-ld"} (set WASI_SYSROOT): the wasi builds of mul_high_basic and mul_high_wasm32 are not run`
        )
      }

      // The reading `runtime/nish.mjs` gives: BigInt in, BigInt out, the same
      // table; a number operand is the mix that throws; and false for the
      // question, since no JavaScript engine multiplies 64 bits natively here.
      const probe = [
        "const tryIt = (f) => { try { return String(f()); } catch (e) { return e.constructor.name; } };",
        "const M = (1n << 64n) - 1n;",
        "const lines = [];",
        `for (const [a, b] of ${JSON.stringify(edges.map(([a, b]) => [`${a}`, `${b}`]))})`,
        // biome-ignore lint/suspicious/noTemplateCurlyInString: JavaScript source for the probe; the template is its own
        "  lines.push(`${a} * ${b} -> ${mulHigh(BigInt(a), BigInt(b))}`);",
        "lines.push(tryIt(() => mulHigh(1, M)), tryIt(() => mulHigh(M, 2)), String(mulHighIsNative()));",
        "process.stdout.write(lines.join('\\n') + '\\n');",
      ].join("\n")
      const r = spawnSync("node", ["--import", path.join(root, "runtime", "nish.mjs"), "-e", probe], {
        cwd: root,
        encoding: "utf8",
      })
      const want = `${basicOut.split("\n").slice(0, edges.length).join("\n")}\nTypeError\nTypeError\nfalse\n`
      check(
        "mul_high: under runtime/nish.mjs mulHigh on BigInts prints mul_high_basic.out's edge lines, a number operand throws a TypeError, and mulHighIsNative() is false",
        r.status === 0 && r.stdout === want,
        `exit ${r.status}\n--- want\n${want}\n--- got\n${r.stdout}${r.stderr}`
      )
    }

    // ---- WP64 S4: `e!` emits nothing ----------------------------------------------------
    // The non-null assertion is accepted only where the checker already types the
    // read as never null (`checkProvedNonNull`), so it must change nothing about
    // the program: the case's IR is the IR of the same source with every `!` read
    // written without it, the module's name aside.
    {
      const dir = path.join(buildDir, "bang")
      fs.mkdirSync(dir, { recursive: true })
      const source = fs.readFileSync(path.join(casesDir, "obj_lit_field_default_bang.ts"), "utf8")
      const bare = source.replace(/([A-Za-z)])!(?!=)/g, "$1")
      const irOf = (name, text) => {
        const file = path.join(dir, `${name}.ts`)
        fs.writeFileSync(file, text)
        const out = path.join(dir, `${name}.ll`)
        const r = spawnNish([file, "-o", out], { cwd: root, encoding: "utf8" })
        return r.status === 0
          ? fs.readFileSync(out, "utf8").split("\n").slice(2).join("\n")
          : `${r.stdout}${r.stderr}`
      }
      const withBang = irOf("bang", source)
      const without = irOf("bare", bare)
      check(
        "obj_lit_field_default_bang: the `!` reads emit nothing, the IR is the same source's without them",
        bare !== source && withBang.includes("define") && withBang === without,
        `--- with !\n${withBang}\n--- without\n${without}`
      )
    }

    // ---- WP18: generics ---------------------------------------------------------------
    // The acceptance test of the whole package, and a golden cannot express it: an
    // instantiation's `define` must be *byte-identical* to the `define` of the
    // monomorphic function somebody would have written by hand, modulo the symbol
    // name. If that ever stops holding, the instantiation path has started emitting
    // something a hand-written function would not, which is a bug rather than a
    // performance question (docs/wp18-generics.md §9, §12).
    {
      const dir = path.join(buildDir, "generics")
      fs.mkdirSync(dir, { recursive: true })
      const twin = (name, source) => {
        const file = path.join(dir, `${name}.ts`)
        fs.writeFileSync(file, source)
        const out = path.join(dir, `${name}.ll`)
        const r = spawnNish([file, "-o", out], { cwd: root, encoding: "utf8" })
        if (r.status !== 0) {
          return { error: `${r.stdout}${r.stderr}` }
        }
        return { ir: fs.readFileSync(out, "utf8") }
      }
      /**
       * One `define` block, from its header to the closing brace, with the
       * attribute *group* resolved to the attributes it names. The index is
       * per module and depends on the order the groups were added, and the two
       * modules emit their functions in different orders — the template's
       * instantiations are appended after the functions the module declares — so
       * comparing `#0` against `#1` would fail on the numbering rather than on the
       * function. Resolving it compares the attributes themselves, which is the
       * stronger check anyway.
       */
      const defineOf = (ir, symbol) => {
        const lines = ir.split("\n")
        const at = lines.findIndex((line) => line.startsWith("define ") && line.includes(`@${symbol}(`))
        if (at < 0) {
          return ""
        }
        const end = lines.indexOf("}", at)
        const block = lines.slice(at, end + 1)
        block[0] = block[0].replace(/#(\d+) \{$/, (_, n) => {
          const group = lines.find((line) => line.startsWith(`attributes #${n} = `))
          return `${group ? group.slice(`attributes #${n} = `.length) : `#${n}`} {`
        })
        return block.join("\n")
      }
      const body = `{
  let total = 0;
  for (let i = 0; i < 4; i++) {
    total = total + i;
  }
  return x;
}`
      const generic = twin(
        "gen_twin",
        `const same = <T>(x: T, n: i32): T => ${body};\n\nexport const test = (): number => {\n  console.log(same(7, 1));\n  return 0;\n};\n`
      )
      const plain = twin(
        "mono_twin",
        `const same = (x: i32, n: i32): i32 => ${body};\n\nexport const test = (): number => {\n  console.log(same(7, 1));\n  return 0;\n};\n`
      )
      const got = generic.ir ? defineOf(generic.ir, "same$i32") : ""
      const want = plain.ir ? defineOf(plain.ir, "same").replace("@same(", "@same$i32(") : ""
      check(
        "generics: an instantiation's `define` is the hand-written monomorphic twin's, symbol aside",
        want.length > 0 && got === want,
        `--- monomorphic\n${want}\n--- instantiated\n${got}\n${generic.error ?? ""}${plain.error ?? ""}`
      )
      // WP18 G8: the same promise for a generic *method*. `Chooser.pick<i32>` is
      // the method somebody would have written as `pickI32`, with `this` first and
      // the same body, and nothing about it may differ but the symbol.
      const methodBody = `{
    let total = 0;
    for (let i = 0; i < 4; i++) {
      total = total + i;
    }
    return this.flip ? b : a;
  }`
      const methodMain = (call) =>
        `export const test = (): number => {\n  const c = new Chooser();\n  console.log(${call});\n  return 0;\n};\n`
      const genericMethod = twin(
        "gen_method_twin",
        `class Chooser {\n  flip: boolean = false;\n\n  pick<T>(a: T, b: T): T ${methodBody}\n}\n\n${methodMain("c.pick(7, 1)")}`
      )
      const plainMethod = twin(
        "mono_method_twin",
        `class Chooser {\n  flip: boolean = false;\n\n  pickI32(a: i32, b: i32): i32 ${methodBody}\n}\n\n${methodMain("c.pickI32(7, 1)")}`
      )
      const gotMethod = genericMethod.ir ? defineOf(genericMethod.ir, "Chooser.pick$i32") : ""
      const wantMethod = plainMethod.ir
        ? defineOf(plainMethod.ir, "Chooser.pickI32").replace("@Chooser.pickI32(", "@Chooser.pick$i32(")
        : ""
      check(
        "generics: a generic method's instantiation is the hand-written method's `define`, symbol aside",
        wantMethod.length > 0 && gotMethod === wantMethod,
        `--- monomorphic\n${wantMethod}\n--- instantiated\n${gotMethod}\n${genericMethod.error ?? ""}${plainMethod.error ?? ""}`
      )
    }
    // Every generic module must satisfy the IR verifier, not just the assembler:
    // an instantiation is emitted from side tables the module's own body never
    // wrote into, which is exactly the shape a dominance bug would hide in.
    if (has("opt")) {
      for (const name of cases.filter((c) => c.startsWith("gen_") && (!only || c.includes(only)))) {
        const ll = caseLl(name)
        if (!fs.existsSync(ll)) {
          continue
        }
        const v = spawnSync("opt", ["-passes=verify", "-disable-output", ll])
        check(`${name}: opt -passes=verify accepts IR`, v.status === 0, String(v.stderr))
      }
    }

    // ---- WP32: one probe, counted -----------------------------------------------------
    /**
     * Compiles `tests/cases/<name>.ts` and links it with `<name>.c` under
     * `-Wl,--wrap=nish_str_eq`, so the shim sees every key compare. `wrapUnsupported`
     * is an `ld.lld` without `--wrap`, which skips rather than fails.
     */
    const linkCountingStrEq = (name, dirName) => {
      const dir = path.join(buildDir, dirName)
      fs.mkdirSync(dir, { recursive: true })
      const source = path.join(root, "tests", "cases", `${name}.ts`)
      const shim = path.join(root, "tests", "cases", `${name}.c`)
      const ll = path.join(dir, `${name}.ll`)
      const exe = path.join(dir, name)
      const built = spawnNish([source, "-o", ll], { cwd: root, encoding: "utf8" })
      const wrapped = ["-Wno-override-module", "-O2", "-Iruntime", "-fuse-ld=lld", "-Wl,--wrap=nish_str_eq"]
      const linked =
        built.status === 0
          ? spawnSync("clang", [...wrapped, ll, shim, ...RUNTIME_C, "-o", exe], {
              cwd: root,
              encoding: "utf8",
            })
          : built
      const wrapUnsupported =
        linked.status !== 0 && /unknown argument.*--wrap|--wrap.*(unknown|unsupported)/.test(linked.stderr)
      return { exe, linked, wrapUnsupported }
    }

    // docs/wp32-map.md §2.3, acceptance criterion 4: a probe reads the entry list
    // only on a fingerprint match and compares the stored hash before the key, so
    // an absent key costs no key compare and a present one exactly one. A golden
    // shows the call site and cannot count calls, so the program is linked with
    // `-Wl,--wrap=nish_str_eq` and `map_fingerprint_miss.c`, whose wrapper counts
    // every compare the compiled code makes and hands the count back. The fixture is
    // compiled here rather than read from section A's output, so its existence is
    // part of the assertion; only a toolchain without `ld.lld`, or an `ld.lld`
    // without `--wrap`, skips it. The shim fixes the hash key on purpose: under the
    // random key a full 32-bit hash match makes the count off by one or two in
    // about 3% of runs. That the random key is filled differently in two runs stays
    // covered by `map_hash_collide`.
    if (!only || "map_fingerprint_miss".includes(only)) {
      if (!HAS_CLANG || !has("ld.lld")) {
        skip("map_fingerprint_miss: the key-compare count needs clang and ld.lld for --wrap")
      } else {
        const { exe, linked, wrapUnsupported } = linkCountingStrEq("map_fingerprint_miss", "map_fingerprint")
        if (wrapUnsupported) {
          skip("map_fingerprint_miss: this ld.lld has no --wrap")
        } else {
          const run = linked.status === 0 ? spawnSync(exe, [], { encoding: "utf8" }) : linked
          check(
            "map_fingerprint_miss: 10000 absent string lookups compare no key, and 10000 hits compare exactly 10000",
            run.status === 0 &&
              run.stdout === "misses 10000: 0 key compares\nhits 10000: 10000 key compares\n",
            `${run.stdout ?? ""}${run.stderr ?? ""}`
          )
        }
      }
    }

    // docs/security/json.md, JSON-13: the string hash is keyed. 4096 keys that share
    // one FNV-1a hash cost 8,386,560 key compares to insert under the unkeyed hash
    // and none under SipHash, bar a full 32-bit collision, which the bound of 16
    // allows for. Linked like `map_fingerprint_miss`, with a wrapper that counts
    // the compares and also answers the key, so two runs show it is filled, and
    // filled differently each time.
    if (!only || "map_hash_collide".includes(only)) {
      if (!HAS_CLANG || !has("ld.lld")) {
        skip("map_hash_collide: the key-compare count needs clang and ld.lld for --wrap")
      } else {
        const { exe, linked, wrapUnsupported } = linkCountingStrEq("map_hash_collide", "map_hash_collide")
        if (wrapUnsupported) {
          skip("map_hash_collide: this ld.lld has no --wrap")
        } else {
          const runs = [0, 1].map(() =>
            linked.status === 0 ? spawnSync(exe, [], { encoding: "utf8" }) : linked
          )
          const read = (run, pattern) => Number((pattern.exec(run.stdout ?? "") ?? [])[1])
          const first = runs[0]
          const inserts = read(first, /^inserts: (\d+) key compares$/m)
          const hits = read(first, /^hits 4096: (\d+) key compares$/m)
          const seeds = runs.map((run) => read(run, /^seed (-?\d+)$/m))
          check(
            "map_hash_collide: 4096 keys with one FNV-1a hash insert with under 16 key compares (8,386,560 unkeyed)",
            first.status === 0 &&
              /^size 4096$/m.test(first.stdout) &&
              inserts < 16 &&
              hits >= 4096 &&
              hits < 4096 + 16,
            `${first.stdout ?? ""}${first.stderr ?? ""}`
          )
          check(
            "map_hash_collide: the hash key is filled before main, and differently in two runs",
            runs.every((run) => run.status === 0) &&
              seeds[0] !== 0 &&
              seeds[1] !== 0 &&
              seeds[0] !== seeds[1],
            runs.map((run) => `${run.stdout ?? ""}${run.stderr ?? ""}`).join("---\n")
          )
        }
      }
    }

    // docs/security/json.md, JSON-13: a known answer for the string hash. Under the
    // key 00..0f each pair in `map_hash_kat.ts` collides in the reference
    // SipHash-1-3 of `map_hash_kat.c` (itself checked against SipHash-2-4's
    // published vector), so a lookup of a pair's absent half compares one key only
    // when the emitted hash and its 32-bit fold agree with the reference bit for bit.
    if (!only || "map_hash_kat".includes(only)) {
      if (!HAS_CLANG || !has("ld.lld")) {
        skip("map_hash_kat: the key-compare count needs clang and ld.lld for --wrap")
      } else {
        const { exe, linked, wrapUnsupported } = linkCountingStrEq("map_hash_kat", "map_hash_kat")
        if (wrapUnsupported) {
          skip("map_hash_kat: this ld.lld has no --wrap")
        } else {
          const run = linked.status === 0 ? spawnSync(exe, [], { encoding: "utf8" }) : linked
          check(
            "map_hash_kat: the string hash is SipHash-1-3 folded to 32 bits, as the reference computes it under key 00..0f",
            run.status === 0 &&
              run.stdout ===
                "reference SipHash-2-4 vector matches\n" +
                  "2y0ea 50575391, z7dnaa 50575391: -1, 1 key compare\n" +
                  "b7ylaaaa 159576390, ozanaaaa 159576390: -1, 1 key compare\n" +
                  "74uiaaaaaaaaaaaa 4778237, 5efjaaaaaaa 4778237: -1, 1 key compare\n" +
                  "l2ccaaaaaaaaaaaaaaaaaaa 35261890, hxkkaaa 35261890: -1, 1 key compare\n",
            `${run.stdout ?? ""}${run.stderr ?? ""}`
          )
        }
      }
    }

    // ---- WP32 S5: one probe per fused lookup, counted in the goldens ----------------
    // docs/wp32-map.md §9, acceptance criterion 3: word count and `getOrInsert` are
    // one hash and one search per iteration. The loop is the whole of one function
    // in each fixture, so the function's IR is the loop's, and counting in the
    // golden — which section A has already compared with what the compiler writes —
    // proves it without trusting anyone's eye: exactly one call of the table's
    // `probe`, whose hash is inside it, no hash loop of its own (`hash.test` is the
    // head of the loop the string hash reads its words in), and no call of `get`, `set`, `has` or of
    // `getOrInsert` itself. The negatives are counted too, so the rule is proven
    // on both sides. A golden that is not there reads as no function at all,
    // which fails the check, so a renamed fixture fails here rather than dropping it.
    if (!only || "map-fused".includes(only) || "map_extras".includes(only) || "probe".includes(only)) {
      /** The `define` of `fn` in the golden `name.ll`, up to its closing brace. */
      const goldenFunction = (name, fn) => {
        const golden = path.join(casesDir, `${name}.ll`)
        const ir = fs.existsSync(golden) ? fs.readFileSync(golden, "utf8") : ""
        return ir.match(new RegExp(`define[^\\n]*@${fn}\\([\\s\\S]*?\\n}`))?.[0] ?? ""
      }
      const countOf = (ir, pattern) => (ir.match(pattern) ?? []).length
      const onePass = [
        ["map_fused_wordcount", "count", "counts.set(w, (counts.get(w) ?? 0) + 1)"],
        ["map_extras_get_or_insert", "firstSeen", "getOrInsert(at, words[i], i)"],
      ]
      for (const [name, fn, spelled] of onePass) {
        const ir = goldenFunction(name, fn)
        const probes = countOf(ir, /call i64 @[\w.$]+\.probe\(/g)
        const hashes = countOf(ir, /hash\.test/g)
        const others = countOf(ir, /call [^@\n]*@[\w.$]+\.(?:get|set|has)\(|@[\w.$]*getOrInsert/g)
        check(
          `${name}: \`${spelled}\` in \`${fn}\` is one probe per iteration (${probes} probe, ${hashes} hash loops, ${others} get/set/has calls)`,
          ir.length > 0 && probes === 1 && hashes === 0 && others === 0,
          ir || `no \`define\` of @${fn} in tests/cases/${name}.ll`
        )
      }
      // Each shape that must stay unfused keeps a probe for every `get` and a
      // `set` that probes again: a call in the value, an alias of the receiver
      // (the rule compares the places, not what they hold), two reads of the key,
      // and a read of another map.
      const unfusedShapes = [
        ["map_fused_no_call", "touch", 1, "a call in the value"],
        ["map_fused_no_alias", "bump", 1, "a receiver alias"],
        ["map_fused_no_two_gets", "twice", 2, "two reads of the key"],
        ["map_fused_no_other_map", "merge", 2, "a read of another map"],
      ]
      for (const [name, fn, gets, shape] of unfusedShapes) {
        const unfused = goldenFunction(name, fn)
        const probes = countOf(unfused, /call i64 @[\w.$]+\.probe\(/g)
        const sets = countOf(unfused, /call [^@\n]*@[\w.$]+\.set\(/g)
        check(
          `${name}: ${shape} is not fused (${probes} probe for the get(s), ${sets} set that probes again)`,
          probes === gets && sets === 1,
          unfused || `no \`define\` of @${fn} in tests/cases/${name}.ll`
        )
      }
      // A guard fuses the write that starts its then-branch and nothing else: the
      // `else` branch's `set` is a call with a probe of its own.
      const guarded = goldenFunction("map_fused_no_else_branch", "put")
      check(
        "map_fused_no_else_branch: the then-branch write goes through the guard's probe, the else-branch `set` does not",
        countOf(guarded, /call i64 @[\w.$]+\.probe\(/g) === 1 &&
          countOf(guarded, /call void @[\w.$]+\.setValueAt\(/g) === 1 &&
          countOf(guarded, /call [^@\n]*@[\w.$]+\.set\(/g) === 1,
        guarded || "no `define` of @put in tests/cases/map_fused_no_else_branch.ll"
      )
    }
  }
}

export const cryptoX509RandomWasmSections = () => {
  if (!picks("cryptoX509RandomWasm")) {
    return
  }
  // X509-6: `nish/crypto/x509-random` draws from `crypto.getRandomValues`, so
  // `tests/link/crypto_x509_random_wasm` (a wasm32 build importing it) is refused
  // by the link loop above. This is the other half: `nish/crypto/x509` alone
  // still compiles for wasm32, which an import of the drawing module from
  // `x509.ts` would end.
  if (!only || "crypto_x509_random_wasm".includes(only)) {
    const entry = path.join(linkDir, "crypto_x509_random_wasm", "x509-only.ts")
    const outDir = path.join(buildDir, "x509-only-wasm") + path.sep
    fs.rmSync(outDir, { recursive: true, force: true })
    const r = fs.existsSync(entry)
      ? spawnNish([entry, "--target", "wasm32", "-o", outDir], { cwd: root, encoding: "utf8" })
      : null
    check(
      "crypto_x509_random_wasm: a wasm32 build importing nish/crypto/x509 alone compiles",
      r !== null && r.status === 0,
      r === null ? "no such fixture: tests/link/crypto_x509_random_wasm/x509-only.ts" : r.stderr
    )
  }
}

export const cryptoPkiSections = () => {
  if (!picks("cryptoPki")) {
    return
  }
  // `nish/crypto/pki` reads no file, so a wasm32 build that imports it without
  // `nish/crypto/pki-roots` compiles: a TLS client there brings its own roots.
  if (!only || "crypto_pki".includes(only)) {
    const entry = path.join(linkDir, "crypto_pki", "wasm-only.ts")
    const outDir = path.join(buildDir, "pki-only-wasm") + path.sep
    fs.rmSync(outDir, { recursive: true, force: true })
    const r = fs.existsSync(entry)
      ? spawnNish([entry, "--target", "wasm32", "-o", outDir], { cwd: root, encoding: "utf8" })
      : null
    check(
      "crypto_pki: a wasm32 build importing nish/crypto/pki without pki-roots compiles",
      r !== null && r.status === 0,
      r === null ? "no such fixture: tests/link/crypto_pki/wasm-only.ts" : r.stderr
    )
  }
}

export const cryptoPkiPublicSuffixSections = () => {
  if (!picks("cryptoPkiPublicSuffix")) {
    return
  }
  // --- the Public Suffix List behind nish/crypto/pki (PKI-28) ---
  // `--check` reads the module and the clock, never the network. The rest runs on
  // copies in a temporary directory, so no check here writes to the tree.
  if (!only || "crypto_pki_public_suffix_list".includes(only)) {
    const generate = (...args) =>
      spawnSync("node", ["scripts/gen-public-suffix.mjs", ...args], {
        cwd: root,
        encoding: "utf8",
        timeout: 60000,
      })
    const source = fs.readFileSync(path.join(root, "std/crypto/public-suffix.ts"), "utf8")
    const version = /^\/\/ Version: (\S+)$/m.exec(source)[1]
    const dayAfter = (days) => new Date(Date.parse(version) + days * 86400000).toISOString().slice(0, 10)
    const committed = generate("--check")
    check(
      "crypto_pki_public_suffix_list: the committed list is as generated and not stale",
      committed.status === 0,
      shown(committed)
    )
    const lastDay = generate("--check", "--today", dayAfter(365))
    const stale = generate("--check", "--today", dayAfter(366))
    check(
      "crypto_pki_public_suffix_list: a list passes at 365 days old and is refused as stale at 366",
      lastDay.status === 0 &&
        stale.status === 1 &&
        stale.stderr ===
          `gen-public-suffix: the list of ${version} is 366 days old, over 365; run node scripts/gen-public-suffix.mjs\n`,
      `${shown(lastDay)}\n${shown(stale)}`
    )
    const early = generate("--check", "--today", dayAfter(-1))
    check(
      "crypto_pki_public_suffix_list: a list dated after today is refused",
      early.status === 1 &&
        early.stderr ===
          `gen-public-suffix: the list of ${version} is dated after today; run node scripts/gen-public-suffix.mjs\n`,
      shown(early)
    )
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nish-public-suffix-"))
    try {
      const copy = path.join(dir, "public-suffix.ts")
      // Each edit leaves a date the age check accepts, so only the hash can refuse it.
      const edits = [
        ["a table", "|uk=,ac,", "|uk=,"],
        ["a Version line", `// Version: ${version}`, `// Version: ${dayAfter(-1)}`],
        ["a Commit line", /^\/\/ Commit: .*$/m, `// Commit: ${"0".repeat(40)}`],
        ["a licence notice", "Mozilla Public\n", "Public\n"],
      ]
      for (const [what, from, to] of edits) {
        const changed = source.replace(from, to)
        fs.writeFileSync(copy, changed)
        const edited = generate("--check", "--module", copy, "--today", version)
        check(
          `crypto_pki_public_suffix_list: ${what} edited by hand is refused`,
          changed !== source &&
            edited.status === 1 &&
            edited.stderr ===
              "gen-public-suffix: the generated region is not as the script wrote it; run node scripts/gen-public-suffix.mjs\n",
          shown(edited)
        )
      }
      const swallowed = generate("--module", "--check")
      check(
        "crypto_pki_public_suffix_list: an option does not take the next option as its value",
        swallowed.status === 1 && swallowed.stderr === "gen-public-suffix: --module needs a value\n",
        shown(swallowed)
      )
      const list = path.join(dir, "list.dat")
      fs.writeFileSync(
        list,
        `// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0.

// VERSION: 2026-01-02_03-04-05_UTC
// COMMIT: 0123456789abcdef0123456789abcdef01234567

// ===BEGIN ICANN DOMAINS===
uk
co.uk
ac.uk
*.ck
!www.ck
個人.hk
// ===END ICANN DOMAINS===
// ===BEGIN PRIVATE DOMAINS===
github.io
// ===END PRIVATE DOMAINS===
`
      )
      const wrote = generate("--from", list, "--module", copy)
      const written = fs.readFileSync(copy, "utf8")
      check(
        "crypto_pki_public_suffix_list: the table holds the ICANN rules by parent, in A-labels, without the PRIVATE section or one-label rules",
        wrote.status === 0 &&
          written.includes('RULES: string =\n  "|ck=,!www,*,|hk=,xn--gmqw5a,|uk=,ac,co,|"\n') &&
          written.includes("// Version: 2026-01-02\n// Commit: 0123456789abcdef0123456789abcdef01234567\n") &&
          generate("--check", "--module", copy, "--today", "2026-01-03").status === 0,
        `${shown(wrote)}\n${/RULES: string =\n.*/.exec(written)?.[0].slice(0, 200)}`
      )
    } finally {
      fs.rmSync(dir, { recursive: true, force: true })
    }
  }
}

export const ctAsmConstantTimeSections = async () => {
  if (!picks("ctAsmConstantTime")) {
    return
  }
  // The std/crypto modules themselves, not copies of them (CT-23 in
  // docs/security/ct-verification.md): each is compiled by the compiler under test
  // and every function it defines is read, or named with why it is not
  // (`MODULE_UNITS` in tests/ct-asm-runtime.js).
  if (!only || "ct_asm constant time assembly std/crypto modules".includes(only)) {
    if (!HAS_CLANG) {
      skip("ct_asm: no clang to compile the std/crypto modules to assembly")
    } else {
      for (const r of await moduleReadings(root, NISH)) {
        const allowed = r.verdict === undefined ? "" : `, but for one branch, there for ${r.verdict}`
        const promises = {
          covers: "each is read, reached by one that is, or named with why not",
          read: `no branch on a secret${allowed}, call, secret-indexed access or secret-dependent latency, in it or a callee`,
          weighted: "the same when a profile weights every choice, each way",
          mutant: `refused with ${r.what} written into the module`,
        }
        check(`ct_asm: std/crypto/${r.file} ${r.fn} on ${r.target}: ${promises[r.kind]}`, r.ok, r.detail)
      }
    }
  }
}

export const cryptoDitSections = () => {
  if (!picks("cryptoDit")) {
    return
  }
  const DIT_CROSS = ["--target=aarch64-linux-gnu", "-static", "-fuse-ld=lld"]
  const DIT_EMULATOR = "qemu-aarch64"
  /**
   * Why no AArch64 program links or runs here, or null where one does. Asked of a
   * program with nothing in it, so a host without a cross libc is a skip and a
   * driver of ours that does not compile is a failure.
   */
  const ditCrossProblem = (tree) => {
    const empty = path.join(tree, "empty.c")
    fs.writeFileSync(empty, "int main(void) { return 0; }\n")
    const libc = spawnSync("clang", [...DIT_CROSS, empty, "-o", path.join(tree, "empty")], {
      encoding: "utf8",
      timeout: 60000,
    })
    if (libc.status !== 0) {
      return String(libc.stderr).trim().split("\n")[0] || `clang exited ${libc.status}`
    }
    return has(DIT_EMULATOR) ? null : `no ${DIT_EMULATOR}`
  }

  // --- tests/ct-timing.js: whether Arm's DIT was on for each reading ---
  // The readings are a machine's and are not checked here: what is, is that the
  // run says which state the bit was in, that the bit was in it, and that the
  // pass with it on runs where there is one to set and nowhere else.
  if (!only || "crypto_dit".includes(only)) {
    if (process.platform !== "linux") {
      skip("crypto_dit: tests/ct-timing.js's DIT pass is Linux only")
    } else {
      const tree = fs.mkdtempSync(path.join(os.tmpdir(), "nish-ct-dit-"))
      const timing = (flags, env = {}) => {
        const ran = spawnSync(
          "node",
          ["tests/ct-timing.js", "--nish", NISH, "--samples", "1000", "--seed", "7", ...flags, "refused"],
          { cwd: root, encoding: "utf8", timeout: 120000, env: { ...process.env, ...env } }
        )
        const ended = ran.error?.code ?? ran.signal
        return {
          status: ran.status,
          ended: ended ? `stopped by ${ended}` : `exit ${ran.status}`,
          text: `${ran.stdout}${ran.stderr}`,
        }
      }
      const OFF = "ct-timing: PSTATE.DIT: off for every reading, each read back\n"
      const BOTH =
        "ct-timing: PSTATE.DIT: off for every column but the last, and on for that one, each read back\n"
      const ABSENT =
        "ct-timing: PSTATE.DIT: none to set (no HWCAP_DIT), so every reading is this core without it\n"
      const UNSUPPORTED =
        "ct-timing: PSTATE.DIT: none to set on this platform (PSTATE.DIT is set on aarch64 Linux only)\n"
      // The readings decide between 0 and 1, and at this few samples the control may not differ, which is a 2.
      const finished = ({ status, text }) =>
        status === 0 || status === 1 || (status === 2 && /the control .* did not differ \(\|t\|/.test(text))
      const says = (name, ran, state, columns) => {
        const header = ran.text.split("\n").find((line) => line.startsWith("| fixture | function |")) ?? ""
        check(
          `crypto_dit: ${name}`,
          finished(ran) &&
            ran.text.includes(state) &&
            header.endsWith(`| verdict |${columns}`) &&
            ran.text.includes("ct-timing: with DIT on: ") === columns.includes("DIT on"),
          `${ran.ended}\n${ran.text}`
        )
      }
      const AA = " A/A \\|t\\| |"
      const ON = " DIT on \\|t\\| |"
      const cpu = fs.readFileSync("/proc/cpuinfo", "utf8")
      const hostHasDit = /^Features\s*:.*\bdit\b/m.test(cpu)
      const armHost = hostHasDit ? BOTH : ABSENT
      const host = process.arch !== "arm64" ? UNSUPPORTED : armHost
      says(
        "a timing run says whether this machine's DIT was on",
        timing([]),
        host,
        `${AA}${host === BOTH ? ON : ""}`
      )

      // The same script with every driver an AArch64 binary under qemu-user, whose
      // `max` CPU has FEAT_DIT and whose Cortex-A57 has not. A stand-in clang makes
      // them: it links for AArch64 and leaves a script that runs the binary. Every
      // run below times the one fixture, so the first link serves them all.
      const quote = (text) => `'${text.replaceAll("'", "'\\''")}'`
      const why = ditCrossProblem(tree)
      if (why !== null) {
        skip(
          `crypto_dit: an AArch64 driver does not link or run here (${why}): the DIT pass is not run on a chosen CPU`
        )
      } else {
        fs.writeFileSync(
          path.join(tree, "clang"),
          `#!/bin/sh
for a in "$@"; do out=$a; done
PATH=${quote(process.env.PATH)}
linked=${quote(path.join(tree, "linked"))}
[ -f "$linked" ] || clang ${DIT_CROSS.join(" ")} "$@" || exit 1
[ -f "$linked" ] || mv "$out" "$linked"
cp "$linked" "$out.a64"
printf '#!/bin/sh\\nCT_DIT=\${FAKE_DIT:-$CT_DIT} exec qemu-aarch64 -cpu "$FAKE_CPU" "%s.a64" "$@"\\n' "$out" > "$out"
chmod +x "$out"
`,
          { mode: 0o755 }
        )
        const on = (cpuName, flags, env = {}) =>
          timing(flags, { PATH: `${tree}:${process.env.PATH}`, FAKE_CPU: cpuName, FAKE_DIT: "", ...env })
        says("a core with FEAT_DIT is timed with it off, then on", on("max", []), BOTH, `${AA}${ON}`)
        says("--no-dit leaves the pass with it on out", on("max", ["--no-dit"]), OFF, AA)
        says("--null leaves the pass with it on out", on("max", ["--null"]), OFF, "")
        says("a core without FEAT_DIT is never asked for it", on("cortex-a57", []), ABSENT, AA)
        // A driver whose bit is not the one asked for: each way round is refused.
        for (const [held, asked, read] of [
          ["0", "on", "off"],
          ["1", "off", "on"],
        ]) {
          const ran = on("max", ["--no-aa"], { FAKE_DIT: held })
          check(
            `crypto_dit: a run asked for DIT ${asked} that reads it back ${read} is refused`,
            ran.status === 2 && ran.text.includes(`was run with DIT ${asked}, and read it back as ${read}`),
            `${ran.ended}, not exit 2\n${ran.text}`
          )
        }
      }
      fs.rmSync(tree, { recursive: true, force: true })
    }
  }

  // --- std/crypto/ct.ts: PSTATE.DIT around the secret-handling functions of eleven std/crypto files ---
  // Three facts make the toggle whole: every such function but those the lists below name has a pair and no
  // path leaves without the second half, both halves survive `-O2` on either side of
  // the work, and the runtime puts back the value it found.
  if (!only || "crypto_dit toggle".includes(only)) {
    const ts = require("typescript")
    const DIT_FILES = "aes chacha20poly1305 ct ed25519 hkdf hmac mlkem p256 p384 rsa-sign x25519".split(" ")
    // Exported and not searched: no secret of the caller's goes in. Verification, sizes, public tables.
    const DIT_PUBLIC = new Set(
      `ed25519Verify p256Verify p256VerifySha256 p384Verify p384VerifySha384 hkdfHashLength HmacKey.size
     HkdfScratch.constructor HmacSha256Scratch.constructor HmacSha384Scratch.constructor
     P256SignScratch.constructor RsaSignScratch.constructor`.split(/\s+/)
    )
    // Exported, and only allocate, store, copy or wipe: no arithmetic on a secret. Not searched, so a loop here passes.
    const DIT_MOVES = new Set(
      `f25519Zero f25519Copy hmacCopySha256 hmacCopySha384 aesKeyWipe AesKey.constructor HkdfScratch.wipe
     HmacSha256Scratch.wipe HmacSha384Scratch.wipe HmacKey.wipe`.split(/\s+/)
    )
    // Exported pieces of a cipher or a field, not searched: they rely on their caller's pair.
    const DIT_PIECES = new Set(
      `aesBitslicedRound ghashMultiply aesGcmTagMask chacha20QuarterRound f25519Add64 f25519Sub64 f25519Mul64
     f25519Small f25519Carry f25519Add f25519Sub f25519Mul f25519Square f25519SquareTimes f25519Pow250
     f25519Invert f25519Swap f25519Decode f25519Encode`.split(/\s+/)
    )
    /** Adds every function and method `text` declares to `functions`, a method as `Class.member`. */
    const readInto = (found, file, text) => {
      const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true)
      const marked = (node, kind) => (ts.getModifiers(node) ?? []).some((modifier) => modifier.kind === kind)
      for (const statement of source.statements) {
        const exported = marked(statement, ts.SyntaxKind.ExportKeyword)
        if (ts.isClassDeclaration(statement)) {
          for (const member of statement.members) {
            if (ts.isMethodDeclaration(member) || ts.isConstructorDeclaration(member)) {
              const name = `${statement.name.text}.${member.name?.text ?? "constructor"}`
              found.set(name, {
                file,
                body: member.body,
                open: exported && !marked(member, ts.SyntaxKind.PrivateKeyword),
              })
            }
          }
        } else if (ts.isVariableStatement(statement)) {
          for (const { name, initializer } of statement.declarationList.declarations) {
            if (initializer !== undefined && ts.isArrowFunction(initializer)) {
              found.set(name.text, { file, body: initializer.body, open: exported })
            }
          }
        }
      }
    }
    const functions = new Map()
    for (const file of DIT_FILES) {
      readInto(functions, file, fs.readFileSync(path.join(root, "std", "crypto", `${file}.ts`), "utf8"))
    }
    /**
     * What is wrong with a body's pair, or null. The pair is one `const entered:
     * boolean = ditEnter()` and one `ditLeave(entered)` later in the same block, the
     * function's own, with no `return` between them. After the second comes at
     * most the `return` of a value the work already made, made a `Secret` first or
     * found to be `null`.
     */
    const pairProblem = (body) => {
      if (!ts.isBlock(body)) {
        return "a pair outside a block"
      }
      const lines = body.statements.map((statement) => statement.getText().replace(/;$/, ""))
      const enter = lines.indexOf("const entered: boolean = ditEnter()")
      const leave = lines.indexOf("ditLeave(entered)")
      const count = (name) => body.getText().split(`${name}(`).length - 1
      if (enter < 0 || leave < enter || count("ditEnter") !== 1 || count("ditLeave") !== 1) {
        return "not one enter and then one leave in the function's own block"
      }
      const returns = (node) =>
        ts.isReturnStatement(node) || (!ts.isFunctionLike(node) && (ts.forEachChild(node, returns) ?? false))
      if (body.statements.slice(enter, leave).some(returns)) {
        return "a return between enter and leave"
      }
      const rest = lines.slice(leave + 1).join("\n")
      return /^(?:(?:if \(\w+ === null\) \{\s*return null;?\s*\}\n)?return (?:\w+|secret\(\w+\)))?$/.test(
        rest
      )
        ? null
        : "work after leave"
    }
    const listed = (name) => DIT_PUBLIC.has(name) || DIT_MOVES.has(name) || DIT_PIECES.has(name)
    // Not exported, and not searched: each was read, and does no arithmetic on a secret. Seven take lengths, labels,
    // counters, a key for its sizes, or an array to fill; `hkdfSalt` answers the salt it is given, and `hkdfAppend`
    // copies blocks of key material inside its callers' pair, and `hkdfLabelOrNull`'s public context with no pair.
    const DIT_PLAIN = new Set(
      `aesGcmLengthFits aesKeyUsable chacha20CounterFits hkdfAppend hkdfLabelAscii hkdfLabelOrNull hkdfPut
     hkdfSalt hmacWindowFits`.split(/\s+/)
    )
    // Exported with no pair, and hand the secret to a function that has one: with that call the only
    // work they do on it. An exported function in none of these lists needs a pair of its own.
    const DIT_HANDS = new Set(
      `aesKey hkdfExtractSha256 hkdfExtractSha384 hkdfSha256Secret hkdfSha384Secret hkdfExpandLabelSha256
     hkdfExpandLabelSha384 hkdfExpandLabelSha256Secret hkdfExpandLabelSha384Secret tryHkdfExtractInto
     tryHkdfExpandLabelInto hkdfExpandLabelSha256Held hkdfExpandLabelSha384Held tryHkdfExpandLabelSha256Held
     tryHkdfExpandLabelSha384Held tryHkdfExpandLabelHeldInto HmacSha256.digest HmacSha256.digestInto
     hmacSha256Secret hmacSha384Secret hmacSha512Secret hmacSha256Verify hmacSha384Verify hmacSha512Verify
     HmacSha256Scratch.tryBegin HmacSha256Scratch.tryFinishInto HmacSha384Scratch.tryBegin
     HmacSha384Scratch.tryFinishInto p256SignSha256`.split(/\s+/)
    )
    // Not exported, with a pair of their own, and the whole of the work two exports share: one seals into a new
    // array, the other in place. A call of one is followed, not reported: the caller is still searched in full, and
    // so is what the helper does before its enter.
    const DIT_HELPERS = new Set(["gcmSealInto", "polySealInto"])
    // From outside the eleven files, and no arithmetic on a secret: a conversion, a scope, an allocation, a wipe.
    const DIT_IMPORTED = new Set(
      "toI32 toI64 toU8 toU16 toU32 toU64 charCodeAt arena exposeWith secret wipe Array Sha256 Sha384 Sha512".split(
        /\s+/
      )
    )
    // The objects whose methods are the eleven files' own; a method of any other is a hash's, which holds no pair.
    const DIT_OBJECTS = /^(?:this|key)$/
    // Public work with no pair round it: P-256 hashes the message it is given, and X25519 writes its base point.
    const DIT_KNOWN = ["p256SignSha256 > sha256()", "x25519Base > base[0]"]
    const TOGGLE = new Set(["ditEnter", "ditLeave"])
    const enterOf = (body) =>
      ts.isBlock(body)
        ? body.statements.findIndex((statement) => /\bditEnter\(/.test(statement.getText()))
        : -1
    const toggles = (name) => enterOf(functions.get(name).body) >= 0
    const BITS = new Set(
      `AmpersandToken BarToken CaretToken LessThanLessThanToken GreaterThanGreaterThanToken GreaterThanGreaterThanGreaterThanToken
     AmpersandEqualsToken BarEqualsToken CaretEqualsToken LessThanLessThanEqualsToken GreaterThanGreaterThanEqualsToken
     GreaterThanGreaterThanGreaterThanEqualsToken`
        .split(/\s+/)
        .map((kind) => ts.SyntaxKind[kind])
    )
    /**
     * The work `name` may do on a secret with the bit off, each as the path to it: in a
     * function with a pair that is what it does before the enter, in one without all it
     * does. A call has to be of a function that a list above names or that has a pair;
     * one with neither is searched in turn. When `strict`, a call of a function that has
     * a pair is reported too, because the caller should have held the bit already: that
     * is every function but those of `DIT_HANDS`, and every pair but that of a helper in
     * `helpers`, which is searched as far as its enter instead. A loop, a bitwise operator and an element
     * access are work wherever they stand. No type is read, so a name stands for every
     * method so called and for the constructor of a class. No other operator (arithmetic,
     * `*`, `/` and `%` included, comparison or logical) and no branch is reported, because
     * the length tests use them: one of those on a secret would pass.
     */
    const outside = (table, name, strict = !DIT_HANDS.has(name), helpers = DIT_HELPERS, seen = new Set()) => {
      if (seen.has(name)) {
        return []
      }
      seen.add(name)
      const { body } = table.get(name)
      const enter = enterOf(body)
      const found = []
      const meant = (callee) =>
        [...table.keys()].filter(
          (key) => key === callee || key === `${callee}.constructor` || key.endsWith(`.${callee}`)
        )
      const follow = (callee) => {
        if (DIT_PIECES.has(callee)) {
          found.push(callee)
        } else if (listed(callee) || DIT_PLAIN.has(callee)) {
          return
        } else if (enterOf(table.get(callee).body) < 0 || helpers.has(callee)) {
          found.push(...outside(table, callee, strict, helpers, seen))
        } else if (strict) {
          found.push(`${callee}, which has a pair`)
        }
      }
      const visit = (node) => {
        if (ts.isIdentifier(node)) {
          // A bare name is a function's or a class's: only one after a dot can be a method's.
          const dotted = ts.isPropertyAccessExpression(node.parent) && node.parent.name === node
          meant(node.text)
            .filter((key) => dotted || !key.endsWith(`.${node.text}`))
            .forEach(follow)
        } else if (ts.isCallExpression(node) || ts.isNewExpression(node)) {
          const callee = node.expression.name?.text ?? node.expression.getText()
          const of = node.expression.expression
          const ours = meant(callee).length > 0 && (of === undefined || DIT_OBJECTS.test(of.getText()))
          if (!ours && !DIT_IMPORTED.has(callee)) {
            found.push(`${node.expression.getText()}()`)
          }
        } else if (ts.isIterationStatement(node, false)) {
          found.push("a loop")
        } else if (
          ts.isElementAccessExpression(node) ||
          (ts.isBinaryExpression(node) && BITS.has(node.operatorToken.kind)) ||
          (ts.isPrefixUnaryExpression(node) && node.operator === ts.SyntaxKind.TildeToken)
        ) {
          found.push(node.getText())
        }
        ts.forEachChild(node, visit)
      }
      ;(enter < 0 ? [body] : body.statements.slice(0, enter)).forEach(visit)
      return found.map((rest) => `${name} > ${rest}`)
    }
    const open = [...functions]
      .filter(([name, { open: opens }]) => opens && !TOGGLE.has(name))
      .map(([name]) => name)
    const uncovered = open.filter((name) => !listed(name)).flatMap((name) => outside(functions, name))
    const stale = [
      ...[...DIT_PUBLIC, ...DIT_MOVES, ...DIT_PIECES].filter((name) => !open.includes(name) || toggles(name)),
      ...[...DIT_PLAIN].filter((name) => !functions.has(name) || toggles(name)),
      ...[...DIT_HANDS].filter(
        (name) => !open.includes(name) || toggles(name) || outside(functions, name, true).length === 0
      ),
      // A helper is private, has a pair, and is what keeps some export from being reported.
      ...[...DIT_HELPERS].filter(
        (name) =>
          !functions.has(name) ||
          open.includes(name) ||
          !toggles(name) ||
          !open.some((caller) =>
            outside(functions, caller, true, new Set()).includes(`${caller} > ${name}, which has a pair`)
          )
      ),
    ]
    check(
      "crypto_dit: but for the functions its lists name, no exported function or public method of std/crypto's eleven files has a loop, bitwise operator, element access or unlisted call outside a ditEnter/ditLeave pair",
      uncovered.join("\n") === DIT_KNOWN.join("\n") && stale.length === 0 && open.length > 100,
      `outside a pair: ${uncovered.join("; ") || "none"}; listed and not there, or in a pair: ${stale.join(" ") || "none"}; ${open.length} read`
    )
    const works = (text, strict = true) => {
      const read = new Map()
      readInto(
        read,
        "outside.ts",
        `const f25519Mul = () => {}\nclass K { constructor() { f25519Mul() }\nmix() { f25519Mul() } }\n${text}`
      )
      return outside(read, "f", strict).length > 0
    }
    const ENTER = "const entered: boolean = ditEnter()\n"
    check(
      "crypto_dit: the search for work outside a pair finds a piece, a loop, a bitwise operator, an element, an import and a hash's method",
      works("const g = () => { f25519Mul() }\nconst f = () => g()") &&
        works("const f = () => each(f25519Mul)") &&
        works("const f = () => { this.mix() }\nconst mix = () => { f25519Mul() }") &&
        works("const f = () => { const k = new K() }") &&
        works("const f = () => { while (x) {} }") &&
        works("const f = () => a ^ b") &&
        works("const f = () => { a |= b }") &&
        works("const f = () => a[0]") &&
        works("const f = () => mixed(a)") &&
        works("const update = () => {}\nconst f = () => { this.inner.update(a) }") &&
        works(`const f = () => { f25519Mul()\n${ENTER}ditLeave(entered) }`) &&
        !works(`const f = () => { ${ENTER}f25519Mul()\nditLeave(entered) }`) &&
        !works("const f = () => { if (toI32(a.length) !== 32) { return null } }")
    )
    const PAIRED = `const g = () => { ${ENTER}ditLeave(entered) }\n`
    check(
      "crypto_dit: a function with no pair that calls one with a pair is refused, itself or through a helper, unless it is one that only hands the secret on",
      works(`${PAIRED}const f = () => g()`) &&
        works(`${PAIRED}const h = () => g()\nconst f = () => h()`) &&
        works(`${PAIRED}const f = () => { g()\n${ENTER}ditLeave(entered) }`) &&
        !works(`${PAIRED}const f = () => { ${ENTER}g()\nditLeave(entered) }`) &&
        works(`class T { tag() { ${ENTER}ditLeave(entered) } }\nconst f = () => this.tag()`) &&
        !works(`class T { tag() { ${ENTER}ditLeave(entered) } }\nconst f = (tag) => { toI32(tag.length) }`) &&
        !works(`${PAIRED}const h = () => g()\nconst f = () => h()`, false) &&
        works(`${PAIRED}const f = () => { g()\na ^ b }`, false)
    )
    const pairs = [...functions].filter(([name]) => toggles(name) && !TOGGLE.has(name))
    /** The functions for which `outside` still finds nothing once `edit` has rewritten their statements. */
    const unnoticed = (edit) =>
      pairs
        .filter(([name, declared]) => {
          const texts = declared.body.statements.map((statement) => statement.getText())
          const leave = texts.findIndex((line) => line.startsWith("ditLeave("))
          const edited = `const f = () => {\n${edit(texts, enterOf(declared.body), leave).join("\n")}\n}`
          const read = new Map()
          readInto(read, "edited.ts", edited)
          return (
            outside(new Map(functions).set(name, { ...declared, body: read.get("f").body }), name).length ===
            0
          )
        })
        .map(([name]) => name)
    // The same two edits made to a helper, and work put before its enter or in an export that calls it, each read
    // from the exports: what they show is that following a call of the helper hides none of them.
    const sealed = [
      ["aesGcmSeal", "gcmSealInto"],
      ["aesGcmSealInPlace", "gcmSealInto"],
      ["chacha20Poly1305Seal", "polySealInto"],
      ["chacha20Poly1305SealInPlace", "polySealInto"],
    ]
    const passes = (caller, edited, edit) => {
      const declared = functions.get(edited)
      const texts = declared.body.statements.map((statement) => statement.getText())
      const leave = texts.findIndex((line) => line.startsWith("ditLeave("))
      const read = new Map()
      readInto(
        read,
        "edited.ts",
        `const f = () => {\n${edit(texts, enterOf(declared.body), leave).join("\n")}\n}`
      )
      const table = new Map(functions).set(edited, { ...declared, body: read.get("f").body })
      return outside(table, caller).length === 0
    }
    const hidden = sealed.flatMap(([caller, helper]) => {
      const edits = {
        "the pair taken out": [
          helper,
          (texts, enter, leave) => texts.filter((_, at) => at !== enter && at !== leave),
        ],
        "the enter moved to the leave": [
          helper,
          (texts, enter, leave) => [
            ...texts.slice(0, enter),
            ...texts.slice(enter + 1, leave),
            texts[enter],
            ...texts.slice(leave),
          ],
        ],
        "the first line after the enter moved before it": [
          helper,
          (texts, enter) => [
            ...texts.slice(0, enter),
            texts[enter + 1],
            texts[enter],
            ...texts.slice(enter + 2),
          ],
        ],
        "work in the export": [caller, (texts) => ["const first = key[0]", ...texts]],
      }
      return Object.entries(edits)
        .filter(([, [edited, edit]]) => passes(caller, edited, edit))
        .map(([what]) => `${caller}: ${what}`)
    })
    check(
      "crypto_dit: a seal is refused when the helper it shares loses its pair, when work moves out of that pair, and when the export does work of its own",
      hidden.length === 0 && sealed.every(([caller]) => outside(functions, caller).length === 0),
      `not noticed: ${hidden.join("; ") || "none"}`
    )
    const late = unnoticed((texts, enter, leave) => [
      ...texts.slice(0, enter),
      ...texts.slice(enter + 1, leave),
      texts[enter],
      ...texts.slice(leave),
    ])
    const lost = unnoticed((texts, enter, leave) => texts.filter((_, at) => at !== enter && at !== leave))
    check(
      "crypto_dit: a pair whose enter is moved down to its leave is refused, in every function that has one",
      late.length === 0 && pairs.length > 50,
      `not noticed: ${late.join(" ")}`
    )
    check(
      "crypto_dit: a pair taken out is refused, in every function that has one",
      lost.length === 0 && pairs.length > 50,
      `not noticed: ${lost.join(" ")}`
    )
    const broken = pairs.flatMap(([name, { body }]) => {
      const problem = pairProblem(body)
      return problem === null ? [] : [`${name}: ${problem}`]
    })
    check(
      "crypto_dit: no path of a function of std/crypto leaves between its ditEnter and its ditLeave",
      broken.length === 0 && pairs.length > 50,
      `${pairs.length} pairs; ${broken.join("; ") || "none broken"}`
    )
    const pairOf = (text) => {
      const source = ts.createSourceFile("pair.ts", `const f = () => {${text}}`, ts.ScriptTarget.Latest, true)
      return pairProblem(source.statements[0].declarationList.declarations[0].initializer.body)
    }
    check(
      "crypto_dit: the reading of a pair refuses a return inside it, a lost leave and work after it",
      pairOf(`${ENTER}const a = f()\nditLeave(entered)\nreturn a`) === null &&
        pairOf(
          `${ENTER}const a = f()\nditLeave(entered)\nif (a === null) { return null }\nreturn secret(a)`
        ) === null &&
        pairOf(`${ENTER}const a = f()\nditLeave(entered)\nif (a === g(a)) { return null }\nreturn a`) !==
          null &&
        pairOf(`${ENTER}if (x) { return null }\nditLeave(entered)`) !== null &&
        pairOf(`${ENTER}if (x) { ditLeave(entered) }`) !== null &&
        pairOf(`${ENTER}ditLeave(entered)\nreturn f()`) !== null
    )

    const tree = fs.mkdtempSync(path.join(os.tmpdir(), "nish-dit-toggle-"))
    // `opt -O2` of a whole program, joined as LTO joins it, that calls one twice: neither pair is dropped, the two
    // are not made one, and every load of the compared bytes is between its pair.
    if (!has("opt") || !has("llvm-link")) {
      skip("crypto_dit: no opt and llvm-link to show the pair survives -O2")
    } else {
      const source = path.join(tree, "pair.ts")
      fs.writeFileSync(
        source,
        `import { timingSafeEqual } from "nish/crypto/ct";
export const both = (a: u8[], b: u8[], c: u8[]): boolean => {
  const first = timingSafeEqual(a, b);
  const second = timingSafeEqual(a, c);
  return first && second;
};
export const main = (): number => {
  const a = new Array<u8>(16);
  const b = new Array<u8>(16);
  console.log(both(a, b, a) ? "same" : "differ");
  return 0;
};
`
      )
      const optimised = (flags, triple) => {
        const out = fs.mkdtempSync(path.join(tree, "ll-"))
        const compiled = spawnNish([source, ...flags, "-o", out + path.sep], {
          cwd: root,
          encoding: "utf8",
          timeout: 60000,
        })
        const modules = fs
          .readdirSync(out, { recursive: true })
          .filter((file) => file.endsWith(".ll"))
          .sort()
        const whole = path.join(out, "whole.bc")
        const joined = spawnSync("llvm-link", ["-o", whole, ...modules], {
          cwd: out,
          encoding: "utf8",
          timeout: 60000,
        })
        const ran = spawnSync("opt", ["-O2", "-S", `-mtriple=${triple}`, whole], {
          encoding: "utf8",
          timeout: 60000,
        })
        const ok = compiled.status === 0 && joined.status === 0 && ran.status === 0
        return ok ? ran.stdout : `${compiled.stderr}${joined.stderr}${ran.stderr}`
      }
      const text = optimised([], "aarch64-unknown-linux-gnu")
      // The calls and byte loads in the order they are written, one letter each: E, L and r.
      const order = (body) =>
        [...body.matchAll(/@nish_dit_(enter|leave)\(|\bload (?:<\d+ x )?i8\b/g)]
          .map(([, half]) => ({ enter: "E", leave: "L" })[half] ?? "r")
          .join("")
          .replace(/r+/g, "r")
      const bodies = [...text.matchAll(/^define[^\n]*@([\w.$"]+)\([\s\S]*?^\}/gm)].map(([body, name]) => [
        name,
        order(body),
      ])
      const compare = bodies.filter(([, seen]) => seen.includes("r"))
      const twice = text.match(/^define[^\n]*@[\w.$"]*both\([\s\S]*?^\}/m)?.[0] ?? ""
      const calls = (twice.match(/call [^\n]*timingSafeEqual/g) ?? []).length
      check(
        "crypto_dit: opt -O2 keeps a call of nish_dit_enter before the bytes are read and one of nish_dit_leave after, for each of two calls",
        compare.length > 0 &&
          compare.every(([, seen]) => /^(ErL)+$/.test(seen)) &&
          (calls === 2 || order(twice) === "ErLErL"),
        `${JSON.stringify(bodies)}, ${calls} calls in both\n${text}`
      )
      const wasm = optimised(["--target", "wasm32"], "wasm32-unknown-unknown")
      check(
        "crypto_dit: a wasm32 build holds no call of the pair, which has nothing to set there",
        /^define/m.test(wasm) && !wasm.includes("nish_dit_"),
        wasm
      )
    }

    // The runtime half, by reading the bit back round each call. FEAT_DIT is a thing of
    // a CPU, so the AArch64 runs are under qemu-user, `max` with it and Cortex-A57 without.
    if (!HAS_CLANG || process.platform !== "linux") {
      skip("crypto_dit: no clang, or not Linux, to run nish_dit_enter and nish_dit_leave")
    } else {
      const harness = path.join(tree, "dit.c")
      fs.writeFileSync(
        harness,
        `#include <stdint.h>
#include <stdio.h>
#include <string.h>
int32_t nish_dit_enter(void);
void nish_dit_leave(int32_t entered);
#ifdef __aarch64__
static int bit(void) { uint64_t v; __asm__ volatile("mrs %0, S3_3_C4_C2_5" : "=r"(v)); return (int)(v >> 24 & 1); }
static void set(void) { __asm__ volatile("msr S3_3_C4_C2_5, %0" : : "r"(1ul << 24)); }
#else
static int bit(void) { return 0; }
static void set(void) {}
#endif
int main(int argc, char **argv) {
  if (argc > 1 && strcmp(argv[1], "none") == 0) {
    int32_t a = nish_dit_enter(), b = nish_dit_enter();
    nish_dit_leave(b);
    nish_dit_leave(a);
    printf("%d%d\\n", a, b);
    return 0;
  }
  printf("off %d", bit());
  int32_t outer = nish_dit_enter();
  printf(" enter %d %d", outer, bit());
  int32_t inner = nish_dit_enter();
  printf(" enter %d %d", inner, bit());
  nish_dit_leave(inner);
  printf(" leave %d", bit());
  nish_dit_leave(outer);
  printf(" leave %d\\n", bit());
  set();
  printf("on %d", bit());
  outer = nish_dit_enter();
  printf(" enter %d %d", outer, bit());
  nish_dit_leave(outer);
  printf(" leave %d\\n", bit());
  return 0;
}
`
      )
      const linked = (flags, out) =>
        spawnSync(
          "clang",
          [
            ...flags,
            "-O2",
            "-ffunction-sections",
            "-Wl,--gc-sections",
            "-I",
            "runtime",
            harness,
            "runtime/runtime-chacha20.c",
            "-o",
            out,
          ],
          { cwd: root, encoding: "utf8", timeout: 60000 }
        )
      const say = (name, ran, want) =>
        check(
          `crypto_dit: ${name}`,
          ran.status === 0 && ran.stdout === want,
          `exit ${ran.status}\n${ran.stdout}${ran.stderr}`
        )
      if (process.arch !== "arm64") {
        const own = path.join(tree, "own")
        const built = linked([], own)
        const ran =
          built.status === 0 ? spawnSync(own, ["none"], { encoding: "utf8", timeout: 10000 }) : built
        say("off AArch64 nish_dit_enter answers 0, nested too", ran, "00\n")
      }
      const arm = path.join(tree, "arm")
      const why = ditCrossProblem(tree)
      if (why !== null) {
        skip(
          `crypto_dit: an AArch64 program does not link or run here (${why}): the runtime's bit is not read back`
        )
      } else {
        const built = linked(DIT_CROSS, arm)
        const on = (cpuName, args) =>
          built.status === 0
            ? spawnSync(DIT_EMULATOR, ["-cpu", cpuName, arm, ...args], { encoding: "utf8", timeout: 30000 })
            : built
        say(
          "a pair turns the bit on and puts back what it found, off or on, and an inner pair leaves an outer one's on",
          on("max", []),
          "off 0 enter 1 1 enter 0 1 leave 1 leave 0\non 1 enter 0 1 leave 1\n"
        )
        say(
          "a core without FEAT_DIT is asked for nothing, and the pair answers 0",
          on("cortex-a57", ["none"]),
          "00\n"
        )
      }
    }
    fs.rmSync(tree, { recursive: true, force: true })
  }
}
