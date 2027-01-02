/**
 * The programs of tests/link, and the checks of what a linked program and the general std modules do.
 */
import { spawn, spawnSync } from "node:child_process"
import crypto from "node:crypto"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { pathToFileURL } from "node:url"
import { openLinkGroups, readGroups } from "../link-groups.js"
import { baseKey as linkResultsBase, keysFrom, openLinkResults, reasonsLine } from "../link-results.js"
import { Tree, outputKey } from "../output-key.js"
import { withAllowPanics } from "../allow-panics.js"
import { defaultJobs, pool, run as spawnAsync } from "../pool.js"
import { NODE_FLAGS as emitTsNodeFlags } from "../differential/emit-ts.js"
import { urlFuzzVerdict } from "../link/std_url/verdict.js"
import { runFfiAbiChecks } from "../ffi-abi.js"
import { runFfiBufferChecks } from "../ffi-buffer.js"
import { checkGlob } from "../glob/check.js"
import { runRustChecks } from "../rust/check.js"
import { runFfiHandleChecks } from "../ffi-handle.js"
import { runFfiStringChecks } from "../ffi-string.js"
import { runFfiStructChecks } from "../ffi-struct.js"
import {
  HAS_CLANG,
  HAS_LLVM_AS,
  IS_MACHO,
  LINK_JOBS,
  LINK_READ_LATER,
  NATIVE_RUN_LIMIT,
  NISH,
  SHARD,
  SHARE,
  UPDATE_LINK_GOLDENS,
  WASI_SYSROOT,
  buildDir,
  caseArgs,
  caseLl,
  cases,
  casesDir,
  check,
  ciJob,
  clearCaseState,
  dealtHere,
  doNothing,
  fileFixtureCases,
  has,
  inNativeLane,
  leaveSection,
  linkDir,
  linkProfile,
  linkReported,
  linkKeysAt,
  linkResultsAt,
  linkShard,
  linkSpecimens,
  linkTests,
  llFilesIn,
  only,
  reportCase,
  reportLink,
  root,
  runLinkProgram,
  runNative,
  runUnderPrelude,
  selectedCases,
  selects,
  shown,
  skip,
  spawnNish,
  wasmHostLink,
  wasmHostTools,
  linkedSpecimens,
  pickedLinkTests,
  picks,
} from "./harness.js"
import { openSharing } from "./link-groups.js"
import {
  INDEX_OF_ANY_EDGES,
  LINK_SERIAL,
  TEXT_EDGES,
  TEXT_REFUSALS,
  withoutExact,
  withoutShare,
} from "./sections.js"

export const stdTemporalTzdataSections = () => {
  // ---- The embedded time zone database (WP64 S6) -----------------------------------
  //
  // `--embed-tzdata` compiles the IANA zones into the program in place of the
  // host's zone files. The program tests/link/std_temporal_tzdata_embedded runs
  // natively there; here the same source is built with `--profile wasi`, every
  // zone and only the named ones, run by examples/wasi-host.mjs, and held to
  // that native run's `expected.out`. The rest are native: a `--deterministic`
  // build with the flag runs, a zone the source never names misses under
  // `named` with a note naming the full flag, and a wasm32 build that reaches
  // the host's database at two sites is refused once.
  if (SHARD === 1 && picks("temporalTzdata") && selects("std_temporal_tzdata", "embed-tzdata", "wasi")) {
    const tzDir = path.join(buildDir, "temporal-tzdata")
    fs.rmSync(tzDir, { recursive: true, force: true })
    fs.mkdirSync(tzDir, { recursive: true })
    const embedDir = path.join(linkDir, "std_temporal_tzdata_embedded")
    const embedSource = path.join(embedDir, "main.ts")
    const embedWant = fs.readFileSync(path.join(embedDir, "expected.out"), "utf8")
    if (WASI_SYSROOT && has("wasm-ld")) {
      for (const flag of ["--embed-tzdata", "--embed-tzdata=named"]) {
        const out = path.join(tzDir, flag.endsWith("named") ? "named" : "all")
        const module = `${out}.wasm`
        const built = spawnNish(
          [embedSource, "-o", out + path.sep, "--link", module, "--profile", "wasi", flag],
          {
            cwd: root,
            encoding: "utf8",
          }
        )
        const ran =
          built.status === 0
            ? spawnSync("node", ["--no-warnings", "examples/wasi-host.mjs", module], {
                cwd: root,
                encoding: "utf8",
                timeout: 60000,
              })
            : built
        check(
          `std_temporal_tzdata: the \`--profile wasi ${flag}\` build (sysroot ${WASI_SYSROOT}) resolves IANA zones and prints the native run's lines`,
          ran.status === 0 && ran.stdout === embedWant,
          shown(ran)
        )
      }
    } else {
      skip(
        `skipped: std_temporal_tzdata: no WASI sysroot${has("wasm-ld") ? "" : " and no wasm-ld"} (set WASI_SYSROOT): the wasi builds with --embed-tzdata are not run`
      )
    }
    const detDir = path.join(tzDir, "deterministic")
    const detBuilt = spawnNish(
      [
        embedSource,
        "-o",
        detDir + path.sep,
        "--link",
        path.join(detDir, "app"),
        "--deterministic",
        "--embed-tzdata=named",
      ],
      { cwd: root, encoding: "utf8" }
    )
    const detRan =
      detBuilt.status === 0 ? spawnSync(path.join(detDir, "app"), [], { encoding: "utf8" }) : detBuilt
    check(
      "std_temporal_tzdata: a `--deterministic --embed-tzdata=named` build compiles and prints the zones its source names",
      detRan.status === 0 && detRan.stdout === embedWant,
      shown(detRan)
    )
    // A zone built at run time is not quoted, so `named` leaves it out.
    const missSource = path.join(tzDir, "miss.ts")
    fs.writeFileSync(
      missSource,
      [
        'import { instantFrom } from "nish/temporal"',
        "",
        "export const main = (): void => {",
        '  const city = "Tokyo"',
        '  const at = instantFrom("2024-01-01T00:00:00Z")',
        "  if (at.ok) {",
        '    const zoned = at.value.toZonedDateTimeISO("Asia/" + city)',
        "    console.log(zoned.ok ? zoned.value.toString() : zoned.error)",
        "  }",
        "}",
        "",
      ].join("\n")
    )
    for (const flag of ["--embed-tzdata", "--embed-tzdata=named"]) {
      const out = path.join(tzDir, flag.endsWith("named") ? "miss-named" : "miss-all")
      const built = spawnNish([missSource, "-o", out + path.sep, "--link", path.join(out, "app"), flag], {
        cwd: root,
        encoding: "utf8",
      })
      const ran = built.status === 0 ? spawnSync(path.join(out, "app"), [], { encoding: "utf8" }) : built
      if (flag.endsWith("named")) {
        check(
          "std_temporal_tzdata: under `--embed-tzdata=named` a zone the source never names misses, and the RangeError names `--embed-tzdata`",
          built.status === 0 &&
            ran.status === 0 &&
            ran.stdout.includes(
              '"Asia/Tokyo" is not a time zone (this build embeds only the zones its source names: build with --embed-tzdata for every zone)'
            ),
          shown(ran)
        )
      } else {
        check(
          "std_temporal_tzdata: under `--embed-tzdata` the same zone, built at run time, resolves",
          ran.status === 0 && ran.stdout === "2024-01-01T09:00:00+09:00[Asia/Tokyo]\n",
          shown(ran)
        )
      }
    }
    // Two sites reach the host's database: one refusal names the flag.
    const twiceSource = path.join(tzDir, "twice.ts")
    fs.writeFileSync(
      twiceSource,
      [
        'import { instantFrom, zonedDateTimeFrom } from "nish/temporal"',
        "",
        "export const main = (): void => {",
        '  const zoned = zonedDateTimeFrom("2024-03-10T12:00:00-04:00[America/New_York]")',
        "  console.log(zoned.ok ? zoned.value.toString() : zoned.error)",
        '  const at = instantFrom("2024-01-01T00:00:00Z")',
        "  if (at.ok) {",
        '    const paris = at.value.toZonedDateTimeISO("Europe/Paris")',
        "    console.log(paris.ok ? paris.value.toString() : paris.error)",
        "  }",
        "}",
        "",
      ].join("\n")
    )
    const twiceDir = path.join(tzDir, "twice")
    const twice = spawnNish(
      [
        twiceSource,
        "-o",
        twiceDir + path.sep,
        "--link",
        path.join(twiceDir, "app"),
        "--target",
        "wasm32",
        "--json",
      ],
      { cwd: root, encoding: "utf8" }
    )
    const twiceCodes = twice.stdout.split("\n").filter((line) => line.includes('"severity":"error"'))
    check(
      "std_temporal_tzdata: a wasm32 build that reaches the host's database at two sites is refused once, with NL2855",
      twice.status === 1 && twiceCodes.length === 1 && twiceCodes[0].includes('"code":"NL2855"'),
      shown(twice)
    )
    // epochNanosecondsI64 past either end of the i64 range answers an `Err` with
    // its RangeError, never wraps: one nanosecond past each end, Instant and
    // ZonedDateTime, each in a program of its own.
    const nsCases = [
      ["instant-low", 'instantFrom("1677-09-21T00:12:43.145224191Z")', "Instant"],
      ["instant-high", 'instantFrom("2262-04-11T23:47:16.854775808Z")', "Instant"],
      ["zoned-high", 'zonedDateTimeFrom("2262-04-11T23:47:16.854775808+00:00[UTC]")', "ZonedDateTime"],
    ]
    for (const [name, value, what] of nsCases) {
      const source = path.join(tzDir, `ns-${name}.ts`)
      fs.writeFileSync(
        source,
        [
          'import { instantFrom, zonedDateTimeFrom } from "nish/temporal"',
          "",
          "export const main = (): void => {",
          `  const at = ${value}`,
          "  if (at.ok) {",
          "    const ns = at.value.epochNanosecondsI64()",
          "    console.log(ns.ok ? `${ns.value}` : ns.error)",
          "  }",
          "}",
          "",
        ].join("\n")
      )
      const out = path.join(tzDir, `ns-${name}`)
      const built = spawnNish([source, "-o", out + path.sep, "--link", path.join(out, "app")], {
        cwd: root,
        encoding: "utf8",
      })
      const ran = built.status === 0 ? spawnSync(path.join(out, "app"), [], { encoding: "utf8" }) : built
      check(
        `std_temporal: ${what}.epochNanosecondsI64 one nanosecond past the i64 range (${name}) answers its RangeError`,
        built.status === 0 &&
          ran.status === 0 &&
          ran.stdout ===
            `RangeError: ${what}: epochNanosecondsI64 is outside the i64 range, 1677-09-21 to 2262-04-11\n`,
        shown(ran)
      )
    }
  }
}

/**
 * Which of `names` a shared program is built of: those `replayOf` has no record
 * for. A program that replays is not built at all.
 */
export const leftToShare = async (names, replayOf) => {
  const left = new Set()
  for (const name of names) {
    if ((await replayOf(name)) === null) {
      left.add(name)
    }
  }
  return left
}

export const poolLinkSelectedSections = async () => {
  const LINK_RESULTS_FILE = linkResultsAt >= 0 ? path.resolve(process.argv[linkResultsAt + 1] ?? "") : null
  // Each program is reported as soon as every program before it has been, so the
  // log moves while the pool runs. A program of `LINK_SERIAL` holds the report
  // at its place until the pool has drained and it has run alone; the programs
  // after it are reported then, in order, with it.
  const linkSelected = pickedLinkTests.filter((name) => linkShard(name) === SHARD)
  const linkRuns = new Array(linkSelected.length).fill(null)
  // `--link-results`: a program whose output key matches a run in which all its
  // checks passed replays that run's record (tests/link-results.js). An
  // `--update-link-goldens` run writes goldens, so it neither reads nor keeps.
  const linkTree = new Tree(root)
  const linkResults = openLinkResults({
    file: UPDATE_LINK_GOLDENS ? null : LINK_RESULTS_FILE,
    base:
      LINK_RESULTS_FILE === null
        ? ""
        : linkResultsBase({ argv: withoutShare(withoutExact(process.argv.slice(2))) }),
    keyOf:
      linkKeysAt >= 0 ? keysFrom(process.argv[linkKeysAt + 1]) : (name) => outputKey(linkTree, NISH, name),
    never: LINK_READ_LATER,
    shares: SHARE,
  })
  // Every answer has to be in before the programs are grouped.
  const replays = new Map()
  const replayOf = (name) => {
    if (!replays.has(name)) {
      replays.set(name, linkResults.lookup(name))
    }
    return replays.get(name)
  }
  const mayShare = linkSelected.filter((name) => SHARE.has(name))
  leaveSection()
  await pool(mayShare, LINK_JOBS, replayOf)
  const groups = SHARE.size === 0 ? {} : readGroups()
  const rules = openLinkGroups()
  const names = await leftToShare(mayShare, replayOf)
  const sharing =
    SHARE.size === 0
      ? null
      : await openSharing({
          rules,
          groups,
          names,
          outDir: path.join(buildDir, "link-groups"),
          alone: runLinkProgram,
        })
  if (sharing !== null) {
    console.log(`link groups: ${sharing.tests} test(s) in ${sharing.built} shared program(s)`)
    for (const program of sharing.programs) {
      reportCase(program)
    }
  }
  // Each shared program's own steps with its tests' records, which are kept
  // together once all are in. A program that did not build has its tests here
  // too: they pass alone, and replaying them would leave it out of the next run.
  const sharedRuns = rules.plan(groups, names).map(({ members }, at) => ({
    steps: sharing.programs[at].steps,
    members,
    records: new Map(),
  }))
  const sharedRunOf = new Map(sharedRuns.flatMap((run) => run.members.map((name) => [name, run])))
  const runOrReplay = async (name) => {
    const kept = await replayOf(name)
    if (kept !== null) {
      return { ...kept, name }
    }
    const record = await (sharing?.has(name) ? sharing.run(name) : runLinkProgram(name))
    const shared = sharedRunOf.get(name)
    if (shared === undefined) {
      await linkResults.keep(name, record)
    } else {
      shared.records.set(name, record)
    }
    return record
  }
  await pool(linkSelected, LINK_JOBS, async (name, at) => {
    linkRuns[at] = LINK_SERIAL.has(name) ? { serial: true } : await runOrReplay(name)
    while (
      linkReported < linkRuns.length &&
      linkRuns[linkReported] !== null &&
      !linkRuns[linkReported].serial
    ) {
      reportLink(linkRuns[linkReported])
    }
  })
  while (linkReported < linkRuns.length) {
    const at = linkReported
    reportLink(linkRuns[at].serial ? await runOrReplay(linkSelected[at]) : linkRuns[at])
  }
  for (const { steps, records } of sharedRuns) {
    await linkResults.keepShared(steps, records)
  }
  if (LINK_RESULTS_FILE !== null && !UPDATE_LINK_GOLDENS) {
    linkResults.save()
    console.log(
      `link results: ${linkResults.replayed.length} of ${linkSelected.length} program(s) replayed, ` +
        `${linkResults.kept.length} built and kept, ` +
        `${linkResults.refused.size} not kept${reasonsLine(linkResults.refused)}, ` +
        `${linkResults.unkeyed.size} given no key${reasonsLine(linkResults.unkeyed)}` +
        ` -> ${path.relative(root, LINK_RESULTS_FILE)}`
    )
  }
}

export const crossLinkSections = async () => {
  // WP78 S1: `nish --link --target` for the other Linux architecture. On a Linux
  // host with that triple's glibc (Debian's and Ubuntu's `libc6-dev-<arch>-cross`,
  // under `/usr/<triple>`, read through `NISH_SYSROOT=/`), lld and qemu-user, it
  // links its program both ways, runs the cross binary under qemu
  // and compares its stdout and exit status with the native build's. The
  // program prints, reads a file and keeps its lines in SQLite, so the runtime,
  // the C library and runtime/sqlite/ must all be built for the target. The
  // refusals (src/compile.ts `crossLinkFor`) are checked here too: NL3066 and
  // NL3068 also have tests/wordings and tests/link/cross_* cases, and NL3067 and NL3065 are provoked
  // only here (tests/wordings/unreachable.txt).
  if (dealtHere("crossLink")) {
    const crossDir = path.join(buildDir, "cross-link")
    fs.rmSync(crossDir, { recursive: true, force: true })
    fs.mkdirSync(crossDir, { recursive: true })
    // The program prints, reads the file its first argument names, and keeps that
    // file's lines in an in-memory SQLite database.
    const program = path.join(crossDir, "main.ts")
    fs.writeFileSync(
      program,
      `import { OPEN_CREATE, OPEN_READWRITE, openDatabase } from "nish/sqlite";

export const main = (): i32 => {
  console.log("cross_link: hello");
  const args = process.argv;
  if (args.length < 2) return 3;
  const read = readFileSync(args[1]);
  if (read.isErr()) return 4;
  const text = read.value;
  const db = openDatabase(":memory:", OPEN_READWRITE | OPEN_CREATE).expect("open");
  db.exec("CREATE TABLE t(line TEXT)").expect("create");
  const insert = db.prepare("INSERT INTO t VALUES (?1)").expect("prepare");
  // The lines, each ended by a newline; an empty one is not kept.
  let start = 0;
  for (let i = 0; i < text.length; i++) {
    if (text.charCodeAt(i) === 10) {
      if (i > start) {
        insert.bindText(1, text.slice(start, i)).expect("bind");
        insert.step().expect("insert");
        insert.reset().expect("reset");
      }
      start = i + 1;
    }
  }
  const rows = db.prepare("SELECT count(*), max(length(line)) FROM t").expect("prepare");
  if (!rows.step().expect("step")) return 5;
  console.log(\`read \${text.length} bytes: \${rows.columnI64(0)} lines, the longest \${rows.columnI64(1)}\`);
  db.close().expect("close");
  return 7;
};
`
    )
    const [other, gnu, qemu] =
      process.arch === "arm64"
        ? ["x86_64-unknown-linux-gnu", "x86_64-linux-gnu", "qemu-x86_64"]
        : ["aarch64-unknown-linux-gnu", "aarch64-linux-gnu", "qemu-aarch64"]
    const env = (extra = {}) => ({ ...process.env, XDG_CACHE_HOME: path.join(crossDir, "cache"), ...extra })
    /** `nish <program> -o <dir>/ --link <out> --json ...flags`, writing under crossDir. */
    const link = (out, flags = [], extra = {}) =>
      spawnNish(
        [
          program,
          "-o",
          path.join(crossDir, `${out}-ir`) + "/",
          "--link",
          path.join(crossDir, out),
          "--json",
          ...flags,
        ],
        { cwd: root, encoding: "utf8", env: env(extra) }
      )
    /** Whether a refusal answered exit 2, one `code` diagnostic naming `needle`, and wrote nothing. */
    const refused = (r, out, code, needle) =>
      r.status === 2 &&
      r.stdout.includes(`"code":"${code}"`) &&
      r.stdout.includes(needle) &&
      !fs.existsSync(path.join(crossDir, out)) &&
      !fs.existsSync(path.join(crossDir, `${out}-ir`))
    const detail = (r) => `status ${r.status}\n${r.stdout}${r.stderr}`

    // WP78 S3: the release guide's workflow. Its `Build` and `Archive` steps are
    // read out of the page and run here, by `bash -e` as a runner does, on
    // examples/release-binaries and with the compiler under test as `nish`: the
    // `linux` job's on Linux, the `macos` job's on macOS. That lane is deferred on
    // a pull request, so Linux also runs the `macos` job's with stand-ins for
    // `nish` and `lipo`, which hold the page's triples, paths and names. The steps
    // that install, attest, upload and publish need GitHub and are not run.
    const recipe = fs.readFileSync(path.join(root, "docs/guide/using-nish/releasing-binaries.md"), "utf8")
    const recipeDir = (job) => path.join(crossDir, `recipe-${job}`)
    /** The script of the step `name` of the page's `job`; one that fails if the page has none. */
    const recipeStep = (job, name) => {
      const yaml = /^```yaml\n([\s\S]*?)^```/m.exec(recipe)?.[1] ?? ""
      const run = new RegExp(`^ {6}- name: ${name}\\n {8}run: \\|\\n((?: {10}.*\\n?|\\n)+)`, "m").exec(
        ciJob(yaml, job)
      )
      return run === null
        ? `echo "the page's ${job} job has no ${name} step" >&2; exit 9\n`
        : run[1].replace(/^ {10}/gm, "")
    }
    /** The line of the page's `sh` fences that holds `needle`; one that fails if none does. */
    const recipeLine = (needle) =>
      [...recipe.matchAll(/^```sh\n([\s\S]*?)^```/gm)]
        .flatMap((m) => m[1].split("\n"))
        .find((l) => l.includes(needle)) ?? `echo "the page has no command with ${needle}" >&2; exit 9`
    /** Runs `script` in `dir` of the directory `job` was built in, with that job's `bin/` first on PATH. */
    const recipeRun = (job, script, dir = "") =>
      spawnSync("bash", ["-e", "-c", script], {
        cwd: path.join(recipeDir(job), dir),
        encoding: "utf8",
        env: env({
          PATH: `${path.join(recipeDir(job), "bin")}${path.delimiter}${process.env.PATH}`,
          NISH_SYSROOT: "",
        }),
      })
    /** Makes the directory `job` is built in: the example, and the `tools` its PATH starts with, by name. */
    const recipeCheckout = (job, tools) => {
      fs.mkdirSync(path.join(recipeDir(job), "bin"), { recursive: true })
      fs.copyFileSync(
        path.join(root, "examples/release-binaries/main.ts"),
        path.join(recipeDir(job), "main.ts")
      )
      for (const [name, script] of Object.entries(tools)) {
        fs.writeFileSync(path.join(recipeDir(job), "bin", name), `#!/bin/sh\n${script}\n`, { mode: 0o755 })
      }
    }
    /** Runs the page's `job` on the example, and checks what it archived and that the page's checksum line accepts it. `note` ends each check's name. */
    const recipeBuild = (job, tools = { nish: `exec '${NISH}' "$@"` }, note = "") => {
      const sumFile = `SHA256SUMS-${job}`
      recipeCheckout(job, tools)
      const built = recipeRun(job, recipeStep(job, "Build"))
      const archived = recipeRun(job, recipeStep(job, "Archive"))
      const release = path.join(recipeDir(job), "release")
      const files = fs.existsSync(release) ? fs.readdirSync(release).sort().join(" ") : ""
      check(
        `cross_link: the release guide's ${job} job builds and archives both architectures${note}`,
        built.status === 0 &&
          archived.status === 0 &&
          files === `${sumFile} hello-${job}-arm64.tar.gz hello-${job}-x86_64.tar.gz`,
        `build: ${detail(built)}\narchive: ${detail(archived)}\nrelease/: ${files}`
      )
      // One archive beside the list, as someone who downloaded it has.
      for (const arch of ["x86_64", "arm64"]) {
        const download = `download-${arch}`
        fs.mkdirSync(path.join(recipeDir(job), download))
        const archive = `hello-${job}-${arch}.tar.gz`
        const fetched = recipeRun(job, `cp release/${sumFile} release/${archive} ${download}`)
        const sums = recipeRun(job, recipeLine(sumFile), download)
        const unpacked = recipeRun(job, `tar -xzf ${archive}`, download)
        check(
          `cross_link: the release guide's checksum command accepts ${archive} alone, and it unpacks to hello${note}`,
          fetched.status === 0 &&
            sums.status === 0 &&
            sums.stdout === `${archive}: OK\n` &&
            unpacked.status === 0 &&
            fs.existsSync(path.join(recipeDir(job), download, "hello")),
          `${detail(fetched)}\n${detail(sums)}\n${detail(unpacked)}`
        )
      }
    }
    /** Runs the macOS `Archive` step again with the page's universal-binary lines where the page puts them. */
    const recipeUniversal = () => {
      const lines = ["mkdir dist/macos-universal", "lipo -create", "hello-macos-universal"]
        .map((needle) => `${recipeLine(needle)}\n`)
        .join("")
      const r = recipeRun(
        "macos",
        `rm -r release\n${recipeStep("macos", "Archive").replace(/^cd release$/m, (cd) => lines + cd)}`
      )
      const sums = path.join(recipeDir("macos"), "release", "SHA256SUMS-macos")
      const listed = fs.existsSync(sums) ? fs.readFileSync(sums, "utf8") : ""
      return {
        ok: r.status === 0 && listed.includes("  hello-macos-universal.tar.gz\n"),
        detail: `${detail(r)}\n${listed}`,
      }
    }
    /** Whether a run of an unpacked binary exited 0 and named the machine it was built for. */
    const greets = (r, machine) => r.status === 0 && r.stdout === `hello from ${machine}\n`
    // The page ends its statements with `;`, as every guide page does, and the
    // formatted example does not. The example alone opens with a doc comment.
    const pageProgram = (/^```ts\n([\s\S]*?)^```/m.exec(recipe)?.[1] ?? "").replace(/;$/gm, "")
    check(
      "cross_link: the release guide's program is examples/release-binaries/main.ts",
      pageProgram.length > 0 &&
        fs
          .readFileSync(path.join(root, "examples/release-binaries/main.ts"), "utf8")
          .replace(/^\/\*\*[\s\S]*?\*\/\n/, "") === pageProgram,
      pageProgram
    )
    /** A counted skip for `what`, or a failure on CI's x86-64 Linux runner, which installs every tool this section uses. */
    const lacking = (what, missing) => {
      const text = `cross_link: ${what}: ${missing.join(", ")} not installed`
      if (process.env.GITHUB_ACTIONS === "true" && process.platform === "linux" && process.arch === "x64") {
        check(text, false, "CI installs these, and a skip there would read as a pass nobody ran")
      } else {
        skip(text)
      }
    }

    if (process.platform === "darwin") {
      // A Linux triple from macOS: refused before anything is compiled.
      const r = link("linux-from-mac", ["--target", "x86_64-unknown-linux-gnu"], { NISH_SYSROOT: "/" })
      check(
        "cross_link: --link --target a Linux triple on macOS is refused, NL3065, exit 2, and writes nothing",
        refused(r, "linux-from-mac", "NL3065", "a Linux binary is not yet linked on this host"),
        detail(r)
      )
      // WP78 S2: the other macOS architecture, against the SDK. The binary is
      // checked by `lipo`, not run: Rosetta is not on every runner.
      const [macHost, macOther, hostArch, otherArch] =
        process.arch === "arm64"
          ? ["aarch64-apple-darwin", "x86_64-apple-darwin", "arm64", "x86_64"]
          : ["x86_64-apple-darwin", "aarch64-apple-darwin", "x86_64", "arm64"]
      // Named, not spelled at the spawn: knip reports a literal there as an unlisted binary.
      const lipo = "lipo"
      const absent = ["clang", "xcrun", lipo].filter((tool) => !has(tool))
      if (absent.length > 0) {
        skip(`cross_link: the ${macOther} link: ${absent.join(", ")} not installed`)
      } else {
        const cacheRoot = path.join(crossDir, "cache", "nish", "runtime")
        const entries = () => (fs.existsSync(cacheRoot) ? fs.readdirSync(cacheRoot).sort() : [])
        const holds = (out, arch) =>
          spawnSync(lipo, [path.join(crossDir, out), "-verify_arch", arch]).status === 0
        const plain = link("mac-plain")
        const plainEntries = entries()
        const native = link("mac-native", ["--target", macHost])
        check(
          `cross_link: --target ${macHost} on its own host links as no --target does, from the same cache entries`,
          plain.status === 0 &&
            native.status === 0 &&
            holds("mac-native", hostArch) &&
            plainEntries.length === 2 &&
            entries().join(" ") === plainEntries.join(" "),
          `${detail(plain)}\n${detail(native)}\n${entries().join(" ")}`
        )
        const cross = link("mac-cross", ["--target", macOther])
        const crossEntries = entries()
        check(
          `cross_link: --link --target ${macOther} links a Mach-O for ${otherArch} alone`,
          cross.status === 0 && holds("mac-cross", otherArch) && !holds("mac-cross", hostArch),
          detail(cross)
        )
        check(
          "cross_link: the macOS cross link caches its runtime and SQLite apart from the native link's",
          crossEntries.length === 4 && plainEntries.every((e) => crossEntries.includes(e)),
          `native ${plainEntries.join(" ")}\ncross ${crossEntries.join(" ")}`
        )
        recipeBuild("macos")
        const own = recipeRun("macos", `./download-${hostArch}/hello`)
        check(
          "cross_link: the release guide's binary for this Mac runs, exit 0",
          greets(own, `darwin ${process.arch}`),
          detail(own)
        )
        const holdsOnly = (arch, not) =>
          holds(`recipe-macos/download-${arch}/hello`, arch) &&
          !holds(`recipe-macos/download-${arch}/hello`, not)
        check(
          "cross_link: each of the release guide's macOS binaries holds its own architecture alone",
          holdsOnly("x86_64", "arm64") && holdsOnly("arm64", "x86_64")
        )
        const joined = recipeUniversal()
        const universal = recipeRun("macos", "./dist/macos-universal/hello")
        check(
          "cross_link: the release guide's lipo command makes one binary for both architectures, and it runs",
          joined.ok &&
            holds("recipe-macos/dist/macos-universal/hello", "x86_64") &&
            holds("recipe-macos/dist/macos-universal/hello", "arm64") &&
            greets(universal, `darwin ${process.arch}`),
          `${joined.detail}\n${detail(universal)}`
        )
      }
    } else if (process.platform !== "linux") {
      skip(`cross_link: ${process.platform} is not a host the cross link runs or refuses on`)
    } else {
      const mac = link("mac", ["--target", "aarch64-apple-darwin"], { NISH_SYSROOT: "/" })
      check(
        "cross_link: --link --target a macOS triple on Linux is refused, NL3068, exit 2, and writes nothing",
        refused(mac, "mac", "NL3068", "https://nishlang.com/using-nish/releasing-binaries"),
        detail(mac)
      )
      if (!has("shasum")) {
        lacking("the release guide's macos job with stand-in tools", ["shasum"])
      } else {
        // The stand-in's "binary" is the triple it was asked for, so what is unpacked says which build it came from.
        const nish = (triple) =>
          `[ "$*" = "main.ts --link $3 --target $5" ] || exit 2\necho "${triple}" > "$3"`
        // `-verify_arch` as the real one answers it, by its exit status, and `-create` as a concatenation.
        const lipo = `case "$2 $#" in
"-verify_arch 3") [ "$(sed 's/^aarch64/arm64/; s/-.*//' "$1")" = "$3" ] ;;
"-output 5") [ "$1" = "-create" ] || exit 2; cat "$4" "$5" > "$3" ;;
*) exit 2 ;;
esac`
        recipeBuild("macos", { nish: nish("$5"), lipo }, " (stand-in nish and lipo)")
        // Nish 0.75.0 on a Mac ignores which macOS triple it is given.
        for (const triple of ["aarch64-apple-darwin", "x86_64-apple-darwin"]) {
          const job = `macos-only-${triple}`
          recipeCheckout(job, { nish: nish(triple), lipo })
          const built = recipeRun(job, recipeStep("macos", "Build"))
          check(
            `cross_link: the release guide's macos job fails when nish builds both binaries for ${triple} (stand-in nish and lipo)`,
            built.status === 1 &&
              ["x86_64", "arm64"].every((arch) =>
                fs.existsSync(path.join(recipeDir(job), `dist/macos-${arch}/hello`))
              ),
            detail(built)
          )
        }
        const triples = recipeRun("macos", "cat download-x86_64/hello download-arm64/hello")
        check(
          "cross_link: each of the release guide's macOS archives holds the build for its own triple (stand-in nish and lipo)",
          triples.stdout === "x86_64-apple-darwin\naarch64-apple-darwin\n",
          detail(triples)
        )
        const joined = recipeUniversal()
        const inside = recipeRun("macos", "tar -xzOf release/hello-macos-universal.tar.gz hello")
        check(
          "cross_link: the release guide's universal binary is archived from both builds, and the sums list it (stand-in nish and lipo)",
          joined.ok && inside.stdout === triples.stdout,
          `${joined.detail}\n${detail(inside)}`
        )
      }
      // CI's `examples` job reads the release example's stdout pin for x86-64 Linux
      // alone, so scripts/smoke.sh runs here as each host: a stand-in `uname`, and
      // a stand-in `nish` whose binary prints what the example does there.
      const smokeDir = path.join(crossDir, "smoke")
      for (const from of [
        "scripts/smoke.sh",
        "scripts/nish-compiler.sh",
        "examples/release-binaries",
        "tests/smoke",
      ]) {
        fs.cpSync(path.join(root, from), path.join(smokeDir, from), { recursive: true })
      }
      const smokeTools = {
        uname: 'echo "$SMOKE_UNAME"',
        nish: `printf '#!/bin/sh\\necho "hello from %s"\\n' "$SMOKE_MACHINE" > "$3" && chmod +x "$3"`,
      }
      fs.mkdirSync(path.join(smokeDir, "bin"))
      for (const [name, script] of Object.entries(smokeTools)) {
        fs.writeFileSync(path.join(smokeDir, "bin", name), `#!/bin/sh\n${script}\n`, { mode: 0o755 })
      }
      for (const [uname, machine] of [
        ["Linux x86_64", "linux x64"],
        ["Linux aarch64", "linux arm64"],
        ["Darwin arm64", "darwin arm64"],
        ["Darwin x86_64", "darwin x64"],
      ]) {
        const smoked = spawnSync("bash", ["scripts/smoke.sh"], {
          cwd: smokeDir,
          encoding: "utf8",
          env: env({
            PATH: `${path.join(smokeDir, "bin")}${path.delimiter}${process.env.PATH}`,
            NISH: path.join(smokeDir, "bin", "nish"),
            CC: "unused",
            SMOKE_UPDATE: "",
            SMOKE_UNAME: uname,
            SMOKE_MACHINE: machine,
          }),
        })
        check(
          `cross_link: scripts/smoke.sh finds the release example's stdout pin on ${uname} (stand-in uname and nish)`,
          smoked.status === 0 && smoked.stdout.includes("smoke: 1 program(s) built"),
          detail(smoked)
        )
      }
      const noSysroot = link("no-sysroot", ["--target", other], { NISH_SYSROOT: "" })
      check(
        `cross_link: --link --target ${other} with NISH_SYSROOT empty is refused, NL3066, exit 2, and writes nothing`,
        refused(noSysroot, "no-sysroot", "NL3066", "needs NISH_SYSROOT"),
        detail(noSysroot)
      )
      // A sysroot that is no directory is refused before the IR is written, not by build.sh after it.
      const noDir = link("no-dir", ["--target", other], {
        NISH_SYSROOT: path.join(crossDir, "no-such-sysroot"),
      })
      check(
        `cross_link: --link --target ${other} with NISH_SYSROOT naming no directory is refused, NL3066, exit 2, and writes nothing`,
        refused(noDir, "no-dir", "NL3066", "is not a directory"),
        detail(noDir)
      )
      // A PATH that holds no ld.lld: an empty directory, since `/bin` is `/usr/bin` here.
      const emptyPath = path.join(crossDir, "empty-path")
      fs.mkdirSync(emptyPath, { recursive: true })
      const noLld = link("no-lld", ["--target", other], { NISH_SYSROOT: "/", PATH: emptyPath })
      check(
        `cross_link: --link --target ${other} with no ld.lld on PATH is refused, NL3067, exit 2, and writes nothing`,
        refused(noLld, "no-lld", "NL3067", "ld.lld is not on PATH"),
        detail(noLld)
      )
      // The host's own triple, spelled out, is a native link and needs no sysroot.
      const hostTriple = process.arch === "arm64" ? "aarch64-unknown-linux-gnu" : "x86_64-unknown-linux-gnu"
      const missing = [
        HAS_CLANG ? "" : "clang",
        has("ld.lld") ? "" : "ld.lld",
        has(qemu) ? "" : qemu,
        fs.existsSync(path.join("/usr", gnu, "lib", "libc.so"))
          ? ""
          : `/usr/${gnu}/lib/libc.so (libc6-dev-*-cross)`,
      ].filter((m) => m.length > 0)
      if (missing.length > 0) {
        lacking(`the ${other} link and its qemu run`, missing)
      } else {
        const input = path.join(crossDir, "input.txt")
        fs.writeFileSync(input, "one\ntwo lines\nthree\n\nfour, the longest line\n")
        const cacheRoot = path.join(crossDir, "cache", "nish", "runtime")
        const entries = () => (fs.existsSync(cacheRoot) ? fs.readdirSync(cacheRoot).sort() : [])
        const native = link("native", ["--target", hostTriple], { NISH_SYSROOT: "" })
        const nativeEntries = entries()
        const nativeRun = spawnSync(path.join(crossDir, "native"), [input], { encoding: "utf8" })
        check(
          `cross_link: --target ${hostTriple} on its own host links natively with no NISH_SYSROOT, and the program runs`,
          native.status === 0 &&
            nativeRun.status === 7 &&
            nativeRun.stdout === "cross_link: hello\nread 44 bytes: 4 lines, the longest 22\n",
          `${detail(native)}\nrun: status ${nativeRun.status}\n${nativeRun.stdout}${nativeRun.stderr}`
        )
        const cross = link("cross", ["--target", other], { NISH_SYSROOT: "/" })
        const crossEntries = entries()
        // The ELF header's e_machine, at byte 18: 183 is aarch64, 62 is x86-64.
        const crossOut = path.join(crossDir, "cross")
        const head = fs.existsSync(crossOut) ? fs.readFileSync(crossOut).subarray(0, 20) : Buffer.alloc(0)
        const machine =
          head.length === 20 && head.toString("latin1", 0, 4) === "\x7fELF" ? head.readUInt16LE(18) : -1
        check(
          `cross_link: --link --target ${other} with NISH_SYSROOT=/ links an ELF for ${other.split("-")[0]}`,
          cross.status === 0 && machine === (other.startsWith("aarch64") ? 183 : 62),
          `${detail(cross)}\ne_machine ${machine}`
        )
        // The cross build's runtime and SQLite entries are its own: the key names
        // the triple and the sysroot (src/driver/run-cache.ts `crossLine`).
        check(
          "cross_link: the cross link caches its runtime and SQLite apart from the native link's",
          nativeEntries.length === 2 &&
            crossEntries.length === 4 &&
            nativeEntries.every((e) => crossEntries.includes(e)),
          `native ${nativeEntries.join(" ")}\ncross ${crossEntries.join(" ")}`
        )
        const crossRun = spawnSync(
          qemu,
          ["-L", path.join("/usr", gnu), path.join(crossDir, "cross"), input],
          {
            encoding: "utf8",
          }
        )
        check(
          `cross_link: the ${other} binary under ${qemu} prints and exits as the native one does`,
          crossRun.status === nativeRun.status &&
            crossRun.stdout === nativeRun.stdout &&
            crossRun.stdout.length > 0,
          `cross: status ${crossRun.status}\n${crossRun.stdout}${crossRun.stderr}\nnative: status ${nativeRun.status}\n${nativeRun.stdout}`
        )
        const again = link("cross-again", ["--target", other], { NISH_SYSROOT: "/" })
        check(
          "cross_link: a second cross link reuses its cache entries and adds none",
          again.status === 0 && entries().join(" ") === crossEntries.join(" "),
          `${detail(again)}\n${entries().join(" ")}`
        )
        // `/` spelled relative to the working directory: nish makes it absolute
        // before build.sh changes into runtime/, so the key is the one `/` gave.
        const relative = path.relative(root, "/")
        const viaRelative = link("cross-relative", ["--target", other], { NISH_SYSROOT: relative })
        check(
          `cross_link: NISH_SYSROOT=${relative} (relative) links and keys its cache as the absolute sysroot does`,
          viaRelative.status === 0 && entries().join(" ") === crossEntries.join(" "),
          `${detail(viaRelative)}\n${entries().join(" ")}`
        )
        if (process.arch === "x64") {
          recipeBuild("linux")
          const own = recipeRun("linux", "./download-x86_64/hello")
          const emulated = recipeRun("linux", `${qemu} -L /usr/${gnu} ./download-arm64/hello`)
          check(
            `cross_link: the release guide's Linux binaries run, exit 0, the ARM64 one under ${qemu}`,
            greets(own, "linux x64") && greets(emulated, "linux arm64"),
            `${detail(own)}\n${detail(emulated)}`
          )
          const floors = ["x86_64", "arm64"].map((arch) =>
            recipeRun("linux", recipeLine("readelf -V"), `download-${arch}`)
          )
          check(
            "cross_link: the release guide's readelf command names one glibc version for each Linux binary",
            floors.every((r) => r.status === 0 && /^GLIBC_2\.\d+\n$/.test(r.stdout)),
            floors.map(detail).join("\n")
          )
        } else {
          skip(
            `cross_link: the release guide's linux job, whose commands are an x86-64 machine's, on ${process.arch}`
          )
        }
        // build.sh on its own makes a relative --sysroot absolute before it
        // compiles SQLite inside runtime/sqlite/. Clang here finds the target's
        // headers whatever the sysroot names, so the link alone cannot show a
        // relative one read from the wrong directory: CC is a wrapper that
        // refuses, by its exit status, any --sysroot= that is not absolute.
        const wrapper = path.join(crossDir, "cc-absolute-sysroot.sh")
        fs.writeFileSync(
          wrapper,
          `#!/usr/bin/env bash
for arg in "$@"; do
  case "$arg" in
    --sysroot=/*) ;;
    --sysroot=*) exit 97 ;;
  esac
done
exec clang "$@"
`,
          { mode: 0o755 }
        )
        const shOut = path.join(crossDir, "cross-sh")
        const ir = path.join(crossDir, "cross-ir")
        const sh = spawnSync(
          "bash",
          [
            path.join(root, "scripts", "build.sh"),
            path.join(ir, "main.ll"),
            path.join(ir, "sqlite.ll"),
            path.join(root, "runtime", "runtime.c"),
            "-o",
            shOut,
            "--profile",
            "debug",
            "--target",
            other,
            "--sysroot",
            relative,
          ],
          { cwd: root, encoding: "utf8", env: { ...process.env, CC: wrapper } }
        )
        const shRun =
          sh.status === 0
            ? spawnSync(qemu, ["-L", path.join("/usr", gnu), shOut, input], { encoding: "utf8" })
            : null
        check(
          `cross_link: scripts/build.sh --target ${other} --sysroot ${relative} (relative) hands every compile an absolute sysroot, and the binary runs`,
          shRun !== null && shRun.status === nativeRun.status && shRun.stdout === nativeRun.stdout,
          `status ${sh.status}\n${sh.stdout}${sh.stderr}\n${shRun === null ? "" : `run: ${shRun.status}\n${shRun.stdout}${shRun.stderr}`}`
        )
      }
    }

    // WP78 S2: what scripts/build.sh hands the C compiler for a macOS triple,
    // read on any host: `uname`, `xcrun` and CC are stand-ins on PATH, and the
    // CC writes one file per call, its arguments one to a line, then an empty
    // output. The real link is the macOS branch above.
    if (process.platform !== "win32") {
      const shims = path.join(crossDir, "darwin-shims")
      const sdk = path.join(crossDir, "MacOSX.sdk")
      fs.mkdirSync(shims, { recursive: true })
      fs.mkdirSync(sdk, { recursive: true })
      // build.sh looks for SDL3 and wgpu-native in its own checkout's build/gfx/,
      // which scripts/fetch-gfx.sh may have filled, so these rows run a copy of it
      // from a root that holds runtime/ and no build/.
      const bareRoot = path.join(crossDir, "bare-root")
      const bareBuildSh = path.join(bareRoot, "scripts", "build.sh")
      fs.mkdirSync(path.dirname(bareBuildSh), { recursive: true })
      fs.copyFileSync(path.join(root, "scripts", "build.sh"), bareBuildSh)
      fs.symlinkSync(path.join(root, "runtime"), path.join(bareRoot, "runtime"))
      const shim = (name, body) =>
        fs.writeFileSync(path.join(shims, name), `#!/usr/bin/env bash\n${body}`, { mode: 0o755 })
      shim("uname", `case "\${1-}" in -m) echo arm64 ;; *) echo "\${SHIM_OS:-Darwin}" ;; esac\n`)
      shim("xcrun", `[ "$*" = --show-sdk-path ] && [ -n "\${SHIM_SDK-}" ] || exit 1\necho "$SHIM_SDK"\n`)
      shim(
        "recording-cc",
        `case "\${1-}" in
  -dumpmachine) echo arm64-apple-darwin; exit 0 ;;
  -print-prog-name=*) echo true; exit 0 ;;
esac
printf '%s\\n' "$@" > "$(mktemp "$SHIM_CALLS/call.XXXXXX")"
case " $* " in *" -E "*) seq -f "void nish_init%.0f(void);" "\${SHIM_ENTRIES-1}" ;; esac
while [ $# -gt 0 ]; do
  if [ "$1" = -o ]; then : > "$2"; fi
  shift
done
`
      )
      // A module that calls SQLite, so its unit is compiled too, and one that calls runtime/gfx/.
      const sqliteLl = path.join(crossDir, "darwin.ll")
      const gfxLl = path.join(crossDir, "darwin-gfx.ll")
      fs.writeFileSync(sqliteLl, "declare i32 @sqlite3_initialize()\n")
      fs.writeFileSync(gfxLl, "declare void @nishgfx_shim()\n")
      /** build.sh under the stand-ins: its result, and each CC call's arguments. */
      const shimmed = (name, flags, extra = {}, module = sqliteLl) => {
        const calls = path.join(crossDir, `darwin-calls-${name}`)
        fs.mkdirSync(calls, { recursive: true })
        const r = spawnSync(
          "bash",
          [
            bareBuildSh,
            module,
            path.join(root, "runtime", "runtime.c"),
            "-o",
            path.join(crossDir, `darwin-${name}`),
            ...flags,
          ],
          {
            cwd: root,
            encoding: "utf8",
            env: {
              ...process.env,
              NISH_GFX_PREFIX: "",
              PATH: `${shims}${path.delimiter}${process.env.PATH}`,
              CC: path.join(shims, "recording-cc"),
              SHIM_CALLS: calls,
              SHIM_SDK: sdk,
              ...extra,
            },
          }
        )
        const argvs = fs
          .readdirSync(calls)
          .map((f) => fs.readFileSync(path.join(calls, f), "utf8").split("\n"))
        return { r, argvs }
      }
      const intel = "x86_64-apple-darwin"
      const arm = "aarch64-apple-darwin"
      for (const triple of [intel, arm]) {
        for (const profile of ["debug", "speed", "size"]) {
          const { r, argvs } = shimmed(`${triple}-${profile}`, ["--profile", profile, "--target", triple])
          const targeted = argvs.filter(
            (a) =>
              a.includes(`--target=${triple}`) &&
              a[a.indexOf("-isysroot") + 1] === sdk &&
              !a.some((arg) => arg.startsWith("--sysroot") || arg.startsWith("-fuse-ld"))
          )
          check(
            `cross_link: scripts/build.sh --target ${triple} --profile ${profile} hands every compile and the link the triple and xcrun's SDK`,
            r.status === 0 &&
              argvs.some((a) => a.some((arg) => arg.endsWith("nish-sqlite.c"))) &&
              argvs.some((a) => !a.includes("-c")) &&
              targeted.length === argvs.length,
            `${detail(r)}\n${targeted.length} of ${argvs.length} calls targeted\n${argvs.map((a) => a.join(" ")).join("\n")}`
          )
        }
      }
      // A library also preprocesses nish.h and joins its objects, each a call of its own.
      const dylib = shimmed("dylib", ["--profile", "speed", "--target", intel, "--lib", "shared"])
      check(
        `cross_link: scripts/build.sh --target ${intel} --lib shared hands the preprocessor, the joins and the link the triple and xcrun's SDK`,
        dylib.r.status === 0 &&
          ["-E", "-r", "-dynamiclib"].every((flag) => dylib.argvs.some((a) => a.includes(flag))) &&
          dylib.argvs.every((a) => a.includes(`--target=${intel}`) && a[a.indexOf("-isysroot") + 1] === sdk),
        `${detail(dylib.r)}\n${dylib.argvs.map((a) => a.join(" ")).join("\n")}`
      )
      // The stand-in's empty objects define nothing, and grep reads no input when its pattern file
      // is empty: more names than a pipe holds stop a writer piped into it, with status 141.
      const wide = shimmed("wide", ["--profile", "speed", "--target", intel, "--lib", "shared"], {
        SHIM_ENTRIES: "30000",
      })
      check(
        "cross_link: scripts/build.sh --lib shared links when nish.h names 30000 functions and the objects define none",
        wide.r.status === 0 && wide.argvs.some((a) => a.includes("-dynamiclib")),
        detail(wide.r)
      )
      const untargeted = shimmed("native", ["--profile", "speed"], { SHIM_SDK: "" })
      check(
        "cross_link: scripts/build.sh on macOS with no --target passes no triple and no SDK, and asks xcrun for none",
        untargeted.r.status === 0 &&
          untargeted.argvs.length > 0 &&
          untargeted.argvs.every((a) => !a.some((arg) => arg.startsWith("--target") || arg === "-isysroot")),
        `${detail(untargeted.r)}\n${untargeted.argvs.map((a) => a.join(" ")).join("\n")}`
      )
      for (const [name, flags, extra, needle, module] of [
        [
          "no-sdk",
          ["--target", intel],
          { SHIM_SDK: "" },
          "needs the macOS SDK, and xcrun --show-sdk-path names none",
        ],
        ["sdk-gone", ["--target", intel], { SHIM_SDK: `${sdk}-gone` }, "needs the macOS SDK"],
        ["sysroot", ["--target", intel, "--sysroot", "/"], {}, `--target ${intel} takes no --sysroot`],
        ["on-linux", ["--target", intel], { SHIM_OS: "Linux" }, "links on a macOS host, not Linux"],
        [
          "linux",
          ["--target", "x86_64-unknown-linux-gnu", "--sysroot", "/"],
          {},
          "links on a Linux host, not Darwin",
        ],
        ["cpu", ["--target", arm, "--cpu", "x86-64-v3"], {}, `--target ${arm} does not take it`],
        [
          "gfx",
          ["--target", intel],
          {},
          "build/gfx/macos-x86_64/include/SDL3/SDL.h is not there: run scripts/fetch-gfx.sh on a Mac of that architecture",
          gfxLl,
        ],
      ]) {
        const { r, argvs } = shimmed(name, ["--profile", "debug", ...flags], extra, module)
        check(
          `cross_link: scripts/build.sh ${flags.join(" ")} (${name}) is refused, exit 2, before any compile`,
          r.status === 2 && r.stderr.includes(needle) && argvs.length === 0,
          detail(r)
        )
      }

      // A package's link inputs, under the same stand-ins: what reaches a macOS link,
      // and dsymutil, which reads a linked image and fails on an archive.
      const packageC = path.join(crossDir, "darwin-package.c")
      const dsymCalls = path.join(crossDir, "darwin-dsymutil-calls")
      fs.writeFileSync(packageC, "int package_c(void) { return 1; }\n")
      shim("recording-dsymutil", `printf '%s\\n' "$*" >> "$SHIM_DSYM"\n`)
      shim("writing-ar", `: > "$2"\n`)
      shim(
        "package-cc",
        `case "\${1-}" in
  -print-prog-name=dsymutil) echo "${path.join(shims, "recording-dsymutil")}"; exit 0 ;;
  -print-prog-name=llvm-ar) echo "${path.join(shims, "writing-ar")}"; exit 0 ;;
esac
exec "${path.join(shims, "recording-cc")}" "$@"
`
      )
      const packaged = (name, flags) => {
        fs.writeFileSync(dsymCalls, "")
        const ran = shimmed(
          name,
          ["--profile", "debug", "-g", "--link-source", packageC, "--link-define", "PACKAGE_C=1", ...flags],
          { CC: path.join(shims, "package-cc"), SHIM_DSYM: dsymCalls }
        )
        return { ...ran, dsym: fs.readFileSync(dsymCalls, "utf8") }
      }
      const framed = packaged("package-program", ["--link-framework", "Cocoa", "--link-rpath", "$ORIGIN/lib"])
      const framedLink = framed.argvs.filter((a) => !a.includes("-c")).map((a) => a.join(" "))
      check(
        "cross_link: scripts/build.sh on macOS hands the link a package's framework, and its run path from @loader_path",
        framed.r.status === 0 &&
          framedLink.length === 1 &&
          framedLink[0].includes("-framework Cocoa") &&
          framedLink[0].includes("-Xlinker -rpath -Xlinker @loader_path/lib"),
        `${detail(framed.r)}\n${framedLink.join("\n")}`
      )
      const archived = packaged("package-static", ["--lib", "static"])
      check(
        "cross_link: scripts/build.sh -g on macOS runs dsymutil on a program with a package's flagged source, and not on a static library with one",
        framed.dsym === `${path.join(crossDir, "darwin-package-program")}\n` &&
          archived.r.status === 0 &&
          archived.dsym === "",
        `${detail(framed.r)}\n${framed.dsym}--- static\n${detail(archived.r)}\n${archived.dsym}`
      )

      // Each CPU-feature unit picks its kernel from the target's own macros, so
      // an x86-64 macOS build on an arm64 host holds no ARM kernel. Read from
      // the preprocessor, with empty stand-ins for the SDK's headers.
      if (!HAS_CLANG) {
        skip("cross_link: the CPU-feature kernels a macOS triple selects: clang not installed")
      } else {
        const stub = path.join(crossDir, "sdk-headers")
        fs.mkdirSync(path.join(stub, "sys"), { recursive: true })
        for (const header of ["stdlib.h", "string.h", "sys/sysctl.h"]) {
          fs.writeFileSync(path.join(stub, header), "")
        }
        const kernels = (unit, triple) => {
          const r = spawnSync(
            "clang",
            [
              `--target=${triple}`,
              "-ffreestanding",
              "-isystem",
              stub,
              "-E",
              "-dM",
              path.join(root, "runtime", unit),
            ],
            { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }
          )
          const macros = r.stdout.match(/^#define NISH_\w+_(X86|ARM)\b/gm) ?? []
          return r.status === 0
            ? macros
                .map((m) => m.slice("#define ".length))
                .sort()
                .join(" ")
            : r.stderr
        }
        for (const [unit, families] of [
          ["runtime-sha256.c", ["NISH_SHA256"]],
          ["runtime-aes.c", ["NISH_AES"]],
          ["runtime-checksum.c", ["NISH_ADLER32", "NISH_CRC32"]],
          ["runtime-chacha20.c", ["NISH_CHACHA20"]],
        ]) {
          const onIntel = kernels(unit, intel)
          const onArm = kernels(unit, arm)
          check(
            `cross_link: runtime/${unit} selects x86-64 kernels alone for ${intel} and ARM ones alone for ${arm}`,
            onIntel === families.map((f) => `${f}_X86`).join(" ") &&
              onArm === families.map((f) => `${f}_ARM`).join(" "),
            `${intel}: ${onIntel}\n${arm}: ${onArm}`
          )
        }
      }
    }
  }

  // ---- WP79: x86_64-w64-windows-gnu, cross linked with mingw-w64 and run under Wine
  //
  // `nish --link --target x86_64-w64-windows-gnu` (WP79 S2) links a .exe against
  // mingw-w64's import libraries, with NISH_SYSROOT defaulting to /usr. Every
  // golden case that is a whole program, prints a `.out` and takes only flags
  // that leave it the same program is linked for Windows and run under Wine: its
  // stdout, byte for byte, and its exit status must be the `.out`
  // and the 0 the native run gives. A case the checker refuses for Windows
  // (NL2861: what Windows does not have), or that calls a runtime
  // unit `scripts/build.sh` has not ported, is counted and named, not failed;
  // any other refusal or link failure is a FAIL.
  if (dealtHere("sqliteLink")) {
    const winDir = path.join(buildDir, "windows")
    const mingwLib = "/usr/x86_64-w64-mingw32/lib/libkernel32.a"
    const missing = [
      ...["clang", "ld.lld", "wine", "wineboot"].filter((tool) => !has(tool)),
      ...(fs.existsSync(mingwLib) ? [] : [`mingw-w64 (${mingwLib})`]),
    ]
    if (process.platform !== "linux") {
      skip(`windows: ${process.platform} is not a host the Windows cross link is run on`)
    } else if (missing.length > 0) {
      skip(`windows: needs ${missing.join(", ")} (apt install gcc-mingw-w64-x86-64 wine)`)
    } else {
      fs.rmSync(winDir, { recursive: true, force: true })
      fs.mkdirSync(winDir, { recursive: true })
      // Wine keeps its prefix under WINEPREFIX. TMPDIR is left out: Wine maps it
      // into the prefix, and one it cannot map stops every program starting.
      // Wine decodes the Unix command line by the host's locale, so a UTF-8 one
      // is set: under C it drops the high bit of every non-ASCII argument byte.
      const winEnv = {
        ...process.env,
        LC_ALL: "C.UTF-8",
        XDG_CACHE_HOME: path.join(winDir, "cache"),
        WINEPREFIX: path.join(winDir, "prefix"),
        WINEDEBUG: "-all",
      }
      delete winEnv.TMPDIR
      delete winEnv.NISH_SYSROOT
      const WINDOWS = "x86_64-w64-windows-gnu"
      /** The `.args` flags that leave a case the same program on Windows. */
      const sameProgram = [
        "--number-mode",
        "f64",
        "i32",
        "--deny-panics",
        "-g",
        "--compat",
        "--no-strict-exports",
        "--deterministic",
        "--allow-panics",
        "--no-stack-alloc",
        "--deny-retention",
      ]
      // `windows` as the filter names this section, so it runs every case; any
      // other filter that selects it runs the cases that filter names.
      // Cases whose own `declare function` reaches a POSIX libc function that
      // mingw-w64's msvcrt does not export: they test the FFI, not the runtime,
      // and fail at the link with that symbol undefined, so they are not run.
      const posixFfi = new Map([
        ["ffi_owned_string", "realpath"],
        ["ffi_buffer_late_load", "pwrite"],
        ["ffi_string_return", "setenv"],
        ["ffi_struct_param", "getrlimit, setrlimit"],
        ["ffi_string_param", "setenv, unsetenv"],
      ])
      // Cases that spawn a POSIX program, which Windows has none of: they test
      // the spawn builtins against `sh`, `sleep` and the like, so they are not
      // run here. The Windows spawns are pinned by this section's own checks.
      const posixPrograms = new Map([
        ["caps_process_spawn", "sh"],
        ["caps_process_spawn_piped", "sh"],
        ["caps_process_spawn_piped_within", "sh"],
        ["caps_process_wait", "sleep"],
        ["io_spawn", "sh"],
        ["io_spawn_piped", "sh, cat, echo, head, true, yes"],
        ["io_spawn_piped_within", "sh, yes"],
        ["io_spawn_to", "sh"],
        ["io_spawn_to_inherit", "sh"],
        ["mem_spawn_piped_scope", "sh"],
        ["os_kill", "sleep"],
        ["os_spawn", "sh"],
        ["os_wait", "sleep"],
      ])
      // Cases whose fixtures are POSIX special files that Windows has no form
      // of: `tests/run.js` makes them with `mkfifo` and a Unix socket bind.
      const posixFixtures = new Map([["file_open_errors", "a FIFO and a Unix socket"]])
      // Cases that test a socket option Windows has no form of: Winsock shares
      // no port between listeners, so `SO_REUSEPORT` answers -95 there and the
      // case's second listener never binds. tests/nish/windows-net.ts pins -95.
      const posixSockets = new Map([["net_tcp_reuseport", "SO_REUSEPORT"]])
      // Lines of a case's .out that Windows answers differently by design, each
      // as [0-based line, Linux's answer, Windows' answer] with the reason: the
      // Linux answer is checked too, so a changed .out fails here rather than
      // being overwritten. docs/guide/using-nish/cross-compiling.md lists them.
      const windowsAnswers = new Map([
        [
          "net_loop_calls",
          {
            why: "WSAPoll reports a connection shut on both sides by its own end as writable only",
            lines: [[18, "9 7", "9 2"]],
          },
        ],
        [
          "net_udp_calls",
          {
            why: "udpBind flag 1 (SO_REUSEPORT) is -95, so both binds fail and their closes answer -9 each",
            lines: [
              [18, "true", "false"],
              [21, "0", "-18"],
            ],
          },
        ],
      ])
      const windowsWant = (name, linux) => {
        const differ = windowsAnswers.get(name)
        if (!differ) {
          return linux
        }
        const lines = linux.split("\n")
        for (const [at, was, now] of differ.lines) {
          if (lines[at] !== was) {
            return `${linux}\n(tests/run.js windowsAnswers: line ${at} of ${name}.out is no longer ${was})`
          }
          lines[at] = now
        }
        return lines.join("\n")
      }
      const eligible = (only && "windows".includes(only) ? cases : selectedCases).filter((name) => {
        const side = (ext) => path.join(casesDir, `${name}.${ext}`)
        if (
          posixFfi.has(name) ||
          posixPrograms.has(name) ||
          posixFixtures.has(name) ||
          posixSockets.has(name)
        ) {
          return false
        }
        if (!fs.existsSync(side("out")) || fs.existsSync(side("c")) || fs.existsSync(side("env"))) {
          return false
        }
        const src = fs.readFileSync(path.join(casesDir, `${name}.ts`), "utf8")
        const hasEntry =
          name.startsWith("script_") ||
          /\bexport\s+(?:(?:async\s+)?function\s+main\b|const\s+main\s*=)/.test(src)
        return hasEntry && caseArgs(name).every((arg) => sameProgram.includes(arg))
      })
      /** `nish <case> <.args> -o <dir>/ --link <exe> --target x86_64-w64-windows-gnu --json`. */
      const linkCase = (name, exe) =>
        spawnAsync(
          NISH,
          withAllowPanics(NISH, [
            path.join(casesDir, `${name}.ts`),
            ...caseArgs(name),
            "-o",
            path.join(winDir, `${name}-ir`) + "/",
            "--link",
            exe,
            "--target",
            WINDOWS,
            "--json",
          ]),
          { cwd: root, encoding: "utf8", env: winEnv }
        )
      const detail = (r) => `status ${r.status}\n${r.stdout}${r.stderr}`
      /**
       * Text with its trailing newlines dropped, and nothing else: a `\r` stays,
       * so a `\r\n` is not read as `\n`. The runtime puts the standard
       * descriptors in binary mode, so a program's bytes reach the pipe as they
       * do on Linux, and this compare pins it, on a one-line output too.
       */
      const untrail = (text) => String(text).replace(/\n+$/, "")
      /** A run's stdout, with its trailing newlines dropped as `.out`'s are. */
      const winStdout = (run) => untrail(run.stdout)

      // The runtime cache: build.sh writes only the units it links for Windows,
      // and the entry must keep just those, or the move fails, the entry gets no
      // key, and every link compiles the whole runtime again.
      const cacheRoot = path.join(winDir, "cache", "nish", "runtime")
      /** The runtime cache entries holding a key, which only a kept entry does. */
      const keptEntries = () =>
        fs.existsSync(cacheRoot)
          ? fs
              .readdirSync(cacheRoot)
              .filter((e) => {
                const key = path.join(cacheRoot, e, "key")
                return fs.existsSync(key) && fs.statSync(key).size > 0
              })
              .sort()
          : []
      const probe = "acc_arena"
      const probeExe = path.join(winDir, "probe.exe")
      const first = await linkCase(probe, probeExe)
      const afterFirst = keptEntries()
      const magic = fs.existsSync(probeExe) ? fs.readFileSync(probeExe).subarray(0, 2).toString("latin1") : ""
      check(
        `windows: --link --target ${WINDOWS} with no NISH_SYSROOT links a PE executable (MZ) through /usr's mingw-w64`,
        first.status === 0 && magic === "MZ",
        detail(first)
      )
      // docs/guide/using-nish/cross-compiling.md names these eight as the DLLs
      // the executable imports, every one of them on every Windows install:
      // crypt32 for the ROOT store, ws2_32 for Winsock and iphlpapi for the
      // DNS settings (S4) come with the runtime's objects, which link whole,
      // into every program.
      // A threaded program (`--threads`, or an import of nish/threads) imports
      // the same eight (S3b): winpthreads links statically, which
      // runStdProgram checks of each threaded one it links.
      const winDlls =
        "advapi32.dll bcrypt.dll crypt32.dll iphlpapi.dll kernel32.dll msvcrt.dll shell32.dll ws2_32.dll"
      const readobj = "llvm-readobj"
      /** The DLLs `exe` imports, lowercased and sorted, with llvm-readobj's result. */
      const importedDlls = (exe) => {
        const imports = spawnSync(readobj, ["--coff-imports", exe], { encoding: "utf8", timeout: 60000 })
        const dlls = [...String(imports.stdout).matchAll(/^\s*Name: (\S+\.dll)$/gim)]
          .map((m) => m[1].toLowerCase())
          .sort()
        return { imports, dlls: dlls.join(" ") }
      }
      const probeImports = importedDlls(probeExe)
      check(
        `windows: ${probe}.exe imports only advapi32, bcrypt, crypt32, iphlpapi, kernel32, msvcrt, shell32 and ws2_32`,
        probeImports.imports.status === 0 && probeImports.dlls === winDlls,
        `${detail(probeImports.imports)}\nimports: ${probeImports.dlls}`
      )
      const second = await linkCase(probe, path.join(winDir, "probe-again.exe"))
      // The entry holds every object build.sh writes for the triple
      // (src/driver/run-cache.ts's runtimeEntryUnits): one it leaves out fails every
      // `--runtime-from` link on that missing object (runtime-net.o and
      // runtime-async.o, S4), one it names that build.sh never wrote drops the
      // entry. The objects build.sh writes are listed by running it.
      const written = path.join(winDir, "runtime-objects")
      fs.rmSync(written, { recursive: true, force: true })
      const writes = spawnSync(
        "bash",
        [
          path.join(root, "scripts", "build.sh"),
          path.join(root, "runtime", "runtime.c"),
          "--profile",
          "debug",
          "--target",
          WINDOWS,
          "--sysroot",
          "/usr",
          "--runtime-objects",
          written,
        ],
        { cwd: root, encoding: "utf8", env: winEnv, timeout: 300_000 }
      )
      const objectsIn = (dir) =>
        fs.existsSync(dir)
          ? fs
              .readdirSync(dir)
              .filter((f) => f.endsWith(".o"))
              .sort()
              .join(" ")
          : ""
      const entryObjects = afterFirst.length === 1 ? objectsIn(path.join(cacheRoot, afterFirst[0])) : ""
      check(
        `windows: the ${WINDOWS} runtime cache entry is kept with every object build.sh writes for it, runtime-net.o and runtime-async.o among them, and a second link adds none`,
        writes.status === 0 &&
          afterFirst.length === 1 &&
          entryObjects === objectsIn(written) &&
          entryObjects.split(" ").includes("runtime-net.o") &&
          entryObjects.split(" ").includes("runtime-async.o") &&
          !entryObjects.split(" ").includes("runtime-uring.o") &&
          second.status === 0 &&
          keptEntries().join(" ") === afterFirst.join(" "),
        `${detail(writes)}\n${detail(second)}\nbuild.sh writes: ${objectsIn(written)}\nthe entry holds: ${entryObjects}\nkept after the first link: ${afterFirst.join(" ")}\nafter the second: ${keptEntries().join(" ")}`
      )
      // The prefix is made once, before the cases run side by side in it.
      // A name in a variable: knip reads a literal one as a binary to list.
      const wineboot = "wineboot"
      // One wineserver for the whole section, kept alive by a `cmd.exe` that
      // waits on its stdin until the cases are done. Without it each program
      // starts a server and Wine's services, which inherit the program's stdout
      // and hold the pipe open until that server lingers out: 2.4 s a run
      // instead of 0.06 s, about 1000 runs, past the CI shard's 25-minute limit.
      // Everything that starts the server or the services is on /dev/null, not
      // a pipe they would hold the same way. (`wineserver -p` kept the server
      // here but exited on a signal on CI's runner, so it is not used.)
      const boot = spawnSync(wineboot, ["--init"], { env: winEnv, stdio: "ignore" })
      const wine = "wine"
      const kept = spawn(wine, ["cmd.exe"], { env: winEnv, stdio: ["pipe", "ignore", "ignore"] })
      kept.stdin.on("error", doNothing)
      const keptExit = new Promise((resolve) => {
        kept.once("error", resolve)
        kept.once("close", resolve)
      })
      const probeRun = await runNative(probe, "wine", [probeExe], { env: winEnv })
      check(
        `windows: ${probe}.exe runs under Wine and prints its .out`,
        boot.status === 0 &&
          kept.exitCode === null &&
          kept.signalCode === null &&
          probeRun.death === null &&
          probeRun.status === 0 &&
          winStdout(probeRun) === untrail(fs.readFileSync(path.join(casesDir, `${probe}.out`), "utf8")),
        `wineboot: status ${boot.status}\nkept cmd.exe: ${kept.exitCode ?? kept.signalCode ?? "running"}\nrun: ${probeRun.death ?? ""} ${detail(probeRun)}`
      )

      // What the Windows runtime does not have yet is refused before anything
      // compiles, with status 2 and the flag named. `--threads` was refused here
      // until WP79 S3b; the threaded programs below link and run with it.
      for (const [flag, says] of [
        ["--debug-arena", `--link --target ${WINDOWS}: --debug-arena is not yet ported to Windows`],
        ["--sandbox", `--sandbox confines a Linux process; ${WINDOWS} has no Landlock and no seccomp`],
      ]) {
        const exe = path.join(winDir, "refused.exe")
        const ir = path.join(winDir, "refused-ir") + "/"
        const r = spawnSync(
          NISH,
          withAllowPanics(NISH, [
            path.join(casesDir, `${probe}.ts`),
            flag,
            "-o",
            ir,
            "--link",
            exe,
            "--target",
            WINDOWS,
          ]),
          { cwd: root, encoding: "utf8", env: winEnv }
        )
        check(
          `windows: ${flag} with --target ${WINDOWS} is refused with status 2 and writes no .exe`,
          r.status === 2 && r.stderr.includes(says) && !fs.existsSync(exe),
          detail(r)
        )
      }

      // What CI's windows-native job runs on windows-latest (.github/workflows/
      // ci.yml): every .exe that passed here, and the spawn harness, listed in
      // manifest.json for tests/windows/run-manifest.mjs.
      const exeDir = path.join(root, "build", "windows-exe")
      fs.rmSync(exeDir, { recursive: true, force: true })
      fs.mkdirSync(exeDir, { recursive: true })
      // tests/nish/windows-spawn.ts: argv quoting, batch refusal, spawn, wait, kill
      // and modes, checked from inside a Windows program, beside the two
      // programs it starts. Its answer is its exit status.
      const spawnDir = path.join(winDir, "spawn")
      const harnessFiles = ["nish_spawn.exe", "argv_echo.exe", "dacl.exe"]
      const runSpawnHarness = async () => {
        fs.rmSync(spawnDir, { recursive: true, force: true })
        fs.mkdirSync(spawnDir, { recursive: true })
        const linkTo = (src, exe) =>
          spawnAsync(
            NISH,
            withAllowPanics(NISH, [
              src,
              "-o",
              path.join(spawnDir, `${exe}-ir`) + "/",
              "--link",
              path.join(spawnDir, exe),
              "--target",
              WINDOWS,
            ]),
            { cwd: root, encoding: "utf8", env: winEnv, timeout: 300_000, killSignal: "SIGKILL" }
          )
        const steps = [
          await linkTo(path.join(root, "tests", "nish", "windows-spawn.ts"), "nish_spawn.exe"),
          await linkTo(path.join(casesDir, "argv_echo.ts"), "argv_echo.exe"),
          await spawnAsync(
            "clang",
            [
              `--target=${WINDOWS}`,
              "--sysroot=/usr",
              "-municode",
              "-O2",
              "-Wall",
              "-Wextra",
              path.join(root, "tests", "windows", "dacl.c"),
              "-fuse-ld=lld",
              "-ladvapi32",
              "-o",
              path.join(spawnDir, "dacl.exe"),
            ],
            { cwd: root, encoding: "utf8", timeout: 300_000, killSignal: "SIGKILL" }
          ),
        ]
        const failed = steps.find((r) => r.status !== 0)
        if (failed) {
          return {
            built: false,
            status: failed.status,
            death: null,
            stdout: failed.stdout,
            stderr: failed.stderr,
          }
        }
        // A Windows path to the directory: the Z: drive is Wine's view of /.
        const zDir = `Z:${spawnDir.replaceAll("/", "\\")}`
        const run = await inNativeLane(() =>
          runNative("nish_spawn", "wine", [path.join(spawnDir, "nish_spawn.exe"), zDir], {
            env: { ...winEnv, WINEPATH: zDir },
          })
        )
        return { built: true, ...run }
      }
      // The std_ tests/link programs that read files through nish:fs, each
      // linked for the triple and judged by its expected.code and expected.out
      // from the repository root, where they find their fixtures under tests/.
      // std_compress_gzip_files is left out: it spawns POSIX `gzip`.
      // After them, WP79 S4's gate, each over loopback inside the one program:
      // an HTTP/1.1 server built with serve (net_serve, whose wake pair is
      // unixSocketPair), a PgAsyncPool's wake pair (std_postgres_async), a TLS
      // client round trip (net_tls_client_tcp), and fetch over http and https
      // against servers the program starts, one in a child it spawns of itself
      // (net_http_fetch, net_http_fetch_tls).
      // Then WP79 S3b's: std_sqlite's file database round trip, in WAL mode,
      // on SQLITE_OS_WIN; and on winpthreads, under `--threads`, a data-parallel
      // reduction (par_reduce, whose args file names no `--threads`, so it is
      // given here), SQLite compiled with SQLITE_THREADSAFE=2
      // (sqlite_link_threads) and a connection used from a spawned thread
      // (std_sqlite_with_record_threads), and scopeWithStack's sized stacks,
      // which winpthreads takes with no guard size: a million-deep recursion on
      // a 256 MiB stack (thread_stack_deep) and the 128 KiB minimum
      // (thread_stack_minimum).
      const stdLinkPrograms = [
        "std_json_conformance",
        "std_json_equal",
        "std_json_format",
        "std_json_schema",
        "std_json_tokenizer",
        "std_json_typed",
        "std_json_value",
        "std_yaml_conformance",
        "net_serve",
        "std_postgres_async",
        "net_tls_client_tcp",
        "net_http_fetch",
        "net_http_fetch_tls",
        "std_sqlite",
        ["par_reduce", "--threads"],
        "sqlite_link_threads",
        "std_sqlite_with_record_threads",
        "thread_stack_deep",
        "thread_stack_minimum",
      ]
      /** Link `tests/link/<name>/main.ts` for Windows, run it under Wine, keep its .exe when it matches. */
      const runStdProgram = async (entry) => {
        const [name, ...extra] = typeof entry === "string" ? [entry] : entry
        const dir = path.join(linkDir, name)
        const exe = path.join(winDir, `${name}.exe`)
        const argsFile = path.join(dir, "args")
        const args = fs.existsSync(argsFile)
          ? fs.readFileSync(argsFile, "utf8").trim().split(/\s+/).filter(Boolean)
          : []
        args.push(...extra.filter((flag) => !args.includes(flag)))
        const linked = await spawnAsync(
          NISH,
          withAllowPanics(NISH, [
            path.join(dir, "main.ts"),
            ...args,
            "-o",
            path.join(winDir, `${name}-ir`) + "/",
            "--link",
            exe,
            "--target",
            WINDOWS,
          ]),
          { cwd: root, encoding: "utf8", env: winEnv, timeout: 300_000, killSignal: "SIGKILL" }
        )
        fs.rmSync(path.join(winDir, `${name}-ir`), { recursive: true, force: true })
        if (linked.status !== 0) {
          return { name, ok: false, detail: `link: ${detail(linked)}` }
        }
        // Threaded as the compiler decides it (src/driver/compilation.ts): the flag, or
        // an import of nish/threads, which turns the flag on.
        const threaded =
          args.includes("--threads") ||
          fs
            .readdirSync(dir)
            .filter((file) => file.endsWith(".ts"))
            .some((file) =>
              /from\s+["']nish\/threads["']/.test(fs.readFileSync(path.join(dir, file), "utf8"))
            )
        const threads = threaded ? importedDlls(exe) : null
        const run = await inNativeLane(() =>
          runNative(`link/${name}`, "wine", [exe], { cwd: root, env: winEnv })
        )
        const wantCode = Number(fs.readFileSync(path.join(dir, "expected.code"), "utf8").trim())
        const want = untrail(fs.readFileSync(path.join(dir, "expected.out"), "utf8").trim())
        const ok = run.death === null && run.status === wantCode && winStdout(run).trim() === want
        if (ok) {
          fs.renameSync(exe, path.join(exeDir, `${name}.exe`))
        }
        fs.rmSync(exe, { force: true })
        return {
          name,
          ok,
          threads,
          detail: `${run.death ?? ""}\n--- expected exit ${wantCode}\n${want}\n--- actual (exit ${run.status})\n${winStdout(run)}\n${run.stderr}`,
        }
      }
      // The tests/nish/windows-*.ts programs that check a Windows port from
      // inside a Windows program and answer by their exit status alone: 0, or
      // the number of the check that failed. Each runs once with no arguments,
      // or once for each list of arguments in its `runs`, in that order.
      const winHarnesses = [
        // The ROOT store reaches pkiLoadRootsFor; neither SSL_ variable is set.
        // It runs from the prefix's C: drive with a root planted where the
        // POSIX defaults look, C:\etc\ssl\certs\ca-certificates.crt,
        // C:\etc\ssl\cert.pem and C:\etc\ssl\certs, which any Windows user
        // can create: pkiLoadSystemRoots must read the store alone (PKI-R12).
        {
          src: "windows-pki-roots.ts",
          exe: "nish_pki_roots.exe",
          what: "the ROOT store reaches pkiLoadRootsFor, and pkiLoadSystemRoots reads no planted C:\\etc\\ssl file",
          onDriveC: true,
          plantRoots: true,
        },
        // Windows's nameservers, read by nishdns_config_read, reach dnsLoadSystem.
        // It runs from the prefix's C: drive, so a drive-rooted `/etc/hosts`
        // would be C:\etc\hosts, which is missing, and not the host's own file
        // that Wine shows on Z:.
        {
          src: "windows-dns-config.ts",
          exe: "nish_dns_config.exe",
          what: "GetNetworkParams's nameservers and the SystemRoot hosts file reach dnsLoadSystem",
          onDriveC: true,
        },
        // The Winsock port's guards, RT-W1 to RT-W9 in docs/security/runtime.md.
        {
          src: "windows-net.ts",
          exe: "nish_net.exe",
          what: "the Winsock port's guards hold (docs/security/runtime.md RT-W)",
        },
        // openDatabase's VFS names on Windows, SQL-W1 in docs/security/sqlite.md.
        {
          src: "windows-sqlite.ts",
          exe: "nish_sqlite.exe",
          what: "openDatabase takes unix alone on Windows (docs/security/sqlite.md SQL-W1)",
        },
        // nish/host/save's folder, its rename over a save, and a second run that
        // reads what the first kept, docs/security/host-save.md.
        {
          src: "windows-save.ts",
          exe: "nish_save.exe",
          what: "nish/host/save keeps a save under %APPDATA%, and a second run reads it",
          runs: [["keep"], ["again"]],
        },
      ]
      /** The argument list of each run of a harness, in order. */
      const harnessRuns = (h) => h.runs ?? [[]]
      /** Link one tests/nish harness for Windows and run it under Wine, keeping its .exe when it exits 0. */
      const runWinHarness = async (h) => {
        const exe = path.join(winDir, h.exe)
        const ir = path.join(winDir, `${h.exe}-ir`)
        const linked = await spawnAsync(
          NISH,
          withAllowPanics(NISH, [
            path.join(root, "tests", "nish", h.src),
            "-o",
            ir + "/",
            "--link",
            exe,
            "--target",
            WINDOWS,
          ]),
          { cwd: root, encoding: "utf8", env: winEnv, timeout: 300_000, killSignal: "SIGKILL" }
        )
        fs.rmSync(ir, { recursive: true, force: true })
        if (linked.status !== 0) {
          return { ...h, ok: false, detail: `link: ${detail(linked)}` }
        }
        const env = { ...winEnv }
        delete env.SSL_CERT_FILE
        delete env.SSL_CERT_DIR
        const driveC = path.join(winDir, "prefix", "drive_c")
        const planted = path.join(driveC, "etc", "ssl")
        if (h.plantRoots === true) {
          const pem = fs.readFileSync(
            path.join(root, "tests", "fuzz", "corpus", "x509-pem", "cert-openssl-ca.pem")
          )
          fs.mkdirSync(path.join(planted, "certs"), { recursive: true })
          fs.writeFileSync(path.join(planted, "certs", "ca-certificates.crt"), pem)
          fs.writeFileSync(path.join(planted, "cert.pem"), pem)
          fs.writeFileSync(path.join(planted, "certs", "planted.pem"), pem)
        }
        let run
        let ok = true
        try {
          for (const argv of harnessRuns(h)) {
            run = await inNativeLane(() =>
              runNative(h.exe, "wine", [exe, ...argv], h.onDriveC === true ? { env, cwd: driveC } : { env })
            )
            ok = run.death === null && run.status === 0
            if (!ok) {
              break
            }
          }
        } finally {
          if (h.plantRoots === true) {
            fs.rmSync(path.join(driveC, "etc"), { recursive: true, force: true })
          }
        }
        if (ok) {
          fs.renameSync(exe, path.join(exeDir, h.exe))
        }
        fs.rmSync(exe, { force: true })
        return { ...h, ok, detail: `${run.death ?? ""} ${detail(run)}` }
      }
      let results
      let harness = null
      let stdRuns = []
      let winRuns = []
      try {
        results = await pool(eligible, defaultJobs(), async (name) => {
          const exe = path.join(winDir, `${name}.exe`)
          const linked = await linkCase(name, exe)
          // The checker's refusal exits 1 with its diagnostics as JSON on stdout;
          // `scripts/build.sh` refuses a module that calls a runtime unit with no
          // Windows port (the graphics shim) with "not yet ported" on
          // stderr, which nish passes on as a failed link, status 3.
          const checkerRefused = linked.status === 1 && /"code":"NL2861"/.test(linked.stdout)
          const unitRefused =
            linked.status === 3 && linked.stderr.includes(`is not yet ported to --target ${WINDOWS}`)
          if (checkerRefused || unitRefused) {
            return { name, refused: true }
          }
          if (linked.status !== 0) {
            return {
              name,
              ok: false,
              label: `windows: ${name}: links for ${WINDOWS}`,
              detail: detail(linked),
            }
          }
          const argvFile = path.join(casesDir, `${name}.argv`)
          const argv = fs.existsSync(argvFile)
            ? fs.readFileSync(argvFile, "utf8").trim().split(/\s+/).filter(Boolean)
            : []
          // A case that keeps state under build/test/ clears it with `rm -rf`,
          // which Windows has no program for: clear `<name>.*` here instead, as
          // tests/windows/run-manifest.mjs does before each native run. A file
          // case reads the fixture `prepareFileCases` made under that name, so
          // its files stay.
          if (!fileFixtureCases.includes(name)) {
            clearCaseState(name, buildDir)
          }
          const run = await inNativeLane(() => runNative(name, "wine", [exe, ...argv], { env: winEnv }))
          const want = windowsWant(name, untrail(fs.readFileSync(path.join(casesDir, `${name}.out`), "utf8")))
          const ok = run.death === null && run.status === 0 && winStdout(run) === want
          // A case that passed here is run again natively by CI's
          // windows-native job, from the manifest written below.
          if (ok) {
            fs.renameSync(exe, path.join(exeDir, `${name}.exe`))
          }
          fs.rmSync(exe, { force: true })
          fs.rmSync(path.join(winDir, `${name}-ir`), { recursive: true, force: true })
          return {
            name,
            argv,
            ok,
            label: `windows: ${name}: the .exe under Wine matches .out`,
            detail: `${run.death ?? ""}\n--- expected\n${want}\n--- actual (exit ${run.status})\n${winStdout(run)}\n${run.stderr}`,
          }
        })
        harness = await runSpawnHarness()
        stdRuns = await pool(stdLinkPrograms, defaultJobs(), runStdProgram)
        winRuns = await pool(winHarnesses, defaultJobs(), runWinHarness)
      } finally {
        // cmd.exe exits at the end of its stdin; one that does not is killed.
        kept.stdin.end()
        const stuck = setTimeout(() => kept.kill("SIGKILL"), 10_000)
        await keptExit
        clearTimeout(stuck)
      }
      check(
        "windows: tests/nish/windows-spawn.ts (argv quoting, batch refusal, spawn, wait, kill, modes) links and exits 0 under Wine",
        harness.built && harness.death === null && harness.status === 0,
        `${harness.built ? "ran" : "did not build"}: ${harness.death ?? ""} ${detail(harness)}`
      )
      if (harness.built && harness.status === 0) {
        for (const f of harnessFiles) {
          fs.copyFileSync(path.join(spawnDir, f), path.join(exeDir, f))
        }
      }
      // The manifest: each .exe that passed with its arguments, and the harness
      // with "{dir}" for the directory the job downloads it into.
      // A file case is left out: its fixture is made here, by
      // `prepareFileCases`, and the job's fresh checkout has none.
      const manifest = results
        .filter((r) => r.ok && !fileFixtureCases.includes(r.name))
        .map((r) => ({ exe: `${r.name}.exe`, argv: r.argv }))
        .sort((x, y) => (x.exe < y.exe ? -1 : 1))
      if (harness.built && harness.status === 0) {
        manifest.push({ exe: "nish_spawn.exe", argv: ["{dir}", "--native"] })
      }
      for (const r of stdRuns) {
        check(
          `windows: link/${r.name}: the .exe under Wine exits with expected.code and prints expected.out`,
          r.ok,
          r.detail
        )
        if (r.threads) {
          check(
            `windows: ${r.name}.exe, threaded (--threads or an import of nish/threads), imports only advapi32, bcrypt, crypt32, iphlpapi, kernel32, msvcrt, shell32 and ws2_32`,
            r.threads.imports.status === 0 && r.threads.dlls === winDlls,
            `${detail(r.threads.imports)}\nimports: ${r.threads.dlls}`
          )
        }
        if (r.ok) {
          manifest.push({ exe: `${r.name}.exe`, argv: [] })
        }
      }
      for (const r of winRuns) {
        check(`windows: tests/nish/${r.src} (${r.what}) links and exits 0 under Wine`, r.ok, r.detail)
        if (r.ok) {
          for (const argv of harnessRuns(r)) {
            manifest.push({ exe: r.exe, argv })
          }
        }
      }
      // What the manifest holds when every program passed here: each case that
      // linked (a file case aside), the std_ programs and each run of each
      // harness. A Wine failure leaves its program out of `programs`, and
      // run-manifest.mjs fails on a manifest that holds fewer than `expected`,
      // so the native job never passes on a shortened list.
      const expectedPrograms =
        results.filter((r) => !r.refused && !fileFixtureCases.includes(r.name)).length +
        1 +
        stdLinkPrograms.length +
        winHarnesses.flatMap(harnessRuns).length
      fs.writeFileSync(
        path.join(exeDir, "manifest.json"),
        JSON.stringify({ expected: expectedPrograms, programs: manifest }, null, 2) + "\n"
      )
      // run-manifest.mjs refuses a manifest shorter than its count, and one
      // that does not name the harness, before it runs anything.
      const shortDir = path.join(winDir, "short-manifest")
      fs.rmSync(shortDir, { recursive: true, force: true })
      fs.mkdirSync(shortDir, { recursive: true })
      const shortRuns = [
        { expected: 2, programs: [{ exe: "nish_spawn.exe", argv: [] }] },
        { expected: 1, programs: [{ exe: "acc_arena.exe", argv: [] }] },
      ].map((m) => {
        fs.writeFileSync(path.join(shortDir, "manifest.json"), JSON.stringify(m))
        return spawnSync(
          process.execPath,
          [path.join(root, "tests", "windows", "run-manifest.mjs"), shortDir],
          {
            cwd: winDir,
            encoding: "utf8",
            timeout: 30_000,
          }
        )
      })
      check(
        "windows: tests/windows/run-manifest.mjs refuses a manifest with fewer programs than expected, or without the harness, with status 2",
        shortRuns.every((r) => r.status === 2),
        shortRuns.map((r) => `status ${r.status}: ${r.stdout}${r.stderr}`).join("\n")
      )
      const refused = results.filter((r) => r.refused).map((r) => r.name)
      const ran = results.filter((r) => !r.refused)
      for (const r of ran) {
        if (!r.ok) {
          check(r.label, false, r.detail)
        }
      }
      const passed = ran.filter((r) => r.ok).length
      check(
        `windows: ${passed} of the ${ran.length} cases linked for ${WINDOWS} run under Wine and match .out`,
        passed === ran.length && passed > 0,
        `${ran.length - passed} failed above`
      )
      // The core runtime's own cases: a refusal is not a failure above, so a
      // checker or build.sh change that refused these would leave that check
      // green with the argument, arena, clock, entropy and exit paths untested.
      const core = [
        "acc_arena",
        "argv_echo",
        "failure_time_stamp",
        "os_now",
        "os_random",
        "os_random_limit",
        "process_exit",
        "script_exit",
      ]
      const coreMissed = core.filter((n) => !ran.some((r) => r.name === n && r.ok))
      check(
        "windows: the core-runtime cases (argument, arena, clock, entropy, exit) run under Wine, not refused",
        coreMissed.length === 0,
        `not run and matched: ${coreMissed.join(" ")}${coreMissed.some((n) => refused.includes(n)) ? " (refused)" : ""}`
      )
      console.log(
        `      windows: ${refused.length} cases refused for ${WINDOWS} (NL2861, an unported unit): ${refused.join(" ")}`
      )
      console.log(
        `      windows: ${posixFfi.size} cases not run, their FFI declares POSIX libc functions mingw-w64 lacks: ${[...posixFfi].map(([n, fns]) => `${n} (${fns})`).join(" ")}`
      )
      console.log(
        `      windows: ${posixPrograms.size} cases not run, they spawn POSIX programs: ${[...posixPrograms].map(([n, p]) => `${n} (${p})`).join(" ")}`
      )
      console.log(
        `      windows: ${posixFixtures.size} cases not run, their fixtures are POSIX special files: ${[...posixFixtures].map(([n, f]) => `${n} (${f})`).join(" ")}`
      )
      console.log(
        `      windows: ${posixSockets.size} cases not run, they test a socket option Windows lacks: ${[...posixSockets].map(([n, o]) => `${n} (${o})`).join(" ")}`
      )
      console.log(
        `      windows: ${windowsAnswers.size} cases compared with Windows' own answers on some lines: ${[...windowsAnswers].map(([n, d]) => `${n} (${d.why})`).join("; ")}`
      )
      const unlisted = [
        ...posixFfi.keys(),
        ...posixPrograms.keys(),
        ...posixFixtures.keys(),
        ...posixSockets.keys(),
        ...windowsAnswers.keys(),
      ].filter((n) => !cases.includes(n))
      check("windows: every case the POSIX lists name exists", unlisted.length === 0, unlisted.join(" "))
    }
  }
}

export const jsonCoerceCorpusSections = () => {
  // WP61: every body a strict tests/link JSON case accepts decodes to the same
  // value under a coerce twin of its class, with reason OK and no repair
  // (tests/json-coerce-corpus.js). The two negatives fail the run when a site
  // prints no coerce line or a coerce line prints the starting value, so a
  // harness that stopped comparing goes red here.
  if (dealtHere("jsonCoerceCorpus")) {
    const corpus = (...args) =>
      spawnSync(process.execPath, [path.join(root, "tests", "json-coerce-corpus.js"), NISH, ...args], {
        cwd: root,
        encoding: "utf8",
        timeout: 1_800_000,
        maxBuffer: 1 << 26,
      })
    const all = corpus()
    const lines = (all.stdout ?? "").split("\n").filter((l) => /^(not )?ok /.test(l))
    check(
      "json-coerce-corpus: every strict JSON case's bodies decode identically under coerce",
      all.status === 0 && lines.length > 0 && lines.every((l) => l.startsWith("ok ")),
      `exit ${all.status}${all.error ? ` (${all.error.message})` : ""}\n${all.stdout ?? ""}${all.stderr ?? ""}`
    )
    for (const [what, args] of [
      ["a site that prints no coerce line", ["--drop", "main.ts:15", "json_zero_cost"]],
      ["a coerce line that prints the starting value", ["--corrupt", "json_zero_cost"]],
    ]) {
      const bad = corpus(...args)
      check(
        `json-coerce-corpus: fails on ${what}`,
        bad.status === 1 && /^not ok json_zero_cost: /m.test(bad.stdout ?? ""),
        `exit ${bad.status}\n${bad.stdout ?? ""}${bad.stderr ?? ""}`
      )
    }
  }
}

export const classPrivateSections = () => {
  if (!picks("classPrivate")) {
    return
  }
  // --- private classes and interfaces of one name, WP57 S3d ---
  if (selects("class-private")) {
    const outDir = path.join(buildDir, "class_private")
    fs.mkdirSync(outDir, { recursive: true })

    // The C header and the `.d.ts` of a program whose modules each keep a private
    // class of one name: a struct apiece for a C compiler, and no qualifier for a
    // TypeScript reader, who has no name to write one with.
    for (const name of ["class_private_pair", "class_private_c_names"]) {
      const header = path.join(outDir, `${name}.h`)
      const dts = path.join(outDir, `${name}.d.ts`)
      const program = path.join(root, "tests", "link", name, "main.ts")
      const args = [
        "--allow-panics",
        "--emit-header",
        header,
        "--emit-dts",
        dts,
        "-o",
        path.join(outDir, `${name}/`),
      ]
      const res = spawnNish([program, ...args], { cwd: root, encoding: "utf8" })
      check(`class-private: private pair header: ${name} compiles`, res.status === 0, shown(res))
      if (res.status !== 0) {
        continue
      }
      const structs = [...fs.readFileSync(header, "utf8").matchAll(/^struct (\w+) \{/gm)].map((m) => m[1])
      check(
        `class-private: private pair header: ${name}'s structs each have a C name of their own`,
        structs.length > 1 && new Set(structs).size === structs.length,
        structs.join(" ")
      )
      const cc = spawnSync(
        "clang",
        [
          "-std=c11",
          "-Wall",
          "-Wextra",
          "-Werror",
          "-I",
          path.join(root, "runtime"),
          "-fsyntax-only",
          "-x",
          "c",
          header,
        ],
        { encoding: "utf8" }
      )
      check(`class-private: private pair header: a C compiler accepts ${name}'s`, cc.status === 0, shown(cc))
      const types = fs.readFileSync(dts, "utf8")
      check(`class-private: ${name}'s .d.ts names no qualifier`, !types.includes("$."), types)
    }

    // Which class is qualified, and every module's IR, are the same whichever root
    // is named first and whichever import is written first.
    const orders = path.join(outDir, "orders")
    fs.rmSync(orders, { recursive: true, force: true })
    fs.mkdirSync(orders, { recursive: true })
    const pair = path.join(root, "tests", "link", "class_private_pair")
    for (const file of ["a.ts", "b.ts", "main.ts"]) {
      fs.copyFileSync(path.join(pair, file), path.join(orders, file))
    }
    const lines = fs.readFileSync(path.join(orders, "main.ts"), "utf8").split("\n")
    const first = lines.findIndex((l) => l.startsWith("import "))
    ;[lines[first], lines[first + 1]] = [lines[first + 1], lines[first]]
    fs.writeFileSync(path.join(orders, "swapped.ts"), lines.join("\n"))
    const irOf = (label, roots) => {
      const out = path.join(orders, label)
      const res = spawnNish([...roots.map((r) => path.join(orders, r)), "--allow-panics", "-o", `${out}/`], {
        cwd: root,
        encoding: "utf8",
      })
      return res.status === 0
        ? ["a.ll", "b.ll"].map((f) => fs.readFileSync(path.join(out, f), "utf8")).join("\n")
        : `${label} failed: ${res.stderr}`
    }
    const base = irOf("ab", ["a.ts", "b.ts"])
    check(
      "class-private: each root's private Node is qualified",
      base.includes("%struct.a$.Node = type") && base.includes("%struct.b$.Node = type"),
      base.slice(0, 2000)
    )
    check("class-private: the order of the roots changes no IR", irOf("ba", ["b.ts", "a.ts"]) === base)
    check(
      "class-private: the order of the imports changes no IR",
      irOf("imports", ["main.ts"]) === irOf("imports-swapped", ["swapped.ts"])
    )

    // A class of another module has its file in the name a message shows
    // (`typeName`). The name the program stores for a method has none, so no path
    // reaches the debug info, the checked source or the panic list.
    const stored = path.join(outDir, "stored")
    fs.rmSync(stored, { recursive: true, force: true })
    fs.mkdirSync(stored, { recursive: true })
    const storedProgram = path.join(root, "tests", "link", "class_private_stored_name", "main.ts")
    const panicList = path.join(stored, "panics.json")
    const storedRes = spawnNish(
      [storedProgram, "--allow-panics", "-g", "--emit-panics", panicList, "-o", `${stored}/`],
      { cwd: root, encoding: "utf8" }
    )
    check(
      "class-private: a generic class beside a private one of its name compiles under -g",
      storedRes.status === 0,
      shown(storedRes)
    )
    if (storedRes.status === 0) {
      const debug = fs
        .readdirSync(stored)
        .filter((f) => f.endsWith(".ll"))
        .map((f) => fs.readFileSync(path.join(stored, f), "utf8"))
        .join("\n")
      const names = [...debug.matchAll(/DISubprogram\(name: "([^"]*)"/g)].map((m) => m[1])
      check(
        "class-private: -g names a method of an instantiation without its file",
        names.includes("Box<i32>.peek") && !names.some((n) => n.includes(".ts)")),
        names.join(", ")
      )
      // `--emit-checked` writes no module, so it is a compile of its own.
      const checkedRes = spawnNish([storedProgram, "--allow-panics", "--emit-checked"], {
        cwd: root,
        encoding: "utf8",
      })
      const reports = {
        "--emit-checked": checkedRes.stdout,
        "--emit-panics": fs.readFileSync(panicList, "utf8"),
      }
      for (const [flag, text] of Object.entries(reports)) {
        check(
          `class-private: ${flag} names a method of an instantiation without its file`,
          text.includes("Box<i32>.peek") && !text.includes(".ts)."),
          text
        )
      }
    }

    // A struct is looked up by its type. Its name finds the module's own class
    // where the type is another module's, which is a wrong layout and no error.
    // So every lookup by name in `src/` is listed here with its argument, and each
    // starts from a name the source wrote. A lookup that is not in the list fails,
    // however its argument was made: use `structByType`, or add the call here if
    // the name is one the module being checked wrote.
    const NAMED_LOOKUPS = {
      "src/analysis/compact-rule.ts": ["struct(callee.text)"],
      "src/checker/annotations.ts": ["struct(name)", "struct(name)"],
      "src/checker/checker.ts": [
        "struct(stmt.children[0].text)",
        "structs.has(name)",
        "structs.has(name)",
        "structs.has(name)",
        "struct(imp.importedName)",
        "structs.has(imp.localName)",
        "struct(imp.importedName)",
        "structs.has(imp.localName)",
        "structs.has(imp.localName)",
        "structs.has(localName)",
      ],
      "src/checker/expressions.ts": ["struct(name)"],
      "src/checker/generics.ts": ["structArguments(outer)", "structArguments(arg)"],
      "src/checker/members.ts": [
        "struct(`${TEMPORAL_GLOBAL}.${info.name}`)",
        "struct(dotted)",
        "struct(name)",
      ],
      "src/checker/program.ts": ["structs.get(name, -1)", "structs.get(info.symbol, -1)", "struct(name)"],
      "src/checker/structs.ts": [
        "structs.has(name)",
        "struct(name)",
        "struct(iface.text)",
        "struct(iface.text)",
      ],
      "src/driver/compilation.ts": ["struct(name)"],
      "src/features/handles/handles.ts": ["struct(parents[at - 2].children[0].text)", "struct(node.text)"],
      "src/features/json/typed.ts": ["struct(value.children[0].text)"],
      "src/features/parallel/parallel.ts": ["struct(decl.children[0].text)"],
      // `RustFile.struct` finds no class: it answers what Rust calls a C tag. Its
      // key is the tag, which `cStructName` makes of a class's own symbol, so two
      // classes of one name have two.
      "src/interop/rust.ts": [
        "struct(cStructName(record.info.symbol))",
        "structs.has(c)",
        "structs.get(c, -1)",
        "struct(bareTag(target))",
        "struct(bareTag(c))",
        "struct(cStructName(type.info.symbol))",
        "struct(cStructName(type.info.symbol))",
        "struct(cStructName(type.info.symbol))",
        "struct(cStructName(info.symbol))",
        "struct(c)",
      ],
    }
    const structLookups = (text) => {
      const found = []
      for (const m of text.matchAll(/\.\s*(struct|structArguments|structs\s*\.\s*(?:get|has))\s*\(/g)) {
        const from = m.index + m[0].length
        let depth = 1
        let at = from
        while (at < text.length && depth > 0) {
          depth += { "(": 1, ")": -1 }[text[at]] ?? 0
          at++
        }
        found.push(
          `${m[1].replace(/\s+/g, "")}(${text
            .slice(from, at - 1)
            .replace(/\s+/g, " ")
            .trim()})`
        )
      }
      return found
    }
    // The lookups `text` has past the list's, and the list's that `text` lost.
    const strayLookups = (rel, text) => {
      const left = [...(NAMED_LOOKUPS[rel] ?? [])]
      const extra = structLookups(text).filter((call) => {
        const at = left.indexOf(call)
        if (at >= 0) {
          left.splice(at, 1)
        }
        return at < 0
      })
      return [
        ...extra.map((call) => `${rel}: ${call} is not listed`),
        ...left.map((call) => `${rel}: ${call} is listed and gone`),
      ]
    }
    const stray = []
    const unseen = new Set(Object.keys(NAMED_LOOKUPS))
    for (const entry of fs.readdirSync(path.join(root, "src"), { recursive: true }).map(String)) {
      if (entry.endsWith(".ts")) {
        const rel = `src/${entry.split(path.sep).join("/")}`
        unseen.delete(rel)
        stray.push(...strayLookups(rel, fs.readFileSync(path.join(root, rel), "utf8")))
      }
    }
    check(
      "class-private: src/ finds a struct by its type, never by its type's name",
      stray.length === 0 && unseen.size === 0,
      [...stray, ...unseen].join("\n")
    )
    // The ways to write the old lookup, each added to a file that has a listed one.
    const planted = {
      "a call as the argument": "const info = program.struct(table.nameOf(type))",
      "a const": "const key = table.nameOf(type)\nconst info = program.struct(key)",
      "a let": "let key = table.nameOf(type)\nconst info = program.struct(key)",
      "a const with its type written":
        "const key: string = table.nameOf(type)\nconst info = program.struct(key)",
      "a conditional": 'const key = type < 0 ? "" : table.nameOf(type)\nconst info = program.struct(key)',
      "a parameter":
        "const find = (key: string): StructInfo | null => program.struct(key)\nfind(table.nameOf(type))",
      "a listed argument once more": "const info = program.struct(decl.children[0].text)",
      "structArguments through a local":
        "const key = table.nameOf(type)\nconst args = program.structArguments(key)",
      "a call over several lines":
        "const key = table.nameOf(type)\nconst info = program\n  .struct(\n    key\n  )",
      "a template string": "const info = program.struct(`${table.typeName(type)}`)",
      "the map itself": "const info = program.structs.get(table.nameOf(type))",
    }
    const host = "src/features/parallel/parallel.ts"
    const hostText = fs.readFileSync(path.join(root, host), "utf8")
    for (const [form, code] of Object.entries(planted)) {
      const seen = strayLookups(host, `${hostText}\n${code}\n`)
      check(`class-private: the lookup check sees ${form}`, seen.length === 1, seen.join("\n"))
    }

    // WP57 S3e: a class two modules import under names of their own is one struct,
    // and what is written for a C or TypeScript reader names it as declared.
    const renamedDir = path.join(outDir, "renamed")
    fs.rmSync(renamedDir, { recursive: true, force: true })
    fs.mkdirSync(renamedDir, { recursive: true })
    const renamedPair = path.join(root, "tests", "link", "class_import_rename_pair", "main.ts")
    const renamedHeader = path.join(renamedDir, "pair.h")
    const renamedDts = path.join(renamedDir, "pair.d.ts")
    const pairRes = spawnNish(
      [
        renamedPair,
        // Named, so that the sidecars declare the exports that take a `Point`.
        path.join(path.dirname(renamedPair), "a.ts"),
        path.join(path.dirname(renamedPair), "b.ts"),
        "--allow-panics",
        "--emit-header",
        renamedHeader,
        "--emit-dts",
        renamedDts,
        "-o",
        `${renamedDir}/`,
      ],
      { cwd: root, encoding: "utf8" }
    )
    check("class-private: a renamed import compiles with a header", pairRes.status === 0, shown(pairRes))
    if (pairRes.status === 0) {
      const header = fs.readFileSync(renamedHeader, "utf8")
      const types = fs.readFileSync(renamedDts, "utf8")
      const structs = [...header.matchAll(/^struct (\w+) \{/gm)].map((m) => m[1])
      check(
        "class-private: a header has one struct for a class imported under two names",
        structs.join(" ") === "Point",
        header
      )
      check(
        "class-private: a header and a .d.ts name a renamed class as declared",
        types.includes("Point") && !/(?:struct|:) (?:From|To)\b/.test(header + types),
        `${header}\n${types}`
      )
    }

    // `--emit-ts` keeps each `as`, and the modules it writes answer under Node what
    // the native program answers. (`class_import_rename_uses` decodes typed JSON,
    // which does not run under Node.)
    const renamedImports = [
      ["class_import_rename_pair", "a.ts", "Point as From"],
      ["class_import_rename_private", "main.ts", "Point as P"],
      ["class_import_rename_swap", "main.ts", "Foot as Metre, Metre as Foot"],
      ["iface_import_rename", "main.ts", "Size as Extent"],
    ]
    for (const [name, file, clause] of renamedImports) {
      const program = path.join(root, "tests", "link", name)
      const out = path.join(renamedDir, name)
      const res = spawnNish([path.join(program, "main.ts"), "--allow-panics", "--emit-ts", out], {
        cwd: root,
        encoding: "utf8",
      })
      check(`class-private: --emit-ts writes ${name}`, res.status === 0, shown(res))
      if (res.status !== 0) {
        continue
      }
      const text = fs.readFileSync(path.join(out, file), "utf8")
      check(`class-private: --emit-ts keeps \`${clause}\` in ${name}`, text.includes(clause), text)
      const ran = spawnSync("node", [...emitTsNodeFlags, path.join(out, "entry.ts")], {
        cwd: root,
        encoding: "utf8",
      })
      const code = Number(fs.readFileSync(path.join(program, "expected.code"), "utf8"))
      const stdout = fs.readFileSync(path.join(program, "expected.out"), "utf8")
      check(
        `class-private: ${name} answers under Node what it does natively`,
        ran.status === code && ran.stdout === stdout,
        shown(ran)
      )
    }
  }
}

export const stdRelativeImportSections = () => {
  if (!picks("stdRelativeImport")) {
    return
  }
  // #3344: a relative import from one std/ module to another stays in package
  // `nish`, with its `std/...` name, as its `nish/` spelling would
  // (`resolveImport` in src/driver/compilation.ts). std/ itself now spells every such
  // import `nish/...` (#3368), so this check puts one back: a copied package
  // whose std/gpu/frame.wasm32.ts reaches buffer.wasm32.ts as `./buffer.wasm32`,
  // with tests/link/std_relative_import compiled against it by that case's own
  // args. Put in the root package, buffer's `createBuffer` would collide with
  // the program's and the compile would stop on that instead of the case's one
  // refusal, so the case's expected.err and expected.json must still hold.
  if (!only || "std_relative_import".includes(only) || "std-relative-copy".includes(only)) {
    const name = "std_relative_import"
    const copy = path.join(buildDir, "std-relative-copy")
    fs.rmSync(copy, { recursive: true, force: true })
    fs.mkdirSync(path.join(copy, "bin"), { recursive: true })
    fs.copyFileSync(NISH, path.join(copy, "bin", "nish"))
    fs.chmodSync(path.join(copy, "bin", "nish"), 0o755)
    for (const dir of ["scripts", "runtime", "std", path.join("tests", "link", name)]) {
      fs.cpSync(path.join(root, dir), path.join(copy, dir), { recursive: true })
    }
    const frame = path.join(copy, "std", "gpu", "frame.wasm32.ts")
    const spelled = 'import { Buffer } from "nish/gpu/buffer"\n'
    const source = fs.readFileSync(frame, "utf8")
    fs.writeFileSync(frame, source.replace(spelled, 'import { Buffer } from "./buffer.wasm32"\n'))
    const caseDir = path.join(copy, "tests", "link", name)
    const read = (f) => fs.readFileSync(path.join(caseDir, f), "utf8").trim()
    const args = read("args").split(/\s+/).filter(Boolean)
    const compile = (extra) =>
      // strict: the check is the copied package's strict refusal, which the case's expected.err pins
      spawnSync(
        path.join(copy, "bin", "nish"),
        [path.join(caseDir, "main.ts"), "-o", path.join(copy, "out"), ...extra, ...args],
        { cwd: copy, encoding: "utf8", timeout: 120_000, killSignal: "SIGKILL" }
      )
    const refused = compile([])
    const json = compile(["--json"])
    const got = json.stdout.split(`${copy}/`).join("").trim()
    check(
      "std_relative_import: a std/ module's relative import of a sibling twin stays in package nish (a copied package)",
      source.includes(spelled) &&
        refused.status === 1 &&
        refused.stderr.includes(read("expected.err")) &&
        json.status === 1 &&
        got === read("expected.json"),
      `frame.wasm32.ts imports buffer as ${source.includes(spelled) ? "nish/gpu/buffer" : "something else"}; ` +
        `exit ${refused.status} and ${json.status}\n${refused.stderr}\n--- expected\n${read("expected.json")}\n` +
        `--- actual\n${got}`
    )
    fs.rmSync(copy, { recursive: true, force: true })
  }
}

export const stdRandomReversedSections = () => {
  if (!picks("stdRandomReversed")) {
    return
  }
  // `Rng.nextInt(6, 1)` asks for an empty range: `tests/link/std_random/reversed.ts`
  // prints one roll and then panics with the documented message, exit 1, under
  // the Node prelude and natively, the same bytes on both streams.
  if (!only || "std_random_reversed".includes(only)) {
    const entry = path.join(linkDir, "std_random", "reversed.ts")
    const ends = (r) =>
      r.status === 1 && r.stdout === "1\n" && r.stderr === "Rng.nextInt: lo is greater than hi\n"
    const run = runUnderPrelude(entry, [])
    check(
      "link/std_random: nextInt(6, 1) panics with its message under the Node prelude",
      ends(run),
      shown(run)
    )
    if (HAS_CLANG) {
      const outDir = path.join(buildDir, "std_random_reversed") + path.sep
      const exe = path.join(outDir, "app")
      const built = spawnNish([entry, "-o", outDir, "--link", exe, ...linkProfile("std_random")], {
        cwd: root,
        encoding: "utf8",
      })
      const native = built.status === 0 ? spawnSync(exe, [], { encoding: "utf8" }) : built
      check("link/std_random: nextInt(6, 1) panics with its message natively", ends(native), shown(native))
    } else {
      skip("skipped: link/std_random: no clang, so reversed.ts is not built natively")
    }
  }

  // `Suite.eqLines` numbers the line that differs: under the prelude an `i64` is
  // a BigInt and an `i32` a number, so arithmetic that mixes the two throws there
  // and nowhere natively. The program fails on purpose, and both runs must report
  // the same line and exit 1. It is written out rather than read from
  // `tests/link/std_testing_fail`, whose import has no extension, which Node does
  // not resolve.
  if (!only || "std_testing_node".includes(only)) {
    const dir = path.join(buildDir, "std_testing_node") + path.sep
    fs.mkdirSync(dir, { recursive: true })
    const entry = path.join(dir, "lines.ts")
    fs.writeFileSync(
      entry,
      'import { Suite } from "nish/testing";\n\n' +
        "export const main = (): number => {\n" +
        '  const t = new Suite("lines");\n' +
        '  t.eqLines("differs", ["a", "b"], ["a", "c"]);\n' +
        "  return t.done();\n};\n"
    )
    const reported = (r) => r.status === 1 && r.stdout.includes('line 2: expected "c", got "b"')
    const run = runUnderPrelude(entry, [], "main", NATIVE_RUN_LIMIT)
    check(
      "std_testing_node: eqLines reports the differing line under the Node prelude",
      reported(run),
      shown(run)
    )
    if (HAS_CLANG) {
      const exe = path.join(dir, "app")
      const built = spawnNish([entry, "-o", dir, "--link", exe, ...linkProfile("std_testing_node")], {
        cwd: root,
        encoding: "utf8",
        ...NATIVE_RUN_LIMIT,
      })
      const native =
        built.status === 0 ? spawnSync(exe, [], { cwd: root, encoding: "utf8", ...NATIVE_RUN_LIMIT }) : built
      check(
        "std_testing_node: the native build prints what the Node prelude prints",
        reported(native) && native.stdout === run.stdout && native.stderr === run.stderr,
        `--- native\n${shown(native)}\n--- node\n${shown(run)}`
      )
    } else {
      skip("skipped: std_testing_node: no clang, so the eqLines program is not built natively")
    }
  }
}

export const runFfiStringChecksSections = () => {
  if (!picks("runFfiStringChecks")) {
    return
  }
  runFfiStringChecks({ only, check, shown, nish: NISH, root, buildDir })
  runFfiStructChecks({ only, has, check, skip, shown, nish: NISH, root, buildDir })

  runFfiBufferChecks({ only, has, check, skip, shown, nish: NISH, root, buildDir })

  runFfiHandleChecks({ only, has, check, skip, shown, nish: NISH, root, buildDir, wasiSysroot: WASI_SYSROOT })

  runFfiAbiChecks({ only, has, check, skip, shown, nish: NISH, root, buildDir })
}

export const stdJsonTokenizerSections = () => {
  if (!picks("stdJsonTokenizer")) {
    return
  }
  // `nish/json-tokenizer` against Node's own parser: the token stream the native
  // tokenizer gives every y_ file of JSONTestSuite (`app --tokens`, strings as the
  // hex of their UTF-8 and numbers as the bits of `numberF64`) is rebuilt into a
  // value with plain objects, so that a duplicate key and an integer-like key land
  // where `JSON.parse` puts them, and both values are walked into the same token
  // words. A number compares by its bits, so `numberF64` must be correctly rounded
  // for every number in the corpus, and `-0` must stay negative.
  if (!only || "std_json_tokenizer".includes(only)) {
    const corpusFile = path.join(root, "tests", "json-suite", "test-parsing.txt")
    const exe = path.join(buildDir, "link", "std_json_tokenizer", "app")
    if (!HAS_CLANG) {
      skip(
        "skipped: link/std_json_tokenizer: no clang, so there is no native tokenizer to hold against JSON.parse"
      )
    } else {
      const bits = (x) => {
        const view = new DataView(new ArrayBuffer(8))
        view.setFloat64(0, x)
        return String(view.getBigInt64(0))
      }
      const hex = (s) => Buffer.from(s, "utf8").toString("hex")
      const walk = (v, out) => {
        if (Array.isArray(v)) {
          out.push("[")
          for (const e of v) {
            walk(e, out)
          }
          out.push("]")
        } else if (v === null) {
          out.push("z")
        } else if (typeof v === "object") {
          out.push("{")
          for (const k of Object.keys(v)) {
            out.push(`k:${hex(k)}`)
            walk(v[k], out)
          }
          out.push("}")
        } else if (typeof v === "string") {
          out.push(`s:${hex(v)}`)
        } else if (typeof v === "number") {
          out.push(`n:${bits(v)}`)
        } else {
          out.push(v ? "t" : "f")
        }
        return out
      }
      // The native words back into a value: the inverse of `walk`, with JSON.parse's
      // rule for a repeated key (the last value, at the first one's place).
      const rebuild = (words) => {
        let at = 0
        const value = () => {
          const w = words[at++]
          if (w === "[") {
            const a = []
            while (words[at] !== "]") {
              a.push(value())
            }
            at++
            return a
          }
          if (w === "{") {
            const o = {}
            while (words[at] !== "}") {
              const k = Buffer.from(words[at++].slice(2), "hex").toString("utf8")
              o[k] = value()
            }
            at++
            return o
          }
          if (w.startsWith("s:")) {
            return Buffer.from(w.slice(2), "hex").toString("utf8")
          }
          if (w.startsWith("n:")) {
            const view = new DataView(new ArrayBuffer(8))
            view.setBigInt64(0, BigInt(w.slice(2)))
            return view.getFloat64(0)
          }
          if (w === "z") {
            return null
          }
          return w === "t"
        }
        return value()
      }
      const files = new Map()
      for (const line of fs.readFileSync(corpusFile, "utf8").split("\n")) {
        if (line.startsWith("y_")) {
          const space = line.indexOf(" ")
          const packed = line.slice(space + 1)
          files.set(
            line.slice(0, space),
            Buffer.from(
              packed.replace(/%([0-9A-F]{2})/g, (_, h) => String.fromCharCode(Number.parseInt(h, 16))),
              "latin1"
            )
          )
        }
      }
      const run = spawnSync(exe, ["--tokens"], { cwd: root, encoding: "utf8" })
      const problems = []
      let compared = 0
      const seen = new Set()
      for (const line of String(run.stdout ?? "")
        .split("\n")
        .filter((l) => l.length > 0)) {
        const words = line.split(" ")
        const name = words[0]
        const bytes = files.get(name) ?? null
        seen.add(name)
        if (bytes === null || words[words.length - 1] !== "END") {
          problems.push(`${name}: ${bytes === null ? "not in the corpus" : words[words.length - 1]}`)
          continue
        }
        const native = words.slice(1, -1)
        const want = walk(JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes)), []).join(" ")
        const got = walk(rebuild(native), []).join(" ")
        compared++
        if (got !== want) {
          problems.push(`${name}\n  native ${got}\n  node   ${want}`)
        }
      }
      for (const name of files.keys()) {
        if (!seen.has(name)) {
          problems.push(`${name}: no token stream`)
        }
      }
      check(
        `link/std_json_tokenizer: the token stream of each of the ${files.size} y_ files of JSONTestSuite is JSON.parse's value, numbers bit for bit`,
        run.status === 0 && compared === files.size && files.size > 0 && problems.length === 0,
        run.status !== 0 ? shown(run) : problems.join("\n")
      )
    }
  }

  // `nish/json-tokenizer` has to load under Node, because the typed layer's Node
  // differential imports it: a construct Node 22 cannot parse (a `using`
  // declaration) or an `i64` built from a bare literal (a double where `toI64`
  // gives a BigInt) breaks it there and nowhere natively. `node.ts` tokenizes a
  // small ASCII input under the plain prelude, through the parseFloat path,
  // `numberI64` at the i64 edges, `numberU64` at the u64 edges, an escaped
  // surrogate pair's decoded bytes, `keyEquals` both ways and `isIntegral` out
  // to an exponent past any `i32`, and prints the lines the native build prints.
  if (!only || "std_json_tokenizer".includes(only)) {
    const entry = path.join(linkDir, "std_json_tokenizer", "node.ts")
    const want = [
      "1 5:6162= 3 7:1/1+1 7:-25 6:780a41f09f9880 8 9 10 1 2 4 5:6163! 7:1e+23 5:6c6f6e67! 7:0.12345678901234566 2 0@-1",
      "3 7:-9223372036854776000/-9223372036854775808 7:9223372036854776000+9223372036854775808 7:0/0 4 0@-1",
      "3 7:1/1+1 -1@3",
      "3 7:18446744073709552000+18446744073709551615 7:18446744073709552000 7:10000000000000000000+10000000000000000000 7:10000000000000000000+9999999999999999999 7:0/0+0 4 0@-1",
      "isIntegral 1 1 0 0 1 1 1 0 0",
      "isIntegral 1 1 1 1 1 1 1 1 1 1 1 0 0 0 0 0",
      "",
    ].join("\n")
    const run = runUnderPrelude(entry, [])
    check(
      "link/std_json_tokenizer: nish/json-tokenizer loads under the Node prelude and tokenizes as it does natively",
      run.status === 0 && run.stdout === want,
      shown(run)
    )
    if (HAS_CLANG) {
      const outDir = path.join(buildDir, "json_tokenizer_node") + path.sep
      const exe = path.join(outDir, "app")
      const built = spawnNish([entry, "-o", outDir, "--link", exe, ...linkProfile("std_json_tokenizer")], {
        cwd: root,
        encoding: "utf8",
      })
      const native = built.status === 0 ? spawnSync(exe, [], { encoding: "utf8" }) : built
      check(
        "link/std_json_tokenizer: the same node.ts, built natively, prints the line the Node run is held to",
        native.status === 0 && native.stdout === want,
        shown(native)
      )
    } else {
      skip("skipped: link/std_json_tokenizer: no clang, so node.ts is not built natively")
    }
  }

  // `nish/net/url` under the Node prelude, and against Node's own decoders. The
  // link loop runs `std_url` and its four refusals natively; here the same
  // programs run under `runtime/nish.mjs` and print the same bytes, `alloc.ts`
  // reads a target 10,000 times without moving the arena, and `fuzz.ts`'s 3,000
  // seeded inputs are held to `decodeURIComponent`, `URLSearchParams` and the
  // strict rule's regex, natively and under Node. Six programs beside them pass
  // a window or an `at` outside its array, and each panics with its message on
  // both sides.
  if (!only || "std_url".includes(only) || only.startsWith("std_url")) {
    for (const name of ["std_url", "std_url_escape", "std_url_pairs", "std_url_space", "std_url_window"]) {
      const dir = path.join(linkDir, name)
      const run = runUnderPrelude(path.join(dir, "main.ts"), [])
      const code = Number(fs.readFileSync(path.join(dir, "expected.code"), "utf8").trim())
      const out = fs.readFileSync(path.join(dir, "expected.out"), "utf8")
      const errFile = path.join(dir, "expected.stderr")
      const err = fs.existsSync(errFile) ? fs.readFileSync(errFile, "utf8") : null
      check(
        `link/${name}: under the Node prelude it exits ${code} and prints expected.out${err === null ? "" : " and expected.stderr"}`,
        run.status === code && run.stdout === out && (err === null || run.stderr === err),
        shown(run)
      )
    }
    const urlDir = path.join(linkDir, "std_url")
    if (HAS_CLANG) {
      const outDir = path.join(buildDir, "std_url_alloc") + path.sep
      const exe = path.join(outDir, "app")
      const built = spawnNish(
        [path.join(urlDir, "alloc.ts"), "-o", outDir, "--link", exe, ...linkProfile("std_url")],
        {
          cwd: root,
          encoding: "utf8",
        }
      )
      const run = built.status === 0 ? spawnSync(exe, [], { encoding: "utf8" }) : built
      check(
        "link/std_url: 10,000 targets split, decoded and searched leave Arena.used() where it was",
        run.status === 0 &&
          /^rounds 10000 failures 0 kept 0 control seen checksum [1-9][0-9]*\n$/.test(run.stdout),
        shown(run)
      )
    } else {
      skip("skipped: link/std_url: no clang, so alloc.ts is not built")
    }
    for (const [file, message] of [
      ["panic-decode-window", "percentDecode: the window is outside the array"],
      ["panic-decode-at", "percentDecode: at is outside out"],
      ["panic-start-window", "urlQueryStart: the window is outside the array"],
      ["panic-segments-window", "UrlPathSegments: the window is outside the array"],
      ["panic-decode-negative-len", "percentDecode: the window is outside the array"],
      ["panic-decode-negative-at", "percentDecode: at is outside out"],
    ]) {
      const entry = path.join(urlDir, `${file}.ts`)
      const fromNode = runUnderPrelude(entry, [])
      check(
        `link/std_url: ${file}.ts under the Node prelude exits 1 with "${message}"`,
        fromNode.status === 1 && fromNode.stdout === "" && fromNode.stderr === `${message}\n`,
        shown(fromNode)
      )
      if (HAS_CLANG) {
        const outDir = path.join(buildDir, `std_url_${file}`) + path.sep
        const exe = path.join(outDir, "app")
        const built = spawnNish([entry, "-o", outDir, "--link", exe, ...linkProfile("std_url")], {
          cwd: root,
          encoding: "utf8",
        })
        const native = built.status === 0 ? spawnSync(exe, [], { encoding: "utf8" }) : built
        check(
          `link/std_url: ${file}.ts built natively exits 1 with "${message}"`,
          native.status === 1 && native.stdout === "" && native.stderr === `${message}\n`,
          shown(native)
        )
      } else {
        skip(`skipped: link/std_url: no clang, so ${file}.ts is not built natively`)
      }
    }
    const fuzzEntry = path.join(urlDir, "fuzz.ts")
    const fuzzNode = runUnderPrelude(fuzzEntry, [], "main", { maxBuffer: 1 << 24 })
    const fromNode = urlFuzzVerdict(fuzzNode.stdout ?? "")
    check(
      "link/std_url: 3,000 seeded inputs under Node decode as decodeURIComponent, URLSearchParams and the strict rule say",
      fuzzNode.status === 0 && fromNode.cases === 3000 && fromNode.bad.length === 0,
      `${fromNode.cases} cases\n${fromNode.bad.slice(0, 5).join("\n")}\n${shown({ ...fuzzNode, stdout: "" })}`
    )
    if (HAS_CLANG) {
      const outDir = path.join(buildDir, "std_url_fuzz") + path.sep
      const exe = path.join(outDir, "app")
      const built = spawnNish([fuzzEntry, "-o", outDir, "--link", exe, ...linkProfile("std_url")], {
        cwd: root,
        encoding: "utf8",
      })
      const native = built.status === 0 ? spawnSync(exe, [], { encoding: "utf8", maxBuffer: 1 << 24 }) : built
      const fromNative = urlFuzzVerdict(native.stdout ?? "")
      check(
        "link/std_url: the same 3,000 inputs, built natively, print the Node run's lines byte for byte",
        native.status === 0 &&
          fromNative.cases === 3000 &&
          fromNative.bad.length === 0 &&
          native.stdout === fuzzNode.stdout,
        `${fromNative.cases} cases\n${fromNative.bad.slice(0, 5).join("\n")}\n${shown({ ...native, stdout: "" })}`
      )
    } else {
      skip("skipped: link/std_url: no clang, so fuzz.ts is not built natively")
    }
  }
}

/**
 * A section of its own, so that its row in tests/section-reads.json names the
 * files of tests/json-schema-ajv/ and a change to those alone runs it.
 */
export const ajvAnswersSections = () => {
  if (!picks("ajvAnswers")) {
    return
  }
  // `link/std_json_schema_ajv` reads what ajv answered once, by hand, over
  // packed schemas and documents. The answers name the packs they are of, so a
  // changed pack fails here until ajv has been asked again.
  if (!only || "std_json_schema_ajv".includes(only)) {
    const checkAnswers = (dir) =>
      spawnSync(process.execPath, [path.join(dir, "pack.js"), "--check"], {
        cwd: root,
        encoding: "utf8",
        timeout: 60_000,
      })
    const committed = path.join(root, "tests", "json-schema-ajv")
    const current = checkAnswers(committed)
    check(
      "link/std_json_schema_ajv: ajv's committed answers are of the packs beside them",
      current.status === 0,
      shown(current)
    )
    const copy = path.join(buildDir, "json-schema-ajv")
    for (const [name, from, to] of [
      ["documents-openapi.txt", '"title":"', '"title":"A '],
      ["metaschemas-asyncapi.txt", '"minLength":1', '"minLength":2'],
      ["cases.txt", "\tinvalid", "\tvalid"],
    ]) {
      fs.rmSync(copy, { recursive: true, force: true })
      fs.cpSync(committed, copy, { recursive: true })
      const file = path.join(copy, name)
      const text = fs.readFileSync(file, "utf8")
      fs.writeFileSync(file, text.replace(from, to))
      const changed = checkAnswers(copy)
      check(
        `link/std_json_schema_ajv: a change to ${name} fails the check of the answers, by name`,
        text.includes(from) && changed.status === 1 && changed.stderr.includes(name),
        shown(changed)
      )
    }
  }
}

export const stdTextIndexOfSections = async () => {
  if (!picks("stdTextIndexOf")) {
    return
  }
  // WP38 S1: `indexOfAny` from `nish/text` is the runtime kernel natively and
  // the walker `std/text.ts` writes under Node, so the four programs that call it
  // print the same and exit the same both ways: the edges, and the empty, long
  // and non-ASCII sets.
  //
  // And the recognition is the package's, not the path's: `std/text.ts` compiled
  // as a root -- what the performance gate does -- is an ordinary module, so its
  // walker is called as written and the kernel is never declared.
  if (!only || "std_text_index_of_any".includes(only)) {
    for (const name of ["std_text_index_of_any", ...INDEX_OF_ANY_EDGES]) {
      const entry = path.join(linkDir, name, "main.ts")
      if (!fs.existsSync(entry)) {
        check(`link/${name}: indexOfAny-under-node`, false, `no such fixture: tests/link/${name}`)
        continue
      }
      const run = runUnderPrelude(entry, [])
      const want = fs.readFileSync(path.join(linkDir, name, "expected.out"), "utf8")
      const code = Number(fs.readFileSync(path.join(linkDir, name, "expected.code"), "utf8").trim())
      check(
        `link/${name}: indexOfAny-under-node exits with ${code} and prints what the native binary prints`,
        run.status === code && run.stdout === want,
        `--- native (expected.out)\n${want}--- node\n${shown(run)}`
      )
    }
    // `--profile wasi` links runtime-simd.c's scalar path (scripts/build.sh), so
    // the same programs run under Node's WASI print the same lines. The second is
    // the non-ASCII edge's byte offsets, which the native build and this one both
    // count in UTF-8 bytes and Node in UTF-16 units, so it is held to its
    // expected.out here and natively, and never run under Node above.
    const wasiNames = [
      "std_text_index_of_any",
      "std_text_index_of_any_non_ascii_offset",
      "std_dns_config",
      "std_dns_message",
      "std_dns_resolver",
    ]
    if (WASI_SYSROOT && has("wasm-ld")) {
      for (const name of wasiNames) {
        const wasiDir = path.join(buildDir, `wasi_${name}`)
        const wasm = path.join(wasiDir, "app.wasm")
        const built = spawnNish(
          [
            path.join(linkDir, name, "main.ts"),
            "-o",
            `${wasiDir}${path.sep}`,
            "--link",
            wasm,
            "--profile",
            "wasi",
          ],
          { cwd: root, encoding: "utf8" }
        )
        const host =
          built.status === 0
            ? spawnSync("node", ["--no-warnings", "examples/wasi-host.mjs", wasm], {
                cwd: root,
                encoding: "utf8",
              })
            : built
        const want = fs.readFileSync(path.join(linkDir, name, "expected.out"), "utf8")
        check(
          `link/${name}: the \`--profile wasi\` build (sysroot ${WASI_SYSROOT}) prints expected.out under Node's WASI`,
          built.status === 0 && host.status === 0 && host.stdout === want,
          shown(host)
        )
      }
    } else {
      skip(
        `skipped: link/${wasiNames.join(", link/")}: no WASI sysroot${has("wasm-ld") ? "" : " and no wasm-ld"} (set WASI_SYSROOT): the wasi build of indexOfAny is not run`
      )
    }
    const rootText = path.join(buildDir, "std_text_root.ll")
    const asRoot = spawnNish(["std/text.ts", "-o", rootText], { cwd: root, encoding: "utf8" })
    const rootIr = asRoot.status === 0 ? fs.readFileSync(rootText, "utf8") : ""
    check(
      "kernels: std/text.ts compiled as a root is an ordinary module, so indexOfAny calls its walker and not the kernel",
      asRoot.status === 0 &&
        rootIr.includes("call i32 @indexOfAnyFrom(") &&
        !rootIr.includes("nish_str_index_of_any"),
      asRoot.status === 0 ? rootIr : asRoot.stderr
    )
  }

  // `YamlLineIndex`'s `line0` and UTF-16 columns under the Node prelude. The link
  // loop runs both programs natively against their expected.out; the first names
  // each offset by the text before it, so Node prints the same bytes. The second
  // asks at every offset, a byte natively and a unit under Node, so Node's
  // answers are its own: each unit of a pair has its column.
  if (!only || "std_yaml_lines_native".includes(only)) {
    const out = fs.readFileSync(path.join(linkDir, "std_yaml_lines", "expected.out"), "utf8")
    const run = runUnderPrelude(path.join(linkDir, "std_yaml_lines", "main.ts"), [], "main", {
      timeout: 60000,
    })
    check(
      "link/std_yaml_lines: under the Node prelude it exits 0 and prints expected.out",
      run.status === 0 && run.stdout === out,
      `--- native (expected.out)\n${out}--- node\n${shown(run)}`
    )
    const units = runUnderPrelude(path.join(linkDir, "std_yaml_lines_native", "main.ts"), [], "main", {
      timeout: 60000,
    })
    const columns = ["0: line0 0, utf16Column0 0, utf16Column 1"]
    for (let unit = 0; unit < 5; unit++) {
      columns.push(`${unit + 1}: line0 1, utf16Column0 ${unit}, utf16Column ${unit + 1}`)
    }
    check(
      "link/std_yaml_lines_native: under the Node prelude every unit, each half of a pair included, is its own column",
      units.status === 0 && units.stdout === `${columns.join("\n")}\n`,
      shown(units)
    )
  }

  // `std/text` under the Node prelude. The link loop runs both programs natively
  // against their expected.out; here the same files run under `runtime/nish.mjs`
  // and are held to the same bytes. That is the whole claim `codePointLength`
  // makes: its native walk counts UTF-8 lead bytes and its Node walk counts
  // UTF-16 units less the second half of each pair, and é, €, 😀, "©®±" and a
  // lone surrogate print the same count both ways. `std_text_camel_case`, the
  // guide's example, is held here too: its `Regex.replaceAll` on a class did not
  // finish under Node until `nish/regex` stopped reading holes as zeros (#1362).
  if (!only || "std_text".includes(only) || only.startsWith("std_text")) {
    for (const name of ["std_text", "std_text_f64", "std_text_camel_case"]) {
      const dir = path.join(linkDir, name)
      // A timeout, so a #1362 regression fails this check instead of hanging the shard.
      const run = runUnderPrelude(path.join(dir, "main.ts"), [], "main", { timeout: 60000 })
      const code = Number(fs.readFileSync(path.join(dir, "expected.code"), "utf8").trim())
      const out = fs.readFileSync(path.join(dir, "expected.out"), "utf8")
      check(
        `link/${name}: under the Node prelude it exits ${code} and prints expected.out`,
        run.status === code && run.stdout === out,
        `--- native (expected.out)\n${out}--- node\n${shown(run)}`
      )
    }
    // Where the answers part: text built from bytes is one unit per byte under
    // Node, U+0080 is a whole unit there, and the joined halves are one pair.
    // expected.out holds the native answers; these are Node's.
    const divergent = runUnderPrelude(path.join(linkDir, "std_text_code_points_native", "main.ts"), [])
    check(
      "link/std_text_code_points_native: under the Node prelude bytes count as units and the joined halves as one pair",
      divergent.status === 0 &&
        divergent.stdout === "built from bytes: 2\nstray continuation byte: 1\njoined halves: 1, length 2\n",
      shown(divergent)
    )
    // `toFixed` and `splitLimit` are held to JavaScript itself: each line of
    // expected.out names its arguments, Node answers `Number(x).toFixed(n)` and
    // `text.split(sep, limit)` for them, and the run under the prelude prints
    // expected.out too, so the native answers, the prelude's and Node's agree.
    for (const name of ["std_text_to_fixed", "std_text_split_limit"]) {
      const dir = path.join(linkDir, name)
      const out = fs.readFileSync(path.join(dir, "expected.out"), "utf8")
      const run = runUnderPrelude(path.join(dir, "main.ts"), [], "main", { timeout: 60000 })
      check(
        `link/${name}: under the Node prelude it exits 0 and prints expected.out`,
        run.status === 0 && run.stdout === out,
        `--- native (expected.out)\n${out}--- node\n${shown(run)}`
      )
      const wrong = []
      for (const line of out.trimEnd().split("\n")) {
        const fixed = /^toFixed\((.*), (-?\d+)\) = (.*)$/.exec(line)
        const split = /^"(.*)" "(.*)" (-?\d+) -> (\d+): (.*)$/.exec(line)
        if (fixed) {
          if (Number(fixed[1]).toFixed(Number(fixed[2])) !== fixed[3]) {
            wrong.push(line)
          }
        } else if (split) {
          const pieces = split[1].split(split[2], Number(split[3]))
          if (`${pieces.length}: ${pieces.join("|")}` !== `${split[4]}: ${split[5]}`) {
            wrong.push(line)
          }
        } else if (line !== '-0 gives "0": true' && line !== "same as split: true") {
          // Each program ends with one line of its own, which the checks above
          // cannot read; any other line is one they would silently pass.
          wrong.push(`not checked: ${line}`)
        }
      }
      check(`link/${name}: every line is JavaScript's own answer`, wrong.length === 0, wrong.join("\n"))
    }
    // The pads count `text` in the platform's units: natively é is two bytes
    // and 😀 four, under Node one and two UTF-16 units, so each pad is a unit or
    // two longer there. expected.out holds the native answers; these are Node's.
    const pads = runUnderPrelude(path.join(linkDir, "std_text_pad_native", "main.ts"), [])
    check(
      "link/std_text_pad_native: under the Node prelude the pads count UTF-16 units, not bytes",
      pads.status === 0 &&
        pads.stdout === "start: [  \u00e9]\nend: [\u00e9  ]\nemoji: [..\u{1F600}]\nmixed: [00\u00dfx]\n",
      shown(pads)
    )
    // An empty separator and a non-ASCII fill answer the same on both sides: the
    // link loop holds the native run to expected.out, and this the Node run.
    for (const name of TEXT_EDGES) {
      const dir = path.join(linkDir, name)
      const want = fs.readFileSync(path.join(dir, "expected.out"), "utf8")
      const run = runUnderPrelude(path.join(dir, "main.ts"), [])
      check(
        `link/${name}: under the Node prelude it prints expected.out and exits 0`,
        run.status === 0 && run.stdout === want,
        `--- native (expected.out)\n${want}--- node\n${shown(run)}`
      )
    }
    // A digit count outside 0 to 100 is refused the same way on both sides: a
    // panic, whose message the link loop does not read, so it is held here from
    // the binary the loop built and from the Node run.
    for (const [name, message] of TEXT_REFUSALS) {
      const dir = path.join(linkDir, name)
      const want = fs.readFileSync(path.join(dir, "expected.out"), "utf8")
      const run = runUnderPrelude(path.join(dir, "main.ts"), [])
      check(
        `link/${name}: under the Node prelude it prints expected.out and exits 1 with "${message}"`,
        run.status === 1 && run.stdout === want && run.stderr.includes(message),
        `--- native (expected.out)\n${want}--- node\n${shown(run)}`
      )
      const exe = path.join(buildDir, "link", name, "app")
      if (!HAS_CLANG) {
        skip(`skipped: link/${name}: no clang, so there is no native binary to read the panic of`)
      } else {
        const native = spawnSync(exe, [], { encoding: "utf8" })
        check(
          `link/${name}: the native binary panics with "${message}"`,
          native.status === 1 && native.stderr.includes(message),
          fs.existsSync(exe) ? shown(native) : `no binary at ${exe}`
        )
      }
    }
  }

  // `nish/regex` under the Node prelude (#1362). The link loop runs
  // `std_regex_node` natively against expected.out, which JavaScript's own
  // `RegExp` wrote; here the same file runs under `runtime/nish.mjs`. Each of its
  // patterns builds the lazy DFA, whose tables are read as zeros: holes there once
  // left `[-\s]+` probing a hash table forever, so a timeout is the failure.
  if (!only || "std_regex_node".includes(only) || only.startsWith("std_regex_node")) {
    const dir = path.join(linkDir, "std_regex_node")
    const run = runUnderPrelude(path.join(dir, "main.ts"), [], "main", { timeout: 60000 })
    const out = fs.readFileSync(path.join(dir, "expected.out"), "utf8")
    check(
      "link/std_regex_node: under the Node prelude a class, a set escape and an alternation finish and print expected.out",
      run.status === 0 && run.stdout === out,
      `--- native (expected.out)\n${out}--- node\n${shown(run)}`
    )
  }

  // WP70 S6: `nish/glob` against fast-glob 3.2.12 and minimatch 3.1, whose
  // answers `scripts/gen-glob-fixtures.mjs` committed, and the limits of a
  // compile and of a walk (tests/glob/check.js), and the driver as `--emit-ts`
  // writes it, over the same patterns. Then two properties of the compiled code:
  // `std_glob/main.ts` answers under Node what it answers natively, and no
  // function a match can reach calls out of the module, so no allocator either.
  if (!only || "std_glob".includes(only) || only.startsWith("std_glob")) {
    const source = path.join(linkDir, "std_glob")
    const run = runUnderPrelude(path.join(source, "main.ts"), [], "main", { timeout: 60000 })
    const out = fs.readFileSync(path.join(source, "expected.out"), "utf8")
    check(
      "glob: std_glob/main.ts under Node prints the native golden",
      run.status === 0 && run.stdout === out,
      shown(run)
    )
    if (!HAS_CLANG || process.platform === "win32") {
      skip("glob: the fixtures and the limits of a walk: no clang, or a host without POSIX links and modes")
    } else {
      const dir = fs.mkdtempSync(path.join(buildDir, "glob-"))
      const driver = path.join(dir, "driver")
      const options = { cwd: root, encoding: "utf8", timeout: 300000 }
      const built = spawnNish([path.join(source, "driver.ts"), "--link", driver], options)
      if (check("glob: the driver compiles and links", built.status === 0, shown(built))) {
        // The same driver as TypeScript, for Node to run.
        const outDir = path.join(dir, "emitted")
        const wrote = spawnNish([path.join(source, "driver.ts"), "--emit-ts", outDir], options)
        check("glob: the driver is written as TypeScript", wrote.status === 0, shown(wrote))
        const emitted = ["node", [...emitTsNodeFlags, path.join(outDir, "entry.ts")]]
        checkGlob({ check, skip, driver, emitted, dir })
      }
      const irDir = path.join(dir, "ir") + path.sep
      const emitted = spawnNish([path.join(source, "driver.ts"), "-o", irDir], options)
      const ir = emitted.status === 0 ? fs.readFileSync(path.join(irDir, "glob.ll"), "utf8") : ""
      const bodies = new Map(
        [...ir.matchAll(/^define [^@]*@([\w.$]+)\([\s\S]*?^}/gm)].map((m) => [m[1], m[0]])
      )
      // The functions `names` reach that the module does not define.
      const reachedOutside = (names) => {
        const outside = new Set()
        const seen = new Set(names)
        for (const name of seen) {
          const body = bodies.get(name)
          if (body === undefined) {
            outside.add(name)
            continue
          }
          for (const call of body.matchAll(/call [^@\n]*@([\w.$]+)/g)) {
            seen.add(call[1])
          }
        }
        return [...outside]
      }
      const match = reachedOutside(["nish.Glob.matches", "nish.Glob.viable"])
      check(
        "glob: a match calls no function outside the module, so it allocates nothing",
        match.length === 0,
        emitted.status === 0 ? match.join(" ") : shown(emitted)
      )
      const compile = reachedOutside(["nish.globCompile"])
      check(
        "glob: the same walk over globCompile finds the allocator",
        compile.includes("nish_arena_grow"),
        compile.join(" ")
      )
      fs.rmSync(dir, { recursive: true, force: true })
    }
  }

  // WP34 N11: `JsonWriter` from `nish/json` against JavaScript's own
  // `JSON.stringify`. `tests/link/std_json_writer/node.ts` writes each of these
  // values, one line apiece and in this order, and is ASCII, so its
  // answer does not depend on how a string or an integer is read: built natively
  // and run under `runtime/nish.mjs`, both must print `JSON.stringify` of every
  // value, computed here rather than read from a golden.
  const JSON_WRITER_NODE_VALUES = [
    { message: "Hello, World!" },
    [],
    {},
    [[], {}, { a: [{}, 1], b: { c: null } }],
    '"\\\b\f\n\r\t',
    `${Array.from({ length: 32 }, (_, c) => String.fromCharCode(c)).join("")}\x7f/ ~`,
    [0, -7, 2147483647, -2147483648],
    [0, 7, 4294967295, 2147483648, 4294967286],
    [
      -0,
      1e21,
      1e-7,
      0.1,
      123,
      5e-324,
      1.7976931348623157e308,
      Number.NaN,
      Number.POSITIVE_INFINITY,
      Number.NEGATIVE_INFINITY,
      1.5,
      -2.5e-10,
    ],
    [true, false, null],
    "",
    { 'k"\n': "v" },
    'a\t"\x01',
  ]
  // The indented half: `node.ts` writes these values through `setIndent(n)` for
  // each `n` here and then `setIndentTab()`, and the answer is
  // `JSON.stringify(v, null, n)`, whose clamping of 11 to 10 and of 0 and -3 to
  // the minified text the writer copies. The last run is `setIndent(0)` again,
  // back to the minified text.
  const JSON_WRITER_NODE_PRETTY = [
    {
      message: "Hello",
      empty: {},
      none: [],
      list: [1, [2, []], { a: null }],
      deep: { b: { c: [true, false] } },
      s: "x\ny",
      f: 1.5,
      n: [4294967295, -12345, Number.NaN, Number.POSITIVE_INFINITY],
    },
    [[{}]],
    {},
    [],
    "top",
    -7,
  ]
  const JSON_WRITER_NODE_INDENTS = [2, 4, 1, 3, 5, 6, 7, 8, 9, 10, 11, 0, -3, "\t", 0]
  // Strict mode has no `JSON.stringify` twin, so these lines are the rule as
  // `std/json.ts` states it: a finite f64 as ever, each non-finite one
  // `JSON_WRITE_NON_FINITE` (-8) with nothing written past what came before it
  // (nothing at the top level, `[1` in an array, `{"x":` in an object), and
  // NaN `null` again once strict is off.
  const JSON_WRITER_NODE_STRICT = [
    "[1.5,0]",
    "written 0",
    "failed -8",
    "written 2",
    "failed -8",
    "written 5",
    "failed -8",
    "null",
  ]
  // `w.i64` at 0, -1 and both ends of the range. Spelled out, because
  // `JSON.stringify` of a number past 2^53 rounds it; what is pinned is that
  // the i64 arithmetic runs under Node at all, where an i64 is a BigInt and a
  // bare number literal mixed into it throws.
  const JSON_WRITER_NODE_I64 = ["[0,-1,-9223372036854775808,9223372036854775807]"]
  // The kind stack: `node.ts` opens n containers, an array at each depth
  // d with d % 3 === 1 and an object with the key "k" at every other, holding
  // 1 at the bottom, so the kinds differ across the stack's 32-bit boundary.
  // Then the wrong closer after every number of closes (0 when none went
  // wrong), one opener past the limit (`JSON_WRITE_TOO_DEEP`, -4), a key
  // straight after a reset of 64 open levels (`JSON_WRITE_VALUE_EXPECTED`, -2),
  // and a whole text after that reset.
  const jsonWriterMixed = (n) => {
    let v = 1
    for (let d = n - 1; d >= 0; d--) {
      v = d % 3 === 1 ? [v] : { k: v }
    }
    return v
  }
  const JSON_WRITER_NODE_STACK = [
    ...[31, 32, 33, 63, 64].map((n) => JSON.stringify(jsonWriterMixed(n))),
    "every depth 0",
    "past the limit -4",
    "a key after the reset -2",
    JSON.stringify({ a: [1] }),
  ]
  // `keyBytes` and `stringBytes`: the member `node.ts` writes from byte windows,
  // minified, by 2 and by a tab, is `JSON.stringify`'s text for it; a window
  // inside its array is that window's string, and each of the three outside it
  // is `JSON_WRITE_BAD_WINDOW` (-7).
  const JSON_WRITER_NODE_BYTES_MEMBER = { 'k"\n': 'a\t"\u0001/\u007f' }
  const JSON_WRITER_NODE_BYTES = [
    ...[0, 2, "\t"].map((n) => JSON.stringify(JSON_WRITER_NODE_BYTES_MEMBER, null, n)),
    JSON.stringify('\t"'),
    "failed -7",
    "failed -7",
    "failed -7",
  ]
  if (!only || "std_json_writer".includes(only)) {
    const entry = path.join(linkDir, "std_json_writer", "node.ts")
    const want = [
      ...JSON_WRITER_NODE_VALUES.map((v) => JSON.stringify(v)),
      ...JSON_WRITER_NODE_INDENTS.flatMap((n) =>
        JSON_WRITER_NODE_PRETTY.map((v) => JSON.stringify(v, null, n))
      ),
      ...JSON_WRITER_NODE_STRICT,
      ...JSON_WRITER_NODE_I64,
      ...JSON_WRITER_NODE_STACK,
      ...JSON_WRITER_NODE_BYTES,
    ]
      .map((line) => `${line}\n`)
      .join("")
    const run = runUnderPrelude(entry, [])
    check(
      `link/std_json_writer: node.ts under Node prints JSON.stringify of each of its ${JSON_WRITER_NODE_VALUES.length} values, indented ${JSON_WRITER_NODE_INDENTS.length} ways, strict mode's lines, the i64 edges, the kind stack and keyBytes and stringBytes`,
      run.status === 0 && run.stdout === want,
      `--- JSON.stringify\n${want}--- node\n${shown(run)}`
    )
    if (HAS_CLANG) {
      const outDir = path.join(buildDir, "link", "std_json_writer_node")
      fs.rmSync(outDir, { recursive: true, force: true })
      const exe = path.join(outDir, "app")
      const built = spawnNish(
        [entry, "-o", `${outDir}${path.sep}`, "--link", exe, ...linkProfile("std_json_writer")],
        {
          cwd: root,
          encoding: "utf8",
        }
      )
      const native = built.status === 0 ? spawnSync(exe, [], { encoding: "utf8" }) : built
      check(
        "link/std_json_writer: node.ts built natively prints the same JSON.stringify lines",
        native.status === 0 && native.stdout === want,
        `--- JSON.stringify\n${want}--- native\n${shown(native)}`
      )
    } else {
      skip("skipped: link/std_json_writer: no clang, so node.ts is not built natively")
    }
  }

  // A literal key of the library's `JsonWriter` is written by `keyQuoted`, and the
  // library's class is known by its package as well as its path: this program is
  // compiled from inside its own directory, where its `std/json.ts` has the
  // library's module name and a `JsonWriter` whose `key` must run as written.
  // `json_writer_literal_keys` holds the same for a class of that name elsewhere.
  if (!only || "json_writer_literal_keys".includes(only)) {
    const dir = path.join(buildDir, "json_writer_own_module")
    fs.rmSync(dir, { recursive: true, force: true })
    fs.mkdirSync(path.join(dir, "std"), { recursive: true })
    fs.writeFileSync(
      path.join(dir, "std", "json.ts"),
      `export class JsonWriter {
  text: string = ""

  key(name: string): void {
    this.text = name
  }

  keyQuoted(quoted: string): void {
    this.text = \`quoted \${quoted}\`
  }
}
`
    )
    fs.writeFileSync(
      path.join(dir, "main.ts"),
      `import { JsonWriter } from "./std/json"

export const main = (): i32 => {
  const w = new JsonWriter()
  w.key("id")
  console.log(w.text)
  return 0
}
`
    )
    const link = HAS_CLANG ? ["--link", path.join(dir, "app")] : []
    const built = spawnNish(["main.ts", "-o", `out${path.sep}`, ...link], { cwd: dir, encoding: "utf8" })
    const ir = built.status === 0 ? fs.readFileSync(path.join(dir, "out", "main.ll"), "utf8") : ""
    check(
      "link/json_writer_literal_keys: a root-package std/json.ts keeps its own JsonWriter.key",
      built.status === 0 &&
        /call void @JsonWriter\.key\(/.test(ir) &&
        !/call [^\n]*JsonWriter\.keyQuoted\(/.test(ir),
      built.status === 0 ? ir : shown(built)
    )
    if (HAS_CLANG) {
      const run = built.status === 0 ? spawnSync(path.join(dir, "app"), [], { encoding: "utf8" }) : built
      check(
        "link/json_writer_literal_keys: the root-package writer's key prints what it was given",
        run.status === 0 && run.stdout === "id\n",
        shown(run)
      )
    } else {
      skip("skipped: link/json_writer_literal_keys: no clang, so the root-package writer is not run")
    }
  }

  // `JsonWriter` packs four bytes of a string into a `u32` and eight into a `u64`,
  // which are a number and a `bigint` under Node, where `toU8` clamps instead of
  // taking the low byte. The case's own program is run there too, against the
  // expected.out its native build prints.
  if (!only || "std_json_writer_plain".includes(only)) {
    const dir = path.join(linkDir, "std_json_writer_plain")
    const run = runUnderPrelude(path.join(dir, "main.ts"), [])
    check(
      "link/std_json_writer_plain: main.ts under Node prints expected.out",
      run.status === 0 && run.stdout === fs.readFileSync(path.join(dir, "expected.out"), "utf8"),
      shown(run)
    )

    // A code unit past 255 has no byte. Under Node each path clamps it to 255, as
    // `toU8` does, so one never comes out as a raw quote (0x122 & 255 is 0x22).
    // A native `charCodeAt` answers bytes, so expected.out cannot hold this.
    const wideEntry = path.join(buildDir, "json_writer_wide_unit.ts")
    fs.writeFileSync(
      wideEntry,
      `import { JsonWriter } from "nish/json"
export const main = (): number => {
  for (const s of ["\\u20ac", "\\u0122", "\\u0122bcd", "abcd\\u0122fghi", "abcdefgh\\u0122jklmnopqrs", "\\n\\u0122bcdefg"]) {
    const w = new JsonWriter(new Array<number>(64).fill(0), 0)
    w.beginObject()
    w.keyQuoted('"' + s + '":')
    w.string(s)
    console.log(w.buf.slice(0, w.end).join(" "))
  }
  return 0
}
`
    )
    const wide = runUnderPrelude(wideEntry, [])
    const wideText = [
      "\u20ac",
      "\u0122",
      "\u0122bcd",
      "abcd\u0122fghi",
      "abcdefgh\u0122jklmnopqrs",
      "\n\u0122bcdefg",
    ]
    const clamped = (s) => [...s].map((c) => Math.min(c.charCodeAt(0), 255))
    const wideExpected = wideText
      .map((s) => ["{", '"', s, '"', ":", '"', s.replace("\n", "\\n"), '"'].flatMap(clamped).join(" "))
      .join("\n")
    check(
      "link/std_json_writer_plain: a code unit past 255 is written as 255 under Node",
      wide.status === 0 && wide.stdout.trim() === wideExpected,
      `${shown(wide)}\nexpected:\n${wideExpected}`
    )

    // expected.ir names a call anywhere in the module, so it cannot say which
    // body makes it. These are the short cuts whose loss changes no output byte.
    const irDir = path.join(buildDir, "json_writer_paths")
    fs.mkdirSync(irDir, { recursive: true })
    const built = spawnNish([path.join(dir, "main.ts"), "-o", irDir + path.sep], {
      cwd: root,
      encoding: "utf8",
    })
    const jsonIr = built.status === 0 ? fs.readFileSync(path.join(irDir, "json.ll"), "utf8") : ""
    for (const [fn, wants] of [
      ["JsonWriter.i32", ["putI32"]],
      ["JsonWriter.u32", ["putI32", "putDecimalI64"]],
      ["JsonWriter.i64", ["putI32", "putDecimalI64"]],
      ["copyText", ["wordAt", "trySetU32LE"]],
      ["putPlain", ["longAt", "longEscapes", "trySetU64LE", "wordAt", "wordEscapes", "trySetU32LE"]],
      ["putEscaped", ["wordAt", "wordEscapes", "trySetU32LE"]],
      ["JsonWriter.keyQuoted", ["copyText"]],
      ["jsonWriterPutText", ["copyText"]],
    ]) {
      const start = jsonIr
        .split("\n")
        .findIndex((l) => l.startsWith("define ") && l.includes(` @nish.${fn}(`))
      const lines = start < 0 ? [] : jsonIr.split("\n").slice(start)
      const body = lines.slice(0, lines.indexOf("}")).join("\n")
      const missing = wants.filter((callee) => !body.includes(` @nish.${callee}(`))
      check(
        `link/std_json_writer_plain: @nish.${fn} calls ${wants.join(", ")}`,
        body !== "" && missing.length === 0,
        `missing: ${missing.join(", ") || "none"}\n${built.stderr}\n${body}`
      )
    }

    // `putPlain` and `putI32` turn work down to a slower function that writes the
    // same bytes, so a guard that turns everything down changes no output either.
    // Here both slower functions trap: a plain string, a plain key and an integer
    // of one to three digits must reach neither, and the two runs that ask for
    // one must die, which is what says the traps are in place.
    const trapDir = path.join(buildDir, "json_writer_traps")
    fs.mkdirSync(trapDir, { recursive: true })
    const trapEntry = path.join(trapDir, "short_cuts.ts")
    fs.writeFileSync(
      trapEntry,
      `import { JsonWriter } from "nish/json"
export const main = (): number => {
  const w = new JsonWriter(new Array<u8>(256), 0)
  w.beginArray()
  for (const s of ["", "a", "abc", "abcd", "abcdefg", "abcdefgh", "abcdefghijklm"]) {
    w.string(s)
  }
  for (const v of [0, 9, 10, 99, 100, 999]) {
    w.i32(v)
  }
  w.beginObject()
  w.key("id")
  w.i32(7)
  w.key("message")
  w.string("plain")
  w.endObject()
  if (process.argv.length > 1) {
    if (process.argv[1] === "integer") {
      w.i32(1000)
    } else {
      w.string("a\\nb")
    }
  }
  w.endArray()
  console.log(String.fromBytes(w.buf, 0, w.end))
  return 0
}
`
    )
    const trapBuilt = spawnNish([trapEntry, "-o", trapDir + path.sep], { cwd: root, encoding: "utf8" })
    let trapped = 0
    for (const [file, fn] of trapBuilt.status === 0
      ? [
          ["json.ll", "putEscaped"],
          ["bytes.ll", "putDecimalI32"],
        ]
      : []) {
      const ll = path.join(trapDir, file)
      const lines = fs.readFileSync(ll, "utf8").split("\n")
      const at = lines.findIndex((l) => l.startsWith("define ") && l.includes(` @nish.${fn}(`))
      if (at >= 0 && lines[at + 1] === "entry:") {
        lines.splice(at + 2, 0, "  call void @llvm.trap()")
        lines.push("declare void @llvm.trap()", "")
        fs.writeFileSync(ll, lines.join("\n"))
        trapped++
      }
    }
    const trapExe = path.join(trapDir, "short_cuts")
    const trapLinked = spawnSync(
      "bash",
      [
        path.join(root, "scripts", "build.sh"),
        ...fs
          .readdirSync(trapDir)
          .filter((f) => f.endsWith(".ll"))
          .map((f) => path.join(trapDir, f)),
        path.join(root, "runtime", "runtime.c"),
        "-o",
        trapExe,
        "--profile",
        "debug",
      ],
      { cwd: root, encoding: "utf8" }
    )
    const trapRun = (args) => spawnSync(trapExe, args, { encoding: "utf8" })
    const shortCuts = trapRun([])
    check(
      "link/std_json_writer_plain: plain strings, plain keys and one to three digits take the short cuts",
      trapped === 2 &&
        trapLinked.status === 0 &&
        shortCuts.status === 0 &&
        shortCuts.stdout ===
          '["","a","abc","abcd","abcdefg","abcdefgh","abcdefghijklm",0,9,10,99,100,999,{"id":7,"message":"plain"}]\n',
      `${trapped} traps\n${trapBuilt.stderr}\n${trapLinked.stderr}\n${shown(shortCuts)}`
    )
    for (const slow of ["integer", "string"]) {
      const died = trapRun([slow])
      check(
        `link/std_json_writer_plain: the trap in the slower ${slow} path is in place`,
        died.signal !== null && died.stdout === "",
        `signal ${died.signal}\n${shown(died)}`
      )
    }
  }

  // The f64 seam: a native `JsonWriter.f64` writes its digits through
  // `nish_json_put_f64` (runtime/runtime-text.c) straight into the writer's buffer,
  // where the Nish body, `jsonPutF64Walk` in std/json.ts, builds `${v}` first.
  // `tests/link/std_json_writer/seam.ts` prints -0, 1e21, 5e-324 and the longest
  // spelling in an array, a write one byte short of fitting and an exact fit;
  // the native build and the Node prelude must print `seam.out`, and std/json's
  // IR must make the call. The recognition is the package's: `std/json.ts`
  // compiled as a root is an ordinary module and calls its walk.
  if (!only || "json_f64_seam".includes(only)) {
    const dir = path.join(linkDir, "std_json_writer")
    const want = fs.readFileSync(path.join(dir, "seam.out"), "utf8")
    const node = runUnderPrelude(path.join(dir, "seam.ts"), [])
    check(
      "json_f64_seam: seam.ts under the Node prelude runs jsonPutF64Walk and prints seam.out",
      node.status === 0 && node.stdout === want,
      `--- seam.out\n${want}--- node\n${shown(node)}`
    )
    const outDir = path.join(buildDir, "link", "json_f64_seam")
    fs.rmSync(outDir, { recursive: true, force: true })
    const exe = path.join(outDir, "app")
    const link = HAS_CLANG ? ["--link", exe, ...linkProfile("std_json_writer")] : []
    const built = spawnNish([path.join(dir, "seam.ts"), "-o", `${outDir}${path.sep}`, ...link], {
      cwd: root,
      encoding: "utf8",
    })
    const jsonLl = path.join(outDir, "json.ll")
    const ir = built.status === 0 ? fs.readFileSync(jsonLl, "utf8") : ""
    const writer = ir.match(/^define [^\n]*@nish\.jsonWriterPutF64\([\s\S]*?^}/m)?.[0] ?? ""
    check(
      "json_f64_seam: std/json's jsonWriterPutF64 calls nish_json_put_f64 on the buffer and builds no string",
      built.status === 0 &&
        writer.includes("call i32 @nish_json_put_f64(i8* ") &&
        !writer.includes("jsonPutF64Walk") &&
        !writer.includes("nish_str_from_f64") &&
        ir.includes(
          "declare i32 @nish_json_put_f64(i8* noundef nocapture writeonly, i32 noundef, i32 noundef, double noundef)"
        ),
      built.status === 0 ? writer || ir : built.stderr
    )
    if (HAS_LLVM_AS) {
      const as = spawnSync("llvm-as", [jsonLl, "-o", "/dev/null"], { encoding: "utf8" })
      check("json_f64_seam: std/json's IR passes llvm-as", built.status === 0 && as.status === 0, as.stderr)
    } else {
      skip("skipped: json_f64_seam: no llvm-as")
    }
    if (HAS_CLANG) {
      const native = built.status === 0 ? spawnSync(exe, [], { encoding: "utf8" }) : built
      check(
        "json_f64_seam: seam.ts built natively writes through the kernel and prints seam.out",
        native.status === 0 && native.stdout === want,
        `--- seam.out\n${want}--- native\n${shown(native)}`
      )
    } else {
      skip("skipped: json_f64_seam: no clang, so seam.ts is not built natively")
    }
    const rootDir = path.join(buildDir, "json_f64_seam_root")
    fs.rmSync(rootDir, { recursive: true, force: true })
    const asRoot = spawnNish(["std/json.ts", "-o", `${rootDir}${path.sep}`], { cwd: root, encoding: "utf8" })
    const rootIr = asRoot.status === 0 ? fs.readFileSync(path.join(rootDir, "json.ll"), "utf8") : ""
    check(
      "json_f64_seam: std/json.ts compiled as a root is an ordinary module, so JsonWriter.f64 calls its walk and not the kernel",
      asRoot.status === 0 &&
        rootIr.includes("call i32 @jsonPutF64Walk(") &&
        !rootIr.includes("nish_json_put_f64"),
      asRoot.status === 0 ? rootIr : asRoot.stderr
    )
  }

  // The string seam: a native `jsonPutString` copies and escapes through
  // `nish_json_put_string` (runtime/runtime-bytes.c), sixteen bytes a block,
  // where the Nish body, `jsonPutStringWalk` in std/json.ts, goes a byte at a
  // time. `tests/link/std_json_writer/put-string.ts` compares it with
  // `JsonWriter.stringBytes` on every byte value at every offset of strings up
  // to 40 bytes and on 2,000 pseudo-random strings, each also into a
  // destination one byte short; the native build and the Node prelude must
  // print `put-string.out`, and std/json's IR must make the call.
  if (!only || "json_string_seam".includes(only)) {
    const dir = path.join(linkDir, "std_json_writer")
    const want = fs.readFileSync(path.join(dir, "put-string.out"), "utf8")
    const node = runUnderPrelude(path.join(dir, "put-string.ts"), [])
    check(
      "json_string_seam: put-string.ts under the Node prelude runs jsonPutStringWalk and prints put-string.out",
      node.status === 0 && node.stdout === want,
      `--- put-string.out\n${want}--- node\n${shown(node)}`
    )
    const outDir = path.join(buildDir, "link", "json_string_seam")
    fs.rmSync(outDir, { recursive: true, force: true })
    const exe = path.join(outDir, "app")
    const link = HAS_CLANG ? ["--link", exe, ...linkProfile("std_json_writer")] : []
    const built = spawnNish([path.join(dir, "put-string.ts"), "-o", `${outDir}${path.sep}`, ...link], {
      cwd: root,
      encoding: "utf8",
    })
    const jsonLl = path.join(outDir, "json.ll")
    const ir = built.status === 0 ? fs.readFileSync(jsonLl, "utf8") : ""
    const put = ir.match(/^define [^\n]*@nish\.jsonPutString\([\s\S]*?^}/m)?.[0] ?? ""
    check(
      "json_string_seam: std/json's jsonPutString calls nish_json_put_string and not its walk",
      built.status === 0 &&
        put.includes("call i32 @nish_json_put_string(i8* ") &&
        !put.includes("jsonPutStringWalk") &&
        ir.includes(
          "declare i32 @nish_json_put_string(i8* noundef nocapture writeonly, i32 noundef, i32 noundef, i8* noundef nocapture readonly, i64 noundef, i64 noundef)"
        ),
      built.status === 0 ? put || ir : built.stderr
    )
    if (HAS_LLVM_AS) {
      const as = spawnSync("llvm-as", [jsonLl, "-o", "/dev/null"], { encoding: "utf8" })
      check(
        "json_string_seam: std/json's IR passes llvm-as",
        built.status === 0 && as.status === 0,
        as.stderr
      )
    } else {
      skip("skipped: json_string_seam: no llvm-as")
    }
    if (HAS_CLANG) {
      const native = built.status === 0 ? spawnSync(exe, [], { encoding: "utf8" }) : built
      check(
        "json_string_seam: put-string.ts built natively writes through the kernel and prints put-string.out",
        native.status === 0 && native.stdout === want,
        `--- put-string.out\n${want}--- native\n${shown(native)}`
      )
    } else {
      skip("skipped: json_string_seam: no clang, so put-string.ts is not built natively")
    }
    const rootDir = path.join(buildDir, "json_string_seam_root")
    fs.rmSync(rootDir, { recursive: true, force: true })
    const asRoot = spawnNish(["std/json.ts", "-o", `${rootDir}${path.sep}`], { cwd: root, encoding: "utf8" })
    const rootIr = asRoot.status === 0 ? fs.readFileSync(path.join(rootDir, "json.ll"), "utf8") : ""
    check(
      "json_string_seam: std/json.ts compiled as a root is an ordinary module, so jsonPutString calls its walk and not the kernel",
      asRoot.status === 0 &&
        rootIr.includes("call i32 @jsonPutStringWalk(") &&
        !rootIr.includes("nish_json_put_string"),
      asRoot.status === 0 ? rootIr.slice(0, 2000) : asRoot.stderr
    )
  }

  // Typed JSON (`nish/json-typed`) against Node's own parser and writer: each
  // line of `round-trip.txt` decoded into a `Match` and encoded back by the
  // native program must be `JSON.stringify(JSON.parse(line))`, computed here.
  // The lines are ASCII, hold no integer past 2^53, and list each object's keys
  // in the class's declaration order, the order the encoding writes. Under Node
  // the program cannot run that half at all: the types are erased, so
  // `jsonDecode` and `jsonEncode` panic with the sentence below, the class C
  // divergence docs/LANGUAGE.md ("Typed JSON") records, and that is held too.
  if (!only || "std_json_typed".includes(only)) {
    const dir = path.join(linkDir, "std_json_typed")
    const inputs = path.join(dir, "round-trip.txt")
    const lines = fs
      .readFileSync(inputs, "utf8")
      .split("\n")
      .filter((l) => l.length > 0)
    check(
      "link/std_json_typed: round-trip.txt is ASCII",
      lines.every((l) => /^[\x20-\x7e]*$/.test(l)),
      lines.join("\n")
    )
    const want = lines.map((l) => `${JSON.stringify(JSON.parse(l))}\n`).join("")
    const exe = path.join(buildDir, "link", "std_json_typed", "app")
    if (HAS_CLANG && fs.existsSync(exe)) {
      const native = spawnSync(exe, ["--round-trip", inputs], { encoding: "utf8" })
      check(
        `link/std_json_typed: each of the ${lines.length} lines decoded and encoded natively is JSON.stringify(JSON.parse(line))`,
        native.status === 0 && native.stdout === want,
        `--- JSON.stringify(JSON.parse(line))\n${want}--- native\n${shown(native)}`
      )
    } else {
      skip("skipped: link/std_json_typed: no native program to hold against JSON.parse and JSON.stringify")
    }
    // The same for `round-trip-kinds.txt` decoded into a `Kinds`: `u64`, enums
    // and maps. `JSON.parse` reads an integer past 2^53 as the nearest double,
    // which is not the `u64` the line holds, so each of those is kept as its
    // own digits (`JSON.rawJSON` of its source); every other value is
    // `JSON.parse`'s. A map's keys are in the input's order, and no line has a
    // key that looks like an array index, which a JavaScript object would put
    // first (docs/LANGUAGE.md, "Typed JSON").
    const kindsInputs = path.join(dir, "round-trip-kinds.txt")
    const kindsLines = fs
      .readFileSync(kindsInputs, "utf8")
      .split("\n")
      .filter((l) => l.length > 0)
    check(
      "link/std_json_typed: round-trip-kinds.txt is ASCII",
      kindsLines.every((l) => /^[\x20-\x7e]*$/.test(l)),
      kindsLines.join("\n")
    )
    const exact = (line) =>
      JSON.stringify(
        JSON.parse(line, (_key, value, context) =>
          typeof value === "number" && /^-?\d+$/.test(context.source) && !Number.isSafeInteger(value)
            ? JSON.rawJSON(context.source)
            : value
        )
      )
    const kindsWant = kindsLines.map((l) => `${exact(l)}\n`).join("")
    if (HAS_CLANG && fs.existsSync(exe)) {
      const native = spawnSync(exe, ["--round-trip-kinds", kindsInputs], { encoding: "utf8" })
      check(
        `link/std_json_typed: each of the ${kindsLines.length} lines of u64, enums and maps decoded and encoded natively is JSON.stringify(JSON.parse(line)), u64 exact`,
        native.status === 0 && native.stdout === kindsWant,
        `--- JSON.stringify(JSON.parse(line))\n${kindsWant}--- native\n${shown(native)}`
      )
    } else {
      skip(
        "skipped: link/std_json_typed: no native program to hold the kinds against JSON.parse and JSON.stringify"
      )
    }
    // The same for `round-trip-options.txt` decoded into a `Reading`, whose
    // numbers are `JsonNumber`s: every number comes back as its source text, so
    // each is kept as `JSON.rawJSON` of its source, wide or long or not. The
    // fields come back in declaration order and the optional `backup` as `null`
    // where a line leaves it out; a line that is not a `Reading` is
    // `JSON_DECODE_TYPE`.
    const optionsInputs = path.join(dir, "round-trip-options.txt")
    const optionsLines = fs
      .readFileSync(optionsInputs, "utf8")
      .split("\n")
      .filter((l) => l.length > 0)
    const isNumber = (v) => typeof v === "object" && v !== null && JSON.isRawJSON(v)
    const reading = (line) => {
      const o = JSON.parse(line, (_key, value, context) =>
        typeof value === "number" ? JSON.rawJSON(context.source) : value
      )
      const backup = o.backup ?? null
      const ok =
        isNumber(o.value) &&
        (backup === null || isNumber(backup)) &&
        Array.isArray(o.series) &&
        o.series.every(isNumber) &&
        Object.values(o.named).every(isNumber)
      return ok ? JSON.stringify({ value: o.value, backup, series: o.series, named: o.named }) : "error -20"
    }
    const optionsWant = optionsLines.map((l) => `${reading(l)}\n`).join("")
    if (HAS_CLANG && fs.existsSync(exe)) {
      const native = spawnSync(exe, ["--round-trip-options", optionsInputs], { encoding: "utf8" })
      check(
        `link/std_json_typed: each of the ${optionsLines.length} lines of JsonNumber fields decoded and encoded natively keeps every number's source text`,
        native.status === 0 && native.stdout === optionsWant,
        `--- JSON.stringify(JSON.parse(line)), numbers as their source\n${optionsWant}--- native\n${shown(native)}`
      )
    } else {
      skip("skipped: link/std_json_typed: no native program to hold JsonNumber fields against JSON.parse")
    }
    // What `jsonDecode` calls does run under Node: `readers.ts` drives the
    // decoder's readers directly, at both ends of each integer range, and both
    // runs must print these lines: every reader once, and each integer reader
    // at both ends of its range, the key readers the written dispatch and a
    // map's decoding call, and the `u64` encoders. An `i64` and a `u64` are
    // BigInts there, so a reader that mixed one with a number throws.
    const readerLines = [
      "i32 2147483647 -2147483648",
      "u32 4294967295 0",
      "i64 9223372036854775807 -9223372036854775808",
      "string abc",
      "i32Array 2 1 -2",
      "i64Array 2 -9223372036854775808 9223372036854775807",
      "failed 0",
      "i32 below its range -21 at 1",
      "i64 below its range -21 at 1",
      "u32 below its range -21 at 1",
      "u32 above its range -21 at 1",
      "u32Array 2 7 4294967295",
      "f64 2.5",
      "f64Array 2 1.5 -0.25",
      "boolean true",
      "booleanArray 2 true false",
      "stringArray 2 a bc",
      "i32ArrayOrNull null true",
      "i32ArrayOrNull present 1",
      "failed 0",
      "string escaped 4 65 9",
      "string empty []",
      'stringArray escaped 2 p"q r',
      "failed 0",
      "unescaped 2 364",
      "unescaped 3 528",
      "unescaped 4 679",
      "raw 5 662",
      "window [edge] 0",
      "u64 0 18446744073709551615 9223372036854775808",
      "u64Array 2 1 18446744073709551615",
      "u64ArrayOrNull null true",
      "u64ArrayOrNull present 1 0",
      "u64 [18446744073709551616] -21 at 1",
      "u64 [-1] -21 at 1",
      "u64 [-0] -21 at 1",
      "u64 [1.5] -21 at 1",
      'u64 ["1"] -20 at 1',
      "key ab 2 97 98 -1 -1",
      "key escaped 9 1571 9 -1",
      "text 9 1571 0",
      "encoded [0,18446744073709551615,9223372036854775808,[1,18446744073709551615],null,[7]] 0",
      "mapRoom true true false 2 -25 at 1",
      "number new 0 true 0 true 0",
      "number 123456789012345678901234567890 false false true",
      "number -0 true 0 false",
      "number 18446744073709551615 false true 18446744073709551615",
      "number -9223372036854775808 true -9223372036854775808 false 0",
      "number 2.5e-3 false true",
      "number a string -20 at 84, keeps 2.5e-3",
      "number shorter 7 1 0",
      "setText true:1e5 false:1e5 false:1e5 false:1e5 false:1e5 false:1e5 false:1e5 true:-1.5E-7",
      "number encoded [-1.5E-7,-123456789012345678901234567890.000000000000000000001e-99999] 0",
    ]
    const readersWant = readerLines.map((l) => `${l}\n`).join("")
    const readers = path.join(dir, "readers.ts")
    const underNode = runUnderPrelude(readers, [])
    check(
      "link/std_json_typed: JsonDecoder's readers run under Node and print the expected lines",
      underNode.status === 0 && underNode.stdout === readersWant,
      `--- want\n${readersWant}--- node\n${shown(underNode)}`
    )
    if (HAS_CLANG) {
      const outDir = path.join(buildDir, "link", "std_json_typed_readers")
      fs.rmSync(outDir, { recursive: true, force: true })
      const app = path.join(outDir, "app")
      const built = spawnNish(
        [readers, "-o", `${outDir}${path.sep}`, "--link", app, ...linkProfile("std_json_typed")],
        {
          cwd: root,
          encoding: "utf8",
        }
      )
      const native = built.status === 0 ? spawnSync(app, [], { encoding: "utf8" }) : built
      check(
        "link/std_json_typed: readers.ts built natively prints the same lines",
        native.status === 0 && native.stdout === readersWant,
        `--- want\n${readersWant}--- native\n${shown(native)}`
      )
    } else {
      skip("skipped: link/std_json_typed: no clang, so readers.ts is not built natively")
    }
    const run = runUnderPrelude(path.join(dir, "node.ts"), [])
    check(
      "link/std_json_typed: under Node, jsonDecode panics naming the erased types (class C)",
      run.status === 1 &&
        run.stderr.includes(
          "nish/json-typed: jsonDecode, jsonDecodeUnion and jsonEncode are written by the compiler from the class's fields, and under Node the types are erased"
        ),
      shown(run)
    )
  }

  // `nish/json-value` against Node's own parser: every y_ file of JSONTestSuite
  // parsed natively under JSON_VALUE_DUPLICATE_LAST and written back minified
  // and indented by two spaces (`app --roundtrip`, the bytes in hex) must be the
  // text a parse here gives once it is laid out as `JSON.stringify(v, null, 0)`
  // and `(v, null, 2)` lay it out: each number as its source text, each string as
  // `JSON.stringify` writes it, and a repeated key where `JSON.parse` keeps it,
  // at the first one's place with the last one's value. The same output must
  // also be `JSON.parse`'s value, so the reference cannot drift from JavaScript.
  if (!only || "std_json_value".includes(only)) {
    const exe = path.join(buildDir, "link", "std_json_value", "app")
    if (!HAS_CLANG || !fs.existsSync(exe)) {
      skip("skipped: link/std_json_value: no native program to hold against JSON.parse")
    } else {
      // Valid JSON text laid out again, minified or indented by `indent` spaces
      // as `JSON.stringify(v, null, indent)` lays it out, keeping every number's
      // text and keeping a repeated key where JSON.parse keeps it.
      const relayKeepingNumbers = (text, indent) => {
        const token =
          /\s*(?:("(?:[^"\\]|\\.)*")|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)|(true|false|null)|([{}[\],:]))/y
        const next = () => {
          const m = token.exec(text)
          if (m === null) {
            throw new Error(`no token at ${token.lastIndex}`)
          }
          return m
        }
        const value = (m, depth) => {
          if (m[1] !== undefined) {
            return JSON.stringify(JSON.parse(m[1]))
          }
          if (m[2] !== undefined || m[3] !== undefined) {
            return m[2] ?? m[3]
          }
          const close = m[4] === "{" ? "}" : "]"
          const parts = new Map()
          let t = next()
          while (t[4] !== close) {
            if (close === "}") {
              const key = JSON.parse(t[1])
              next()
              parts.set(key, `${JSON.stringify(key)}:${indent > 0 ? " " : ""}${value(next(), depth + 1)}`)
            } else {
              parts.set(parts.size, value(t, depth + 1))
            }
            t = next()
            if (t[4] === ",") {
              t = next()
            }
          }
          if (parts.size === 0 || indent === 0) {
            return `${m[4]}${[...parts.values()].join(",")}${close}`
          }
          const inner = `\n${" ".repeat(indent * (depth + 1))}`
          return `${m[4]}${inner}${[...parts.values()].join(`,${inner}`)}\n${" ".repeat(indent * depth)}${close}`
        }
        return value(next(), 0)
      }
      const files = new Map()
      for (const line of fs
        .readFileSync(path.join(root, "tests", "json-suite", "test-parsing.txt"), "utf8")
        .split("\n")) {
        if (line.startsWith("y_")) {
          const space = line.indexOf(" ")
          const packed = line.slice(space + 1)
          files.set(
            line.slice(0, space),
            Buffer.from(
              packed.replace(/%([0-9A-F]{2})/g, (_, h) => String.fromCharCode(Number.parseInt(h, 16))),
              "latin1"
            )
          )
        }
      }
      const run = spawnSync(exe, ["--roundtrip"], { cwd: root, encoding: "utf8" })
      const problems = []
      let compared = 0
      for (const line of String(run.stdout ?? "")
        .split("\n")
        .filter((l) => l.length > 0)) {
        const [name, hex, prettyHex] = line.split(" ")
        const bytes = files.get(name) ?? null
        if (bytes === null) {
          problems.push(`${name}: not in the corpus`)
          continue
        }
        const input = new TextDecoder("utf-8", { fatal: true }).decode(bytes)
        const want = relayKeepingNumbers(input, 0)
        const got = Buffer.from(hex, "hex").toString("utf8")
        const prettyWant = relayKeepingNumbers(input, 2)
        const prettyGot = Buffer.from(prettyHex ?? "", "hex").toString("utf8")
        compared++
        if (got !== want || JSON.stringify(JSON.parse(got)) !== JSON.stringify(JSON.parse(input))) {
          problems.push(`${name}\n  native ${got}\n  node   ${want}`)
        }
        if (
          prettyGot !== prettyWant ||
          JSON.stringify(JSON.parse(prettyGot)) !== JSON.stringify(JSON.parse(input))
        ) {
          problems.push(`${name}, indented\n  native ${prettyGot}\n  node   ${prettyWant}`)
        }
      }
      check(
        `link/std_json_value: each of the ${files.size} y_ files of JSONTestSuite parsed and written natively, minified and indented by 2, is its text laid out as JSON.stringify lays it out, numbers as written`,
        run.status === 0 && compared === files.size && files.size > 0 && problems.length === 0,
        run.status !== 0 ? shown(run) : problems.join("\n")
      )
    }
    // `nish/json-value` has to load under Node, as every `std/` module does:
    // `node.ts` calls every public method of `JsonDocument` once on ASCII text,
    // `u64` at its edge and past it, `isIntegral` out to an exponent past any
    // `i32`, a handle kept across a same-size refill and `maxValues`, and both
    // runs must print these lines.
    const entry = path.join(linkDir, "std_json_value", "node.ts")
    const want = [
      "parseText true kind 6 length 9 keyAt a",
      'string a"bA stringEquals true false',
      "boolean true false null 1",
      "i64 true -9223372036854775808 u64 true 18446744073709551615 wide false false 0 18446744073709551616",
      "f64 1500 text 1.5e3 at 0",
      'stringify {"s":"a\\"bA","t":true,"f":false,"z":null,"i":-9223372036854775808,"u":18446744073709551615,"w":18446744073709551616,"x":1.5e3,"a":[1,[],{}]}',
      "write true [1,[],{}]",
      "parse true [7] error -3@6",
      "duplicates -30@7",
      'last {"a":2,"b":0}',
      "isIntegral 1 0 1 1 0 0 isI64 false",
      "isFinite 1 1 1 1 1 0",
      'stale 0 0 "" fresh two',
      "maxValues -34@3 1",
      "set 0 0 0",
      "refused -31 -32 -33 -33",
      'built {"arr":[null,true,"x",-5,7,0.25,123456789012345678901234567890],"k":"v"}',
      "",
    ].join("\n")
    const run = runUnderPrelude(entry, [])
    check(
      "link/std_json_value: every public method of JsonDocument runs under the Node prelude and prints the expected lines",
      run.status === 0 && run.stdout === want,
      `--- want\n${want}--- node\n${shown(run)}`
    )
    if (HAS_CLANG) {
      const outDir = path.join(buildDir, "link", "std_json_value_node") + path.sep
      fs.rmSync(outDir, { recursive: true, force: true })
      const app = path.join(outDir, "app")
      const built = spawnNish([entry, "-o", outDir, "--link", app, ...linkProfile("std_json_value")], {
        cwd: root,
        encoding: "utf8",
      })
      const native = built.status === 0 ? spawnSync(app, [], { encoding: "utf8" }) : built
      check(
        "link/std_json_value: the same node.ts, built natively, prints the same lines",
        native.status === 0 && native.stdout === want,
        `--- want\n${want}--- native\n${shown(native)}`
      )
    } else {
      skip("skipped: link/std_json_value: no clang, so node.ts is not built natively")
    }
  }

  // `String.fromBytes` under `runtime/nish.mjs`: each byte is one UTF-16 unit,
  // as `String.fromCharCode` makes it, so ASCII agrees with the native run
  // (`tests/cases/str_from_bytes.out`) and the two bytes of "é" print as the two
  // units "Ã©", the divergence docs/LANGUAGE.md records for both. A range
  // outside the array panics with `s.slice`'s message and exit 1, as natively.
  if (!only || "str_from_bytes".includes(only)) {
    const run = runUnderPrelude(path.join(casesDir, "str_from_bytes.ts"), [])
    const want = "hello\nÃ©\n[] 0\n8\nhe\n"
    check(
      "str_from_bytes: under Node, one UTF-16 unit per byte, the native output where the bytes are ASCII",
      run.status === 0 && run.stdout === want,
      `--- want\n${want}--- node\n${shown(run)}`
    )
    const ways = runUnderPrelude(path.join(casesDir, "str_from_bytes_ways.ts"), [])
    const waysWant = fs.readFileSync(path.join(casesDir, "str_from_bytes_ways.out"), "utf8")
    check(
      "str_from_bytes: under Node, every way in and every index type prints the native output",
      ways.status === 0 && ways.stdout === waysWant,
      `--- want\n${waysWant}--- node\n${shown(ways)}`
    )
    // Each range `tests/cases/str_from_bytes_oob.c` runs natively, and one past
    // the end, held to the native message: a `u32` above 2^31, an `i64` (a
    // BigInt under Node) and a ranged integer reach the same check.
    const dir = path.join(buildDir, "str_from_bytes_node")
    fs.mkdirSync(dir, { recursive: true })
    const ranges = [
      ["past", "const s = 1; const e = 3;", "[1, 3) of length 2"],
      ["reversed", "const s = 2; const e = 1;", "[2, 1) of length 2"],
      ["negative", "const s = -1; const e = 1;", "[-1, 1) of length 2"],
      ["negative_end", "const s = -2; const e = -1;", "[-2, -1) of length 2"],
      ["wide_end", "const s = 0; const e: u32 = 3000000000;", "[0, 3000000000) of length 2"],
      ["i64_start", "const s: i64 = toI64(-5); const e = 1;", "[-5, 1) of length 2"],
      ["ranged_end", "const s = 0; const e: integer<0, 9> = 9;", "[0, 9) of length 2"],
    ]
    for (const [name, ends, range] of ranges) {
      const entry = path.join(dir, `${name}.ts`)
      fs.writeFileSync(
        entry,
        "export const main = (): number => {\n" +
          "  const bytes: u8[] = [97, 98];\n" +
          `  ${ends}\n` +
          "  console.log(String.fromBytes(bytes, s, e));\n" +
          "  return 0;\n" +
          "};\n"
      )
      const oob = runUnderPrelude(entry, [])
      check(
        `str_from_bytes: under Node, the range ${name} exits 1 with \`slice out of range: ${range}\``,
        oob.status === 1 && oob.stdout === "" && oob.stderr === `slice out of range: ${range}\n`,
        shown(oob)
      )
    }
  }

  // The byte round trip (`tests/cases/io_write_bytes.ts`): stdout and the files
  // it writes are compared with `io_write_bytes.bin`, all 256 byte values, byte
  // for byte, which a `.out` (read as UTF-8, trimmed) cannot do. Natively both
  // routes are exact: `writeBytes` and `writeFileSync` from a `u8[]`, and
  // `write` and `writeFileSync` of the `String.fromBytes` string, whose
  // `{len, bytes}` is written as it is. Under `runtime/nish.mjs` the `u8[]`
  // route is exact too, and the string route is the documented divergence: each
  // byte one UTF-16 unit, written as UTF-8, so a byte above 127 leaves as two.
  // (`--emit-ts` decodes the bytes as UTF-8 instead, which the emit-ts
  // differential files under its `fromBytes` host row.)
  if (!only || "io_write_bytes".includes(only)) {
    const src = path.join(casesDir, "io_write_bytes.ts")
    const bin = fs.readFileSync(path.join(casesDir, "io_write_bytes.bin"))
    const arrayFile = path.join(root, "build", "test", "io_write_bytes_array.bin")
    const stringFile = path.join(root, "build", "test", "io_write_bytes_string.bin")
    fs.mkdirSync(path.dirname(arrayFile), { recursive: true })
    const readOr = (file) => (fs.existsSync(file) ? fs.readFileSync(file) : Buffer.alloc(0))
    const dir = path.join(buildDir, "io_write_bytes.d")
    const exe = path.join(dir, "io_write_bytes")
    fs.mkdirSync(dir, { recursive: true })
    fs.rmSync(arrayFile, { force: true })
    fs.rmSync(stringFile, { force: true })
    const built = spawnNish([src, "-o", dir + path.sep, "--link", exe], { cwd: root, encoding: "utf8" })
    if (built.status === 0) {
      const run = spawnSync(exe, [], { cwd: root })
      check(
        "io_write_bytes: natively, stdout is the 256 bytes from writeBytes, then the same from write(String.fromBytes)",
        run.status === 0 && Buffer.concat([bin, bin]).equals(run.stdout),
        `exit ${run.status}, ${run.stdout.length} bytes\nstderr: ${run.stderr}`
      )
      check(
        "io_write_bytes: natively, writeFileSync of a u8[] and of String.fromBytes write the 256 bytes as they are",
        readOr(arrayFile).equals(bin) && readOr(stringFile).equals(bin),
        `array file ${readOr(arrayFile).length} bytes, string file ${readOr(stringFile).length} bytes`
      )
    } else {
      check("io_write_bytes: links natively", false, built.stderr)
    }
    fs.rmSync(arrayFile, { force: true })
    fs.rmSync(stringFile, { force: true })
    const node = runUnderPrelude(src, [], "main", { encoding: "buffer" })
    const units = Buffer.from(bin.toString("latin1"), "utf8")
    check(
      "io_write_bytes: under Node, writeBytes sends the 256 bytes as they are and write(String.fromBytes) their UTF-8",
      node.status === 0 && Buffer.concat([bin, units]).equals(node.stdout),
      `exit ${node.status}, ${node.stdout.length} bytes\nstderr: ${node.stderr}`
    )
    check(
      "io_write_bytes: under Node, writeFileSync of a u8[] writes the 256 bytes as they are and of the string their UTF-8",
      readOr(arrayFile).equals(bin) && readOr(stringFile).equals(units),
      `array file ${readOr(arrayFile).length} bytes, string file ${readOr(stringFile).length} bytes`
    )
  }

  // The compression cross-check: `tests/link/std_compress_node` (the link loop
  // holds its expected.out, Nish decompressing what Node's zlib wrote) is run
  // again with `--emit`, and every stream it prints, each input at each level in
  // each framing, must inflate under Node's zlib to the input inputs.mjs builds.
  // And each malformed fixture the program refuses must be one Node refuses too.
  if (!only || "std_compress_node".includes(only)) {
    const compressCheck = await import(
      pathToFileURL(path.join(linkDir, "std_compress_node", "check.mjs")).href
    )
    const refused = compressCheck.nodeRefusesBad()
    check(
      `link/std_compress_node: Node's zlib refuses each of the ${refused.count} malformed fixtures`,
      refused.count > 0 && refused.accepted.length === 0,
      `accepted: ${refused.accepted.join(", ")}`
    )
    const exe = path.join(buildDir, "link", "std_compress_node", "app")
    if (HAS_CLANG && fs.existsSync(exe)) {
      const emitted = spawnSync(exe, ["--emit"], { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 })
      const judged = compressCheck.judge(String(emitted.stdout ?? ""))
      check(
        `link/std_compress_node: each of the ${judged.lines} streams Nish compresses (every level, raw, gzip, zlib and GzipWriter) inflates under Node's zlib to its input`,
        emitted.status === 0 && judged.problems.length === 0,
        judged.problems.join("\n") || shown(emitted)
      )
    } else {
      skip("skipped: link/std_compress_node: no native program to compress with")
    }
  }

  // gzipInto's cross-check: `tests/link/std_gzip_into` (the link loop holds its
  // expected.out, the edges of `dst` and of the source window) is run again with
  // `--emit`, and every member it prints, for each named case in check.mjs's
  // CASES, must gunzip under Node's zlib and Python's gzip to the input on its
  // line; a missing case, a repeat 32,768 bytes back left unmatched, no 258-byte
  // match in `m258` or `a64k`, or a python3 that runs and fails fails it. A
  // python3 not on the path is a counted skip.
  if (!only || "std_gzip_into".includes(only)) {
    const gzipIntoCheck = await import(pathToFileURL(path.join(linkDir, "std_gzip_into", "check.mjs")).href)
    const exe = path.join(buildDir, "link", "std_gzip_into", "app")
    if (HAS_CLANG && fs.existsSync(exe)) {
      const emitted = spawnSync(exe, ["--emit"], {
        cwd: root,
        encoding: "utf8",
        maxBuffer: 64 * 1024 * 1024,
        timeout: 120_000,
      })
      const judged = gzipIntoCheck.judge(String(emitted.stdout ?? ""))
      check(
        `link/std_gzip_into: each of the ${gzipIntoCheck.CASES.length} members gzipInto writes (the 32 KB window's edge, the 258-byte match's, a feed, 300 seeded inputs) gunzips to its input under Node's zlib and, where python3 is installed, Python's gzip, and m258 and a64k each hold a 258-byte match`,
        emitted.status === 0 && judged.lines === gzipIntoCheck.CASES.length && judged.problems.length === 0,
        judged.problems.join("\n") || `${judged.lines} lines; ${shown(emitted)}`
      )
      if (judged.pythonAbsent) {
        skip("skipped: link/std_gzip_into: python3 is not installed, so only Node's zlib judged the members")
      }
    } else {
      skip("skipped: link/std_gzip_into: no native program to compress with")
    }
  }

  // compressSmall's cross-check: `tests/link/std_gzip_small` (the link loop holds
  // its expected.out, the pinned sizes and the refusals) is run again with
  // `--emit`, and every member it prints, for each case in check.mjs's CASES,
  // must gunzip under Node's zlib to the input on its line. A missing case, a
  // member of another block type than its case names, or a repeat 32,768 bytes
  // back left unmatched fails it.
  if (!only || "std_gzip_small".includes(only)) {
    const gzipSmallCheck = await import(pathToFileURL(path.join(linkDir, "std_gzip_small", "check.mjs")).href)
    const exe = path.join(buildDir, "link", "std_gzip_small", "app")
    if (HAS_CLANG && fs.existsSync(exe)) {
      const emitted = spawnSync(exe, ["--emit"], {
        cwd: root,
        encoding: "utf8",
        maxBuffer: 64 * 1024 * 1024,
        timeout: 120_000,
      })
      const judged = gzipSmallCheck.judge(String(emitted.stdout ?? ""))
      check(
        `link/std_gzip_small: each of the ${gzipSmallCheck.CASES.length} members compressSmall writes (stored, fixed and dynamic blocks, the 32 KB window's edge, 300 seeded inputs, 60 skewed ones for the codes' length limit) gunzips to its input under Node's zlib`,
        emitted.status === 0 && judged.lines === gzipSmallCheck.CASES.length && judged.problems.length === 0,
        judged.problems.join("\n") || `${judged.lines} lines; ${shown(emitted)}`
      )
    } else {
      skip("skipped: link/std_gzip_small: no native program to compress with")
    }
  }

  // The Temporal cross-check: `tests/link/std_temporal` (the link loop holds its
  // expected.out, the native answers of nish/temporal) has every case answered
  // again by the engine's own `Temporal`, which must give the same line. It reads
  // only sources, so it needs no native build; it needs a Node with `Temporal`
  // (26 and later), and says so when this one has none.
  if (!only || "std_temporal".includes(only)) {
    if (globalThis.Temporal === undefined) {
      skip(`link/std_temporal: Node ${process.version} has no Temporal to answer the cases with`)
    } else {
      const temporalCheck = await import(pathToFileURL(path.join(linkDir, "std_temporal", "check.mjs")).href)
      const judged = temporalCheck.judge(globalThis.Temporal)
      check(
        `link/std_temporal: each of the ${judged.count} cases answers under Node's Temporal as expected.out says`,
        judged.count > 0 && judged.problems.length === 0,
        judged.problems.join("\n")
      )
    }
  }

  // The zoned cross-check: `tests/link/std_temporal_zoned` has every case
  // answered again by the engine's own `Temporal`, whose zones are ICU's tzdata.
  if (!only || "std_temporal_zoned".includes(only)) {
    if (globalThis.Temporal === undefined) {
      skip(`link/std_temporal_zoned: Node ${process.version} has no Temporal to answer the cases with`)
    } else {
      const zonedCheck = await import(
        pathToFileURL(path.join(linkDir, "std_temporal_zoned", "check.mjs")).href
      )
      const judged = zonedCheck.judge(globalThis.Temporal)
      check(
        `link/std_temporal_zoned: each of the ${judged.count} cases answers under Node's Temporal as expected.out says`,
        judged.count > 0 && judged.problems.length === 0,
        judged.problems.join("\n")
      )
    }
  }

  // The option bags' refusals (docs/wp64-temporal.md, S4): one program, built
  // once, reaches each RangeError or TypeError an until, since, round, total or
  // with option bag can answer, and each a PlainYearMonth or PlainMonthDay can
  // (S5), picked by its first argument; each `Err` it returns is printed to
  // stderr with a nonzero exit, so removing the guard turns the case
  // into an answer or another message. A run with no argument must answer, so
  // a build that fails every case fails this check too.
  if (!only || "std_temporal_options".includes(only)) {
    const dir = path.join(buildDir, "temporal_options")
    fs.rmSync(dir, { recursive: true, force: true })
    fs.mkdirSync(dir, { recursive: true })
    const entry = path.join(dir, "errors.ts")
    fs.writeFileSync(
      entry,
      [
        'import { AssignOptions, DifferenceOptions, PlainDateLike, PlainDateTimeLike, PlainTimeLike, RoundOptions, TotalOptions, durationFrom, plainDateFrom, plainDateTimeFrom, plainMonthDayFrom, plainMonthDayOf, plainTimeFrom, plainYearMonthFrom, plainYearMonthOf, zonedDateTimeFrom } from "nish/temporal"',
        "",
        "const run = (which: string): Result<void, string> => {",
        '  const date = plainDateFrom("2024-01-31").orReturn()',
        '  const time = plainTimeFrom("12:34:56").orReturn()',
        '  const hour = durationFrom("PT1H").orReturn()',
        '  if (which === "unit") {',
        '    const o: DifferenceOptions = { largestUnit: "fortnight" }',
        "    console.log(date.until(date, o).orReturn().toString())",
        '  } else if (which === "mode") {',
        '    const o: RoundOptions = { smallestUnit: "minute", roundingMode: "sideways" }',
        "    console.log(time.round(o).orReturn().toString())",
        '  } else if (which === "increment") {',
        '    const o: RoundOptions = { smallestUnit: "minute", roundingIncrement: 0 }',
        "    console.log(time.round(o).orReturn().toString())",
        '  } else if (which === "exceeds") {',
        '    const o: RoundOptions = { smallestUnit: "minute", roundingIncrement: 60 }',
        "    console.log(time.round(o).orReturn().toString())",
        '  } else if (which === "divide") {',
        '    const o: RoundOptions = { smallestUnit: "minute", roundingIncrement: 7 }',
        "    console.log(time.round(o).orReturn().toString())",
        '  } else if (which === "largest") {',
        '    const o: DifferenceOptions = { largestUnit: "hour" }',
        "    console.log(date.until(date, o).orReturn().toString())",
        '  } else if (which === "smallest") {',
        '    const o: DifferenceOptions = { smallestUnit: "hour" }',
        "    console.log(date.until(date, o).orReturn().toString())",
        '  } else if (which === "order") {',
        '    const o: DifferenceOptions = { largestUnit: "day", smallestUnit: "year" }',
        "    console.log(date.until(date, o).orReturn().toString())",
        '  } else if (which === "required") {',
        '    const o: RoundOptions = { roundingMode: "ceil" }',
        "    console.log(time.round(o).orReturn().toString())",
        '  } else if (which === "round-unit") {',
        '    const o: RoundOptions = { smallestUnit: "day" }',
        "    console.log(time.round(o).orReturn().toString())",
        '  } else if (which === "empty") {',
        "    const f: PlainDateLike = {}",
        "    console.log(date.with(f).orReturn().toString())",
        '  } else if (which === "time-empty") {',
        "    const f: PlainTimeLike = {}",
        "    console.log(time.with(f).orReturn().toString())",
        '  } else if (which === "datetime-empty") {',
        "    const f: PlainDateTimeLike = {}",
        '    console.log(plainDateTimeFrom("2024-01-31T12:34:56").orReturn().with(f).orReturn().toString())',
        '  } else if (which === "overflow") {',
        "    const f: PlainDateLike = { day: 40 }",
        '    const o: AssignOptions = { overflow: "clamp" }',
        "    console.log(date.with(f, o).orReturn().toString())",
        '  } else if (which === "reject") {',
        "    const f: PlainDateLike = { day: 40 }",
        '    const o: AssignOptions = { overflow: "reject" }',
        "    console.log(date.with(f, o).orReturn().toString())",
        '  } else if (which === "zero-day") {',
        "    const f: PlainDateLike = { day: 0 }",
        "    console.log(date.with(f).orReturn().toString())",
        '  } else if (which === "time-reject") {',
        "    const f: PlainTimeLike = { minute: 60 }",
        '    const o: AssignOptions = { overflow: "reject" }',
        "    console.log(time.with(f, o).orReturn().toString())",
        '  } else if (which === "total-unit") {',
        '    const o: TotalOptions = { unit: "" }',
        "    console.log(hour.total(o).orReturn())",
        '  } else if (which === "total-relative") {',
        '    const o: TotalOptions = { unit: "month" }',
        "    console.log(hour.total(o).orReturn())",
        '  } else if (which === "duration-units") {',
        '    const o: RoundOptions = { roundingMode: "ceil" }',
        "    console.log(hour.round(o).orReturn().toString())",
        '  } else if (which === "duration-relative") {',
        '    const o: RoundOptions = { largestUnit: "year" }',
        "    console.log(hour.round(o).orReturn().toString())",
        '  } else if (which === "duration-auto") {',
        '    const o: RoundOptions = { smallestUnit: "auto" }',
        "    console.log(hour.round(o).orReturn().toString())",
        '  } else if (which === "zones") {',
        '    const a = zonedDateTimeFrom("2024-01-01T00:00+00:00[+00:00]").orReturn()',
        '    const b = zonedDateTimeFrom("2024-01-02T00:00+05:30[+05:30]").orReturn()',
        '    const o: DifferenceOptions = { largestUnit: "day" }',
        "    console.log(a.until(b, o).orReturn().toString())",
        '  } else if (which === "ym-days") {',
        '    console.log(plainYearMonthFrom("2024-01").orReturn().add(durationFrom("P1D").orReturn()).orReturn().toString())',
        '  } else if (which === "ym-overflow") {',
        '    const o: AssignOptions = { overflow: "clamp" }',
        '    console.log(plainYearMonthFrom("2024-01").orReturn().add(durationFrom("P1M").orReturn(), o).orReturn().toString())',
        '  } else if (which === "ym-first") {',
        '    console.log(plainYearMonthFrom("-271821-04").orReturn().add(durationFrom("P1M").orReturn()).orReturn().toString())',
        '  } else if (which === "ym-floor") {',
        '    console.log(plainYearMonthFrom("-271821-05").orReturn().subtract(durationFrom("P1M").orReturn()).orReturn().toString())',
        '  } else if (which === "ym-floor-add") {',
        '    console.log(plainYearMonthFrom("-271821-05").orReturn().add(durationFrom("-P1M").orReturn()).orReturn().toString())',
        '  } else if (which === "ym-ceiling") {',
        '    console.log(plainYearMonthFrom("+275760-09").orReturn().add(durationFrom("P1M").orReturn()).orReturn().toString())',
        '  } else if (which === "ym-until-first") {',
        '    console.log(plainYearMonthFrom("-271821-04").orReturn().until(plainYearMonthFrom("2024-01").orReturn()).orReturn().toString())',
        '  } else if (which === "ym-largest") {',
        '    const o: DifferenceOptions = { largestUnit: "day" }',
        '    console.log(plainYearMonthFrom("2024-01").orReturn().until(plainYearMonthFrom("2024-03").orReturn(), o).orReturn().toString())',
        '  } else if (which === "ym-new") {',
        "    console.log(plainYearMonthOf(275760, 10).orReturn().toString())",
        '  } else if (which === "ym-day") {',
        '    console.log(plainYearMonthFrom("2024-01").orReturn().toPlainDate(0).orReturn().toString())',
        '  } else if (which === "ym-parse") {',
        '    console.log(plainYearMonthFrom("2024-13").orReturn().toString())',
        '  } else if (which === "md-new") {',
        "    console.log(plainMonthDayOf(2, 30).orReturn().toString())",
        '  } else if (which === "md-parse") {',
        '    console.log(plainMonthDayFrom("02-30").orReturn().toString())',
        '  } else if (which === "md-year") {',
        '    console.log(plainMonthDayFrom("01-01").orReturn().toPlainDate(-271821).orReturn().toString())',
        "  } else {",
        '    console.log("valid")',
        "  }",
        "  return Ok()",
        "}",
        "",
        "export const main = (): i32 => {",
        '  const done = run(process.argv.length > 1 ? process.argv[1] : "")',
        "  if (!done.ok) {",
        "    console.error(done.error)",
        "    return 1",
        "  }",
        "  return 0",
        "}",
        "",
      ].join("\n")
    )
    const exe = path.join(dir, "app")
    const built = spawnSync(NISH, withAllowPanics(NISH, [entry, "--link", exe]), {
      cwd: root,
      encoding: "utf8",
    })
    const env = { ...process.env, TZDIR: path.join(linkDir, "std_temporal_zoned", "zoneinfo") }
    const valid = built.status === 0 ? spawnSync(exe, [], { encoding: "utf8", env }) : null
    check(
      "std_temporal_options: the refusal program builds and, with no case named, answers",
      valid !== null && valid.status === 0 && valid.stdout === "valid\n",
      valid === null
        ? `exit ${built.status}\n${built.stdout}${built.stderr}`
        : `exit ${valid.status}\n${valid.stdout}${valid.stderr}`
    )
    for (const [which, message] of [
      ["unit", "PlainDate.until: fortnight is not a unit"],
      ["mode", "PlainTime.round: sideways is not a rounding mode"],
      ["increment", "PlainTime.round: roundingIncrement 0 is outside 1 to 1000000000"],
      ["divide", "PlainTime.round: roundingIncrement 7 does not divide 60"],
      ["exceeds", "PlainTime.round: roundingIncrement 60 exceeds 59"],
      ["largest", "PlainDate.until: largestUnit hour is not allowed here"],
      ["smallest", "PlainDate.until: smallestUnit hour is not allowed here"],
      ["order", "PlainDate.until: largestUnit is smaller than smallestUnit"],
      ["required", "PlainTime.round: smallestUnit is required"],
      ["round-unit", "PlainTime.round: smallestUnit day is not allowed here"],
      ["empty", "TypeError: PlainDate.with: name at least one field to change"],
      ["time-empty", "TypeError: PlainTime.with: name at least one field to change"],
      ["datetime-empty", "TypeError: PlainDateTime.with: name at least one field to change"],
      ["overflow", "PlainDate.with: overflow clamp is not constrain or reject"],
      ["reject", "PlainDate: day 40 is outside 1 to 31"],
      ["zero-day", "PlainDate.with: month and day start at 1"],
      ["time-reject", "PlainTime: minute 60 is outside 0 to 59"],
      ["total-unit", "Duration.total: unit is required"],
      ["total-relative", "Duration.total: years, months or weeks need a relativeTo date"],
      ["duration-units", "Duration.round: smallestUnit or largestUnit is required"],
      ["duration-relative", "Duration.round: years, months or weeks need a relativeTo date"],
      ["duration-auto", "Duration.round: smallestUnit auto is not allowed here"],
      ["zones", "ZonedDateTime.until: a largestUnit of a day or more needs both moments in one time zone"],
      ["ym-days", "PlainYearMonth.add: only years and months can be added"],
      ["ym-overflow", "PlainYearMonth.add: overflow clamp is not constrain or reject"],
      ["ym-first", "PlainYearMonth.add: the first of the month is outside Temporal's range"],
      ["ym-floor", "PlainDate: the date is outside Temporal's range"],
      ["ym-floor-add", "PlainDate: the date is outside Temporal's range"],
      ["ym-ceiling", "PlainDate: the date is outside Temporal's range"],
      ["ym-until-first", "PlainYearMonth.until: the first of the month is outside Temporal's range"],
      ["ym-largest", "PlainYearMonth.until: largestUnit day is not allowed here"],
      ["ym-new", "PlainYearMonth: the year-month is outside Temporal's range"],
      ["ym-day", "PlainYearMonth.toPlainDate: month and day start at 1"],
      ["ym-parse", 'PlainYearMonth: cannot parse "2024-13"'],
      ["md-new", "PlainMonthDay: day 30 is outside 1 to 29"],
      ["md-parse", 'PlainMonthDay: cannot parse "02-30"'],
      ["md-year", "PlainDate: the date is outside Temporal's range"],
    ]) {
      const r = built.status === 0 ? spawnSync(exe, [which], { encoding: "utf8", env }) : null
      check(
        `std_temporal_options: ${which} raises "${message}"`,
        r !== null && r.status !== 0 && r.stderr.includes(message),
        r === null ? "the program did not build" : `exit ${r.status}\n${r.stdout}${r.stderr}`
      )
    }
  }

  // The link loop runs `tests/link/std_temporal_zoned` with the environment it
  // inherits, so its zones come from the machine's /usr/share/zoneinfo. Here the
  // same binary runs again with TZDIR naming the vendored zoneinfo/ (built from
  // zones.zi by regen.mjs, which must still reproduce it byte for byte), and
  // must print expected.out again: the vectors hold under the tzdata release
  // pinned in the repository, not only under the runner's.
  if (!only || "std_temporal_zoned".includes(only)) {
    const caseDir = path.join(linkDir, "std_temporal_zoned")
    const regen = spawnSync("node", [path.join(caseDir, "regen.mjs"), "--check"], {
      cwd: root,
      encoding: "utf8",
    })
    if (regen.status !== 0 && /zic/.test(`${regen.stderr}`) && /ENOENT|not found/.test(`${regen.stderr}`)) {
      skip("link/std_temporal_zoned: no zic to rebuild zoneinfo/ from zones.zi with")
    } else {
      check(
        "link/std_temporal_zoned: regen.mjs --check rebuilds zoneinfo/ from zones.zi byte for byte",
        regen.status === 0,
        `${regen.stdout}${regen.stderr}`
      )
    }
    const fixture = linkTests.includes("std_temporal_zoned")
    const exe = path.join(buildDir, "link", "std_temporal_zoned", "app")
    const run =
      fixture && fs.existsSync(exe)
        ? spawnSync(exe, [], {
            encoding: "utf8",
            env: { ...process.env, TZDIR: path.join(caseDir, "zoneinfo") },
          })
        : null
    const want = fs.readFileSync(path.join(caseDir, "expected.out"), "utf8")
    const absent = fixture ? `no such binary: ${exe}` : "no such fixture: tests/link/std_temporal_zoned"
    check(
      "link/std_temporal_zoned: with TZDIR at the vendored zoneinfo/, the program prints expected.out",
      run !== null && run.status === 0 && run.stdout === want,
      run !== null ? `exit ${run.status}\n${run.stderr}\n${run.stdout}` : absent
    )
  }

  // On wasm32 there is no file to read a zone from, and a zone id is a runtime
  // string, so any program that reaches ZonedDateTime reaches the host's zone
  // database: without `--embed-tzdata` the build is refused, naming the flag,
  // rather than answering a RangeError at run time. A program that names no
  // zone still builds there with nish/temporal imported.
  if (!only || "std_temporal_zoned".includes(only)) {
    const dir = path.join(buildDir, "temporal_zoned_wasm32")
    fs.rmSync(dir, { recursive: true, force: true })
    fs.mkdirSync(dir, { recursive: true })
    const plain = spawnSync(
      NISH,
      withAllowPanics(NISH, [
        path.join(linkDir, "std_temporal", "main.ts"),
        "--target",
        "wasm32",
        "-o",
        `${path.join(dir, "plain")}/`,
      ]),
      { cwd: root, encoding: "utf8" }
    )
    check(
      "link/std_temporal_zoned: a nish/temporal program that names no zone builds for wasm32",
      plain.status === 0 && fs.existsSync(path.join(dir, "plain", "main.ll")),
      `${plain.stdout}${plain.stderr}`
    )
    const zoned = spawnSync(
      NISH,
      withAllowPanics(NISH, [
        path.join(linkDir, "std_temporal_zoned", "main.ts"),
        "--target",
        "wasm32",
        "-o",
        `${path.join(dir, "zoned")}/`,
      ]),
      { cwd: root, encoding: "utf8" }
    )
    check(
      "link/std_temporal_zoned: a program that reaches ZonedDateTime is refused for wasm32, naming --embed-tzdata",
      zoned.status === 1 &&
        /a wasm32 build has no zone files to read: build with `--embed-tzdata`/.test(zoned.stderr),
      `${zoned.stdout}${zoned.stderr}`
    )
    const embedded = spawnSync(
      NISH,
      withAllowPanics(NISH, [
        path.join(linkDir, "std_temporal_zoned", "main.ts"),
        "--target",
        "wasm32",
        "--embed-tzdata",
        "-o",
        `${path.join(dir, "embedded")}/`,
      ]),
      { cwd: root, encoding: "utf8" }
    )
    check(
      "link/std_temporal_zoned: with --embed-tzdata the same program builds for wasm32",
      embedded.status === 0 && fs.existsSync(path.join(dir, "embedded", "main.ll")),
      `${embedded.stdout}${embedded.stderr}`
    )
  }

  // Only code that resolves a named zone reaches the TZif loader, so a linked
  // program that names none reaches no capability at all, `env` and `fs.read`
  // included. An open build judges every exported std method, toZonedDateTime
  // among them, which is why the std_temporal args files grant both.
  if (!only || "std_temporal_zoned".includes(only)) {
    const dir = path.join(buildDir, "temporal_no_zone")
    fs.rmSync(dir, { recursive: true, force: true })
    fs.mkdirSync(dir, { recursive: true })
    const plainDateOnly = path.join(dir, "plain_date.ts")
    fs.writeFileSync(
      plainDateOnly,
      [
        'import { PlainDate, plainDateFrom } from "nish/temporal"',
        "",
        "const run = (): Result<void, string> => {",
        '  const date: PlainDate = plainDateFrom("2024-02-28").orReturn()',
        '  console.log(date.add(plainDateFrom("2024-03-01").orReturn().since(date).orReturn()).orReturn().toString())',
        "  return Ok()",
        "}",
        "",
        "export const main = (): i32 => (run().ok ? 0 : 1)",
        "",
      ].join("\n")
    )
    for (const [label, entry, exe] of [
      ["a PlainDate-only program", plainDateOnly, "plain_date"],
      [
        "a Duration-only program (std_temporal_duration_min)",
        path.join(linkDir, "std_temporal_duration_min", "main.ts"),
        "duration",
      ],
    ]) {
      const r = spawnSync(
        NISH,
        withAllowPanics(NISH, [
          entry,
          "--link",
          path.join(dir, exe),
          "--deny",
          "env,fs.read",
          "--capabilities",
        ]),
        {
          cwd: root,
          encoding: "utf8",
        }
      )
      check(
        `link/std_temporal_zoned: ${label}, linked, reaches no capability: no env, no fs.read`,
        r.status === 0 && /^capabilities: none \(deterministic\)$/m.test(r.stderr),
        `exit ${r.status}\n${r.stdout}${r.stderr}`
      )
    }
    // The other half: a linked program that resolves a named zone reaches both,
    // $TZDIR through getenv and the TZif file through readBytesSync, and
    // nothing else (every other capability is denied, so one more fails the build).
    const zoned = spawnSync(
      NISH,
      withAllowPanics(NISH, [
        path.join(linkDir, "std_temporal_zoned", "main.ts"),
        "--link",
        path.join(dir, "zoned"),
        "--deny",
        "clock,entropy,exit,ffi,fs.write,net,process.spawn,signal,tty,unsafe",
        "--capabilities",
      ]),
      { cwd: root, encoding: "utf8" }
    )
    check(
      "link/std_temporal_zoned: the zoned program, linked, reaches env and fs.read and no other capability",
      zoned.status === 0 && /^capabilities: env, fs\.read \(not deterministic\)$/m.test(zoned.stderr),
      `exit ${zoned.status}\n${zoned.stdout}${zoned.stderr}`
    )
  }

  // The local zone (docs/security/temporal-tz.md, "The local zone"): a program
  // prints nowTimeZoneId and the Now functions' answers under each $TZ form,
  // with TZDIR at std_temporal_zoned's vendored zoneinfo/ (or the nested one
  // below, for the path forms). A name loads; a path, an offset, a POSIX rule
  // with a rule part or a `..` id answers the fallback, which the check works
  // out as the program should: the /etc/localtime link's part after its last
  // `/zoneinfo/` where that zone loads, else UTC. `../zoneinfo/...` and
  // `../../up/...` name a real TZif file, so each loads (and its case fails)
  // without the `..` refusal in tzifPathFor; `/abs/...` loads only with both
  // empty-component refusals removed; `+05:30` and `-05:00` load without the
  // offset refusal; and `:Europe/Berlin` falls through without the colon strip.
  if (!only || "std_temporal_now".includes(only)) {
    const dir = path.join(buildDir, "temporal_now")
    fs.rmSync(dir, { recursive: true, force: true })
    fs.mkdirSync(dir, { recursive: true })
    const entry = path.join(dir, "now.ts")
    fs.writeFileSync(
      entry,
      [
        'import { nowPlainDateISO, nowPlainDateTimeISO, nowPlainTimeISO, nowTimeZoneId, nowZonedDateTimeISO } from "nish/temporal"',
        "",
        "const run = (): Result<void, string> => {",
        "  console.log(nowTimeZoneId())",
        "  console.log(nowZonedDateTimeISO().orReturn().timeZoneId)",
        '  console.log(`${nowZonedDateTimeISO("UTC").orReturn().epochMilliseconds}`)',
        '  console.log(nowZonedDateTimeISO("+05:30").orReturn().toString())',
        '  console.log(nowPlainDateTimeISO("+05:30").orReturn().toString())',
        '  console.log(nowPlainDateISO("+05:30").orReturn().toString())',
        '  console.log(nowPlainTimeISO("+05:30").orReturn().toString())',
        '  console.log(nowPlainDateISO("Asia/Kolkata").orReturn().toString())',
        "  return Ok()",
        "}",
        "",
        "export const main = (): i32 => {",
        "  const done = run()",
        "  if (!done.ok) {",
        "    console.error(done.error)",
        "    return 1",
        "  }",
        "  return 0",
        "}",
        "",
      ].join("\n")
    )
    const exe = path.join(dir, "now")
    const built = spawnSync(NISH, withAllowPanics(NISH, [entry, "--link", exe]), {
      cwd: root,
      encoding: "utf8",
    })
    check(
      "std_temporal_now: a program that calls the Now functions links",
      built.status === 0,
      `${built.stdout}${built.stderr}`
    )
    const zoneinfo = path.join(linkDir, "std_temporal_zoned", "zoneinfo")
    /** What the program's fallback should answer when the zones load from `tzdir`. */
    const fallback = (tzdir) => {
      let link = ""
      try {
        link = fs.realpathSync("/etc/localtime")
      } catch {
        return "UTC"
      }
      const at = link.lastIndexOf("/zoneinfo/")
      const id = at < 0 ? "" : link.slice(at + "/zoneinfo/".length)
      if (/^utc$/i.test(id)) {
        return "UTC"
      }
      if (id === "" || /^[+-]/.test(id) || id.split("/").some((p) => p === "" || p === "." || p === "..")) {
        return "UTC"
      }
      try {
        return fs.readFileSync(path.join(tzdir, id)).subarray(0, 4).toString("latin1") === "TZif" ? id : "UTC"
      } catch {
        return "UTC"
      }
    }
    // The path forms run against a zoneinfo directory nested two levels down,
    // with a real zone file at each place the path would reach if `$TZ` were
    // joined to it unguarded: `<dir>//abs/...` for the absolute form and
    // `<dir>/../../up/...` for the climbing one. A guard that let either path
    // through would answer that zone, not the fallback.
    const nested = path.join(dir, "tz", "a", "b")
    const nyZone = path.join(zoneinfo, "America", "New_York")
    for (const target of [path.join(nested, "abs", "America"), path.join(dir, "tz", "up", "America")]) {
      fs.mkdirSync(target, { recursive: true })
      fs.copyFileSync(nyZone, path.join(target, "New_York"))
    }
    // The program also reads Asia/Kolkata by name.
    fs.mkdirSync(path.join(nested, "Asia"), { recursive: true })
    fs.copyFileSync(path.join(zoneinfo, "Asia", "Kolkata"), path.join(nested, "Asia", "Kolkata"))
    // A zone name answers its zone; null marks a form that falls through to the
    // fallback, named as such so the check's name does not move with the host.
    // The fourth field is the zoneinfo directory the case runs against.
    const dateCases = [
      ["TZ unset", undefined, null, zoneinfo],
      ["TZ=America/New_York", "America/New_York", "America/New_York", zoneinfo],
      ["TZ=:Europe/Berlin", ":Europe/Berlin", "Europe/Berlin", zoneinfo],
      ["TZ=america/new_york", "america/new_york", "America/New_York", zoneinfo],
      ["TZ=UTC", "UTC", "UTC", zoneinfo],
      ["TZ=", "", null, zoneinfo],
      ["TZ=/etc/passwd", "/etc/passwd", null, zoneinfo],
      ["TZ=/abs/America/New_York, a zone file under TZDIR//abs", "/abs/America/New_York", null, nested],
      ["TZ=../zoneinfo/America/New_York", "../zoneinfo/America/New_York", null, zoneinfo],
      [
        "TZ=../../up/America/New_York, a zone file two levels above TZDIR",
        "../../up/America/New_York",
        null,
        nested,
      ],
      ["TZ=EST5EDT, a zone name with no file in TZDIR", "EST5EDT", null, zoneinfo],
      ["TZ=EST5EDT,M3.2.0,M11.1.0", "EST5EDT,M3.2.0,M11.1.0", null, zoneinfo],
      ["TZ=+05:30", "+05:30", null, zoneinfo],
      ["TZ=-05:00", "-05:00", null, zoneinfo],
      ["TZ=Nowhere/Zone", "Nowhere/Zone", null, zoneinfo],
    ]
    for (const [label, tz, zone, tzdir] of dateCases) {
      const want = zone ?? fallback(tzdir)
      const env = { ...process.env, TZDIR: tzdir }
      delete env.TZ
      if (tz !== undefined) {
        env.TZ = tz
      }
      const r = built.status === 0 ? spawnSync(exe, [], { encoding: "utf8", env }) : null
      const lines = r === null ? [] : r.stdout.split("\n")
      check(
        `std_temporal_now: with ${label}, nowTimeZoneId and nowZonedDateTimeISO() answer ${zone ?? "the /etc/localtime fallback"}`,
        r !== null && r.status === 0 && lines[0] === want && lines[1] === want,
        r === null ? "not built" : `want ${want}; exit ${r.status}\n${r.stderr}\n${r.stdout}`
      )
    }
    // The system's zoneinfo: the fallback is the /etc/localtime zone wherever
    // the host has that link (CI's runner does), so the link half is run too.
    const sysEnv = { ...process.env }
    delete sysEnv.TZ
    delete sysEnv.TZDIR
    const before = Date.now()
    const sys = built.status === 0 ? spawnSync(exe, [], { encoding: "utf8", env: sysEnv }) : null
    const after = Date.now()
    const out = sys === null ? [] : sys.stdout.split("\n")
    const local = fallback("/usr/share/zoneinfo")
    check(
      "std_temporal_now: with TZ and TZDIR unset, nowTimeZoneId answers the /etc/localtime zone",
      sys !== null && sys.status === 0 && out[0] === local && out[1] === local,
      sys === null ? "not built" : `want ${local}; exit ${sys.status}\n${sys.stderr}\n${sys.stdout}`
    )
    // The Now functions read the clock once and place it in the zone: each
    // answer lies between the wall clock before and after the run, as +05:30
    // spells it.
    const at530 = (epochMs) => new Date(epochMs + 330 * 60000).toISOString().slice(0, 23)
    const lo = at530(before)
    const hi = at530(after + 1)
    const ms = Number(out[2])
    check(
      "std_temporal_now: nowZonedDateTimeISO, nowPlainDateTimeISO, nowPlainDateISO and nowPlainTimeISO answer the clock now in their zone",
      sys !== null &&
        ms >= before - 1 &&
        ms <= after + 1 &&
        out[3].endsWith("+05:30[+05:30]") &&
        out[3].slice(0, -"+05:30[+05:30]".length) >= lo.slice(0, 19) &&
        out[3].slice(0, 19) <= hi &&
        out[4] >= lo.slice(0, 19) &&
        out[4].slice(0, 19) <= hi &&
        out[5] >= lo.slice(0, 10) &&
        out[5] <= hi.slice(0, 10) &&
        (lo.slice(0, 10) !== hi.slice(0, 10) ||
          (out[6] >= lo.slice(11, 19) && out[6].slice(0, 8) <= hi.slice(11))) &&
        // Asia/Kolkata is +05:30 too; its date is read in a later call, so it
        // is held to the same span rather than to out[5], which a run that
        // crosses midnight there would split.
        out[7] >= lo.slice(0, 10) &&
        out[7] <= hi.slice(0, 10),
      `${before}..${after} (${lo}..${hi})\n${out.join("\n")}`
    )
  }

  // nish/temporal-tzif reads no file and no environment, so it builds for
  // wasm32 and a browser program can parse TZif bytes it fetched; the loader,
  // nish/temporal-tzif-load, holds getenv and readBytesSync. The module
  // itself is the entry, so every export it has is built, not only those a probe
  // calls: a host call moved back into any of them (or a panic site one gains)
  // refuses the build, which has no `--allow-panics`.
  if (!only || "std_temporal_tzif".includes(only)) {
    const dir = path.join(buildDir, "temporal_tzif_wasm32")
    fs.rmSync(dir, { recursive: true, force: true })
    fs.mkdirSync(dir, { recursive: true })
    const entry = path.join(root, "std", "temporal-tzif.ts")
    // strict: this check proves nish/temporal-tzif builds with no --allow-panics
    const built = spawnSync(NISH, [entry, "--target", "wasm32", "-o", `${path.join(dir, "out")}/`], {
      cwd: root,
      encoding: "utf8",
    })
    check(
      "link/std_temporal_tzif: nish/temporal-tzif, every export built as the entry, builds for wasm32 with no --allow-panics",
      built.status === 0 && fs.existsSync(path.join(dir, "out", "temporal-tzif.ll")),
      `${built.stdout}${built.stderr}`
    )
  }

  // The JSON conformance stage: nish/json-tokenizer and JsonWriter together.
  // `tests/link/std_json_conformance` (the link loop holds its expected.out) runs
  // test262's and V8's cases, whose expected values the extractor works out again
  // here with this Node's own JSON, so a hand-edited row fails. And every y_ file
  // of JSONTestSuite, tokenized and written back (`jcPrintRewrites`, natively and
  // under the Node prelude), must be JSON.stringify(JSON.parse(x)) byte for byte,
  // non-ASCII files included: strings travel one byte per character both ways,
  // so the packed answer is the same bytes. The two files below repeat a key,
  // which JSON.parse collapses and the tokenizer hands on (docs/security/json.md,
  // JSON-3; the `duplicate-key` reason of tests/json-conformance/divergences.txt):
  // each must still differ, and must parse back to the same value.
  /** Bytes in the packed spelling of tests/json-suite/pack.js: every byte outside `!` to `~`, and `%`, as `%XX`. */
  const jsonSuitePack = (bytes) =>
    [...bytes]
      .map((b) =>
        b > 0x20 && b < 0x7f && b !== 0x25
          ? String.fromCharCode(b)
          : `%${b.toString(16).toUpperCase().padStart(2, "0")}`
      )
      .join("")
  const JSON_SUITE_DUPLICATE_KEYS = ["y_object_duplicated_key.json", "y_object_duplicated_key_and_value.json"]
  if (!only || "std_json_conformance".includes(only)) {
    // The stack the extractor asks for, so that it does not start a second Node to get it.
    const verify = spawnSync(
      "node",
      ["--stack-size=4000", path.join(root, "tests", "json-conformance", "extract.js"), "--verify"],
      {
        cwd: root,
        encoding: "utf8",
      }
    )
    check(
      "link/std_json_conformance: every expected value in tests/json-conformance/ is what Node's JSON answers",
      verify.status === 0,
      shown(verify)
    )
    const unpack = (p) =>
      Buffer.from(
        p.replace(/%([0-9A-F]{2})/g, (_, h) => String.fromCharCode(Number.parseInt(h, 16))),
        "latin1"
      )
    const viaNode = (bytes) =>
      Buffer.from(JSON.stringify(JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes))), "utf8")
    // Each y_ file's JSON.stringify(JSON.parse(x)), by name.
    const files = new Map()
    for (const line of fs
      .readFileSync(path.join(root, "tests", "json-suite", "test-parsing.txt"), "utf8")
      .split("\n")) {
      if (line.startsWith("y_")) {
        const space = line.indexOf(" ")
        files.set(line.slice(0, space), viaNode(unpack(line.slice(space + 1))))
      }
    }
    // The problems with one run's `<name> <packed rewrite>` lines, or `!<error>` for a refusal.
    const judge = (run) => {
      const problems = []
      const seen = new Set()
      for (const line of String(run.stdout ?? "")
        .split("\n")
        .filter((l) => l.length > 0)) {
        const space = line.indexOf(" ")
        const name = line.slice(0, space)
        const answer = line.slice(space + 1)
        const want = files.get(name) ?? null
        seen.add(name)
        if (want === null || answer.startsWith("!")) {
          problems.push(`${name}: ${want === null ? "not in the corpus" : answer}`)
          continue
        }
        const got = unpack(answer)
        if (JSON_SUITE_DUPLICATE_KEYS.includes(name)) {
          if (got.equals(want) || !viaNode(got).equals(want)) {
            problems.push(`${name}: a listed duplicate key, rewritten as ${got}, against ${want}`)
          }
        } else if (!got.equals(want)) {
          problems.push(`${name}\n  rewrite ${got}\n  node    ${want}`)
        }
      }
      for (const name of files.keys()) {
        if (!seen.has(name)) {
          problems.push(`${name}: no rewrite`)
        }
      }
      return run.status === 0 && files.size > 0 && problems.length === 0
        ? ""
        : problems.join("\n") || shown(run)
    }
    const exe = path.join(buildDir, "link", "std_json_conformance", "app")
    if (HAS_CLANG && fs.existsSync(exe)) {
      const native = spawnSync(exe, ["--rewrite"], { cwd: root, encoding: "utf8" })
      const problems = judge(native)
      check(
        `link/std_json_conformance: each of the ${files.size} y_ files of JSONTestSuite, tokenized and written back natively, is JSON.stringify(JSON.parse(x)), but the ${JSON_SUITE_DUPLICATE_KEYS.length} that repeat a key`,
        problems === "",
        problems
      )
    } else {
      skip("skipped: link/std_json_conformance: no native program to rewrite JSONTestSuite with")
    }
    // V8's json.js stringifies every UTF-16 code unit; extract.js leaves those
    // 65,536 cases to be generated here (its GENERATED). The native program
    // writes each unit's string, read from its `\uXXXX` literal; each must be
    // Node's JSON.stringify of that unit, but U+D800 to U+DFFF, the
    // lone-surrogate reason of tests/json-conformance/divergences.txt as a
    // range, which the tokenizer must refuse with SURROGATE.
    if (HAS_CLANG && fs.existsSync(exe)) {
      const units = spawnSync(exe, ["--code-units"], { cwd: root, encoding: "utf8", maxBuffer: 1 << 26 })
      const lines = String(units.stdout ?? "").split("\n")
      const unitProblems = []
      for (let unit = 0; unit < 65536; unit++) {
        const surrogate = unit >= 0xd800 && unit <= 0xdfff
        const want = surrogate
          ? "!SURROGATE"
          : jsonSuitePack(Buffer.from(JSON.stringify(String.fromCharCode(unit)), "utf8"))
        if (lines[unit] !== want && unitProblems.length < 20) {
          unitProblems.push(`U+${unit.toString(16).padStart(4, "0")}: native ${lines[unit]}, want ${want}`)
        }
      }
      check(
        "link/std_json_conformance: JSON.stringify of each of the 65,536 UTF-16 code units, generated from V8's loop, is Node's, but the 2,048 surrogates, which are refused",
        units.status === 0 && lines.length === 65537 && unitProblems.length === 0,
        unitProblems.join("\n") || shown(units)
      )
    } else {
      skip("skipped: link/std_json_conformance: no native program to write the code units with")
    }
    // rewrite.ts declares no `main`, which only an entry module may.
    const underNode = runUnderPrelude(
      path.join(linkDir, "std_json_conformance", "rewrite.ts"),
      [],
      "jcPrintRewrites"
    )
    const nodeProblems = judge(underNode)
    check(
      `link/std_json_conformance: under the Node prelude, the same rewrite of each of the ${files.size} y_ files is JSON.stringify(JSON.parse(x)), but the ${JSON_SUITE_DUPLICATE_KEYS.length} that repeat a key`,
      nodeProblems === "",
      nodeProblems
    )
  }

  // One file named twice on a command line is one module, whichever way the
  // second name is spelled. `tests/link/root_named_twice` runs the entry by
  // absolute path and the second root from the repository root; these are the
  // other two spellings, run from the fixture's own directory with a relative
  // entry: `./types.ts` beside the import's `types.ts`, and the absolute path.
  // Keyed on the spelling, each was a second module of the same file, whose
  // class clashed with itself (NL3028) and whose `.ll` was written twice.
  {
    const twiceDir = path.join(linkDir, "root_named_twice")
    for (const [label, second, outName] of [
      ["./types.ts", "./types.ts", "root_named_twice-dot"],
      ["its absolute path", path.join(twiceDir, "types.ts"), "root_named_twice-abs"],
    ]) {
      const outDir = path.join(buildDir, "link", outName)
      fs.rmSync(outDir, { recursive: true, force: true })
      const exe = path.join(outDir, "app")
      const r = spawnNish(
        ["main.ts", second, "-o", `${outDir}${path.sep}`, "--link", exe, ...linkProfile("root_named_twice")],
        {
          cwd: twiceDir,
          encoding: "utf8",
        }
      )
      const wroteTypes = r.stderr.split("\n").filter((l) => l.startsWith("wrote ") && l.endsWith("types.ll"))
      const run = r.status === 0 ? spawnSync(exe) : { status: null }
      check(
        `link/root_named_twice: \`main.ts\` and \`types.ts\` named as ${label} are one module, written once, exit 7`,
        r.status === 0 && wroteTypes.length === 1 && run.status === 7,
        `compile exit ${r.status}, run exit ${run.status}\n${r.stderr}`
      )
    }
  }

  /**
   * Compile `entry` **by absolute path** and pin the first line of the `.ll` the
   * import produced. Compiling by absolute path is what tells a name resolved
   * against the entry apart from one resolved against the working directory:
   * under a relative entry the two answers are the same string.
   *
   * The fixture's existence is part of the assertion rather than a guard around
   * it. Wrapped in `if (fs.existsSync(entry))` the check would vanish when
   * somebody renamed the fixture — no failure, no SKIP, no line in the summary —
   * which is the silence WP19 §A7 is about.
   */
  const pinsModuleId = (title, entry, outName, imported, want) => {
    const present = fs.existsSync(entry)
    const absOut = path.join(buildDir, "link", outName)
    fs.rmSync(absOut, { recursive: true, force: true })
    fs.mkdirSync(absOut, { recursive: true })
    const r = present
      ? spawnNish([entry, "-o", `${absOut}${path.sep}`], { cwd: root, encoding: "utf8" })
      : { status: 1, stderr: `no such fixture: ${path.relative(root, entry)}\n` }
    const file = path.join(absOut, imported)
    const header = r.status === 0 && fs.existsSync(file) ? fs.readFileSync(file, "utf8").split("\n")[0] : ""
    check(title, present && header === want, `--- expected\n${want}\n--- actual\n${header}\n${r.stderr}`)
  }

  // An imported module's name — the one in its `ModuleID`, its `source_filename`
  // and its `DIFile` — is the specifier resolved against the name the *importer*
  // was given, never against the working directory. Two things ride on that: the
  // emitted IR does not change with the directory the compiler was run from, and
  // the self-hosted compiler can produce the same bytes without a `cwd` builtin
  // it has no room for (WP19 §A3). Compiling the same program by absolute path
  // is what tells the two rules apart: cwd-relative naming would answer
  // `tests/link/diamond/b.ts` where this answers the absolute path the entry
  // carried.
  pinsModuleId(
    "link/diamond: an imported module is named from the entry's own path, not from cwd",
    path.join(linkDir, "diamond", "main.ts"),
    "diamond-abs",
    "b.ll",
    `; ModuleID = '${path.join(linkDir, "diamond", "b.ts")}'`
  )

  // The same rule for a `nish/` specifier, and it is deliberately a *different*
  // rule: a standard-library module does not resolve against the importer, it
  // resolves against the package this compiler shipped in, so its name is
  // package-relative and depends on neither the importer nor the cwd. Naming it
  // from the importer was the same string under a relative entry and the whole
  // checkout path under an absolute one, which is why the corpus never saw it
  // and 37 rows of `--parity` did (WP19 §A3, and §A5 on why that gap keeps
  // happening). `src/checker/std-modules.ts` writes the rule down for stage1 and its
  // comment asserts this one; this check is what keeps that sentence true.
  pinsModuleId(
    "link/std_bare_specifier: a `nish/` module is named package-relative, whatever the entry was called",
    path.join(linkDir, "std_bare_specifier", "main.ts"),
    "std-bare-abs",
    "testing.ll",
    "; ModuleID = 'std/testing.ts'"
  )

  // WP21 S2: `node_modules` above the working directory. `tests/link/package_above`
  // is the ordinary npm layout — the manifest beside stage0's `src/`, not inside it — compiled
  // the ordinary way, `nish main.ts` from stage0's `src/`, so the entry is relative and the
  // package is two directories up. stage0 resolves an absolute path and climbs to
  // `/`; stage1 has no `process.cwd()` to build one from (WP19 §A3) and has to climb
  // past `.` by spelling `..`. This is the case that tells a walk that stops at `.`
  // from one that does not, and the WP14 section above runs the same fixture through
  // the self-hosted compiler and diffs the IR byte for byte.
  const aboveDir = path.join(linkDir, "package_above")
  if (fs.existsSync(path.join(aboveDir, "src", "main.ts"))) {
    const outDir = path.join(buildDir, "link", "package_above") + path.sep
    fs.rmSync(outDir, { recursive: true, force: true })
    const exe = path.join(buildDir, "link", "package_above-app")
    const r = spawnNish(["main.ts", "-o", outDir, "--link", exe, ...linkProfile("package_above")], {
      cwd: path.join(aboveDir, "src"),
      encoding: "utf8",
    })
    const ir =
      r.status === 0
        ? llFilesIn(outDir)
            .map((f) => fs.readFileSync(path.join(outDir, f), "utf8"))
            .join("\n")
        : ""
    const missing = fs
      .readFileSync(path.join(aboveDir, "expected.ir"), "utf8")
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean)
      .filter((l) => !ir.includes(l))
    check(
      "link/package_above: a package above the working directory resolves, with its package prefix",
      r.status === 0 && missing.length === 0,
      r.status === 0 ? missing.map((l) => `missing: ${l}`).join("\n") : `${r.stdout}${r.stderr}`
    )
    if (r.status === 0) {
      const run = spawnSync(exe)
      const want = Number(fs.readFileSync(path.join(aboveDir, "expected.code"), "utf8").trim())
      check(
        `link/package_above: exits with ${want}`,
        run.status === want,
        `exit ${run.status}: ${run.stdout}${run.stderr}`
      )
    }
  }

  // WP21 S2: a `node_modules` *ancestor*, which is the one directory the walk
  // cannot always name. Node steps over a directory already called `node_modules`
  // rather than searching it, so `node_modules/node_modules/zed` is a package Node
  // never finds — and neither compiler finds it either wherever the importing
  // module's own name spells that ancestor, which is the second run below, from
  // the fixture root. The first run is the same tree compiled from inside
  // `node_modules/app`, where the name is `.` and the ancestor is `..`: a
  // directory named without being named, which stage1 has no `process.cwd()`
  // (WP19 §A3) and no `statSync` to resolve. Both compilers therefore search it
  // and both find the package — the same answer from both, which is the property
  // the oracles protect, in a tree npm does not produce
  // (`docs/wp21-packages.md` §10a). The WP14 section above runs the same fixture
  // through the self-hosted compiler and diffs the IR.
  //
  // The fixture has no `main.ts` at its top, so the loop above never picks it up:
  // `expected.code` and `expected.ir` belong to the run from inside and
  // `expected.err` to the run from the root.
  const doubledDir = path.join(linkDir, "package_doubled")
  const doubledApp = path.join(doubledDir, "node_modules", "app")
  if (fs.existsSync(path.join(doubledApp, "main.ts"))) {
    const outDir = path.join(buildDir, "link", "package_doubled") + path.sep
    fs.rmSync(outDir, { recursive: true, force: true })
    const exe = path.join(buildDir, "link", "package_doubled-app")
    const inside = spawnNish(["main.ts", "-o", outDir, "--link", exe, ...linkProfile("package_doubled")], {
      cwd: doubledApp,
      encoding: "utf8",
    })
    const ir =
      inside.status === 0
        ? llFilesIn(outDir)
            .map((f) => fs.readFileSync(path.join(outDir, f), "utf8"))
            .join("\n")
        : ""
    const missing = fs
      .readFileSync(path.join(doubledDir, "expected.ir"), "utf8")
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean)
      .filter((l) => !ir.includes(l))
    check(
      "link/package_doubled: an ancestor the name cannot spell is searched, so the package resolves",
      inside.status === 0 && missing.length === 0,
      inside.status === 0
        ? missing.map((l) => `missing: ${l}`).join("\n")
        : `${inside.stdout}${inside.stderr}`
    )
    if (inside.status === 0) {
      const run = spawnSync(exe)
      const want = Number(fs.readFileSync(path.join(doubledDir, "expected.code"), "utf8").trim())
      check(
        `link/package_doubled: exits with ${want}`,
        run.status === want,
        `exit ${run.status}: ${run.stdout}${run.stderr}`
      )
    }
    const needle = fs.readFileSync(path.join(doubledDir, "expected.err"), "utf8").trim()
    const named = spawnNish([path.join("node_modules", "app", "main.ts"), "-o", outDir], {
      cwd: doubledDir,
      encoding: "utf8",
    })
    check(
      `link/package_doubled: named from the root, the ancestor is stepped over: "${needle}"`,
      named.status === 1 && named.stderr.includes(needle),
      named.stderr || "(compiled successfully)"
    )
  }

  // ---- WP1: optimisation ------------------------------------------------------------
  // The emitted IR is target-neutral, so `opt` needs a triple before it believes it has
  // vector registers; without one the loop vectoriser never fires. x86_64 is always built in.
  // The case adds with `wrappingAdd`: a reduction that can pass INT_MAX is checked by
  // default, and a loop with an overflow exit is not vectorised.
  const sumLoopLl = caseLl("cf_sum_loop")
  if (has("opt") && fs.existsSync(sumLoopLl)) {
    const o = spawnSync("opt", ["-O2", "-S", "-mtriple=x86_64-unknown-linux-gnu", sumLoopLl])
    const out = String(o.stdout)
    check(
      "opt -O2 vectorises the cf_sum_loop reduction (<4 x i32> or <8 x i32>)",
      o.status === 0 && /<(4|8) x i32>/.test(out),
      o.status === 0 ? out : String(o.stderr)
    )
    // The same loop under the checked default (cf_sum_loop_checked): `sum` keeps its
    // check through `opt -O2`, so the loop has an overflow exit and stays scalar, and
    // `i++` under `i < n` was proven, so the step is the `nuw nsw` an induction
    // variable needs. This is the shape the default build ships; the case above pins
    // what `wrappingAdd` buys back.
    const checkedSumLl = caseLl("cf_sum_loop_checked")
    if (fs.existsSync(checkedSumLl)) {
      const c = spawnSync("opt", ["-O2", "-S", "-mtriple=x86_64-unknown-linux-gnu", checkedSumLl])
      const body = String(c.stdout).match(/define[^\n]*@sumTo\b[\s\S]*?\n}/)?.[0] ?? ""
      check(
        "cf_sum_loop_checked: opt -O2 keeps the overflow check in the loop, steps `i` by `add nuw nsw` and does not vectorise",
        c.status === 0 &&
          /call \{ i32, i1 \} @llvm\.sadd\.with\.overflow\.i32\(/.test(body) &&
          /call void @nish_panic_overflow\(i32 0\)/.test(body) &&
          /= add nuw nsw i32 %i\./.test(body) &&
          !/<(4|8) x i32>/.test(body),
        c.status === 0 ? body : String(c.stderr)
      )
    }
    // Control-flow modules must satisfy the IR verifier (dominance, terminators, phis), not just the assembler.
    for (const name of cases.filter((c) => c.startsWith("cf_") && (!only || c.includes(only)))) {
      const ll = caseLl(name)
      if (!fs.existsSync(ll)) {
        continue
      }
      const v = spawnSync("opt", ["-passes=verify", "-disable-output", ll])
      check(`${name}: opt -passes=verify accepts IR`, v.status === 0, String(v.stderr))
    }
  }

  // An `i64` or `u64` literal past 2^53 in a function body is read from its
  // digits (#2915), and the native run of each `wide_literal_` case already
  // prints its `.out`. A wasm32 build lowers the same constants through another
  // backend and its `i64` printing, so each case is also linked for `--profile
  // wasi` and run: a literal rounded to a double on the way prints other digits
  // than the `.out`'s, and the check fails.
  const wideLiteralCases = cases.filter((c) => c.startsWith("wide_literal_") && (!only || c.includes(only)))
  if (wideLiteralCases.length > 0 && WASI_SYSROOT && has("wasm-ld")) {
    const wideDir = path.join(buildDir, "wide-literal-wasm32")
    fs.mkdirSync(wideDir, { recursive: true })
    for (const name of wideLiteralCases) {
      const want = fs.readFileSync(path.join(casesDir, `${name}.out`), "utf8")
      const module = path.join(wideDir, `${name}.wasm`)
      const built = spawnNish(
        [
          path.join(casesDir, `${name}.ts`),
          "-o",
          path.join(wideDir, name) + path.sep,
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
        `${name}: the wasm32 \`--profile wasi\` build (sysroot ${WASI_SYSROOT}) prints ${name}.out, every wide literal's digits exact`,
        ran.status === 0 && ran.stdout === want,
        shown(ran)
      )
    }
  } else if (selects("wide_literal_") || wideLiteralCases.length > 0) {
    skip(
      `skipped: wide_literal: no WASI sysroot${has("wasm-ld") ? "" : " and no wasm-ld"} (set WASI_SYSROOT): the wasm32 runs of ${wideLiteralCases.join(", ")} are not run`
    )
  }

  // WP34 N2: `fill` on an element wider than a byte is a plain store loop, and the
  // emitter writes no `memset` of its own for a zero value, because `opt -O2`'s loop
  // idiom pass makes one of that loop. This holds it to that: if the loop ever grows
  // something the pass cannot see through, a `clear` over `i32[]` stays a loop and the
  // rule's claim is false.
  const fillZeroLl = caseLl("bytes_fill_zero")
  if (has("opt") && fs.existsSync(fillZeroLl)) {
    const o = spawnSync("opt", ["-O2", "-S", "-mtriple=x86_64-unknown-linux-gnu", fillZeroLl])
    const out = String(o.stdout)
    const clear = out.match(/define[^\n]*@clear\([\s\S]*?\n\}/)
    check(
      "opt -O2 turns bytes_fill_zero's zero fill loop over i32[] into llvm.memset",
      o.status === 0 && clear !== null && /call void @llvm\.memset/.test(clear[0]),
      o.status === 0 ? out : String(o.stderr)
    )
  }
}

export const linkSpecimensSize0Sections = () => {
  if (!picks("linkSpecimensSize0")) {
    return
  }
  // ---- The gate on the prebuilt runtime objects ------------------------------------
  //
  // The links above are fast because `runtime.c`, `runtime-os.c` and the driver
  // are compiled once per run rather than once per case, and a fast link that
  // quietly used the wrong runtime would be worse than the slow one it replaced.
  // Two checks, and between them they cover both ways that could happen. They sit
  // at the end of the run rather than beside section A because they replay what
  // this run actually linked: every section that links a case has gone past by
  // here, so a set of defines that only some later block asks for is covered too.
  //
  // One: for every set of defines a case asked for, the first case linked with it
  // is linked *again* from the sources -- the command line this suite used before
  // the objects existed, argument for argument -- and the two binaries have to be
  // byte-identical. That is the whole claim stated directly: the object is what
  // clang would have produced inline. It is a fact about the linker's own
  // pipeline rather than about the runtime, and it is asserted rather than
  // assumed on every platform; if it ever turns out to be platform-specific the
  // honest narrowing is a counted skip, the way the `.text` budgets have one, and
  // not a weaker comparison.
  if (linkSpecimens.size > 0) {
    // For the trace alone: these are the cases an exact run chose its specimens from.
    linkedSpecimens()
    for (const [key, spec] of linkSpecimens) {
      const label = key.length === 0 ? "the default runtime" : `the runtime built with ${key}`
      // Both links write one path and are moved aside after: ld64's LC_UUID, and
      // the ad-hoc signature's page hash over it, differ between two output paths
      // (docs/wp10-ci.md, "What ld64 varies, measured"), so two names would give
      // two binaries however equal the code. scripts/bootstrap.sh does the same.
      const stem = path.join(buildDir, "runtime-obj", `specimen${key.replace(/[^A-Za-z0-9]+/g, "_")}`)
      const [src, obj] = [`${stem}.src`, `${stem}.obj`]
      const linkAt = (args, dest) => {
        const r = spawnSync("clang", [...args, "-o", stem], { cwd: root })
        if (r.status === 0) {
          fs.renameSync(stem, dest)
        }
        return r
      }
      const bySource = linkAt(spec.fromSource, src)
      const byObjects = linkAt(spec.fromObjects, obj)
      const linked = bySource.status === 0 && byObjects.status === 0
      const [a, b] = linked ? [fs.readFileSync(src), fs.readFileSync(obj)] : []
      const same = linked && a.equals(b)
      const firstDiff = linked && !same ? a.findIndex((byte, i) => byte !== b[i]) : -1
      check(
        `runtime objects: linking ${path.basename(spec.ll)} against ${label} gives the bytes the sources do`,
        same,
        linked
          ? `${a.length} bytes from the sources, ${b.length} from the objects, ` +
              `first differing at offset ${firstDiff}; the two links were\n` +
              `  clang ${spec.fromSource.join(" ")}\n  clang ${spec.fromObjects.join(" ")}`
          : String(bySource.stderr) + String(byObjects.stderr)
      )
    }
  }
}

export const cImportSections = () => {
  if (!picks("cImport")) {
    return
  }
  // ---- WP66 S2: `nish c-import` writes a Nish module from a C header ------------
  // `tests/c-import/goldens.js` holds each header's module to its checked-in
  // golden; here it runs against the compiler under test, the vendored
  // `sqlite3.h` is imported and its module linked and run, and each refusal --
  // a usage error, a missing clang, an override that says something the header
  // does not -- is held to its exit status and its message. The D3 refusal of a
  // module written for the other data model is `tests/link/c_import_data_model`.
  if (!only || "c-import".includes(only)) {
    if (!HAS_CLANG) {
      skip("c-import: no clang")
    } else {
      const cImportDir = path.join(buildDir, "c-import")
      fs.rmSync(cImportDir, { recursive: true, force: true })
      fs.mkdirSync(cImportDir, { recursive: true })
      const fixtures = path.join(root, "tests", "c-import")
      const cImport = (args, env) =>
        spawnNish(["c-import", ...args], {
          cwd: fixtures,
          encoding: "utf8",
          env: env === undefined ? process.env : { ...process.env, ...env },
          timeout: 120_000,
        })
      const goldens = spawnSync(process.execPath, [path.join(fixtures, "goldens.js"), "--nish", NISH], {
        encoding: "utf8",
        timeout: 600_000,
      })
      check(
        "c-import: every tests/c-import header writes its golden module",
        goldens.status === 0,
        shown(goldens)
      )

      // The vendored amalgamation's header, bound with no override, opens a
      // database through `sqlite3_open`'s out class and compares the library's
      // version string with the header's `SQLITE_VERSION` macro.
      const sqliteModule = path.join(cImportDir, "sqlite3.ts")
      const sqlite = cImport([path.join(root, "runtime", "sqlite", "sqlite3.h"), "-o", sqliteModule])
      const sqliteText = sqlite.status === 0 ? fs.readFileSync(sqliteModule, "utf8") : ""
      check(
        "c-import: sqlite3.h binds sqlite3_open with an out class and lists what it cannot bind",
        sqlite.status === 0 &&
          sqliteText.includes("declare function sqlite3_open(filename: string, ppDb: OutPtr): i32\n") &&
          sqliteText.includes("export const SQLITE_OK: i32 = 0\n") &&
          sqliteText.includes(
            "declare function sqlite3_exec(arg0: CPtr, sql: string, callback: " +
              "(arg0: CPtr | null, arg1: i32, arg2: CPtr | null, arg3: CPtr | null) => i32, "
          ) &&
          sqliteText.includes("export declare const sqlite3_version: CAddress\n") &&
          sqliteText.includes(" *   SQLITE_TRANSIENT: not an integer constant\n"),
        shown(sqlite)
      )
      fs.writeFileSync(
        sqliteModule,
        `import { readCString } from "nish:unsafe"
${sqliteText}
const columns = (ctx: CPtr | null, n: i32, values: CPtr | null, names: CPtr | null): i32 => {
  console.log(\`\${n} columns\`)
  return 0
}

export const main = (): i32 => {
  const out = new OutPtr()
  if (sqlite3_open(":memory:", out) !== SQLITE_OK) {
    return 1
  }
  const db = out.value
  if (db === null) {
    return 1
  }
  const v = sqlite3_libversion()
  console.log(v === null ? "none" : v === SQLITE_VERSION ? "version matches" : "version differs")
  console.log(readCString(sqlite3_version) === SQLITE_VERSION ? "array matches" : "array differs")
  console.log(\`exec \${sqlite3_exec(db, "select 1, 2 union all select 3, 4", columns, null, out)}\`)
  console.log(\`close \${sqlite3_close(db)}\`)
  return 0
};
`
      )
      const sqliteRun = spawnNish(["run", "--allow-panics", sqliteModule], { encoding: "utf8" })
      check(
        "c-import: the sqlite3.h module links, opens a database, reads its version array and runs a callback",
        sqliteRun.status === 0 &&
          sqliteRun.stdout === "version matches\narray matches\n2 columns\n2 columns\nexec 0\nclose 0\n",
        shown(sqliteRun)
      )

      // The callback case's module is what its Regenerate line writes.
      const callbacksCase = path.join(root, "tests", "link", "c_import_callbacks")
      const callbacksDir = path.join(cImportDir, "callbacks")
      fs.cpSync(path.join(callbacksCase, "c"), path.join(callbacksDir, "c"), { recursive: true })
      const callbacksText = fs.readFileSync(path.join(callbacksCase, "visits.ts"), "utf8")
      const callbacksLine =
        callbacksText.split("\n").find((line) => line.startsWith("// Regenerate: nish ")) ?? ""
      const callbacksRun = spawnNish(callbacksLine.slice("// Regenerate: nish ".length).split(" "), {
        cwd: callbacksDir,
        encoding: "utf8",
      })
      check(
        "c-import: the callback case's module is what its Regenerate line writes",
        callbacksRun.status === 0 &&
          fs.readFileSync(path.join(callbacksDir, "visits.ts"), "utf8") === callbacksText,
        shown(callbacksRun)
      )

      // WP99 S0: `scripts/interop-survey.mjs` over the vendored headers, whose
      // answers do not depend on what the host has installed. Each figure is a
      // floor (or, for untyped positions, a ceiling) that a later WP99 stage
      // moves and records in section 3 of `docs/wp99-native-interop.md`: a
      // change that binds less, types less or makes a bound call cost more
      // than C's fails here. A call is at C's cost when its caller's IR names
      // nothing but the C function (`interop-survey.mjs` → "at C's cost"); the
      // three costs left are the copy a `const char *` result is made into a
      // `string` with, which is what keeps it valid after C frees it, the
      // object a by-value struct result is copied to (S5), and the two counters
      // a call that hands C a function moves, which are how a call C makes
      // later is caught. S25 raised the untyped ceilings: they
      // count the functions it bound, whose callbacks and `void *` user data
      // hold a `CPtr`, and no function bound before it gained one. S7 raised
      // SQLite's the same way, by the variadic functions it bound.
      const INTEROP_PINS = {
        "runtime/sqlite/sqlite3.h": { bound: 297, typed: 73, untypedPositions: 399, atCost: 230 },
        "tests/c-import/survey.h": { bound: 33, typed: 27, untypedPositions: 8, atCost: 30 },
      }
      const surveyRun = spawnSync(
        process.execPath,
        [path.join(root, "scripts", "interop-survey.mjs"), "--vendored", "--json", "--nish", NISH],
        { encoding: "utf8", timeout: 600_000 }
      )
      let surveyed = []
      try {
        surveyed = JSON.parse(surveyRun.stdout).headers
      } catch {
        surveyed = []
      }
      check(
        "interop survey: the survey runs over the vendored headers",
        surveyRun.status === 0,
        shown(surveyRun)
      )
      for (const [header, pin] of Object.entries(INTEROP_PINS)) {
        const row = surveyed.find((r) => r.header === header)
        check(
          `interop survey: ${header} binds ${pin.bound}, types ${pin.typed} with at most ${pin.untypedPositions} untyped positions, and calls ${pin.atCost} at C's cost`,
          row !== undefined &&
            row.status === "ok" &&
            row.bound >= pin.bound &&
            row.typed >= pin.typed &&
            row.untypedPositions <= pin.untypedPositions &&
            row.atCost >= pin.atCost,
          JSON.stringify(
            row === undefined ? surveyed : { ...row, atCostNames: undefined, notBoundGroups: undefined }
          )
        )
        check(
          `interop survey: every bound ${header} call is measured, and only a string result, a struct result or a callback costs more than C's call`,
          row !== undefined &&
            row.atCost + row.costs.length === row.bound &&
            row.costs.every(
              (c) =>
                (c.cost === "calls @nish.ffi.str" && /^string( \| null)?$/.test(c.result)) ||
                (c.cost === "calls @nish_alloc_struct, @nish_arena_mark, @nish_arena_release" &&
                  c.result.startsWith("ByValue<")) ||
                /^calls (@interop_callback_\d+\$\.cb\.(depth|live)(, |$))+$/.test(c.cost)
            ),
          JSON.stringify(row === undefined ? null : row.costs)
        )
      }
      const surveyRow = surveyed.find((r) => r.header === "tests/c-import/survey.h")
      check(
        "interop survey: survey.h's opaque handle, out classes and by-value argument call at C's cost, survey_name and survey_pt_make copy their results and survey_on_event counts its callback",
        surveyRow !== undefined &&
          [
            "survey_lock_new",
            "survey_lock_take",
            "survey_lock_free",
            "survey_open",
            "survey_count",
            "survey_norm",
            "survey_pt_len",
          ].every((name) => surveyRow.atCostNames.includes(name)) &&
          surveyRow.costs.map((c) => c.name).join() === "survey_name,survey_pt_make,survey_on_event",
        JSON.stringify(surveyRow === undefined ? null : surveyRow.costs)
      )

      // WP99 S2: `tests/c-import/chars.h` for this host, linked with the C it
      // declares and run on negative values, and the module's record of the
      // plain `char` it assumed. The refusal of the other signedness is
      // `tests/link/c_import_char_sign`; here the same target passes and a
      // module that binds no plain `char` records nothing to refuse.
      const charsModule = path.join(cImportDir, "chars.ts")
      const chars = cImport(["chars.h", "-o", charsModule])
      const charsText = chars.status === 0 ? fs.readFileSync(charsModule, "utf8") : ""
      fs.writeFileSync(
        charsModule,
        `${charsText}
declare function chars_letters(): CPtr
export const run = (): i32 => {
  const s = new sample()
  s.small = chars_schar(toI8(-5))
  s.wide = chars_short(toI16(-300))
  s.pair[0] = chars_int16(toI16(-30000))
  s.pair[1] = toI16(chars_int8(toI8(-128)))
  const b = new OutI16()
  const small = s.small
  const wide = s.wide
  console.log(\`\${small} \${wide} \${chars_sum(s)} \${chars_not(small < 0)}\`)
  chars_store(null, b, chars_letters())
  console.log(\`\${b.value}\`)
  return 0
}
`
      )
      const charsC = path.join(cImportDir, "chars.c")
      fs.writeFileSync(
        charsC,
        `#include <stddef.h>
#include ${JSON.stringify(path.join(fixtures, "chars.h"))}
signed char chars_schar(signed char c) { return c; }
short chars_short(short s) { return s; }
int8_t chars_int8(int8_t c) { return c; }
int16_t chars_int16(int16_t s) { return s; }
char chars_plain(char c) { return c; }
bool chars_not(bool b) { return !b; }
int chars_sum(const struct sample *s) { return s->small + s->wide + s->pair[0] + s->pair[1]; }
void chars_store(signed char *a, short *b, char *c) { if (a != NULL) *a = -7; *b = -32768; *c = 0; }
char *chars_letters(void) { static char letters[4]; return letters; }
int chars_flags(bool *flags) { return flags[0]; }
int run(void);
int main(void) { return run(); }
`
      )
      const charsLl = path.join(cImportDir, "chars.ll")
      const charsBuilt = spawnNish([charsModule, "-o", charsLl], { encoding: "utf8" })
      const charsExe = path.join(cImportDir, "chars")
      const charsLinked =
        charsBuilt.status === 0
          ? spawnSync(
              "bash",
              [
                path.join(root, "scripts", "build.sh"),
                charsLl,
                path.join(root, "runtime", "runtime.c"),
                charsC,
                "-o",
                charsExe,
              ],
              { encoding: "utf8" }
            )
          : charsBuilt
      const charsRun = charsLinked.status === 0 ? spawnSync(charsExe, [], { encoding: "utf8" }) : charsLinked
      check(
        "c-import: signed char, short, int8_t, int16_t and bool cross to C and back with their values, by value, in a struct and through a short out cell",
        charsRun.status === 0 && charsRun.stdout === "-5 -300 -30433 false\n-32768\n",
        shown(charsRun)
      )

      // WP99 S5: `tests/c-import/by-value.h` for this host, linked with C that
      // defines what it declares and with the companion the import wrote. Each
      // struct crosses in the registers or memory clang chose for that C.
      const byValueModule = path.join(cImportDir, "by-value.ts")
      const byValue = cImport(["by-value.h", "-o", byValueModule])
      const byValueText = byValue.status === 0 ? fs.readFileSync(byValueModule, "utf8") : ""
      fs.writeFileSync(
        byValueModule,
        `${byValueText}
export const run = (): i32 => {
  const p = make_pair(7, 2.5)
  const w = wrap(p)
  const f = flip(new anon_pt())
  console.log(\`\${p.a} \${p.b} \${pair_a_inline(p)} \${pair_sum(p, p)}\`)
  console.log(\`\${f.x} \${f.y} \${w.p.a} \${w.p.b} \${w.tail[0]} \${w.tail[2]}\`)
  return 0
}
`
      )
      const byValueC = path.join(cImportDir, "by-value-lib.c")
      fs.writeFileSync(
        byValueC,
        `#include ${JSON.stringify(path.join(fixtures, "by-value.h"))}
pair make_pair(int32_t a, double b) { pair p = {a, b}; return p; }
double pair_sum(pair p, const pair *q) { return p.a + p.b + q->a + q->b; }
anon_pt flip(anon_pt p) { anon_pt r = {p.y + 1.5f, p.x - 0.25f}; return r; }
struct outer wrap(const pair p) { struct outer o = {{p.a + 1, p.b * 2}, {9, 8, 200}}; return o; }
int run(void);
int main(void) { return run(); }
`
      )
      const byValueLl = path.join(cImportDir, "by-value.ll")
      const byValueBuilt = spawnNish([byValueModule, "-o", byValueLl], { encoding: "utf8" })
      const byValueExe = path.join(cImportDir, "by-value")
      const byValueLinked =
        byValueBuilt.status === 0
          ? spawnSync(
              "bash",
              [
                path.join(root, "scripts", "build.sh"),
                byValueLl,
                path.join(root, "runtime", "runtime.c"),
                byValueC,
                path.join(cImportDir, "by-value.c"),
                "-o",
                byValueExe,
              ],
              { encoding: "utf8", env: { ...process.env, CPATH: fixtures } }
            )
          : byValueBuilt
      const byValueRun =
        byValueLinked.status === 0 ? spawnSync(byValueExe, [], { encoding: "utf8" }) : byValueLinked
      check(
        "c-import: a struct a C function takes or returns by value crosses with its fields, through the header's functions and an inline one's companion",
        byValueRun.status === 0 && byValueRun.stdout === "7 2.5 7 19\n1.5 -0.25 8 5 9 200\n",
        shown(byValueRun)
      )

      // Links `source`, which the c-import run `first` wrote and a check
      // extended, with the C file `cFile`, and runs it. Answers the last step that ran.
      const runImported = (first, source, cFile) => {
        const ll = source.replace(/\.ts$/, ".ll")
        const exe = source.replace(/\.ts$/, "")
        const runtime = path.join(root, "runtime", "runtime.c")
        const build = [path.join(root, "scripts", "build.sh"), ll, runtime, cFile, "-o", exe]
        let last = first
        for (const step of [
          () => spawnNish([source, "-o", ll], { encoding: "utf8" }),
          () => spawnSync("bash", build, { encoding: "utf8" }),
          () => spawnSync(exe, [], { encoding: "utf8" }),
        ]) {
          if (last.status !== 0) {
            break
          }
          last = step()
        }
        return last
      }

      // WP99 S6: `tests/c-import/layouts.h` for this host, linked with C that
      // writes and reads the same objects. Bitfields, a union, the members of an
      // anonymous one and a nameless struct each cross both ways.
      const layoutsModule = path.join(cImportDir, "layouts.ts")
      const layouts = cImport(["layouts.h", "-o", layoutsModule])
      const layoutsText = layouts.status === 0 ? fs.readFileSync(layoutsModule, "utf8") : ""
      fs.writeFileSync(
        layoutsModule,
        `${layoutsText}
declare function fill(b: bits, p: packed_bits, a: anonymous, n: nameless): void
declare function agree(b: bits, p: packed_bits, a: anonymous, n: nameless): i32
export const run = (): i32 => {
  const b = new bits()
  const p = new packed_bits()
  const a = new anonymous()
  const n = new nameless()
  fill(b, p, a, n)
  console.log(\`\${b.ready} \${b.level} \${b.wide} \${b.on} \${b.raw}\`)
  console.log(\`\${p.tag} \${p.a} \${p.b} \${p.s}\`)
  console.log(\`\${a.kind} \${a.whole} \${a.low} \${a.high} \${a.x} \${a.y} \${a.last}\`)
  console.log(\`\${n.start.line} \${n.start.column} \${n.data.f}\`)
  b.level = 5
  p.b = 77
  a.high = -2
  n.data.i = 9
  console.log(\`\${agree(b, p, a, n)}\`)
  const flipped = bits_flip(b)
  console.log(\`\${flipped.ready} \${flipped.level} \${flipped.wide} \${flipped.on} \${flipped.raw}\`)
  const v = new value()
  v.d = 1.25
  console.log(\`\${value_twice(v).d}\`)
  return 0
}
`
      )
      const layoutsC = path.join(cImportDir, "layouts-lib.c")
      fs.writeFileSync(
        layoutsC,
        `#include ${JSON.stringify(path.join(fixtures, "layouts.h"))}
void fill(struct bits *b, struct packed_bits *p, struct anonymous *a, struct nameless *n) {
  b->ready = 1; b->level = -33; b->wide = 0xFEDCBA9876; b->on = 1; b->raw = 200;
  p->tag = 9; p->a = 21; p->b = 8000; p->s = -300;
  a->kind = 1; a->low = 513; a->high = 2; a->x = -7; a->y = 8; a->last = 99;
  n->start.line = 12; n->start.column = 34; n->data.f = 0.5f;
}
int agree(struct bits *b, struct packed_bits *p, struct anonymous *a, struct nameless *n) {
  return b->ready == 1 && b->level == 5 && b->wide == 0xFEDCBA9876 && b->on && b->raw == 200 &&
         p->tag == 9 && p->a == 21 && p->b == 77 && p->s == -300 &&
         a->kind == 1 && a->low == 513 && a->high == -2 && a->x == -7 && a->last == 99 &&
         n->start.column == 34 && n->data.i == 9;
}
struct bits bits_flip(struct bits b) { b.ready = !b.ready; b.level = -b.level; b.wide++; b.on = !b.on; return b; }
union value value_twice(union value v) { v.d *= 2; return v; }
int run(void);
int main(void) { return run(); }
`
      )
      const layoutsRun = runImported(layouts, layoutsModule, layoutsC)
      check(
        "c-import: bitfields, a packed struct, a union and anonymous and nameless members cross to C and back with their values",
        layoutsRun.status === 0 &&
          layoutsRun.stdout ===
            "1 -33 1094624909430 1 200\n9 21 8000 -300\n1 131585 513 2 -7 8 99\n12 34 0.5\n1\n0 -5 1094624909431 0 200\n2.5\n",
        shown(layoutsRun)
      )

      // WP99 S6: `tests/c-import/tagged.h` for this host. C sets a tag and
      // writes the member it means, and Nish reads that member; Nish writes a
      // member, which sets the tag C reads.
      const taggedModule = path.join(cImportDir, "tagged.ts")
      const taggedImport = cImport(["tagged.h", "-o", taggedModule])
      fs.appendFileSync(
        taggedModule,
        `
const shownMember = (e: tagged_event): string => {
  const d = e.data
  switch (d.type) {
    case tagged_event_data_tag.TAGGED_KEY:
      return \`key \${d.key.code} \${d.key.at}\`
    case tagged_event_data_tag.TAGGED_KEY_AGAIN:
      return \`again \${d.key.code}\`
    case tagged_event_data_tag.TAGGED_NEG:
      return \`neg \${d.neg === 1.5}\`
    case tagged_event_data_tag.TAGGED_TXT:
      return \`txt \${d.txt}\`
    case tagged_event_data_tag.TAGGED_PTR:
      return \`ptr \${d.name.value === null}\`
    case tagged_event_data_tag.TAGGED_BUF:
      return \`buf \${d.buf.value[0]}\`
  }
}
declare function fill(e: tagged_event, which: i32): void
declare function fill_anonymous(a: tagged_anonymous): void
const put = (h: tagged_holds_named, v: tagged_holds_named_TAGGED_KEY | tagged_holds_named_TAGGED_BUF): void => {
  h.u = v
}
export const run = (): i32 => {
  const e: tagged_event = new tagged_event()
  const tags: i32[] = [3, 10, -2, 700, 8, 9]
  for (const tag of tags) {
    fill(e, tag)
    console.log(\`\${shownMember(e)} \${e.after}\`)
  }
  const a: tagged_anonymous = new tagged_anonymous()
  fill_anonymous(a)
  const u: tagged_anonymous_TAGGED_KEY | tagged_anonymous_TAGGED_TXT | tagged_anonymous_TAGGED_SELF = a.by_kind_
  if (u.kind === tagged_anonymous_by_kind__tag.TAGGED_TXT) {
    console.log(\`\${u.real === 0.25} \${a.by_kind}\`)
  }
  const h: tagged_holds_named = new tagged_holds_named()
  const half: f64 = 2.5
  const v: tagged_holds_named_TAGGED_BUF = { which: tagged_holds_named_u_tag.TAGGED_BUF, d: half }
  put(h, v)
  console.log(\`\${h.which} \${tagged_take(h)}\`)
  return 0
}
`
      )
      const taggedC = path.join(cImportDir, "tagged-lib.c")
      fs.writeFileSync(
        taggedC,
        `#include ${JSON.stringify(path.join(fixtures, "tagged.h"))}
void fill(struct tagged_event *e, int which) {
  e->type = which;
  e->after = which + 1;
  switch (which) {
  case TAGGED_KEY: case TAGGED_KEY_AGAIN: e->data.key.code = 41; e->data.key.at = 200; break;
  case TAGGED_NEG: e->data.neg = 1.5; break;
  case TAGGED_TXT: e->data.txt = 1LL << 40; break;
  case TAGGED_PTR: e->data.name = "x"; break;
  case TAGGED_BUF: e->data.buf[0] = 65; break;
  }
}
void fill_anonymous(struct tagged_anonymous *a) { a->kind = TAGGED_TXT; a->real = 0.25f; a->by_kind = 6; }
int tagged_take(struct tagged_holds_named v) { return v.which == TAGGED_BUF ? (int)(v.u.d * 10) : -1; }
int run(void);
int main(void) { return run(); }
`
      )
      const taggedRun = runImported(taggedImport, taggedModule, taggedC)
      check(
        "c-import: each member of a tagged union C fills reads by its tag, and one Nish writes sets the tag C reads",
        taggedRun.status === 0 &&
          taggedRun.stdout ===
            "key 41 200 4\nagain 41 11\nneg true -1\ntxt 1099511627776 701\nptr false 9\nbuf 65 10\ntrue 6\n9 25\n",
        shown(taggedRun)
      )
      // c-import counts the annotations in clang's JSON dump and reads their
      // words from its text dump, so the two must list the same ones.
      const annotations = (form) => {
        const args = ["-fsyntax-only", "-Xclang", form, path.join(fixtures, "tagged.h")]
        const dump = spawnSync("clang", args, { encoding: "utf8", maxBuffer: 1 << 26 })
        return (dump.stdout ?? "").split(/"kind": "AnnotateAttr"|^[ |`-]*AnnotateAttr 0x/m).length - 1
      }
      const inJson = annotations("-ast-dump=json")
      const inText = annotations("-ast-dump")
      check(
        "c-import: clang's JSON and text dumps of tagged.h list the same number of annotations",
        inJson > 0 && inJson === inText,
        `json ${inJson}, text ${inText}`
      )
      const armChars = path.join(cImportDir, "chars-arm.ts")
      const armShort = path.join(cImportDir, "chars-short-arm.ts")
      const arm = ["--target", "aarch64-unknown-linux-gnu"]
      const armRuns = [
        cImport(["chars.h", ...arm, "-o", armChars]),
        cImport(["chars-short.h", ...arm, "-o", armShort]),
      ]
      const armText = armRuns.every((r) => r.status === 0) ? fs.readFileSync(armChars, "utf8") : ""
      // nish-function: the `declare function` lines c-import writes, not a Nish program
      check(
        "c-import: a plain char is a u8 for aarch64 Linux, and the module records that it is unsigned there",
        armText.includes("\n// Plain char: unsigned\n") &&
          armText.includes("function chars_plain(c: u8): u8\n") &&
          armText.includes("function chars_schar(c: i8): i8\n"),
        `${armRuns.map(shown).join("\n")}\n${armText}`
      )
      // Android's two follow their processors: the phone's char is unsigned and
      // the emulator's is signed, and a build for each refuses the other's module.
      const [phone, emulator] = ["aarch64-linux-android", "x86_64-linux-android"].map((target) => {
        const file = path.join(cImportDir, `chars-${target}.ts`)
        const run = cImport(["chars.h", "--target", target, "-o", file])
        const builds = (on) =>
          spawnNish([file, "--target", on, "-o", path.join(cImportDir, "android.ll")], { encoding: "utf8" })
        return {
          run,
          text: run.status === 0 ? fs.readFileSync(file, "utf8") : "",
          onPhone: builds("aarch64-linux-android"),
          onEmulator: builds("x86_64-linux-android"),
        }
      })
      check(
        "c-import: a plain char is a u8 for ARM64 Android and an i8 for x86-64 Android, and each module is refused for the other",
        phone.text.includes("\n// Plain char: unsigned\n") &&
          // nish-function: a `declare function` line c-import writes, not a Nish program
          phone.text.includes("function chars_plain(c: u8): u8\n") &&
          phone.onPhone.status === 0 &&
          phone.onEmulator.status === 1 &&
          phone.onEmulator.stderr.includes("whose plain `char` is unsigned, and this build's is signed") &&
          emulator.text.includes("\n// Plain char: signed\n") &&
          // nish-function: a `declare function` line c-import writes, not a Nish program
          emulator.text.includes("function chars_plain(c: i8): i8\n") &&
          emulator.onEmulator.status === 0 &&
          emulator.onPhone.status === 1 &&
          emulator.onPhone.stderr.includes("whose plain `char` is signed, and this build's is unsigned"),
        [phone, emulator].flatMap((m) => [m.text, ...[m.run, m.onPhone, m.onEmulator].map(shown)]).join("\n")
      )
      // A header whose constants alone read a plain `char`: the enumerators and
      // the macro record the sign, and their values follow it.
      const constRuns = [
        ["char-consts.h", "consts-x86.ts", "x86_64-unknown-linux-gnu"],
        ["char-consts.h", "consts-arm.ts", arm[1]],
        ["char-consts-plain.h", "consts-plain-arm.ts", arm[1]],
      ].map(([header, name, target]) => {
        const file = path.join(cImportDir, name)
        const run = cImport([header, "--target", target, "-o", file])
        return { file, run, text: run.status === 0 ? fs.readFileSync(file, "utf8") : shown(run) }
      })
      const constValues = (text) =>
        [...text.matchAll(/^export const (\w+): \w+ = (-?\d+)$/gm)].map((m) => `${m[1]}=${m[2]}`).join(" ")
      check(
        "c-import: a constant that depends on whether plain char is signed records the sign, and one that does not records nothing",
        constRuns[0].text.includes("\n// Plain char: signed\n") &&
          constValues(constRuns[0].text) ===
            "MARK_TOP=-1 MARK_NEXT=0 MARK_NARROW=-56 MARK_COPY=-1 MARK_BYTE=-128" &&
          constRuns[1].text.includes("\n// Plain char: unsigned\n") &&
          constValues(constRuns[1].text) ===
            "MARK_TOP=255 MARK_NEXT=256 MARK_NARROW=200 MARK_COPY=255 MARK_BYTE=128" &&
          constValues(constRuns[2].text) ===
            "KEY_A=65 KEY_NEXT=66 KEY_PAIR=24930 KEY_FIXED=200 KEY_SIZE=1 KEY_ESC=27" &&
          !constRuns[2].text.includes("// Plain char"),
        constRuns.map((r) => r.text).join("\n")
      )
      // Each source of the dependence on its own, so no other one hides its loss.
      const lonely = [
        ["literal", "enum lone { LONE = '\\377' };\n"],
        ["cast", "enum lone { LONE = (char)200 };\n"],
        ["typedef", "typedef char letter;\nenum lone { LONE = (letter)200 };\n"],
        ["macro", "#define LONE '\\377'\n"],
        ["reference", '#include "lone-literal.h"\nenum copy { COPY = LONE };\n'],
        ["pair", "enum pair { FIRST = '\\377', SECOND };\n"],
        ["next", '#include "lone-pair.h"\nenum next { NEXT = SECOND };\n'],
        ["nested", "struct outer {\n  enum { INNER = '\\377' } mark;\n};\n#define LONE INNER\n"],
      ].map(([name, text]) => {
        const header = path.join(cImportDir, `lone-${name}.h`)
        const file = path.join(cImportDir, `lone-${name}.ts`)
        fs.writeFileSync(header, text)
        const run = cImport([header, "--target", "x86_64-unknown-linux-gnu", "-o", file])
        return { name, text: run.status === 0 ? fs.readFileSync(file, "utf8") : shown(run) }
      })
      check(
        "c-import: a character constant, a cast to char or its typedef, a macro, a copy of an enumerator, the one after it and one inside a struct each record the sign alone",
        lonely.every((l) => l.text.includes("\n// Plain char: signed\n")),
        lonely.map((l) => `${l.name}:\n${l.text}`).join("\n")
      )
      const buildFor = (file, target) =>
        spawnNish([file, "--target", target, "-o", path.join(cImportDir, "for.ll")], { encoding: "utf8" })
      const x86 = "x86_64-unknown-linux-gnu"
      const armOnArm = buildFor(armChars, arm[1])
      const armOnX86 = buildFor(armChars, x86)
      const shortOnX86 = buildFor(armShort, x86)
      const constsOnX86 = buildFor(constRuns[1].file, x86)
      check(
        "c-import: the unsigned-char module builds for aarch64 Linux and is refused for x86-64, and one that binds no plain char builds for both",
        armOnArm.status === 0 &&
          armOnX86.status === 1 &&
          armOnX86.stderr.includes("a target whose plain `char` is unsigned, and this build's is signed") &&
          constsOnX86.status === 1 &&
          constsOnX86.stderr.includes("a target whose plain `char` is unsigned") &&
          shortOnX86.status === 0,
        [armOnArm, armOnX86, constsOnX86, shortOnX86].map(shown).join("\n")
      )
      // WP99 S5: `--emit-dts` alone types a page's module, whose C is wasm32's
      // and signs `char`. Beside `--emit-header` it types a native library, and
      // C for aarch64 Linux does not sign it.
      const letterHeader = path.join(cImportDir, "letter.h")
      const letterModule = path.join(cImportDir, "letter.ts")
      fs.writeFileSync(letterHeader, "char letter_of(int at);\n")
      const letter = cImport([letterHeader, "--target", "wasm32-wasi", "-o", letterModule])
      const typed = (...flags) =>
        spawnNish(
          [
            letterModule,
            "--target",
            arm[1],
            "-o",
            path.join(cImportDir, "typed.ll"),
            "--emit-dts",
            path.join(cImportDir, "typed.d.ts"),
            ...flags,
          ],
          { encoding: "utf8" }
        )
      const page = typed()
      const library = typed("--emit-header", path.join(cImportDir, "typed.h"))
      check(
        "c-import: --emit-dts takes a module of signed plain char for its page, and refuses it beside --emit-header for a native target that does not sign char",
        letter.status === 0 &&
          page.status === 0 &&
          library.status === 1 &&
          library.stderr.includes("a target whose plain `char` is signed, and this build's is unsigned"),
        [letter, page, library].map(shown).join("\n")
      )
      // C variables of the small signed types (S8): a plain `char` that only a
      // variable binds still records the sign, so the other target refuses it.
      const armGlobals = path.join(cImportDir, "globals-chars-arm.ts")
      const armGlobalsRun = cImport(["globals-chars.h", ...arm, "-o", armGlobals])
      const armGlobalsText = armGlobalsRun.status === 0 ? fs.readFileSync(armGlobals, "utf8") : ""
      const globalsOnArm = buildFor(armGlobals, arm[1])
      const globalsOnX86 = buildFor(armGlobals, x86)
      check(
        "c-import: a C variable of plain char is a u8 for aarch64 Linux, a signed char an i8 and a short an i16, and its module is refused for x86-64",
        armGlobalsText.includes("\n// Plain char: unsigned\n") &&
          [
            "declare let small: i8",
            "declare let wide: i16",
            "declare const floor_of: i16",
            "declare let ready: boolean",
            "declare let letter: u8",
          ].every((line) => armGlobalsText.includes(`${line}\n`)) &&
          globalsOnArm.status === 0 &&
          globalsOnX86.status === 1 &&
          globalsOnX86.stderr.includes("a target whose plain `char` is unsigned, and this build's is signed"),
        `${[armGlobalsRun, globalsOnArm, globalsOnX86].map(shown).join("\n")}\n${armGlobalsText}`
      )

      const out = path.join(cImportDir, "out.ts")
      const help = cImport(["--help"])
      check(
        "c-import: --help prints the usage on stdout and exits 0",
        help.status === 0 &&
          help.stdout.startsWith("usage: nish c-import <header> [--lang <c|c++>] [--overrides <file>]"),
        shown(help)
      )
      const refusals = [
        [[], 2, "c-import: no header given\nusage: nish c-import"],
        [["basic.h"], 2, "c-import: no output file given (-o)"],
        [["basic.h", "buffers.h", "-o", out], 2, "c-import: one header at most"],
        [["basic.h", "--bogus"], 2, "c-import: unknown flag --bogus"],
        [["basic.h", "-o"], 2, "c-import: -o needs a value"],
        [
          ["basic.h", "--target", "riscv64-unknown-linux-gnu", "-o", out],
          2,
          "c-import: unknown target riscv64",
        ],
        [["basic.h", "--lang"], 2, "c-import: --lang needs a value"],
        [["basic.h", "--lang", "rust", "-o", out], 2, "c-import: --lang rust is not c or c++"],
        [
          ["cxx.hpp", "--lang", "c++", "--overrides", "overrides.json", "-o", out],
          2,
          "c-import: --overrides names what a C header cannot say, and does not apply to --lang c++",
        ],
        [["missing.h", "-o", out], 1, "c-import: cannot read missing.h"],
        [["basic.h", "--overrides", "missing.json", "-o", out], 1, "c-import: cannot read missing.json"],
        [
          ["basic.h", "-o", path.join(cImportDir, "no-such-dir", "out.ts")],
          1,
          "c-import: cannot create a scratch directory beside",
        ],
      ]
      for (const [args, status, message] of refusals) {
        const run = cImport(args)
        check(
          `c-import: \`${args.join(" ").replaceAll(cImportDir + path.sep, "")}\` exits ${status} with "${message.split("\n")[0]}"`,
          run.status === status && run.stderr.startsWith(message) && !fs.existsSync(out),
          shown(run)
        )
      }
      // WP99 S19: `tests/link/cpp_class` holds the module and the shim of a C++
      // header that includes the standard library, and runs them; here its own
      // `Regenerate` line writes both again.
      for (const [name, header, stem] of [
        ["cpp_class", "lib", "shapes"],
        ["cpp_refs", "refs.hpp", "refs"],
      ]) {
        const cxxCase = path.join(root, "tests", "link", name)
        const cxxDir = path.join(cImportDir, name)
        fs.cpSync(path.join(cxxCase, header), path.join(cxxDir, header), { recursive: true })
        const cxxText = fs.readFileSync(path.join(cxxCase, `${stem}.ts`), "utf8")
        const cxxLine = cxxText.split("\n").find((line) => line.startsWith("// Regenerate: nish ")) ?? ""
        const cxxRun = spawnNish(cxxLine.slice("// Regenerate: nish ".length).split(" "), {
          cwd: cxxDir,
          encoding: "utf8",
        })
        check(
          `c-import: tests/link/${name}'s module and shim are what its Regenerate line writes`,
          cxxRun.status === 0 &&
            fs.readFileSync(path.join(cxxDir, `${stem}.ts`), "utf8") === cxxText &&
            fs.readFileSync(path.join(cxxDir, `${stem}.cpp`), "utf8") ===
              fs.readFileSync(path.join(cxxCase, `${stem}.cpp`), "utf8"),
          shown(cxxRun)
        )
      }
      // The header is C++ and the run is not told so: clang's refusal, not a guess.
      const cxxAsC = cImport(["cxx.hpp", "-o", out])
      check(
        "c-import: a C++ header read as C is clang's refusal, and nothing is written",
        cxxAsC.status === 1 && cxxAsC.stderr.includes("clang refused") && !fs.existsSync(out),
        shown(cxxAsC)
      )
      // A C++ item may be 64 MiB of AST, four times what a C one may.
      const cxxBig = path.join(cImportDir, "big.hpp")
      fs.writeFileSync(cxxBig, `enum { ${Array.from({ length: 200000 }, (_, i) => `E${i}`).join(", ")} };\n`)
      const cxxTooBig = cImport([cxxBig, "--lang", "c++", "-o", out])
      check(
        "c-import: a C++ header with an item of more than 64 MiB of AST is refused",
        cxxTooBig.status === 1 && cxxTooBig.stderr.includes("more than 64 MiB") && !fs.existsSync(out),
        shown(cxxTooBig)
      )
      // The flag's value is the cap itself, not a floor under the default.
      const cxxCapped = cImport(["cxx.hpp", "--lang", "c++", "--max-ast-bytes", "100", "-o", out])
      const cxxCappedFirst = cImport(["cxx.hpp", "--max-ast-bytes", "100", "--lang", "c++", "-o", out])
      check(
        "c-import: a C++ header is held to a small --max-ast-bytes",
        [cxxCapped, cxxCappedFirst].every(
          (run) => run.status === 1 && run.stderr.includes("--max-ast-bytes raises the limit")
        ) && !fs.existsSync(out),
        `${shown(cxxCapped)}\n${shown(cxxCappedFirst)}`
      )
      // A C++ standard's name holds `+`, which no C one does.
      const cxxStd = path.join(cImportDir, "std.hpp")
      fs.writeFileSync(
        cxxStd,
        "#if __cplusplus == 201703L\nint seventeen(int a);\n#else\nint other(int a);\n#endif\n"
      )
      const cxxStdOut = path.join(cImportDir, "std-out.ts")
      const cxxStds = [
        ["c++17", "seventeen"],
        ["gnu++17", "seventeen"],
        ["c++20", "other"],
      ].map(([std, name]) => {
        const run = cImport([cxxStd, "--lang", "c++", "--std", std, "-o", cxxStdOut])
        const text = run.status === 0 ? fs.readFileSync(cxxStdOut, "utf8") : ""
        return { ok: text.includes(`export const ${name} = `) && text.includes(` --std ${std} `), run }
      })
      check(
        "c-import: --std takes the name of a C++ standard",
        cxxStds.every((std) => std.ok),
        cxxStds.map((std) => shown(std.run)).join("\n")
      )
      const noClang = cImport(["basic.h", "-o", out], { CC: path.join(cImportDir, "no-such-clang") })
      check(
        "c-import: a CC that cannot run exits 3, the toolchain status",
        noClang.status === 3 && noClang.stderr.includes("install clang or set CC"),
        shown(noClang)
      )
      const broken = path.join(cImportDir, "broken.h")
      fs.writeFileSync(broken, "int broken(\n")
      const refused = cImport([broken, "-o", out])
      check(
        "c-import: a header clang refuses exits 1 with clang's errors",
        refused.status === 1 &&
          refused.stderr.includes("clang refused") &&
          refused.stderr.includes("broken.h:1:"),
        shown(refused)
      )
      // The probe and clang's output go to a scratch directory beside the
      // module, removed on success (the sqlite run) and on refusal (the runs above).
      const leftover = fs.readdirSync(cImportDir).filter((name) => name.startsWith(".nish-c-import-"))
      check(
        "c-import: the scratch directory beside the module is removed after a written and a refused import",
        leftover.length === 0,
        leftover.join(", ")
      )
      const quoted = path.join(cImportDir, 'say "hi".h')
      fs.writeFileSync(quoted, "int hi(void);\n")
      const quote = cImport([quoted, "-o", out])
      check(
        "c-import: a header whose path holds a quote is refused before clang runs",
        quote.status === 1 &&
          quote.stderr.includes(
            "a path holds a quote, a backslash, a comment delimiter or a byte that is not printable ASCII"
          ),
        shown(quote)
      )
      // Every path is named in the module's first comment lines, where a line
      // break would start a line of code.
      for (const [what, args] of [
        [
          "an output name with a newline",
          ["basic.h", "-o", path.join(cImportDir, "x\nexport const evil = 1.ts")],
        ],
        ["an output name with U+2028", ["basic.h", "-o", path.join(cImportDir, "x\u2028y.ts")]],
        ["an overrides path with a newline", ["buffers.h", "--overrides", "a\nb.json", "-o", out]],
      ]) {
        const run = cImport(args)
        check(
          `c-import: ${what} is refused before clang runs, and nothing is written`,
          run.status === 1 &&
            run.stderr.includes(
              "a path holds a quote, a backslash, a comment delimiter or a byte that is not printable ASCII"
            ) &&
            fs.readdirSync(cImportDir).every((f) => !f.startsWith("x")) &&
            !fs.existsSync(out),
          shown(run)
        )
      }
      // Sixty thousand enumerators are about 20 MiB of clang's AST, past the
      // 16 MiB a clang run's output is held to.
      const big = path.join(cImportDir, "big.h")
      fs.writeFileSync(big, `enum { ${Array.from({ length: 60000 }, (_, i) => `E${i}`).join(", ")} };\n`)
      const tooBig = cImport([big, "-o", out])
      check(
        "c-import: a header whose AST is more than 16 MiB is refused",
        tooBig.status === 1 && tooBig.stderr.includes("wrote more than 16 MiB") && !fs.existsSync(out),
        shown(tooBig)
      )
      // Forty nested parentheses are eighty levels of clang's AST, past the cap
      // of 64 the JSON reader holds a header to.
      const deep = path.join(cImportDir, "deep.h")
      fs.writeFileSync(deep, `enum { E = ${"(".repeat(40)}1${")".repeat(40)} };\n`)
      const tooDeep = cImport([deep, "-o", out])
      check(
        "c-import: a header whose AST is deeper than 64 levels is refused",
        tooDeep.status === 1 &&
          tooDeep.stderr.includes("not JSON, or deeper than 64 or more than 4194304 values") &&
          !fs.existsSync(out),
        shown(tooDeep)
      )

      // Each mistake in an override file is a refusal naming it, never a no-op.
      const overrideRefusals = [
        ["[]", "is not a JSON object"],
        ['{ "header": "other.h" }', 'overrides: "header" must be "buffers.h"'],
        ['{ "extra": 1 }', 'overrides: unknown key "extra"'],
        ['{ "allow": "db_*" }', 'overrides: "allow" must be an array of name globs'],
        ['{ "allow": [1] }', 'overrides: "allow" must be an array of name globs'],
        ['{ "functions": [] }', 'overrides: "functions" must be an object'],
        ['{ "functions": { "nope": {} } }', "overrides: `nope` is not a function the header declares"],
        ['{ "functions": { "db_close": 1 } }', "overrides: `db_close` must be an object"],
        [
          '{ "functions": { "db_name": { "return": "maybe" } } }',
          '`db_name` "return" must be "nonnull" or { "owned"',
        ],
        ['{ "functions": { "db_close": { "return": "nullable" } } }', "`db_close` does not return a pointer"],
        [
          '{ "functions": { "db_error": { "return": { "owned": "free_it" } } } }',
          "overrides: `db_error` is freed by `free_it`, which the header does not declare",
        ],
        ['{ "functions": { "db_close": { "e": {} } } }', "overrides: `db_close` has no parameter `e`"],
        [
          '{ "functions": { "db_close": { "d": 1 } } }',
          "overrides: `db_close` parameter `d` must be an object",
        ],
        [
          '{ "functions": { "db_close": { "d": { "owned": true } } } }',
          'overrides: `db_close` parameter `d`: unknown or mistyped key "owned"',
        ],
        [
          '{ "functions": { "db_flags": { "mask": { "nullable": true } } } }',
          "overrides: `db_flags` parameter `mask` is not a pointer, so it cannot be nullable",
        ],
        [
          '{ "functions": { "db_open": { "out": { "buffer": "x" } } } }',
          "overrides: `db_open` parameter `out` is a buffer, so it must be a `void *` or `char *`",
        ],
        [
          '{ "functions": { "db_read": { "into": { "buffer": "cap", "readonly": true } } } }',
          "overrides: `db_read` parameter `into` is readonly, but the header lets the function write it",
        ],
        [
          '{ "functions": { "db_read": { "into": { "buffer": "d" } } } }',
          "overrides: `db_read` parameter `into`'s count `d` must be a `u8`, `u16`, `u32` or `u64`, passed by value or through a pointer the function writes",
        ],
        [
          '{ "functions": { "db_read": { "into": { "buffer": "size" } } } }',
          "overrides: `db_read` parameter `into`'s count `size` is not a parameter of `db_read`",
        ],
        [
          '{ "functions": { "db_read": { "into": { "buffer": "into" } } } }',
          "overrides: `db_read` parameter `into` cannot be its own count",
        ],
        [
          '{ "functions": { "db_close": { "d": { "readonly": true } } } }',
          "overrides: `db_close` parameter `d` is readonly but not a buffer",
        ],
      ]
      for (const [json, message] of overrideRefusals) {
        const file = path.join(cImportDir, "refused.overrides.json")
        fs.writeFileSync(file, json)
        const run = cImport(["buffers.h", "--overrides", file, "-o", out])
        check(
          `c-import: the override file ${json} is refused`,
          run.status === 1 && run.stderr.includes(message) && !fs.existsSync(out),
          shown(run)
        )
      }

      // A count written through a plain `char *` follows the target's `char`:
      // refused where `char` is signed, the `OutU8` out class on aarch64, where
      // it is unsigned. Never a bare `CPtr` the checker would refuse.
      fs.writeFileSync(path.join(cImportDir, "char-count.h"), "int get_c(void *into, char *got);\n")
      const charCount = path.join(cImportDir, "char-count.overrides.json")
      fs.writeFileSync(charCount, '{ "functions": { "get_c": { "into": { "buffer": "got" } } } }')
      const charX86 = cImport([
        path.join(cImportDir, "char-count.h"),
        "--overrides",
        charCount,
        "--target",
        "x86_64-unknown-linux-gnu",
        "-o",
        out,
      ])
      check(
        "c-import: a plain `char *` count is refused where `char` is signed",
        charX86.status === 1 &&
          charX86.stderr.includes("count `got` must be a `u8`, `u16`, `u32` or `u64`") &&
          !fs.existsSync(out),
        shown(charX86)
      )
      const charArm = cImport([
        path.join(cImportDir, "char-count.h"),
        "--overrides",
        charCount,
        "--target",
        "aarch64-unknown-linux-gnu",
        "-o",
        out,
      ])
      const charArmText = charArm.status === 0 ? fs.readFileSync(out, "utf8") : ""
      fs.rmSync(out, { force: true })
      check(
        "c-import: a plain `char *` count is the `OutU8` out class where `char` is unsigned",
        charArm.status === 0 &&
          charArmText.includes('declare function get_c(into: CountedBy<u8[], "got">, got: OutU8): i32\n') &&
          charArmText.includes("declare class OutU8"),
        shown(charArm)
      )

      // An override that would change nothing the run binds is refused too: a
      // function from an included header, one `allow` leaves out, a static,
      // inline or variadic one given nothing, one whose type the generator
      // cannot read, a freer that is not bound, and each key that says nothing
      // new.
      fs.writeFileSync(path.join(cImportDir, "refuse-inc.h"), "int inc_fn(int x);\n")
      fs.writeFileSync(
        path.join(cImportDir, "refuse.h"),
        '#include "refuse-inc.h"\n' +
          "static int s_helper(int x) { return x; }\n" +
          "static inline int i_helper(int x) { return x; }\n" +
          "int v_log(const char *fmt, ...);\n" +
          "char *r_take(void);\n" +
          "void r_free_v(char *p, ...);\n" +
          "int nn_take(int *_Nonnull p);\n" +
          'int t_attr(int __attribute__((btf_type_tag("x"))) *p);\n' +
          "char *_Nonnull nn_ret(void);\n" +
          "int i_buf(void *p, long long n);\n" +
          "int b_pair(void *a, unsigned char *b, unsigned n);\n" +
          'int asm_fn(int x) __asm__("real_asm");\n'
      )
      const noOpRefusals = [
        [
          "refuse.h",
          '{ "functions": { "inc_fn": { "x": {} } } }',
          "`inc_fn` is not bound (declared in another header)",
        ],
        [
          "refuse.h",
          '{ "functions": { "s_helper": {} } }',
          "`s_helper` is an empty object, which changes nothing",
        ],
        [
          "refuse.h",
          '{ "functions": { "i_helper": {} } }',
          "`i_helper` is an empty object, which changes nothing",
        ],
        ["refuse.h", '{ "functions": { "v_log": {} } }', "`v_log` is an empty object, which changes nothing"],
        [
          "refuse.h",
          '{ "functions": { "r_take": { "return": { "owned": "inc_fn" } } } }',
          "`r_take` is freed by `inc_fn`, which is not bound (declared in another header)",
        ],
        [
          "buffers.h",
          '{ "allow": ["db_*"], "functions": { "internal_helper": {} } }',
          '`internal_helper` is not bound ("allow" does not name it)',
        ],
        [
          "buffers.h",
          '{ "allow": ["db_*", "zz_*"] }',
          '"allow" glob "zz_*" matches no function the header declares',
        ],
        [
          "buffers.h",
          '{ "functions": { "db_write": { "data": { "buffer": "" } } } }',
          '"buffer" must name the count parameter',
        ],
        [
          "buffers.h",
          '{ "functions": { "db_open": { "path": { "nullable": false } } } }',
          '"nullable": false changes nothing; only true has an effect',
        ],
        [
          "buffers.h",
          '{ "functions": { "db_open": { "out": { "nullable": true } } } }',
          'is bound as `OutPtr` already, so "nullable" changes nothing',
        ],
        [
          "refuse.h",
          '{ "functions": { "t_attr": {} } }',
          "`t_attr` is not bound (declared with an attribute the generator cannot read)",
        ],
        [
          "refuse.h",
          '{ "functions": { "nn_take": { "p": { "nullable": true } } } }',
          "is `_Nonnull` in the header",
        ],
        [
          "buffers.h",
          '{ "functions": { "db_close": {} } }',
          "`db_close` is an empty object, which changes nothing",
        ],
        [
          "buffers.h",
          '{ "functions": { "db_name": { "return": "nullable" } } }',
          'returns `string | null` already, so "return" changes nothing',
        ],
        [
          "buffers.h",
          '{ "functions": { "db_write": { "data": { "buffer": "len", "readonly": false } } } }',
          '"readonly": false changes nothing; only true has an effect',
        ],
        [
          "buffers.h",
          '{ "functions": { "db_write": { "data": { "buffer": "len", "nullable": true } } } }',
          "a `u8[]` that cannot be null, so it cannot be nullable",
        ],
        ["buffers.h", '{ "functions": {}, "functions": {} }', 'the file holds the key "functions" twice'],
        [
          "buffers.h",
          '{ "functions": { "db_close": { "d": { "nullable": true, "nullable": true } } } }',
          '`db_close` parameter `d` holds the key "nullable" twice',
        ],
      ]
      // A file, a "functions" object or a parameter object that says nothing,
      // and the claims a header already contradicts.
      noOpRefusals.push(
        [
          "buffers.h",
          "{}",
          'the file holds none of "allow", "functions" and "macros", so it changes nothing',
        ],
        ["buffers.h", '{ "functions": {} }', '"functions" is an empty object, which changes nothing'],
        [
          "buffers.h",
          '{ "functions": { "db_close": { "d": {} } } }',
          "parameter `d` is an empty object, which changes nothing",
        ],
        [
          "buffers.h",
          '{ "functions": { "db_write": { "data": { "buffer": "len", "readonly": true } } } }',
          'is `const` in the header, so it is bound `readonly u8[]` already and "readonly" changes nothing',
        ],
        [
          "refuse.h",
          '{ "functions": { "nn_ret": { "return": "nullable" } } }',
          "returns a `_Nonnull` or `returns_nonnull` pointer, so it cannot be nullable",
        ],
        [
          "refuse.h",
          '{ "functions": { "i_buf": { "p": { "buffer": "n" } } } }',
          "`i_buf` parameter `p`'s count `n` must be a `u8`, `u16`, `u32` or `u64`, passed by value or through a pointer the function writes",
        ],
        [
          "refuse.h",
          '{ "functions": { "b_pair": { "a": { "buffer": "b" }, "b": { "buffer": "n" } } } }',
          "`b_pair` parameter `a`'s count `b` is a buffer itself, not a count",
        ],
        [
          "refuse.h",
          '{ "functions": { "asm_fn": {} } }',
          "`asm_fn` is not bound (declared with an asm label or alias",
        ]
      )
      for (const [header, json, message] of noOpRefusals) {
        const file = path.join(cImportDir, "refused.overrides.json")
        fs.writeFileSync(file, json.replace("{", `{ "header": "${header}", `).replace(", }", " }"))
        const at = header === "refuse.h" ? path.join(cImportDir, header) : header
        const run = cImport([at, "--overrides", file, "-o", out])
        check(
          `c-import: the override file ${json} for ${header} is refused`,
          run.status === 1 && run.stderr.includes(message) && !fs.existsSync(out),
          shown(run)
        )
      }

      // A variadic function is bound, so it can be the freer an override names.
      const freerFile = path.join(cImportDir, "variadic-freer.overrides.json")
      fs.writeFileSync(freerFile, '{ "functions": { "r_take": { "return": { "owned": "r_free_v" } } } }')
      const freerRun = cImport([path.join(cImportDir, "refuse.h"), "--overrides", freerFile, "-o", out])
      const freerText = freerRun.status === 0 ? fs.readFileSync(out, "utf8") : ""
      fs.rmSync(out, { force: true })
      check(
        "c-import: an override can name a variadic freer",
        freerText.includes(
          "// The result is owned: free it with r_free_v.\nexport declare function r_take()"
        ) && freerText.includes("export declare function r_free_v(p: CPtr, ...args: CVarArg[]): void\n"),
        shown(freerRun)
      )

      // A bare `enum e;` after an included header's definition is a
      // redeclaration, not the definition: the other file's enumerators stay
      // out of the module, as they are when the header names no `enum e` at all.
      fs.writeFileSync(path.join(cImportDir, "enum-inc.h"), "enum e { E_FROM_INC = 7 };\n")
      fs.writeFileSync(
        path.join(cImportDir, "enum-redecl.h"),
        '#include "enum-inc.h"\nenum e;\nint enum_use(int x);\n'
      )
      const enumRun = cImport([path.join(cImportDir, "enum-redecl.h"), "-o", out])
      const enumText = enumRun.status === 0 ? fs.readFileSync(out, "utf8") : ""
      fs.rmSync(out, { force: true })
      check(
        "c-import: a bare `enum e;` does not bring in the enumerators an included header defines",
        enumRun.status === 0 &&
          enumText.includes("declare function enum_use(x: i32): i32\n") &&
          !enumText.includes("E_FROM_INC"),
        shown(enumRun) + enumText
      )

      // A module that uses each spelling the generator writes for a C library
      // -- an opaque class, a struct with array fields and a named buffer pair
      // whose count is a `u16` before its buffer -- is generated, linked with
      // the library's C source and run.
      const tripH = path.join(cImportDir, "trip.h")
      fs.writeFileSync(
        tripH,
        "#include <stdint.h>\n" +
          "typedef struct conn conn;\n" +
          "conn *conn_open(int32_t id);\n" +
          "int32_t conn_id(conn *c);\n" +
          "void conn_close(conn *c);\n" +
          "struct digest { uint32_t h[4]; uint64_t total; uint8_t tag[3]; };\n" +
          "void digest_fill(struct digest *d);\n" +
          "uint32_t sum_bytes(uint16_t len, const void *data);\n"
      )
      const tripC = path.join(cImportDir, "trip.c")
      fs.writeFileSync(
        tripC,
        '#include <stdlib.h>\n#include "trip.h"\n' +
          "struct conn { int32_t id; };\n" +
          "conn *conn_open(int32_t id) { conn *c = malloc(sizeof *c); if (c) c->id = id; return c; }\n" +
          "int32_t conn_id(conn *c) { return c->id; }\n" +
          "void conn_close(conn *c) { free(c); }\n" +
          "void digest_fill(struct digest *d) {\n" +
          "  for (int i = 0; i < 4; i++) d->h[i] += (uint32_t)(i * 10);\n" +
          "  d->total = 99; d->tag[2] = 5;\n}\n" +
          "uint32_t sum_bytes(uint16_t len, const void *data) {\n" +
          "  const uint8_t *p = data; uint32_t s = 0;\n" +
          "  for (uint16_t i = 0; i < len; i++) s += p[i];\n  return s;\n}\n"
      )
      const tripJson = path.join(cImportDir, "trip.overrides.json")
      fs.writeFileSync(
        tripJson,
        '{ "header": "trip.h", "functions": { "sum_bytes": { "data": { "buffer": "len" } } } }'
      )
      const tripTs = path.join(cImportDir, "trip.ts")
      const trip = cImport([tripH, "--overrides", tripJson, "-o", tripTs])
      const tripText = trip.status === 0 ? fs.readFileSync(tripTs, "utf8") : ""
      check(
        "c-import: trip.h writes an opaque class, array fields and a named buffer pair",
        trip.status === 0 &&
          tripText.includes("declare class conn {}\n") &&
          tripText.includes("declare function conn_open(id: i32): conn | null\n") &&
          tripText.includes("  h: Record<integer<0, 3>, u32>\n") &&
          tripText.includes("  tag: Record<integer<0, 2>, u8>\n") &&
          tripText.includes(
            'declare function sum_bytes(len: u16, data: CountedBy<readonly u8[], "len">): u32\n'
          ),
        shown(trip) + tripText
      )
      fs.writeFileSync(
        tripTs,
        `${tripText}
export const main = (): i32 => {
  const c = conn_open(42)
  if (c === null) {
    return 1
  }
  console.log(\`id \${conn_id(c)}\`)
  conn_close(c)
  const d = new digest()
  d.h[1] = 1
  digest_fill(d)
  console.log(\`h \${d.h[0]} \${d.h[1]} \${d.h[3]} total \${d.total} tag \${d.tag[2]}\`)
  const bytes: u8[] = [1, 2, 3, 250]
  console.log(\`sum \${sum_bytes(4, bytes)}\`)
  return 0
};
`
      )
      const tripLl = path.join(cImportDir, "trip.ll")
      const tripExe = path.join(cImportDir, "trip")
      const tripCompiled = spawnNish([tripTs, "-o", tripLl], { encoding: "utf8" })
      const tripBuilt =
        tripCompiled.status === 0
          ? spawnSync(
              "bash",
              [
                path.join(root, "scripts", "build.sh"),
                tripLl,
                path.join(root, "runtime", "runtime.c"),
                tripC,
                "-o",
                tripExe,
              ],
              {
                cwd: root,
                encoding: "utf8",
                timeout: 120_000,
              }
            )
          : tripCompiled
      const tripRan = tripBuilt.status === 0 ? spawnSync(tripExe, { encoding: "utf8" }) : tripBuilt
      check(
        "c-import: the trip.h module links with its C source and runs each spelling",
        tripRan.status === 0 && tripRan.stdout === "id 42\nh 0 11 30 total 99 tag 5\nsum 256\n",
        shown(tripRan)
      )

      /** Links the modules compiled into `dir` with `cFiles` and runs the program. */
      const runWithC = (dir, cFiles) => {
        const exe = path.join(dir, "program")
        const modules = llFilesIn(dir).map((name) => path.join(dir, name))
        const built = spawnSync(
          "bash",
          [
            path.join(root, "scripts", "build.sh"),
            ...modules,
            path.join(root, "runtime", "runtime.c"),
            ...cFiles,
            "-o",
            exe,
          ],
          { cwd: root, encoding: "utf8", timeout: 120_000 }
        )
        return built.status === 0 ? spawnSync(exe, { encoding: "utf8", timeout: 30_000 }) : built
      }

      // WP99 S9: `owned.h`'s handle classes, compiled, linked with
      // `tests/c-import/owned-impl.c` and run. Every handle is closed once, in
      // the reverse of the order they were made, and one C gave no object is
      // closed without a call and refused by a method that needs its pointer.
      const ownedTs = path.join(cImportDir, "owned.ts")
      const ownedGen = cImport(["owned.h", "--overrides", "owned.overrides.json", "-o", ownedTs])
      check("c-import: owned.h is imported for the host", ownedGen.status === 0, shown(ownedGen))
      const ownedRun = (flags, uses) => {
        const dir = path.join(cImportDir, `owned-${flags}`)
        fs.mkdirSync(dir, { recursive: true })
        const entry = path.join(cImportDir, `owned-main-${flags}.ts`)
        fs.writeFileSync(
          entry,
          `import { cell, file, image, node } from "./owned"

export const main = (): i32 => {
  using f = new file("abc", 1)
  using g = new file("def", ${flags})
${uses}
  return 0
}
`
        )
        const compiled = spawnNish([entry, "-o", `${dir}/`], { encoding: "utf8", timeout: 120_000 })
        return compiled.status === 0 ? runWithC(dir, [path.join(fixtures, "owned-impl.c")]) : compiled
      }
      const ownedOk = ownedRun(
        1,
        `  using i = new image(3, 4, "t")
  using n = new node()
  using c = new cell()
  const b: u8[] = [1, 2, 3]
  f.file_label(null)
  f.file_label("x")
  i.image_draw(f)
  console.log(\`\${f.opened()} \${n.opened()} \${c.opened()}\`)
  console.log(\`\${n.node_depth()} \${f.file_read(b)} \${f.file_write(b)} \${f.file_tag(2, "q")}\`)
  console.log(\`\${f.file_copy(g)} \${f.file_error() ?? "none"} \${f.file_p(5, 6)} \${i.image_width()}\`)`
      )
      check(
        "c-import: owned.h's handles are used through their methods and each closed once, last made first",
        ownedOk.status === 0 &&
          ownedOk.stdout ===
            "open abc\nopen def\nlabel null\nlabel x\ndraw 3 a\ntrue true false\n7 3 12 115\n97100 none 56 3\n" +
              "pool_free\nimage_free\nclose d\nclose a\n",
        shown(ownedOk)
      )
      const ownedEmpty = ownedRun(0, "  console.log(`${f.file_copy(g)}`)")
      check(
        "c-import: a method lent a handle C gave no object for is a misuse",
        ownedEmpty.status === 1 && ownedEmpty.stderr.includes("file_copy: an empty handle"),
        shown(ownedEmpty)
      )

      // The classes and names those headers clash over compile too. Each module
      // is imported: a handle class cannot leave an entry.
      for (const [name, use, call] of [
        ["owned-names", "misuse", "misuse()"],
        ["owned-pick", "PAIR_WIDTH_macro", "PAIR_WIDTH_macro(1)"],
      ]) {
        const dir = path.join(cImportDir, `${name}-out`)
        fs.mkdirSync(dir, { recursive: true })
        fs.copyFileSync(path.join(fixtures, `${name}.ts.expected`), path.join(cImportDir, `${name}.ts`))
        const entry = path.join(cImportDir, `${name}-main.ts`)
        fs.writeFileSync(
          entry,
          `import { ${use} } from "./${name}"\n\nexport const main = (): i32 => ${call}\n`
        )
        const compiled = spawnNish([entry, "-o", `${dir}/`], { encoding: "utf8", timeout: 120_000 })
        check(`c-import: the ${name}.h module compiles`, compiled.status === 0, shown(compiled))
      }

      // WP99 S9: `wrappers.h`'s static functions and macros, reached through the
      // companion C file c-import writes beside the module. The companion finds
      // the header from its own directory, not from the one the import ran in.
      const wrapTs = path.join(cImportDir, "wrappers.ts")
      const wrapC = path.join(cImportDir, "wrappers.c")
      const wrapArgs = [
        "wrappers.h",
        "--overrides",
        "wrappers.overrides.json",
        "-D",
        "WRAP_SCALE=3",
        "-o",
        wrapTs,
      ]
      const wrapGen = cImport(wrapArgs)
      const wrapEntry = path.join(cImportDir, "wrappers-main.ts")
      fs.writeFileSync(
        wrapEntry,
        `import {
  ADD_ARG0_macro,
  both_inline,
  label_inline,
  pool,
  puts_macro,
  scaled_inline,
  shadowed_inline,
  twice_inline__,
} from "./wrappers"

export const main = (): i32 => {
  using p = new pool(4)
  console.log(\`\${p.POOL_TAKE(3)} \${p.pool_used()}\`)
  p.POOL_RESET()
  console.log(\`\${p.pool_used()} \${scaled_inline(5)} \${twice_inline__(6)} \${shadowed_inline(7)}\`)
  console.log(\`\${label_inline() ?? "none"} \${both_inline(true, false)} \${both_inline(true, true)}\`)
  console.log(\`\${ADD_ARG0_macro(2)} \${puts_macro(41)}\`)
  return 0
}
`
      )
      // `ADD_ARG0` reads the variable its wrapper's parameter must not hide, and
      // `puts` stays libc's own, which this constructor calls.
      const wrapVar = path.join(cImportDir, "wrappers-var.c")
      fs.writeFileSync(
        wrapVar,
        "#include <stdio.h>\nint arg0 = 40;\n" +
          '__attribute__((constructor)) static void greet(void) { puts("libc"); fflush(stdout); }\n'
      )
      const wrapDir = path.join(cImportDir, "wrappers-out")
      fs.mkdirSync(wrapDir, { recursive: true })
      const wrapCompiled =
        wrapGen.status === 0
          ? spawnNish([wrapEntry, "-o", `${wrapDir}/`], { encoding: "utf8", timeout: 120_000 })
          : wrapGen
      const wrapRan = wrapCompiled.status === 0 ? runWithC(wrapDir, [wrapC, wrapVar]) : wrapCompiled
      check(
        "c-import: a static function and a typed macro are called through the companion C file",
        wrapRan.status === 0 && wrapRan.stdout === "libc\n7 7\n0 15 12 8\npool false true\n42 42\n",
        shown(wrapRan)
      )

      // WP99 S9 with S2 and S8: `signed char`, `short`, `_Bool` and plain `char`
      // through a handle's methods and through the companion, negative both
      // ways, beside variables that point at the handle's struct. Reading one
      // gives a pointer nothing frees, so only the handle is freed.
      const narrowTs = path.join(cImportDir, "owned-globals.ts")
      const narrowGen = cImport([
        "owned-globals.h",
        "--overrides",
        "owned-globals.overrides.json",
        "-o",
        narrowTs,
      ])
      const narrowEntry = path.join(cImportDir, "owned-globals-main.ts")
      fs.writeFileSync(
        narrowEntry,
        `import {
  HALF_macro,
  HALF_macro_,
  is_odd_inline,
  meter,
  meter_default,
  meter_fixed,
  narrow_inline,
  narrow_inline_,
  next_letter_inline,
  NOT_macro,
} from "./owned-globals"

export const main = (): i32 => {
  using m = new meter(-5)
  console.log(\`\${m.meter_low()} \${m.meter_add(-100, -400)} \${m.meter_twice()} \${m.meter_letter(65)}\`)
  console.log(\`\${m.meter_above(-505, false)} \${m.meter_above(-505, true)} \${m.METER_SET(-7)}\`)
  console.log(\`\${narrow_inline_(-257)} \${is_odd_inline(-1)} \${next_letter_inline(65)}\`)
  console.log(\`\${HALF_macro_(-300)} \${NOT_macro(true)} \${NOT_macro(false)}\`)
  const lent = meter_default
  console.log(\`\${narrow_inline} \${HALF_macro} \${lent !== null && lent === meter_fixed}\`)
  return 0
}
`
      )
      const narrowDir = path.join(cImportDir, "owned-globals-out")
      fs.mkdirSync(narrowDir, { recursive: true })
      const narrowCompiled =
        narrowGen.status === 0
          ? spawnNish([narrowEntry, "-o", `${narrowDir}/`], { encoding: "utf8", timeout: 120_000 })
          : narrowGen
      const narrowRan =
        narrowCompiled.status === 0
          ? runWithC(narrowDir, [
              path.join(cImportDir, "owned-globals.c"),
              path.join(fixtures, "owned-globals-impl.c"),
            ])
          : narrowCompiled
      check(
        "c-import: the narrow integers keep their width and sign through a handle's methods and the companion",
        narrowRan.status === 0 &&
          narrowRan.stdout ===
            "-5 -505 -1010 66\nfalse true -7\n-1 true 66\n-150 false true\n-2 -3 true\nfree -7\n",
        shown(narrowRan)
      )

      // A second import replaces its own companion. A C file c-import did not
      // write is somebody's source, so it is kept and the import refused.
      fs.rmSync(wrapTs, { force: true })
      const wrapAgain = cImport(wrapArgs)
      check(
        "c-import: an import replaces the companion it wrote before",
        wrapAgain.status === 0,
        shown(wrapAgain)
      )
      // A module that needs no companion any more names the one left beside it,
      // and says nothing of a C file c-import did not write.
      const plainH = path.join(cImportDir, "plain.h")
      fs.writeFileSync(plainH, "int plain(int x);\n")
      const leftNote = `the module needs no companion now, and ${wrapC} is left from an earlier import`
      const wrapLeft = cImport([plainH, "-o", wrapTs])
      check(
        "c-import: a companion left from an earlier import is named and kept",
        wrapLeft.status === 0 && wrapLeft.stderr.includes(leftNote) && fs.existsSync(wrapC),
        shown(wrapLeft)
      )
      fs.writeFileSync(wrapC, "int mine;\n")
      const wrapOther = cImport([plainH, "-o", wrapTs])
      check(
        "c-import: a C file c-import did not write is not named as a companion",
        wrapOther.status === 0 && !wrapOther.stderr.includes("companion"),
        shown(wrapOther)
      )
      fs.rmSync(wrapTs, { force: true })
      const wrapTaken = cImport(wrapArgs)
      check(
        "c-import: a C file c-import did not write is kept, and the import refused",
        wrapTaken.status === 1 &&
          wrapTaken.stderr.includes("is not a companion c-import wrote, and the module needs one there") &&
          fs.readFileSync(wrapC, "utf8") === "int mine;\n" &&
          !fs.existsSync(wrapTs),
        shown(wrapTaken)
      )

      // Nor is a directory of that name replaced.
      fs.mkdirSync(path.join(cImportDir, "taken.c"), { recursive: true })
      const takenTs = path.join(cImportDir, "taken.ts")
      const wrapDirTaken = cImport([...wrapArgs.slice(0, -1), takenTs])
      check(
        "c-import: a directory where the companion goes refuses the import",
        wrapDirTaken.status === 1 &&
          wrapDirTaken.stderr.includes("is not a companion c-import wrote") &&
          !fs.existsSync(takenTs),
        shown(wrapDirTaken)
      )

      // A header named by an absolute path is included by it, and `-D NAME` is
      // the 1 clang makes it. An `-o` without `.ts` gets `.c` after its name.
      const bareH = path.join(cImportDir, "bare.h")
      fs.writeFileSync(
        bareH,
        "#if BARE != 1\n#error BARE\n#endif\nstatic inline int bare(int x) { return x; }\n"
      )
      const bareRun = cImport([bareH, "-D", "BARE", "-o", path.join(cImportDir, "bare.nish")])
      const bareC = path.join(cImportDir, "bare.nish.c")
      check(
        "c-import: a companion defines a bare -D as 1 and includes an absolute header by its path",
        bareRun.status === 0 &&
          fs.readFileSync(bareC, "utf8").includes(`\n#define BARE 1\n#include "${fs.realpathSync(bareH)}"\n`),
        shown(bareRun)
      )

      // Two signatures for one macro; a JSON fixture cannot spell a repeated key.
      const twiceJson = path.join(cImportDir, "twice.overrides.json")
      fs.writeFileSync(
        twiceJson,
        '{ "macros": { "POOL_TAKE": "int(struct pool *, int)", "POOL_TAKE": "int(struct pool *, long)" } }'
      )
      const twiceRun = cImport(["wrappers.h", "--overrides", twiceJson, "-D", "WRAP_SCALE=3", "-o", takenTs])
      check(
        "c-import: a macro typed twice is refused",
        twiceRun.status === 1 && twiceRun.stderr.includes('"macros" holds the key "POOL_TAKE" twice'),
        shown(twiceRun)
      )

      // A clang whose answer c-import cannot use is refused, not read past: each
      // stand-in passes every run through but the one it spoils.
      const spoiled = (name, when, spoil, header, message) => {
        const cc = path.join(cImportDir, `clang-${name}`)
        fs.writeFileSync(
          cc,
          `#!/bin/bash\ncase " $* " in\n  ${when}) ${spoil} ;;\n  *) exec clang "$@" ;;\nesac\n`
        )
        fs.chmodSync(cc, 0o755)
        const spoiledTs = path.join(cImportDir, `spoiled-${name}.ts`)
        const overrides = fs.existsSync(path.join(fixtures, `${header}.overrides.json`))
          ? ["--overrides", `${header}.overrides.json`]
          : []
        const args = [`${header}.h`, ...overrides, "-D", "WRAP_SCALE=3", "-o", spoiledTs]
        const run = cImport(args, { CC: cc })
        check(
          `c-import: a clang that spoils ${name} is refused with "${message}"`,
          run.status === 1 && run.stderr.includes(message) && !fs.existsSync(spoiledTs),
          shown(run)
        )
      }
      const textDump = '*" -ast-dump "*'
      // Each edits the first mark clang wrote, so no other line is at fault.
      const badMark = (edit, attr = "OwnershipAttr") => `clang "$@" | sed -E '0,/${attr}/{/${attr}/${edit}}'`
      const unreadMarks = "cannot read the ownership attributes"
      spoiled("the ownership dump", textDump, "echo no >&2; exit 1", "owned", "clang refused ")
      spoiled(
        "an ownership word",
        textDump,
        badMark("s/ownership_[a-z]+/ownership_lends/"),
        "owned",
        unreadMarks
      )
      spoiled("an ownership index", textDump, badMark("s/$/ one/"), "owned", unreadMarks)
      spoiled("an ownership count", textDump, badMark("d"), "owned", unreadMarks)
      spoiled("an ownership line", textDump, badMark("s/ownership_.*/Inherited/"), "owned", unreadMarks)
      const unreadNotes = "cannot read the annotations clang lists for"
      spoiled("an annotation count", textDump, badMark("d", "AnnotateAttr"), "tagged", unreadNotes)
      spoiled("an annotation line", textDump, badMark('s/"$/x/', "AnnotateAttr"), "tagged", unreadNotes)
      spoiled("an annotation quote", textDump, badMark('s/> "/> /', "AnnotateAttr"), "tagged", unreadNotes)
      spoiled(
        "the wrappers",
        '*" -emit-llvm "*',
        "echo no >&2; exit 1",
        "wrappers",
        "clang refused the C wrappers"
      )
      // The constants are probed through the same file: only the signatures' text spells `nish_macro_`.
      spoiled(
        "the signatures",
        '*" -ast-dump=json "*"/probe.c "*',
        'if grep -q nish_macro_ "${@: -1}"; then echo no >&2; exit 1; fi; exec clang "$@"',
        "wrappers",
        'clang refuses the signatures in "macros"'
      )

      // A clang that will not list layouts costs the classes that need them, not the import.
      const unlisted = (name, spoil, kept) => {
        const cc = path.join(cImportDir, `clang-${name}`)
        fs.writeFileSync(
          cc,
          `#!/bin/bash\ncase " $* " in\n  *" -fdump-record-layouts "*) ${spoil} ;;\n  *) exec clang "$@" ;;\nesac\n`
        )
        fs.chmodSync(cc, 0o755)
        const unlistedTs = path.join(cImportDir, `unlisted-${name}.ts`)
        const run = cImport(["layouts.h", "-o", unlistedTs], { CC: cc })
        const text = run.status === 0 ? fs.readFileSync(unlistedTs, "utf8") : ""
        check(
          `c-import: ${name} leaves out the classes whose layout it does not know`,
          text.includes("struct bits: a layout clang did not list\n") &&
            !text.includes("declare class bits ") &&
            text.includes("declare class clash_tag {\n") === kept,
          shown(run)
        )
      }
      unlisted("a clang that fails to dump layouts", "exit 1", true)
      unlisted("a clang that dumps no layout", "exit 0", false)

      // The zlib case's module and companion are what its Regenerate line
      // writes. zlib.h is read for x86_64, so only that host has its headers.
      if (process.platform === "linux" && process.arch === "x64") {
        const zlibCase = path.join(root, "tests", "link", "c_import_zlib_wrappers")
        const zlibDir = path.join(cImportDir, "zlib")
        fs.cpSync(path.join(zlibCase, "c"), path.join(zlibDir, "c"), { recursive: true })
        const zlibText = fs.readFileSync(path.join(zlibCase, "stream.ts"), "utf8")
        const zlibLine = zlibText.split("\n").find((line) => line.startsWith("// Regenerate: nish ")) ?? ""
        const zlibArgs = zlibLine.slice("// Regenerate: nish ".length).split(" ")
        const zlibRun = spawnNish(zlibArgs, { cwd: zlibDir, encoding: "utf8", timeout: 120_000 })
        // zlib.h is the host's, and each release adds constants, structs and
        // functions the case does not bind. Its constants, opaque classes and list
        // of what is not bound are left out; what the overrides select is compared.
        const selected = (text) =>
          text
            .replace(/^\/\* Not bound:[\s\S]*?\*\/\n/gm, "")
            .replace(/^(?:\/\*\*(?:(?!\*\/)[\s\S])*\*\/\n)?export const Z(?:LIB)?_\w+: .*\n/gm, "")
            .replace(/^(?:\/\*\*(?:(?!\*\/)[\s\S])*\*\/\n)?(?:export )?declare class [\s\S]*?\}\n/gm, "")
            .replace(/\n{2,}/g, "\n")
        const differing = ["stream.ts", "stream.c"].flatMap((name) => {
          const file = path.join(zlibDir, name)
          const want = selected(fs.readFileSync(path.join(zlibCase, name), "utf8")).split("\n")
          const got = fs.existsSync(file) ? selected(fs.readFileSync(file, "utf8")).split("\n") : []
          const at = Array.from({ length: Math.max(want.length, got.length) }, (_, i) => i).find(
            (i) => want[i] !== got[i]
          )
          return at === undefined
            ? []
            : [`${name}: expected ${JSON.stringify(want[at])}, got ${JSON.stringify(got[at])}`]
        })
        check(
          "c-import: the zlib case's module and companion are what its Regenerate line writes",
          zlibRun.status === 0 && differing.length === 0,
          `${differing.join("\n")}\n${shown(zlibRun)}`
        )
      }

      // A count C writes back through a pointer is bound as an out class
      // (`OutU8` for `unsigned char *`, `OutU32` for `uint32_t *`); the module
      // compiles, links and reads back the count C wrote.
      const outH = path.join(cImportDir, "outcount.h")
      fs.writeFileSync(
        outH,
        "#include <stdint.h>\n" +
          "int32_t fill_u8(void *into, unsigned char *got);\n" +
          "int32_t fill_u32(void *into, uint32_t *got);\n"
      )
      const outC = path.join(cImportDir, "outcount.c")
      fs.writeFileSync(
        outC,
        '#include "outcount.h"\n' +
          "int32_t fill_u8(void *into, unsigned char *got) {\n" +
          "  uint8_t *p = into; unsigned char n = *got < 3 ? *got : 3;\n" +
          "  for (unsigned char i = 0; i < n; i++) p[i] = (uint8_t)(7 + i);\n" +
          "  *got = n; return 1;\n}\n" +
          "int32_t fill_u32(void *into, uint32_t *got) {\n" +
          "  uint8_t *p = into; uint32_t n = *got < 5 ? *got : 5;\n" +
          "  for (uint32_t i = 0; i < n; i++) p[i] = (uint8_t)(20 + i);\n" +
          "  *got = n; return 2;\n}\n"
      )
      const outJson = path.join(cImportDir, "outcount.overrides.json")
      fs.writeFileSync(
        outJson,
        '{ "header": "outcount.h", "functions": { "fill_u8": { "into": { "buffer": "got" } }, "fill_u32": { "into": { "buffer": "got" } } } }'
      )
      const outTs = path.join(cImportDir, "outcount.ts")
      const outGen = cImport([outH, "--overrides", outJson, "-o", outTs])
      const outText = outGen.status === 0 ? fs.readFileSync(outTs, "utf8") : ""
      check(
        "c-import: a count written through `unsigned char *` or `uint32_t *` is an out class",
        outGen.status === 0 &&
          outText.includes('declare function fill_u8(into: CountedBy<u8[], "got">, got: OutU8): i32\n') &&
          outText.includes('declare function fill_u32(into: CountedBy<u8[], "got">, got: OutU32): i32\n'),
        shown(outGen) + outText
      )
      fs.writeFileSync(
        outTs,
        `${outText}
export const main = (): i32 => {
  const small: u8[] = [0, 0, 0, 0]
  const n8 = new OutU8()
  n8.value = 4
  const r8 = fill_u8(small, n8)
  console.log(\`u8 \${r8} got \${n8.value} \${small[0]} \${small[2]} \${small[3]}\`)
  const big: u8[] = [0, 0, 0, 0, 0, 0, 0, 0]
  const n32 = new OutU32()
  n32.value = 8
  const r32 = fill_u32(big, n32)
  console.log(\`u32 \${r32} got \${n32.value} \${big[0]} \${big[4]} \${big[5]}\`)
  return 0
};
`
      )
      const outLl = path.join(cImportDir, "outcount.ll")
      const outExe = path.join(cImportDir, "outcount")
      const outCompiled = spawnNish([outTs, "-o", outLl], { encoding: "utf8" })
      const outBuilt =
        outCompiled.status === 0
          ? spawnSync(
              "bash",
              [
                path.join(root, "scripts", "build.sh"),
                outLl,
                path.join(root, "runtime", "runtime.c"),
                outC,
                "-o",
                outExe,
              ],
              {
                cwd: root,
                encoding: "utf8",
                timeout: 120_000,
              }
            )
          : outCompiled
      const outRan = outBuilt.status === 0 ? spawnSync(outExe, { encoding: "utf8" }) : outBuilt
      check(
        "c-import: an out-class count module links with its C source and reads the count C wrote",
        outRan.status === 0 && outRan.stdout === "u8 1 got 3 7 9 0\nu32 2 got 5 20 24 0\n",
        shown(outRan)
      )

      // `-o` naming the header itself is refused before clang runs, and the
      // header is left as it was.
      const self = path.join(cImportDir, "self.h")
      fs.copyFileSync(path.join(fixtures, "basic.h"), self)
      const selfRun = cImport([self, "-o", self])
      check(
        "c-import: -o naming the header itself is refused, and the header is kept",
        selfRun.status === 1 &&
          selfRun.stderr.includes("is the header itself") &&
          fs.readFileSync(self, "utf8") === fs.readFileSync(path.join(fixtures, "basic.h"), "utf8"),
        shown(selfRun)
      )

      // `-o` naming the overrides file is refused before clang runs, and the
      // overrides file is left as it was.
      const ownOverrides = path.join(cImportDir, "own.overrides.json")
      fs.writeFileSync(ownOverrides, '{ "header": "buffers.h" }\n')
      const ownRun = cImport(["buffers.h", "--overrides", ownOverrides, "-o", ownOverrides])
      check(
        "c-import: -o naming the overrides file is refused, and the file is kept",
        ownRun.status === 1 &&
          ownRun.stderr.includes("is the overrides file") &&
          fs.readFileSync(ownOverrides, "utf8") === '{ "header": "buffers.h" }\n',
        shown(ownRun)
      )

      // The D3 refusal reads the data model through CRLF line ends: an LP64
      // module checked out with CRLF builds natively, and an ILP32 one is still
      // refused.
      const modelDir = path.join(cImportDir, "model")
      fs.mkdirSync(modelDir, { recursive: true })
      const modelMain = path.join(modelDir, "main.ts")
      fs.writeFileSync(
        modelMain,
        'import { LIMIT } from "./limits"\n\nexport const main = (): i32 => {\n  return LIMIT\n};\n'
      )
      const modelModule = (model) =>
        "// Generated by nish c-import from limits.h. Do not edit; regenerate it.\r\n" +
        `// Target: x\r\n// Data model: ${model}\r\n\r\nexport const LIMIT: i32 = 7\r\n`
      fs.writeFileSync(path.join(modelDir, "limits.ts"), modelModule("LP64"))
      const crlfRun = spawnNish([modelMain], { cwd: modelDir, encoding: "utf8" })
      fs.writeFileSync(path.join(modelDir, "limits.ts"), modelModule("ILP32"))
      const ilpRun = spawnNish([modelMain], { cwd: modelDir, encoding: "utf8" })
      check(
        "c-import: the data model is read through CRLF line ends",
        crlfRun.status === 0 &&
          ilpRun.status !== 0 &&
          ilpRun.stderr.includes("written by nish c-import for ILP32, and this build is LP64"),
        `${shown(crlfRun)}\n${shown(ilpRun)}`
      )

      // A path with a space is one quoted word in the `Regenerate:` line.
      const spaced = path.join(cImportDir, "my lib.h")
      fs.copyFileSync(path.join(fixtures, "lp64.h"), spaced)
      const spacedRun = cImport([spaced, "-o", out])
      const spacedText = spacedRun.status === 0 ? fs.readFileSync(out, "utf8") : ""
      fs.rmSync(out, { force: true })
      check(
        "c-import: a header path with a space is quoted in the Regenerate line",
        spacedText.includes(`// Regenerate: nish c-import '${spaced}' --target `),
        shown(spacedRun)
      )

      // The guide's wc.h example is the golden tests/c-import/wc.ts.expected.
      const guide = fs.readFileSync(path.join(root, "docs", "guide", "using-nish", "c-import.md"), "utf8")
      const wcAt = guide.indexOf("```ts wc.ts\n") + "```ts wc.ts\n".length
      const wcGuide = guide.slice(wcAt, guide.indexOf("```", wcAt))
      const wcHeaderAt = guide.indexOf("```c\n") + "```c\n".length
      check(
        "c-import: the guide's wc.h example is the header and module tests/c-import pins",
        guide.slice(wcHeaderAt, guide.indexOf("```", wcHeaderAt)) ===
          fs.readFileSync(path.join(fixtures, "wc.h"), "utf8") &&
          wcGuide === fs.readFileSync(path.join(fixtures, "wc.ts.expected"), "utf8")
      )
      // Its store.h example, a handle class and a companion, is pinned the same way.
      const guideHolds = (fence, file) =>
        guide.includes(`\n\`\`\`${fence}\n${fs.readFileSync(path.join(fixtures, file), "utf8")}\`\`\`\n`)
      check(
        "c-import: the guide's store.h example is the header, module and companion tests/c-import pins",
        guideHolds("c store.h", "store.h") &&
          guideHolds("json store.overrides.json", "store.overrides.json") &&
          guideHolds("ts store.ts", "store.ts.expected") &&
          guideHolds("c store.c", "store.c.expected")
      )
      // Its main.ts is compiled here, not by the docs section: that compiles each
      // module of a program alone too, and a handle class cannot leave an entry.
      const storeDir = path.join(cImportDir, "store")
      fs.mkdirSync(storeDir, { recursive: true })
      const storeMainAt = guide.indexOf('from "./store"')
      fs.writeFileSync(
        path.join(storeDir, "main.ts"),
        guide.slice(
          guide.lastIndexOf("```ts main.ts\n", storeMainAt) + "```ts main.ts\n".length,
          guide.indexOf("```", storeMainAt)
        )
      )
      fs.copyFileSync(path.join(fixtures, "store.ts.expected"), path.join(storeDir, "store.ts"))
      const storeRun = spawnNish(
        [path.join(storeDir, "main.ts"), "-o", path.join(storeDir, "out") + path.sep],
        {
          encoding: "utf8",
          timeout: 120_000,
        }
      )
      check(
        "c-import: the guide's program over store.h compiles",
        storeMainAt > 0 && storeRun.status === 0,
        shown(storeRun)
      )

      // Every function sqlite3.h declares is either bound or listed as not
      // bound: clang's own AST names them, so a declaration the importer drops
      // without a word fails here.
      const sqliteAst = spawnSync(
        "clang",
        [
          "-Xclang",
          "-ast-dump=json",
          "-fsyntax-only",
          "-x",
          "c",
          "--",
          path.join(root, "runtime", "sqlite", "sqlite3.h"),
        ],
        { encoding: "utf8", maxBuffer: 1 << 30 }
      )
      const declared = new Set()
      if (sqliteAst.status === 0) {
        for (const node of JSON.parse(sqliteAst.stdout).inner ?? []) {
          if (node.kind === "FunctionDecl" && node.isImplicit !== true && typeof node.name === "string") {
            declared.add(node.name)
          }
        }
      }
      const silent = [...declared].filter(
        (name) => !sqliteText.includes(`declare function ${name}(`) && !sqliteText.includes(` *   ${name}: `)
      )
      check(
        `c-import: each of the ${declared.size} functions clang finds in sqlite3.h is bound or listed as not bound`,
        sqliteAst.status === 0 && declared.size > 200 && silent.length === 0,
        `${sqliteAst.stderr.slice(0, 2000)}silent: ${silent.join(", ")}`
      )

      // `-I`, `-D`, `--std`, `--include` and `--max-ast-bytes`. The goldens pin
      // what each one adds; here is what each refuses, and what is lost without
      // it. A value reaches clang as part of one word of its command line, and
      // the module's `Regenerate:` line, so neither can be made to say more.
      const flagDir = path.join(cImportDir, "flags")
      fs.mkdirSync(path.join(flagDir, "inc"), { recursive: true })
      const flagRefusals = [
        [["-D", "8=1"], 2, "c-import: -D 8=1 does not start with a macro name"],
        [["-D", ""], 2, "c-import: -D needs a value"],
        [["-D", 'A="b"'], 2, 'c-import: -D A="b" holds a quote, a backslash'],
        [
          ["-D", "A=\u00e9"],
          2,
          "c-import: -D A=\u00e9 holds a quote, a backslash, a comment delimiter or a byte that is not printable ASCII",
        ],
        [["-D", "A=1\n-include"], 2, "c-import: -D A=1\n-include holds a quote, a backslash"],
        [["--std", "c11 -v"], 2, "c-import: --std c11 -v is not the name of a C or C++ standard"],
        [["--std", ""], 2, "c-import: --std needs a value"],
        // The shape of a standard's name, but none clang knows.
        [["--std", "zzz"], 1, "c-import: clang refused "],
        [["--max-ast-bytes", "0"], 2, "c-import: --max-ast-bytes 0 is not a byte count from 1 to 1073741824"],
        [["--max-ast-bytes", "1073741825"], 2, "c-import: --max-ast-bytes 1073741825 is not a byte count"],
        // 2^64 + 1, which wraps in 64 bits to the 1 that is allowed.
        [
          ["--max-ast-bytes", "18446744073709551617"],
          2,
          "c-import: --max-ast-bytes 18446744073709551617 is not a byte count",
        ],
        [["--max-ast-bytes", "16M"], 2, "c-import: --max-ast-bytes 16M is not a byte count"],
        [["-I", ""], 2, "c-import: -I needs a value"],
        [["--include", ""], 2, "c-import: --include needs a value"],
        // The value left out: the `-o` that follows is the next flag, not the value.
        ...["-I", "-D", "--std", "--include", "--max-ast-bytes", "--target", "--overrides", "-o"].map(
          (flag) => [[flag], 2, `c-import: ${flag} needs a value`]
        ),
        [["-I", "no-such-dir"], 1, "c-import: cannot read no-such-dir"],
        [["--include", "no-such-dir"], 1, "c-import: cannot read no-such-dir"],
        [["-I", "fl*/ags"], 1, "c-import: a path holds a quote, a backslash, a comment delimiter"],
        [["--include", "fl\nags"], 1, "c-import: a path holds a quote, a backslash, a comment delimiter"],
      ]
      for (const [flags, status, message] of flagRefusals) {
        const run = cImport(["lp64.h", ...flags, "-o", out])
        check(
          `c-import: ${JSON.stringify(flags.join(" "))} is refused`,
          run.status === status && run.stderr.startsWith(message) && !fs.existsSync(out),
          shown(run)
        )
      }

      // Without its flag each header is refused, or binds nothing it includes.
      const guardRun = cImport(["guard.h", "-o", out])
      check(
        "c-import: a header that asks for a macro is refused without -D, with clang's own words",
        guardRun.status === 1 &&
          guardRun.stderr.includes("GUARD_WIDTH must be defined before including guard.h") &&
          !fs.existsSync(out),
        shown(guardRun)
      )
      const noDirRun = cImport(["include-dir.h", "-o", out])
      check(
        "c-import: a header whose include is in another directory is refused without -I",
        noDirRun.status === 1 && noDirRun.stderr.includes("include-dir-part.h") && !fs.existsSync(out),
        shown(noDirRun)
      )
      // What a run writes to `out`, or nothing when it fails; `out` is left gone.
      const imported = (...args) => {
        const run = cImport([...args, "-o", out])
        const text = run.status === 0 ? fs.readFileSync(out, "utf8") : ""
        fs.rmSync(out, { force: true })
        return { run, text }
      }
      const { run: umbrellaRun, text: umbrellaText } = imported("umbrella.h")
      check(
        "c-import: an umbrella header binds only its own function without --include",
        umbrellaRun.status === 0 &&
          umbrellaText.match(/declare function \w+/g)?.join() === "declare function umbrella_own",
        shown(umbrellaRun) + umbrellaText
      )
      const { run: allRun, text: allText } = imported(
        ...["include-dir.h", "-I", "flags", "-I", ".", "-D", "ONE", "-D", "TWO=2", "--std", "gnu17"],
        ...["--include", "flags", "--max-ast-bytes", "1000000"]
      )
      check(
        "c-import: the Regenerate line repeats every flag that says how the header is read",
        allText.includes(
          "// Regenerate: nish c-import include-dir.h -I flags -I . -D ONE -D TWO=2 --std gnu17 " +
            "--include flags --max-ast-bytes 1000000 --target "
        ),
        shown(allRun) + allText
      )

      // Every clang run takes the flags, not only the first: a compiler that
      // records its command line sees them in each.
      const ccLog = path.join(flagDir, "cc.log")
      const ccSpy = path.join(flagDir, "cc.sh")
      fs.writeFileSync(ccSpy, `#!/bin/sh\necho "$*" >> '${ccLog}'\nexec clang "$@"\n`, { mode: 0o755 })
      const spyRun = cImport(
        [
          "guard.h",
          "-D",
          "GUARD_WIDTH=8",
          "-I",
          "flags",
          "--std",
          "c11",
          "-o",
          path.join(flagDir, "spied.ts"),
        ],
        { CC: ccSpy }
      )
      const ccRuns = fs.existsSync(ccLog) ? fs.readFileSync(ccLog, "utf8").trim().split("\n") : []
      const wanted = ["-D GUARD_WIDTH=8", `-I ${path.join(fs.realpathSync(fixtures), "flags")}`, "-std=c11"]
      check(
        "c-import: every clang run takes -D, -I and --std",
        spyRun.status === 0 &&
          ccRuns.length >= 3 &&
          ccRuns.every((line) => wanted.every((w) => ` ${line} `.includes(` ${w} `))),
        `${shown(spyRun)}\n${ccRuns.join("\n")}`
      )

      // `-o` may not name a header an `--include` path covers, whether or not
      // clang reads it: by its own path, through a symlink, or by a hard link
      // that is itself under the `--include` path. A hard link kept anywhere
      // else is not refused (CI-10). A module there may be written again.
      const boundInc = path.join(flagDir, "inc", "bound.h")
      fs.writeFileSync(boundInc, "int bound_fn(void);\n")
      const unread = path.join(flagDir, "inc", "unread.h")
      fs.writeFileSync(unread, "int unread_fn(void);\n")
      const outer = path.join(flagDir, "outer.h")
      fs.writeFileSync(outer, '#include "inc/bound.h"\nint outer_fn(void);\n')
      for (const [what, file] of [
        ["a header --include binds", boundInc],
        ["a header --include covers and clang does not read", unread],
      ]) {
        const before = fs.readFileSync(file, "utf8")
        const name = path.basename(file)
        const toFile = path.join(flagDir, `to-${name}`)
        fs.symlinkSync(file, toFile)
        const toDir = path.join(flagDir, `dir-of-${name}`)
        fs.symlinkSync(path.join(flagDir, "inc"), toDir)
        const hardLink = path.join(flagDir, "inc", `hard-${name}`)
        fs.linkSync(file, hardLink)
        const spellings = [
          file,
          path.relative(fixtures, file),
          path.join(flagDir, "inc") + "/../inc/" + name,
          toFile,
          path.join(toDir, name),
          hardLink,
        ]
        const overRuns = spellings.map((given) => {
          const run = cImport([outer, "--include", path.join(flagDir, "inc"), "-o", given])
          const kept = fs.readFileSync(file, "utf8") === before
          fs.writeFileSync(file, before)
          return { given, run, kept }
        })
        const missed = overRuns.filter(
          ({ run, kept }) =>
            run.status !== 1 ||
            !run.stderr.includes(
              "is a file --include covers that c-import did not write, which the module would overwrite"
            ) ||
            !kept
        )
        check(
          `c-import: -o naming ${what} is refused, and the header is left as it was`,
          missed.length === 0,
          missed.map(({ given, run }) => `${given}: ${shown(run)}`).join("\n")
        )
      }
      const beside = path.join(flagDir, "inc", "outer.ts")
      const besideRuns = [1, 2].map(() =>
        cImport([outer, "--include", path.join(flagDir, "inc"), "-o", beside])
      )
      check(
        "c-import: a module in an --include directory is written again",
        besideRuns.every((run) => run.status === 0) &&
          fs.readFileSync(beside, "utf8").includes("declare function bound_fn(): i32\n"),
        besideRuns.map(shown).join("\n")
      )

      // A header is bound by its real path: a link out of the directory brings
      // nothing in.
      const outside = path.join(flagDir, "outside")
      fs.mkdirSync(outside)
      fs.writeFileSync(path.join(outside, "real.h"), "int linked_fn(void);\n")
      fs.symlinkSync(path.join(outside, "real.h"), path.join(flagDir, "inc", "link.h"))
      const linked = path.join(flagDir, "linked.h")
      fs.writeFileSync(linked, '#include "inc/link.h"\n#include "inc/bound.h"\n')
      const { run: linkRun, text: linkText } = imported(linked, "--include", path.join(flagDir, "inc"))
      check(
        "c-import: a symbolic link out of an --include directory does not bring its target in",
        linkRun.status === 0 &&
          linkText.match(/declare function \w+/g)?.join() === "declare function bound_fn",
        shown(linkRun) + linkText
      )
      const { run: onlyFile, text: onlyText } = imported(outer, "--include", boundInc)
      check(
        "c-import: --include takes a header as well as a directory",
        onlyFile.status === 0 &&
          onlyText.match(/declare function \w+/g)?.join() ===
            "declare function bound_fn,declare function outer_fn",
        shown(onlyFile) + onlyText
      )
      const { run: rootRun, text: rootText } = imported(outer, "--include", "/")
      check(
        "c-import: --include / binds every header",
        rootRun.status === 0 && rootText.includes("declare function bound_fn(): i32\n"),
        shown(rootRun) + rootText
      )

      // The cap counts what the module binds: a large header that is only
      // included passes under a cap it would not fit itself. All of clang's
      // answer is held to 16 times the cap, and one declaration to the cap.
      const many = path.join(flagDir, "inc", "many.h")
      fs.writeFileSync(many, Array.from({ length: 400 }, (_, i) => `int many_${i}(int a, int b);\n`).join(""))
      const few = path.join(flagDir, "few.h")
      fs.writeFileSync(few, '#include "inc/many.h"\nint few_fn(void);\n')
      const oneBig = path.join(flagDir, "one-big.h")
      fs.writeFileSync(
        oneBig,
        `int one_big(${Array.from({ length: 400 }, (_, i) => `int a${i}`).join(", ")});\n`
      )
      const inc = path.join(flagDir, "inc")
      const fits = imported(few, "--max-ast-bytes", "100000")
      check(
        "c-import: a large header that is included and not bound does not count against --max-ast-bytes",
        fits.run.status === 0 &&
          fits.text.includes("declare function few_fn(): i32\n") &&
          !fits.text.includes("many_0"),
        shown(fits.run)
      )
      const tooMany = imported(few, "--include", inc, "--max-ast-bytes", "100000")
      check(
        "c-import: the declarations --include binds are held to --max-ast-bytes together",
        tooMany.run.status === 1 &&
          tooMany.run.stderr.includes("wrote more than 100000 bytes for ") &&
          tooMany.run.stderr.includes("--max-ast-bytes raises the limit"),
        shown(tooMany.run)
      )
      const raised = imported(few, "--include", inc, "--max-ast-bytes", "8000000")
      check(
        "c-import: a larger --max-ast-bytes binds them",
        raised.run.status === 0 &&
          raised.text.match(/declare function many_\d+\(a: i32, b: i32\): i32\n/g)?.length === 400,
        shown(raised.run)
      )
      const allTooMuch = imported(few, "--max-ast-bytes", "10000")
      check(
        "c-import: clang's whole answer is held to 16 times --max-ast-bytes",
        allTooMuch.run.status === 1 &&
          allTooMuch.run.stderr.includes("wrote more than 160000 bytes (16 times the limit) for "),
        shown(allTooMuch.run)
      )
      const aroundBig = path.join(flagDir, "around-big.h")
      fs.writeFileSync(aroundBig, '#include "one-big.h"\nint small_fn(void);\n')
      const single = imported(aroundBig, "--max-ast-bytes", "60000")
      check(
        "c-import: one declaration larger than --max-ast-bytes is refused in a header that is not bound",
        single.run.status === 1 && single.run.stderr.includes("wrote more than 60000 bytes for "),
        shown(single.run)
      )

      // The flag moves only what the declarations may take. What else clang
      // writes (its warnings, the preprocessed text, one declaration of the macro
      // probe's AST) and a bound header's own text keep 16 MiB under a smaller
      // one, and the probe's whole AST 16 times that.
      const warns = path.join(flagDir, "warns.h")
      fs.writeFileSync(
        warns,
        `#warning ${"w".repeat(30000)}\n#define WARNED 7\n/** Kept under a small cap. */\nint warned_fn(void);\n`
      )
      const small = imported(warns, "--max-ast-bytes", "10000")
      check(
        "c-import: a small --max-ast-bytes loses no warning, macro or comment",
        small.run.status === 0 &&
          small.text.includes("export const WARNED: i32 = 7\n") &&
          small.text.includes("Kept under a small cap.") &&
          small.text.includes("declare function warned_fn(): i32\n"),
        shown(small.run) + small.text
      )
      // A bound header too large to read back is refused: its declarations
      // would otherwise be bound without their comments.
      fs.writeFileSync(path.join(inc, "long.h"), `/*${" ".repeat(16_777_216)}*/\nint long_fn(void);\n`)
      const aroundLong = path.join(flagDir, "around-long.h")
      fs.writeFileSync(aroundLong, '#include "inc/long.h"\nint short_fn(void);\n')
      const longRefused = imported(aroundLong, "--include", inc)
      check(
        "c-import: a bound header of more than 16 MiB of text is refused, not bound without its comments",
        longRefused.run.status === 1 &&
          longRefused.run.stderr.includes(
            "long.h cannot be read, or takes the bound headers past 16 MiB; --max-ast-bytes raises the limit"
          ),
        shown(longRefused.run)
      )
      const longBound = imported(aroundLong, "--include", inc, "--max-ast-bytes", "33554432")
      check(
        "c-import: a larger --max-ast-bytes reads that header",
        longBound.run.status === 0 && longBound.text.includes("declare function long_fn(): i32\n"),
        shown(longBound.run)
      )

      // Two headers that each fit, and do not together.
      const halves = path.join(flagDir, "halves.h")
      for (const half of ["half-a", "half-b"]) {
        fs.writeFileSync(
          path.join(inc, `${half}.h`),
          `/*${" ".repeat(9_000_000)}*/\nint ${half.replace("-", "_")}(void);\n`
        )
      }
      fs.writeFileSync(halves, '#include "inc/half-a.h"\n#include "inc/half-b.h"\n')
      const both = imported(halves, "--include", inc)
      const oneHalf = imported(halves, "--include", path.join(inc, "half-a.h"))
      check(
        "c-import: the text of the bound headers is held to 16 MiB together",
        both.run.status === 1 &&
          both.run.stderr.includes("half-b.h cannot be read, or takes the bound headers past 16 MiB;") &&
          oneHalf.run.status === 0 &&
          oneHalf.text.includes("declare function half_a(): i32\n"),
        shown(both.run) + shown(oneHalf.run)
      )
      // System headers' declarations before, between and after the bound ones,
      // and a string literal whose value would end the declaration if it were
      // read as JSON's own punctuation.
      const mixed = path.join(inc, "mixed.h")
      fs.writeFileSync(
        mixed,
        '#include <stdint.h>\nint before_fn(uint32_t a);\nstatic const char *const mixed_text = "}]}]}]}]}]}]}]}]}]}]\\\\\\"";\n' +
          "#include <stdlib.h>\nint after_fn(uint32_t a);\n#include <string.h>\n"
      )
      const mixedRun = imported(mixed)
      check(
        "c-import: declarations beside skipped system ones, and a brace, a bracket and a backslash in a string, are all read",
        mixedRun.run.status === 0 &&
          mixedRun.text.match(/declare function \w+\(.*/g)?.join() ===
            "declare function before_fn(a: u32): i32,declare function after_fn(a: u32): i32",
        shown(mixedRun.run) + mixedRun.text
      )

      // The dump is read a declaration at a time, so one that is not the shape
      // clang writes is refused where it stops being that shape, never read as
      // a header with fewer declarations. A compiler that answers the AST run
      // with the text given stands in for a broken clang.
      const fakeCc = path.join(flagDir, "fake.sh")
      const fakeDump = path.join(flagDir, "fake.json")
      fs.writeFileSync(
        fakeCc,
        `#!/bin/sh\ncase "$*" in *ast-dump*) exec cat '${fakeDump}';; esac\nexec clang "$@"\n`,
        { mode: 0o755 }
      )
      const plain = path.join(flagDir, "plain.h")
      fs.writeFileSync(plain, "")
      const dumpRun = (text, ...flags) => {
        fs.writeFileSync(fakeDump, text)
        const run = cImport([plain, ...flags, "-o", out], { CC: fakeCc })
        const wrote = fs.existsSync(out)
        fs.rmSync(out, { force: true })
        return { run, wrote }
      }
      const badDumps = [
        "",
        "[[]}",
        '{"kind":"TranslationUnitDecl"}',
        '{"inner":[1}]}',
        '{"inner":[{};{}]}',
        '{"inner":[{"a":1',
        '{"inner":[{"a":"\\',
        '{"inner":[{"a":}]}',
        '{"inner":[]',
        '{"inner":[]} {}',
      ]
      for (const text of badDumps) {
        const { run, wrote } = dumpRun(text)
        check(
          `c-import: an AST dump of ${JSON.stringify(text)} is refused`,
          run.status === 1 && run.stderr.startsWith("c-import: cannot read clang's AST of ") && !wrote,
          shown(run)
        )
      }
      // The limit holds between a backslash and the byte it escapes: this dump
      // ends one byte past the seven allowed, so its size is what is refused.
      const escapeDump = dumpRun('{"inner":[{"a":"\\n', "--max-ast-bytes", "7")
      check(
        "c-import: an escape in the AST dump does not carry a declaration past --max-ast-bytes",
        escapeDump.run.status === 1 &&
          escapeDump.run.stderr.includes("wrote more than 7 bytes") &&
          !escapeDump.wrote,
        shown(escapeDump.run)
      )
      const quotedDump = dumpRun('{ "a": "\\"[", "b": {"inner": []}, "inner": [ {"a": "\\"}]"} , {} ] }\n')
      check(
        "c-import: a bracket or a quote inside a string of the AST dump does not end a declaration",
        quotedDump.run.status === 0 && quotedDump.wrote,
        shown(quotedDump.run)
      )

      // The macro probe's AST has limits of its own: 16 MiB a declaration and 16
      // times that in all, or more when the flag is more. This compiler answers
      // the header's runs with clang and the probe's dump with a command.
      const probeHeader = path.join(flagDir, "probed.h")
      fs.writeFileSync(probeHeader, "#define PROBED 7\n")
      const probeCc = path.join(flagDir, "fake-probe.sh")
      const probeRun = (answer) => {
        fs.writeFileSync(
          probeCc,
          `#!/bin/sh\ncase "$*" in *ast-dump*probe.c) ${answer}; exit;; esac\nexec clang "$@"\n`,
          { mode: 0o755 }
        )
        const run = cImport([probeHeader, "--max-ast-bytes", "10000", "-o", out], { CC: probeCc })
        const text = fs.existsSync(out) ? fs.readFileSync(out, "utf8") : ""
        fs.rmSync(out, { force: true })
        return { run, text }
      }
      const spaces = "head -c 17000000 /dev/zero | tr '\\0' ' '"
      const wideProbe = probeRun(`${spaces}; clang "$@"`)
      check(
        "c-import: a macro probe's AST of more than 16 MiB is read when no declaration of it is",
        wideProbe.run.status === 0 && wideProbe.text.includes("export const PROBED: i32 = 7\n"),
        shown(wideProbe.run) + wideProbe.text
      )
      // One byte past 256 MiB, nearly all of it a hole the file never stores.
      const hugeProbe = probeRun("dd if=/dev/zero bs=1 count=1 seek=268435456 2>/dev/null")
      check(
        "c-import: a macro probe's AST is held to 256 MiB under a small --max-ast-bytes",
        hugeProbe.run.status === 1 &&
          hugeProbe.run.stderr.includes("wrote more than 256 MiB (16 times the limit) for ") &&
          hugeProbe.text === "",
        shown(hugeProbe.run)
      )
      const bigProbe = probeRun(`printf '{"inner":[{"a":1'; ${spaces}; printf '}]}'`)
      check(
        "c-import: one declaration of a macro probe's AST is held to 16 MiB under a small --max-ast-bytes",
        bigProbe.run.status === 1 &&
          bigProbe.run.stderr.includes("wrote more than 16 MiB for ") &&
          bigProbe.text === "",
        shown(bigProbe.run)
      )
    }
  }

  // ---- WP72 S5: `nish proto` writes message classes from a .proto file --------
  // `tests/proto/goldens.js` holds each `.proto` there to its module and each
  // `tests/proto/refused/*.proto` to the one line it is refused with (exit 1,
  // nothing written); here it runs against the compiler under test. Each golden
  // module, and the module written from the interop job's benchmark.proto,
  // compiles under the default panic rule, the link test's checked-in
  // classes are current, and the command line is held to its exit statuses: 0
  // written or current, 1 refused or stale, 2 usage. These spawn `NISH` itself,
  // not `spawnNish`: `proto` is no compile, and `-o out.ts` would otherwise get
  // `--allow-panics`. The classes' round trip against Python's protobuf is
  // `tests/link/net_proto_classes`.
  if (!only || "proto".includes(only)) {
    const protoDir = path.join(buildDir, "proto")
    fs.rmSync(protoDir, { recursive: true, force: true })
    fs.mkdirSync(protoDir, { recursive: true })
    const fixtures = path.join(root, "tests", "proto")
    // strict: `nish proto` is no compile, and `--allow-panics` would be read as its argument
    const proto = (args, cwd) =>
      spawnSync(NISH, ["proto", ...args], { cwd: cwd ?? protoDir, encoding: "utf8", timeout: 60_000 })
    const goldens = spawnSync(process.execPath, [path.join(fixtures, "goldens.js"), "--nish", NISH], {
      encoding: "utf8",
      timeout: 300_000,
    })
    check(
      "proto: every tests/proto file writes its golden module, and every refused one its line",
      goldens.status === 0,
      shown(goldens)
    )

    // A generated module is a library a deny-panics program may import: it
    // compiles with no `--allow-panics`.
    for (const golden of fs.readdirSync(fixtures).filter((f) => f.endsWith(".ts.expected"))) {
      const name = golden.slice(0, -".ts.expected".length)
      const module = path.join(protoDir, `${name}.ts`)
      fs.copyFileSync(path.join(fixtures, golden), module)
      const out = path.join(protoDir, `${name}-ll`)
      fs.mkdirSync(out, { recursive: true })
      // strict: the check is that a generated module compiles under the default panic rule
      const run = spawnSync(NISH, [module, "-o", `${out}${path.sep}`], { encoding: "utf8", timeout: 120_000 })
      check(`proto: the ${name} module compiles under the default panic rule`, run.status === 0, shown(run))
    }

    const classes = proto(
      ["classes.proto", "-o", "classes.ts", "--check"],
      path.join(root, "tests", "link", "net_proto_classes")
    )
    check(
      "proto: tests/link/net_proto_classes/classes.ts is what nish proto writes (--check exits 0)",
      classes.status === 0 && classes.stderr === "",
      shown(classes)
    )
    // tests/link/net_proto_getsum serves GetSum from classes generated from the
    // interop job's own benchmark.proto; this holds them to that file.
    const getsum = proto(
      ["../../interop/grpc/benchmark.proto", "-o", "benchmark.ts", "--check"],
      path.join(root, "tests", "link", "net_proto_getsum")
    )
    check(
      "proto: tests/link/net_proto_getsum/benchmark.ts is what nish proto writes from tests/interop/grpc/benchmark.proto (--check exits 0)",
      getsum.status === 0 && getsum.stderr === "",
      shown(getsum)
    )
    // ...and what the generator writes from that benchmark.proto compiles
    // under the default panic rule, like the tests/proto goldens: the link
    // case builds its copy with `--allow-panics`, so nothing else would fail
    // if the generated GetSum, SumAll, Count and Echo classes came to need it.
    const benchProto = path.join(root, "tests", "interop", "grpc", "benchmark.proto")
    const bench = proto([path.relative(protoDir, benchProto), "-o", "benchmark.ts"])
    const benchOut = path.join(protoDir, "benchmark-ll")
    fs.mkdirSync(benchOut, { recursive: true })
    const benchArgs = [path.join(protoDir, "benchmark.ts"), "-o", `${benchOut}${path.sep}`]
    // strict: the check is that the generated module compiles under the default panic rule
    const benchRun =
      bench.status === 0 ? spawnSync(NISH, benchArgs, { encoding: "utf8", timeout: 120_000 }) : bench
    check(
      "proto: the module nish proto writes from tests/interop/grpc/benchmark.proto compiles under the default panic rule",
      benchRun.status === 0,
      shown(benchRun)
    )

    // Determinism: the same command writes the same bytes, and a different `-o`
    // path moves only line 2, the Regenerate line that names it.
    fs.copyFileSync(path.join(fixtures, "streams.proto"), path.join(protoDir, "det.proto"))
    const det = (out) => {
      const run = proto(["det.proto", "-o", out])
      const file = path.join(protoDir, out)
      return { run, text: run.status === 0 && fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null }
    }
    const first = det("det.ts")
    const second = det("det.ts")
    check(
      "proto: the same nish proto command run twice writes byte-identical files",
      first.text !== null && first.text === second.text,
      shown(second.run)
    )
    const moved = det("det-moved.ts")
    const lines = (t) => (t ?? "").split("\n")
    const a = lines(first.text)
    const b = lines(moved.text)
    check(
      "proto: the same .proto written with a different -o path differs in line 2 only",
      first.text !== null &&
        moved.text !== null &&
        a.length === b.length &&
        a.every((line, i) => (i === 1 ? line !== b[i] : line === b[i])) &&
        b[1] === "// Regenerate: nish proto det.proto -o det-moved.ts",
      shown(moved.run)
    )

    const input = path.join(protoDir, "in.proto")
    const text = 'syntax = "proto3";\nmessage A {\n  int32 a = 1;\n}\n'
    fs.writeFileSync(input, text)
    const write = proto(["in.proto", "-o", "out.ts"])
    const outFile = path.join(protoDir, "out.ts")
    const written = fs.existsSync(outFile) ? fs.readFileSync(outFile, "utf8") : ""
    check(
      "proto: a file is written, exit 0, and its Regenerate line is the command that wrote it",
      write.status === 0 && written.includes("\n// Regenerate: nish proto in.proto -o out.ts\n"),
      shown(write)
    )
    const current = proto(["in.proto", "-o", "out.ts", "--check"])
    check("proto: --check on the module it would write exits 0", current.status === 0, shown(current))
    fs.writeFileSync(input, text.replace("int32 a = 1", "int64 a = 1"))
    const stale = proto(["in.proto", "-o", "out.ts", "--check"])
    check(
      "proto: --check on a module the .proto has moved past exits 1, says so and leaves it alone",
      stale.status === 1 &&
        stale.stderr === "proto: out.ts is stale; regenerate it\n" &&
        fs.readFileSync(outFile, "utf8") === written,
      shown(stale)
    )
    const missing = proto(["in.proto", "-o", "missing.ts", "--check"])
    check(
      "proto: --check on a module that is not there exits 1 and writes nothing",
      missing.status === 1 && !fs.existsSync(path.join(protoDir, "missing.ts")),
      shown(missing)
    )
    fs.writeFileSync(input, "message A {}\n")
    const refused = proto(["in.proto", "-o", "out.ts"])
    check(
      "proto: a refused file exits 1 and leaves the module already on disk as it was",
      refused.status === 1 &&
        refused.stderr.startsWith("proto: in.proto:1: refused:") &&
        fs.readFileSync(outFile, "utf8") === written,
      shown(refused)
    )

    const help = proto(["--help"])
    check(
      "proto: --help prints the usage on stdout and exits 0",
      help.status === 0 && help.stdout.startsWith("usage: nish proto <file.proto> -o <out.ts> [--check]\n"),
      shown(help)
    )
    fs.writeFileSync(input, text)
    const usage = [
      [[], "no .proto file given"],
      [["in.proto"], "no output file given (-o)"],
      [["in.proto", "-o"], "-o needs a value"],
      [["in.proto", "-o", "--check"], "-o needs a value"],
      [["in.proto", "-o", "a.ts", "-o", "b.ts"], "one -o at most"],
      [["in.proto", "--bogus", "-o", "new.ts"], "unknown flag --bogus"],
      [["in.proto", "other.proto", "-o", "new.ts"], "one .proto file at most"],
      [["missing.proto", "-o", "new.ts"], "cannot read missing.proto"],
      [["in.proto", "-o", "in.proto"], "-o in.proto is the .proto itself, which the module would overwrite"],
      [
        ["in.proto", "-o", "new'.ts"],
        "a path holds a quote, a backslash, a comment delimiter or a byte that is not printable ASCII",
      ],
    ]
    for (const [args, message] of usage) {
      const run = proto(args)
      check(
        `proto: \`${args.join(" ")}\` exits 2 with "${message}" and writes nothing`,
        run.status === 2 &&
          run.stderr === `proto: ${message}\nusage: nish proto <file.proto> -o <out.ts> [--check]\n` &&
          !fs.existsSync(path.join(protoDir, "new.ts")) &&
          !fs.existsSync(path.join(protoDir, "new'.ts")) &&
          fs.readFileSync(input, "utf8") === text,
        shown(run)
      )
    }
  }

  // ---- WP62 S2: `nish schema` writes typed JSON classes from a JSON Schema -----
  // `tests/schema/goldens.js` holds each schema there to its module (and its
  // warnings) and each `tests/schema/refused/*.json` to the line it is refused
  // with, the keyword's JSON Pointer first (exit 1, nothing written); here it
  // runs against the compiler under test. Each golden module compiles under the
  // default panic rule, the link test's checked-in classes are current, and the
  // command line is held to its exit statuses: 0 written or current, 1 refused
  // or stale, 2 usage. `tests/schema-corpus` decodes instances of each
  // validation keyword and compares each module with the one its own schema
  // (`--emit-schema`) generates, and `tests/json-schema-suite/drive.js` the
  // upstream suite's. These spawn `NISH` itself, not `spawnNish`: `schema` is
  // no compile, and `-o out.ts` would otherwise get `--allow-panics`. The
  // classes' decode is `tests/link/schema_decode`.
  if (!only || "schema".includes(only)) {
    const schemaDir = path.join(buildDir, "schema")
    fs.rmSync(schemaDir, { recursive: true, force: true })
    fs.mkdirSync(schemaDir, { recursive: true })
    const fixtures = path.join(root, "tests", "schema")
    const usageLine =
      "usage: nish schema <schema.json> -o <out.ts> [--check] [flags]\n" +
      "       nish schema --emit-schema <module.ts> -o <schema.json> [--check]\n"
    const schema = (args, cwd) =>
      // strict: `nish schema` is no compile, and `--allow-panics` would be read as its argument
      spawnSync(NISH, ["schema", ...args], { cwd: cwd ?? schemaDir, encoding: "utf8", timeout: 60_000 })
    const goldens = spawnSync(process.execPath, [path.join(fixtures, "goldens.js"), "--nish", NISH], {
      encoding: "utf8",
      timeout: 300_000,
    })
    check(
      "schema: every tests/schema file writes its golden module and comes back from the schema of it, and every refused one its pointer",
      goldens.status === 0,
      shown(goldens)
    )

    // The generated checks against documents: one compiled program per harness.
    for (const [label, script] of [
      [
        "schema: each tests/schema-corpus family and document decodes its valid instances and refuses the others at their pinned offsets, and so do the classes of its reverse schema",
        path.join(root, "tests", "schema-corpus", "corpus.js"),
      ],
      [
        "schema: the JSON Schema Test Suite's typed groups agree with upstream, and left-out.txt lists the rest",
        path.join(root, "tests", "json-schema-suite", "drive.js"),
      ],
      [
        "schema: each command and program of the guide page, run in an empty directory, gives what the page shows",
        path.join(root, "tests", "schema", "guide.js"),
      ],
    ]) {
      const run = spawnSync(process.execPath, [script, "--nish", NISH], {
        encoding: "utf8",
        timeout: 300_000,
      })
      check(label, run.status === 0, shown(run))
    }

    // A class name is program-wide, so a schema may not take the name of a class
    // the generated module or its decoding program brings in. The names are read
    // from the imports of what a constrained class reaches, so a class added
    // there fails here until the generator refuses it.
    const stdJson = new Set()
    const reach = (module) => {
      if (stdJson.has(module)) {
        return
      }
      stdJson.add(module)
      const text = fs.readFileSync(path.join(root, "std", `${module}.ts`), "utf8")
      for (const found of text.matchAll(/from "(?:nish\/|\.\/)([\w/-]+?)(?:\.js|\.ts)?"/g)) {
        reach(found[1])
      }
    }
    reach("json-constraints")
    const stdClasses = [...stdJson].flatMap((module) =>
      [
        ...fs
          .readFileSync(path.join(root, "std", `${module}.ts`), "utf8")
          .matchAll(/^(?:export )?(?:abstract )?class (\w+)/gm),
      ].map((found) => found[1])
    )
    const untaken = stdClasses.filter((name) => {
      fs.writeFileSync(path.join(schemaDir, "taken.json"), JSON.stringify({ title: name, type: "object" }))
      const run = schema(["taken.json", "-o", "taken.ts"])
      return (
        run.status !== 1 || !run.stderr.includes(`class \`${name}\` is a name a decoding program already has`)
      )
    })
    check(
      `schema: a class named like one of the ${stdClasses.length} a decoding program brings in is refused`,
      stdClasses.includes("JsonDecoder") && stdClasses.includes("Regex") && untaken.length === 0,
      `not refused: ${untaken.join(", ")}`
    )

    // The design note's §4 keyword table, pinned by what `nish schema` does with
    // each keyword on a nested schema: a `read` keyword sits in a schema it is
    // valid in, and the module is written; a `checked` one writes the text given
    // here into the class's constraints; every other keyword is refused at its
    // pointer with its row's reason. The table is written out here, not read
    // from the note, so moving a keyword between src/tools/schema's lists fails
    // this check.
    // Keywords no name in this suite is spelled like.
    const REF = "$ref"
    const DEFS = "$defs"
    const ID = "$id"
    const COMMENT = "$comment"
    const string = { type: "string" }
    const list = { type: "array", items: string }
    const record = { type: "object", additionalProperties: string }
    const tagged = {
      oneOf: [{ [REF]: "#/$defs/Cat" }, { [REF]: "#/$defs/Dog" }],
      discriminator: { propertyName: "kind" },
    }
    const keywordTable = {
      read: {
        type: string,
        "x-nish": { type: "string", "x-nish": { name: "b" } },
        properties: { type: "object", properties: { b: string } },
        required: { type: "object", properties: { b: string }, required: ["b"] },
        additionalProperties: record,
        items: list,
        title: { ...string, title: "T" },
        description: { ...string, description: "d" },
        examples: { ...string, examples: ["x"] },
        example: { ...string, example: "x" },
        deprecated: { ...string, deprecated: true },
        readOnly: { ...string, readOnly: true },
        writeOnly: { ...string, writeOnly: true },
        default: { ...string, default: "x" },
        [COMMENT]: { ...string, [COMMENT]: "c" },
        externalDocs: { ...string, externalDocs: { url: "https://example.com" } },
        xml: { ...string, xml: { name: "x" } },
        contentEncoding: { ...string, contentEncoding: "base64" },
        contentMediaType: { ...string, contentMediaType: "text/plain" },
        "x-vendor": { ...string, "x-vendor": true },
        [REF]: { [REF]: "#/$defs/Cat" },
        oneOf: { oneOf: [string, { type: "null" }] },
        anyOf: { anyOf: [string, { type: "null" }] },
        allOf: {
          allOf: [
            { type: "object", properties: { b: string } },
            { type: "object", properties: { c: string } },
          ],
        },
        discriminator: tagged,
        nullable: { ...string, nullable: true },
      },
      checked: {
        minLength: [{ ...string, minLength: 2, default: "xx" }, "minLength: 2"],
        maxLength: [{ ...string, maxLength: 2 }, "maxLength: 2"],
        pattern: [{ ...string, pattern: "^x*$" }, 'pattern: "^x*$"'],
        format: [{ ...string, format: "date", default: "2024-01-31" }, 'format: "date"'],
        minimum: [{ type: "integer", minimum: -2 }, "minimum: -2"],
        maximum: [{ type: "integer", maximum: 2 }, "maximum: 2"],
        exclusiveMinimum: [{ type: "number", exclusiveMinimum: -2 }, "exclusiveMinimum: -2"],
        exclusiveMaximum: [{ type: "number", exclusiveMaximum: 2 }, "exclusiveMaximum: 2"],
        multipleOf: [{ type: "integer", multipleOf: 3 }, "multipleOf: 3"],
        minItems: [{ ...list, minItems: 1 }, "minItems: 1"],
        maxItems: [{ ...list, maxItems: 1 }, "maxItems: 1"],
        uniqueItems: [{ ...list, uniqueItems: true }, "uniqueItems: true"],
        enum: [{ type: "integer", enum: [1, 2] }, "enum: [1, 2]"],
        const: [{ type: "integer", const: 1 }, "enum: [1]"],
        minProperties: [{ ...record, minProperties: 1 }, "minProperties: 1"],
        maxProperties: [{ ...record, maxProperties: 1 }, "maxProperties: 1"],
      },
      root: ["$schema", "$id", "$defs", "definitions"],
      ref: ["$dynamicRef", "$dynamicAnchor", "$anchor", "$recursiveRef", "$recursiveAnchor", "$vocabulary"],
      noForm: [
        "not",
        "if",
        "then",
        "else",
        "propertyNames",
        "patternProperties",
        "dependentRequired",
        "dependentSchemas",
        "dependencies",
        "unevaluatedProperties",
        "unevaluatedItems",
        "prefixItems",
        "additionalItems",
        "contains",
        "contentSchema",
        "minContains",
        "maxContains",
      ],
      unknown: ["flavour"],
    }
    const keywordReasons = (key) => ({
      root: `\`${key}\` is read only at the root`,
      ref: `\`${key}\` is not read; nish schema follows only a \`$ref\` within the one document`,
      noForm: `\`${key}\` has no typed-JSON form`,
      unknown: `unknown keyword \`${key}\`; --allow-unknown ${key} keeps it as a JSDoc tag`,
    })
    const keywordMisses = []
    const branch = (kind) => ({
      type: "object",
      properties: { kind: { type: "string", const: kind } },
      required: ["kind"],
    })
    const keywordRun = (nested) => {
      fs.rmSync(path.join(schemaDir, "keyword.ts"), { force: true })
      fs.writeFileSync(
        path.join(schemaDir, "keyword.json"),
        JSON.stringify({
          type: "object",
          properties: { a: nested },
          required: ["a"],
          [DEFS]: Object.fromEntries([
            ["Cat", branch("cat")],
            ["Dog", branch("dog")],
          ]),
        })
      )
      return schema(["keyword.json", "-o", "keyword.ts"])
    }
    for (const [row, keys] of Object.entries(keywordTable)) {
      for (const key of Array.isArray(keys) ? keys : Object.keys(keys)) {
        let nested = { type: "string", [key]: true }
        if (row === "read") {
          nested = keys[key]
        } else if (row === "checked") {
          nested = keys[key][0]
        }
        const run = keywordRun(nested)
        const said = run.stderr ?? ""
        let ok = false
        if (row === "read") {
          ok = run.status === 0 && said === "" && key in nested
        } else if (row === "checked") {
          ok =
            run.status === 0 &&
            fs
              .readFileSync(path.join(schemaDir, "keyword.ts"), "utf8")
              .includes(`constraints: {\n      a: { ${keys[key][1]} },\n`)
        } else {
          ok = run.status === 1 && said.includes(`#/properties/a/${key}: ${keywordReasons(key)[row]}`)
        }
        if (!ok) {
          keywordMisses.push(`${row} ${key}: exit ${run.status}: ${said.trim()}`)
        }
      }
    }
    check(
      "schema: each keyword of the design note's table is read, written as a constraint, or refused with its row's reason",
      keywordMisses.length === 0,
      keywordMisses.join("\n")
    )

    // A generated module is a library a deny-panics program may import: it
    // compiles with no `--allow-panics`.
    for (const golden of fs.readdirSync(fixtures).filter((f) => f.endsWith(".ts.expected"))) {
      const name = golden.slice(0, -".ts.expected".length)
      const module = path.join(schemaDir, `${name}.ts`)
      fs.copyFileSync(path.join(fixtures, golden), module)
      const out = path.join(schemaDir, `${name}-ll`)
      fs.mkdirSync(out, { recursive: true })
      // strict: the check is that a generated module compiles under the default panic rule
      const run = spawnSync(NISH, [module, "-o", `${out}${path.sep}`], { encoding: "utf8", timeout: 120_000 })
      check(`schema: the ${name} module compiles under the default panic rule`, run.status === 0, shown(run))
    }

    // schema_field_type is the negative beside schema_decode: the same module
    // refuses a string in its `u32` field.
    // schema_refs decodes the module refs.json writes: a recursive tree, a map,
    // nullables and one `$ref` named twice. schema_unions decodes the tagged
    // unions unions.json writes. schema_discriminator decodes the OpenAPI
    // discriminator discriminator.json writes and the flat class all-of.json
    // writes. schema_coerce repairs what the classes `--coerce` writes from
    // coerce.json read. schema_presence reads the flags `--presence` writes from
    // presence.json.
    const beside = (file) =>
      fs.existsSync(path.join(fixtures, file)) ? fs.readFileSync(path.join(fixtures, file), "utf8") : ""
    for (const [linkCase, input, module] of [
      ["schema_decode", "basic", "user"],
      ["schema_field_type", "basic", "user"],
      ["schema_refs", "refs", "order"],
      ["schema_unions", "unions", "zoo"],
      ["schema_discriminator", "discriminator", "pets"],
      ["schema_discriminator", "all-of", "doc"],
      ["schema_coerce", "coerce", "order"],
      ["schema_presence", "presence", "user"],
    ]) {
      const flags = beside(`${input}.args`).split(/\s+/).filter(Boolean)
      const linked = schema(
        [`../../schema/${input}.json`, "-o", `${module}.ts`, "--check", ...flags],
        path.join(root, "tests", "link", linkCase)
      )
      // The warnings are the fixture's own, which name the schema as it was given.
      const warned = beside(`${input}.warn`)
      check(
        `schema: tests/link/${linkCase}/${module}.ts is what nish schema writes from tests/schema/${input}.json (--check exits 0)`,
        linked.status === 0 &&
          linked.stderr.replaceAll(`../../schema/${input}.json`, `${input}.json`) === warned,
        shown(linked)
      )
    }

    // Determinism: the same command writes the same bytes, and the header
    // names the schema by its file name alone, not the path it was given by.
    fs.copyFileSync(path.join(fixtures, "basic.json"), path.join(schemaDir, "det.json"))
    const det = (source, out) => {
      const run = schema([source, "-o", out])
      const file = path.join(schemaDir, out)
      return { run, text: run.status === 0 && fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null }
    }
    const first = det("det.json", "det.ts")
    const second = det("det.json", "det.ts")
    check(
      "schema: the same nish schema command run twice writes byte-identical files",
      first.text !== null && first.text === second.text,
      shown(second.run)
    )
    const absolute = det(path.join(schemaDir, "det.json"), "det-abs.ts")
    check(
      "schema: the schema named by an absolute path writes the same module, headed with its file name",
      first.text !== null &&
        absolute.text === first.text &&
        first.text.startsWith("// Generated by nish schema from det.json; do not edit.\n"),
      shown(absolute.run)
    )

    const input = path.join(schemaDir, "in.json")
    const text = '{"type":"object","properties":{"a":{"type":"integer","minimum":0}}}\n'
    fs.writeFileSync(input, text)
    const write = schema(["in.json", "-o", "out.ts"])
    const outFile = path.join(schemaDir, "out.ts")
    const written = fs.existsSync(outFile) ? fs.readFileSync(outFile, "utf8") : ""
    check(
      "schema: a module is written, exit 0, with its schema's sha256 and a Flags line of (none)",
      write.status === 0 &&
        written.includes(`\n// Schema sha256: ${crypto.createHash("sha256").update(text).digest("hex")}\n`) &&
        written.includes("\n// Flags: (none)\n") &&
        written.includes("  a: u64 = 0;\n"),
      shown(write)
    )
    const current = schema(["in.json", "-o", "out.ts", "--check"])
    check("schema: --check on the module it would write exits 0", current.status === 0, shown(current))
    const flagged = schema(["in.json", "-o", "out.ts", "--check", "--camel"])
    check(
      "schema: --check with a flag the module was not written with exits 1 (the Flags line moves)",
      flagged.status === 1 && flagged.stderr === "schema: out.ts is stale; regenerate it\n",
      shown(flagged)
    )
    fs.writeFileSync(input, text.replace('"minimum":0', '"minimum":0,"description":"moved"'))
    const stale = schema(["in.json", "-o", "out.ts", "--check"])
    check(
      "schema: --check on a module the schema has moved past exits 1, says so and leaves it alone",
      stale.status === 1 &&
        stale.stderr === "schema: out.ts is stale; regenerate it\n" &&
        fs.readFileSync(outFile, "utf8") === written,
      shown(stale)
    )
    const missing = schema(["in.json", "-o", "missing.ts", "--check"])
    check(
      "schema: --check on a module that is not there exits 1 and writes nothing",
      missing.status === 1 && !fs.existsSync(path.join(schemaDir, "missing.ts")),
      shown(missing)
    )
    const unwritable = schema(["in.json", "-o", path.join("no-such-dir", "out.ts")])
    check(
      "schema: a module it cannot write exits 1 and says where",
      unwritable.status === 1 &&
        unwritable.stderr.includes(`cannot write ${path.join("no-such-dir", "out.ts")}`),
      shown(unwritable)
    )
    fs.writeFileSync(input, '{"type":"object","properties":{"a":{"type":"string","default":1}}}')
    const warnedWrite = schema(["in.json", "-o", "warned.ts"])
    const warnedCheck = schema(["in.json", "-o", "warned.ts", "--check"])
    check(
      "schema: --check on a current module whose schema warns exits 0 and still prints the warning",
      warnedWrite.status === 0 &&
        warnedCheck.status === 0 &&
        warnedCheck.stderr ===
          'schema: in.json: warning: #/properties/a/default: a `string` field cannot hold 1; it starts at ""\n',
      shown(warnedCheck)
    )
    fs.writeFileSync(input, '{"type":"object","properties":{"a":{"type":"integer","minLength":1}}}')
    const refused = schema(["in.json", "-o", "out.ts"])
    check(
      "schema: a refused schema exits 1, names the keyword's pointer and leaves the module already on disk as it was",
      refused.status === 1 &&
        refused.stderr.startsWith("schema: in.json: #/properties/a/minLength: ") &&
        fs.readFileSync(outFile, "utf8") === written,
      shown(refused)
    )
    fs.writeFileSync(input, '{"type":"object",')
    const broken = schema(["in.json", "-o", "out.ts"])
    check(
      "schema: a file that is not JSON exits 1, names the byte and leaves the module alone",
      broken.status === 1 &&
        /^schema: in\.json: not JSON \(at byte \d+\)\n$/.test(broken.stderr) &&
        fs.readFileSync(outFile, "utf8") === written,
      shown(broken)
    )
    // A `$id`, `$comment` or flag value holding a line break stays inside its comment.
    fs.writeFileSync(
      input,
      JSON.stringify({
        [ID]: "https://example.com/a\nexport const injected = 1\r//",
        [COMMENT]: "one\rexport const twice = 2\u2028three",
        type: "object",
        properties: {},
      })
    )
    const breaks = schema(["in.json", "-o", "breaks.ts", "--allow-unknown", "x\nexport const third = 3"])
    const breaksText = breaks.status === 0 ? fs.readFileSync(path.join(schemaDir, "breaks.ts"), "utf8") : ""
    check(
      "schema: a line break in $id, $comment or a flag value cannot end the comment it is written into",
      breaks.status === 0 &&
        breaksText.split(/\r\n|\r|\n|\u2028|\u2029/).every((line) => !/^\s*export const/.test(line)),
      shown(breaks)
    )

    // A module and a message are plain text whatever the schema, its file name or
    // a flag holds: a control or bidi formatting character is written as `\uXXXX`.
    // tests/schema/control-characters.json pins the schema's own text.
    const raw = "\u202e\u001b\u009b"
    const escaped = "\\u202e\\u001b\\u009b"
    const named = `named${raw}.json`
    fs.writeFileSync(path.join(schemaDir, named), '{"title":"Named","type":"object","properties":{}}')
    const plain = schema([named, "-o", "plain.ts", "--allow-unknown", `x${raw}`])
    const plainText = plain.status === 0 ? fs.readFileSync(path.join(schemaDir, "plain.ts"), "utf8") : ""
    check(
      "schema: a control character in the file name or a flag value is written as its escape in the module's header",
      plainText.startsWith(`// Generated by nish schema from named${escaped}.json; do not edit.\n`) &&
        plainText.includes(`\n// Flags: --allow-unknown 'x${escaped}'\n`),
      shown(plain)
    )
    fs.writeFileSync(
      input,
      JSON.stringify({
        type: "object",
        properties: { [`a${raw}\n\t\u2028\u2029b`]: { type: "string", minimum: 1 } },
      })
    )
    const plainRefusal = schema(["in.json", "-o", "new.ts"])
    check(
      "schema: a control character, line break or tab in a refused pointer is printed as its escape",
      plainRefusal.status === 1 &&
        plainRefusal.stderr.startsWith(
          `schema: in.json: #/properties/a${escaped}\\u000a\\u0009\\u2028\\u2029b/minimum: `
        ) &&
        plainRefusal.stderr.trimEnd().split("\n").length === 1,
      shown(plainRefusal)
    )

    // `--emit-schema`: the module is the input, the schema the output, and the
    // exit statuses are the forward direction's.
    fs.writeFileSync(input, text)
    const forward = schema(["in.json", "-o", "source.ts"])
    const reverse = schema(["--emit-schema", "source.ts", "-o", "back.json"])
    const back = path.join(schemaDir, "back.json")
    const backText = fs.existsSync(back) ? fs.readFileSync(back, "utf8") : ""
    check(
      "schema: --emit-schema writes the 2020-12 schema of a module, exit 0 and nothing on stderr",
      forward.status === 0 &&
        reverse.status === 0 &&
        reverse.stderr === "" &&
        backText.startsWith('{\n  "$schema": "https://json-schema.org/draft/2020-12/schema",\n') &&
        backText.endsWith("}\n"),
      shown(reverse)
    )
    const reverseCurrent = schema(["--emit-schema", "source.ts", "-o", "back.json", "--check"])
    check(
      "schema: --emit-schema --check on the schema it would write exits 0",
      reverseCurrent.status === 0,
      shown(reverseCurrent)
    )
    fs.writeFileSync(back, "{}\n")
    const reverseStale = schema(["--emit-schema", "source.ts", "-o", "back.json", "--check"])
    check(
      "schema: --emit-schema --check on another schema exits 1, says so and leaves it alone",
      reverseStale.status === 1 &&
        reverseStale.stderr === "schema: back.json is stale; regenerate it\n" &&
        fs.readFileSync(back, "utf8") === "{}\n",
      shown(reverseStale)
    )
    const reverseMissing = schema(["--emit-schema", "source.ts", "-o", "missing.json", "--check"])
    check(
      "schema: --emit-schema --check on a schema that is not there exits 1 and writes nothing",
      reverseMissing.status === 1 && !fs.existsSync(path.join(schemaDir, "missing.json")),
      shown(reverseMissing)
    )
    fs.writeFileSync(path.join(schemaDir, `hand${raw}.ts`), "export class Hand {}\n")
    const reverseRefused = schema(["--emit-schema", `hand${raw}.ts`, "-o", "back.json"])
    check(
      "schema: --emit-schema refuses a module nish schema did not write, its name escaped, and leaves the schema on disk as it was",
      reverseRefused.status === 1 &&
        reverseRefused.stderr.startsWith(`schema: hand${escaped}.ts: line 1: `) &&
        reverseRefused.stderr.trimEnd().split("\n").length === 1 &&
        fs.readFileSync(back, "utf8") === "{}\n",
      shown(reverseRefused)
    )

    // Every value is written once: a copy of the text so far for each one takes
    // gigabytes here. `ulimit -v` is a no-op where the system has none.
    const largeFields = Array.from({ length: 2000 }, (_, i) => [
      `f${i}`,
      { type: "string", default: "x", examples: ["a b"], "x-a": [i] },
    ])
    fs.writeFileSync(
      path.join(schemaDir, "large.json"),
      JSON.stringify({ title: "Large", type: "object", properties: Object.fromEntries(largeFields) })
    )
    const bounded = (args) =>
      spawnSync("sh", ["-c", 'ulimit -v 524288 2>/dev/null; exec "$0" "$@"', NISH, "schema", ...args], {
        cwd: schemaDir,
        encoding: "utf8",
        timeout: 60_000,
      })
    const largeForward = bounded(["large.json", "-o", "large.ts"])
    const largeReverse = bounded(["--emit-schema", "large.ts", "-o", "large-back.json"])
    check(
      "schema: a class of 2,000 fields goes to its module and back in 512 MB",
      largeForward.status === 0 && largeReverse.status === 0,
      `${shown(largeForward)}\n${shown(largeReverse)}`
    )
    const reverseNone = schema(["--emit-schema", "none.ts", "-o", "new.json"])
    check(
      "schema: --emit-schema of a module that is not there exits 1 and writes nothing",
      reverseNone.status === 1 &&
        reverseNone.stderr === "schema: cannot read none.ts\n" &&
        !fs.existsSync(path.join(schemaDir, "new.json")),
      shown(reverseNone)
    )

    // Every message that names a path or an argument: one per call site, for a
    // site that skipped the escaping would print the character.
    const oddName = `n${raw}\n.json`
    const shownOdd = `n${escaped}\\u000a.json`
    const put = (content) => fs.writeFileSync(path.join(schemaDir, oddName), content)
    const escapedMessages = [
      [[`gone${oddName}`, "-o", "new.ts"], `cannot read gone${shownOdd}`],
      [["in.json", "-o", "new.ts", `--x${raw}`], `--x${escaped}`],
      [[oddName, "-o", "new.ts"], `${shownOdd}: not JSON (at byte `, "{"],
      [[oddName, "-o", "new.ts"], `${shownOdd}: #: the root is not an object schema`, "{}"],
      [[oddName, "-o", `gone${raw}/out.ts`], `cannot write gone${escaped}/out.ts`, text],
      [[oddName, "-o", `gone${raw}.ts`, "--check"], `gone${escaped}.ts is stale; regenerate it`, text],
    ]
    const leaked = []
    for (const [args, message, content] of escapedMessages) {
      if (content !== undefined) {
        put(content)
      }
      const ran = schema(args)
      const lines = ran.stderr.replace(usageLine, "").split("\n")
      const kept = lines.length === 2 && lines[0].startsWith("schema: ") && lines[0].includes(message)
      if (ran.status === 0 || !kept) {
        leaked.push(shown(ran))
      }
    }
    check(
      "schema: a control character in a path or an argument is printed as its escape",
      leaked.length === 0,
      leaked.join("\n")
    )

    const help = schema(["--help"])
    check(
      "schema: --help prints the usage on stdout and exits 0",
      help.status === 0 && help.stdout.startsWith(usageLine),
      shown(help)
    )
    fs.writeFileSync(input, text)
    const usage = [
      [[], "no schema file given"],
      [["in.json"], "no output file given (-o)"],
      [["in.json", "-o"], "-o needs a value"],
      [["in.json", "-o", "a.ts", "-o", "b.ts"], "one -o at most"],
      [["in.json", "-o", "new.ts", "--root"], "--root needs a class name"],
      [["in.json", "-o", "new.ts", "--root", "A", "--root", "B"], "one --root at most"],
      [["in.json", "-o", "new.ts", "--root", "1x"], "--root 1x: the name is not an identifier"],
      [["in.json", "-o", "new.ts", "--name", "a"], "--name needs <#pointer>=<Name>"],
      [
        ["in.json", "-o", "new.ts", "--name", "#/properties/a=a-b"],
        "--name #/properties/a=a-b: the name is not an identifier",
      ],
      [["in.json", "-o", "new.ts", "--allow-unknown"], "--allow-unknown needs a keyword"],
      [
        ["in.json", "-o", "new.ts", "--root", "A", "--defs-only"],
        "--root names the class --defs-only leaves out; give one of them",
      ],
      [
        ["in.json", "-o", "new.ts", "--defs-only", "--root", "A"],
        "--root names the class --defs-only leaves out; give one of them",
      ],
      [["in.json", "-o", "new.ts", "--before-constraints"], "unknown flag --before-constraints"],
      [["in.json", "--bogus", "-o", "new.ts"], "unknown flag --bogus"],
      [["in.json", "other.json", "-o", "new.ts"], "one schema file at most"],
      [
        ["in.json", "-o", "new.ts", "--name", "#/properties/a=A", "--name", "#/properties/a=B"],
        "--name #/properties/a: the pointer is named twice",
      ],
      [["in.json", "-o", "in.json"], "-o in.json is the schema itself, which the module would overwrite"],
      [["in.json", "-o", "new.ts", "--omit"], "--omit needs a <#pointer> to a property"],
      [["in.json", "-o", "new.ts", "--omit", "/properties/a"], "--omit needs a <#pointer> to a property"],
      [
        ["in.json", "-o", "new.ts", "--omit", "#/properties/a", "--omit", "#/properties/a"],
        "--omit #/properties/a: the pointer is named twice",
      ],
      [["--emit-schema", "-o", "new.ts"], "no module given"],
      [["--emit-schema", "in.json"], "no output file given (-o)"],
      [
        ["--emit-schema", "in.json", "-o", "in.json"],
        "-o in.json is the module itself, which the schema would overwrite",
      ],
      ...[
        ["--root", "A"],
        ["--name", "#/properties/a=A"],
        ["--allow-unknown", "k"],
        ["--omit", "#/properties/a"],
        ["--drop-vendor"],
        ["--exact-numbers"],
        ["--formats-as-tags"],
        ["--camel"],
        ["--coerce"],
        ["--presence"],
        ["--defs-only"],
      ].map((flag) => [
        ["--emit-schema", "in.json", "-o", "new.ts", ...flag],
        `${flag[0]} shapes a module, and --emit-schema writes a schema`,
      ]),
      [
        ["--camel", "in.json", "-o", "new.ts", "--emit-schema"],
        "--camel shapes a module, and --emit-schema writes a schema",
      ],
    ]
    for (const [args, message] of usage) {
      const run = schema(args)
      check(
        `schema: \`${args.join(" ")}\` exits 2 with "${message}" and writes nothing`,
        run.status === 2 &&
          run.stderr === `schema: ${message}\n${usageLine}` &&
          !fs.existsSync(path.join(schemaDir, "new.ts")) &&
          fs.readFileSync(input, "utf8") === text,
        shown(run)
      )
    }

    // The class count is bounded, so a schema of many objects stops with a
    // pointer instead of writing a module without end.
    const many = { type: "object", properties: {} }
    for (let i = 0; i <= 1000; i++) {
      many.properties[`p${i}`] = { type: "object", properties: { v: { type: "string" } } }
    }
    fs.writeFileSync(path.join(schemaDir, "many.json"), JSON.stringify(many))
    const manyRun = schema(["many.json", "-o", "new.ts"])
    check(
      "schema: a schema of 1001 classes is refused at the one past the limit",
      manyRun.status === 1 &&
        manyRun.stderr ===
          "schema: many.json: #/properties/p999: more than 1000 classes; nish schema stops there\n" &&
        !fs.existsSync(path.join(schemaDir, "new.ts")),
      shown(manyRun)
    )

    // An input that is not there is a refused run, as for a compile (exit 1),
    // not a usage error: the command line itself was well formed.
    const noInput = schema(["missing.json", "-o", "new.ts"])
    check(
      'schema: `missing.json -o new.ts` exits 1 with "cannot read missing.json" and writes nothing',
      noInput.status === 1 &&
        noInput.stderr === "schema: cannot read missing.json\n" &&
        !fs.existsSync(path.join(schemaDir, "new.ts")),
      shown(noInput)
    )
  }

  // ---- byte-ring: the byte-record ring, both halves (WP102 S2) ------------------
  //
  // `nish/host/ring`'s byte ring carries whole records through one `u8[]` of
  // module storage: a head and a tail count in its first eight bytes, then
  // `u32 length, bytes` records that wrap at the end of the slots. The Nish half
  // alone is tests/link/std_host_byte_ring. Here runtime/page.mjs's
  // `byteRingOver` is driven alone, between guard bytes no call may touch, and
  // then against a wasm32 module, each half producing for the other.
  //
  // The page half, alone: records across the wrap of the slots and of the
  // counts against a model queue; an exact fit and the push refused after it;
  // empty records; a destination too short, which leaves the record queued;
  // counts and record lengths written out of protocol; a memory whose buffer
  // was replaced; and what it refuses to be built over or handed.
  if (!only || "byte-ring".includes(only)) {
    const body = `
const GUARD = 0x5a
const AT = 16
const fresh = (slots = 16, length = 8 + slots) => {
  const bytes = new Uint8Array(AT + length + 16).fill(GUARD)
  bytes.fill(0, AT, AT + length)
  const memory = { buffer: bytes.buffer }
  const held = () => bytes.every((b, i) => (i >= AT && i < AT + length) || b === GUARD)
  return { bytes, memory, held, ring: byteRingOver(memory, { at: AT, length }) }
}
const setCounts = (bytes, head, tail) => {
  const v = new DataView(bytes.buffer)
  v.setInt32(AT, head, true)
  v.setInt32(AT + 4, tail, true)
}
const counts = (bytes) => {
  const v = new DataView(bytes.buffer)
  return [v.getInt32(AT, true), v.getInt32(AT + 4, true)]
}
const out = {}
{
  const { ring, held } = fresh()
  const model = []
  const dst = new Uint8Array(16)
  let ok = true
  let next = 0
  let moved = 0
  let refused = 0
  for (let round = 0; round < 400; round++) {
    const n = (round * 7) % 13
    const record = Uint8Array.from({ length: n }, () => next++ & 255)
    const fits = ring.free() >= n
    ok &&= ring.push(record) === fits
    if (fits) model.push(record)
    else refused++
    if (round % 3 !== 0) {
      const want = model.shift()
      ok &&= ring.peekLength() === want.length && ring.shift(dst, 1) === want.length
      ok &&= want.every((b, i) => dst[1 + i] === b)
      moved++
    }
  }
  out.wrap = [ok, held(), moved > 200, refused > 0].join(",")
}
{
  const { ring, held } = fresh()
  const full = new Uint8Array(12).fill(7)
  const dst = new Uint8Array(12)
  out.fit = [
    ring.free(), ring.push(new Uint8Array(13)), ring.push(full), ring.free(), ring.push(new Uint8Array(0)),
    ring.peekLength(), ring.shift(dst), dst.join(""), ring.free(), ring.peekLength(), held(),
  ].join(",")
}
{
  const { ring, held } = fresh()
  const none = new Uint8Array(0)
  const a = []
  for (let i = 0; i < 5; i++) a.push(ring.push(none))
  a.push(ring.free(), ring.peekLength())
  for (let i = 0; i < 5; i++) a.push(ring.shift(none))
  out.zero = [...a, held()].join(",")
}
{
  const { ring, held } = fresh()
  ring.push(Uint8Array.of(1, 2, 3, 4, 5))
  const dst = new Uint8Array(8)
  out.short = [
    ring.shift(new Uint8Array(4)), ring.peekLength(), ring.shift(dst, 4), ring.shift(dst, -1), ring.shift(dst, 0.5),
    ring.peekLength(), dst.join(""), ring.shift(dst, 3), dst.join(""), ring.shift(dst), held(),
  ].join(",")
}
{
  const lines = []
  for (const [head, tail] of [[-7, 0], [0, -7], [2147483647, 0], [0, 2147483647], [-2147483648, 2147483647], [0, 17], [3, 1000003], [31, 33]]) {
    const { bytes, ring, held } = fresh()
    setCounts(bytes, head, tail)
    const dst = new Uint8Array(16)
    const seen = [ring.free(), ring.peekLength()]
    for (let i = 0; i < 6; i++) seen.push(ring.push(Uint8Array.of(i, i, i)) ? 0 : -1, ring.free())
    let drained = false
    for (let i = 0; i < 12 && !drained; i++) {
      const n = ring.shift(dst)
      seen.push(n)
      drained = n === -1
    }
    const inRange = seen.every((n) => Number.isInteger(n) && n >= -3 && n !== -2 && n <= 12)
    const after = ring.push(Uint8Array.of(9, 8, 7)) && ring.shift(dst) === 3 && dst[0] === 9 && dst[1] === 8 && dst[2] === 7
    lines.push(head + "," + tail + " " + (held() && inRange && drained && after ? "held" : "broke " + seen + " " + bytes))
  }
  out.counts = lines.join(";")
}
{
  const lines = []
  // The four length bytes at the head, and the tail that says how much waits.
  // "over" is a size past the 16 slots: it reads as 16 waiting, so 14 is no record.
  for (const [name, length, tail] of [["long", [5, 0, 0, 0], 8], ["huge", [255, 255, 255, 127], 8], ["negative", [255, 255, 255, 255], 8], ["top", [0, 0, 0, 128], 16], ["stub", [1, 0, 0, 0], 3], ["over", [14, 0, 0, 0], 20], ["exact", [4, 0, 0, 0], 8]]) {
    const { bytes, ring, held } = fresh()
    bytes.set(length, AT + 8)
    bytes.set([21, 22, 23, 24], AT + 12)
    setCounts(bytes, 0, tail)
    const dst = new Uint8Array(16)
    const seen = [ring.peekLength(), counts(bytes).join("/"), ring.shift(dst), counts(bytes).join("/"), ring.peekLength()]
    const after = ring.push(Uint8Array.of(9, 8, 7)) && ring.shift(dst) === 3 && dst[0] === 9
    lines.push(name + " " + seen.join(",") + " " + (held() && after))
  }
  out.lengths = lines.join(";")
}
{
  const { bytes, memory, ring } = fresh()
  ring.push(Uint8Array.of(1, 2, 3))
  const grown = new Uint8Array(bytes.length + 64)
  grown.set(bytes)
  memory.buffer = grown.buffer
  const before = bytes.join("")
  const dst = new Uint8Array(4)
  const a = [ring.shift(dst), dst.join(""), ring.push(Uint8Array.of(4)), bytes.join("") === before]
  a.push(new DataView(grown.buffer).getInt32(AT, true), new DataView(grown.buffer).getInt32(AT + 4, true))
  out.grown = a.join(",")
}
{
  const a = []
  const names = (f) => {
    try {
      return f()
    } catch (e) {
      return e.constructor.name + (e.message.startsWith("nish: a byte ring ") ? "" : ": " + e.message)
    }
  }
  const memory = { buffer: new ArrayBuffer(64) }
  for (const field of [{ at: -1, length: 16 }, { at: 0, length: 1.5 }, { at: 0.5, length: 16 }, { at: 0, length: -1 }, {}]) {
    a.push(names(() => byteRingOver(memory, field)))
  }
  const { ring } = fresh()
  a.push(names(() => ring.push("abc")), names(() => ring.push([1, 2])), names(() => ring.shift([])), names(() => ring.shift(new Int32Array(4))))
  out.refused = a.join(",")
  const none = []
  for (const length of [0, 5, 8]) {
    const { ring, held } = fresh(0, length)
    none.push([ring.capacity, ring.free(), ring.push(new Uint8Array(0)), ring.peekLength(), ring.shift(new Uint8Array(4)), held()].join("/"))
  }
  out.none = none.join(",")
}
console.log(JSON.stringify(out))
`
    const script = `import { byteRingOver } from ${JSON.stringify(pathToFileURL(path.join(root, "runtime", "page.mjs")).href)}\n${body}`
    const alone = spawnSync(process.execPath, ["--input-type=module", "-e", script], {
      cwd: root,
      encoding: "utf8",
    })
    let got = {}
    try {
      got = alone.status === 0 ? JSON.parse(alone.stdout) : {}
    } catch {
      got = {}
    }
    check(
      "byte-ring: byteRingOver gives records back first in first out across the wrap of the slots and of the counts",
      got.wrap === "true,true,true,true",
      shown(alone)
    )
    check(
      "byte-ring: byteRingOver takes a record that exactly fills the ring, then refuses even an empty one until it is shifted",
      got.fit === "12,false,true,-1,false,12,12,777777777777,12,-1,true",
      shown(alone)
    )
    check(
      "byte-ring: byteRingOver queues empty records, four bytes each, and gives each back as length 0",
      got.zero === "true,true,true,true,false,-1,0,0,0,0,0,-1,true",
      shown(alone)
    )
    check(
      "byte-ring: byteRingOver answers -2 for a destination too short from `at` and leaves the record queued and the destination as it was",
      got.short === "-2,5,-2,-2,-2,5,00000000,5,00012345,-1,true",
      shown(alone)
    )
    check(
      "byte-ring: byteRingOver reads forged counts (-7, 2^31 - 1, a size past the capacity) without a byte outside the ring",
      got.counts ===
        [
          "-7,0",
          "0,-7",
          "2147483647,0",
          "0,2147483647",
          "-2147483648,2147483647",
          "0,17",
          "3,1000003",
          "31,33",
        ]
          .map((p) => `${p} held`)
          .join(";"),
      shown(alone)
    )
    check(
      "byte-ring: byteRingOver answers -3 for a record length past what waits; peekLength changes nothing and shift empties the ring",
      got.lengths ===
        [
          "long -3,0/8,-3,8/8,-1 true",
          "huge -3,0/8,-3,8/8,-1 true",
          "negative -3,0/8,-3,8/8,-1 true",
          "top -3,0/16,-3,16/16,-1 true",
          "stub -3,0/3,-3,3/3,-1 true",
          "over -3,0/20,-3,20/20,-1 true",
          "exact 4,0/8,4,8/8,-1 true",
        ].join(";"),
      shown(alone)
    )
    check(
      "byte-ring: byteRingOver follows a memory whose buffer was replaced, and leaves the old buffer alone",
      got.grown === "3,1230,true,true,7,12",
      shown(alone)
    )
    check(
      "byte-ring: byteRingOver throws on a field that is no layout entry and on a record or destination that is no Uint8Array",
      got.refused ===
        "RangeError,RangeError,RangeError,RangeError,RangeError,TypeError,TypeError,TypeError,TypeError",
      shown(alone)
    )
    check(
      "byte-ring: byteRingOver over storage of eight bytes or fewer holds nothing and writes nothing",
      got.none === "0/-1/false/-1/-1/true,0/-1/false/-1/-1/true,0/-1/false/-1/-1/true",
      shown(alone)
    )

    // Both halves against each other: a wasm32 module with two byte rings in
    // module storage, the page producing for the module, the module for the
    // page, records echoed through both, and each side reading a header the
    // other wrote out of protocol. A trap in the module fails the driver.
    const why = wasmHostTools()
    if (why !== null) {
      skip(`byte-ring: ${why}`)
    } else {
      const dir = path.join(buildDir, "byte-ring")
      fs.rmSync(dir, { recursive: true, force: true })
      fs.mkdirSync(dir, { recursive: true })
      const at = (name) => path.join(dir, name)
      fs.copyFileSync(path.join(root, "runtime", "page.mjs"), at("nish-page.mjs"))
      fs.writeFileSync(
        at("main.ts"),
        `import { byteRingFree, byteRingPeekLength, byteRingPush, byteRingShift } from "nish/host/ring"

const INPUT = new Array<u8>(8 + 24)
const OUTPUT = new Array<u8>(8 + 24)
const SCRATCH = new Array<u8>(32)

/** Takes the next input record into the scratch bytes; answers what byteRingShift answers. */
export const consume = (): i32 => {
  return byteRingShift(INPUT, SCRATCH, 0)
}

/** The sum of the first \`n\` scratch bytes, to tell one record from another. */
export const sum = (n: i32): i32 => {
  let total: i32 = 0
  for (let i = 0; i < n && i < SCRATCH.length; i++) {
    total = (total + toI32(SCRATCH[i])) & 65535
  }
  return total
}

/** Pushes \`n\` bytes, \`seed\`, \`seed + 1\`, ..., onto the output as one record. */
export const produce = (n: i32, seed: i32): boolean => {
  for (let i = 0; i < SCRATCH.length; i++) {
    SCRATCH[i] = toU8(((seed & 255) + i) & 255)
  }
  return byteRingPush(OUTPUT, SCRATCH, 0, n)
}

/** Moves every waiting input record the output has room for, each byte plus one; answers how many moved. */
export const echo = (): i32 => {
  let moved: i32 = 0
  let n: i32 = byteRingPeekLength(INPUT)
  while (n >= 0 && n <= byteRingFree(OUTPUT) && byteRingShift(INPUT, SCRATCH, 0) === n) {
    for (let i = 0; i < n && i < SCRATCH.length; i++) {
      SCRATCH[i] = toU8((toI32(SCRATCH[i]) + 1) & 255)
    }
    if (byteRingPush(OUTPUT, SCRATCH, 0, n)) {
      moved = (moved + 1) & 65535
    }
    n = byteRingPeekLength(INPUT)
  }
  return moved
}

/** The input's next record length as the module reads it. */
export const peek = (): i32 => {
  return byteRingPeekLength(INPUT)
}

/** The room in the input as the module reads it. */
export const room = (): i32 => {
  return byteRingFree(INPUT)
}

/** Writes the output's head and tail counts out of protocol. */
export const forge = (head: i32, tail: i32): void => {
  for (let i = 0; i < 4; i++) {
    OUTPUT[i] = toU8((head >> (8 * i)) & 255)
    OUTPUT[4 + i] = toU8((tail >> (8 * i)) & 255)
  }
}

/** Nothing: the page drives the module. */
export const main = (): void => {}
`
      )
      fs.writeFileSync(
        at("drive.mjs"),
        `import { readFileSync } from "node:fs"
import * as loader from "./main.mjs"
import { byteRingOver } from "./nish-page.mjs"
const m = loader.loadSync(readFileSync(process.argv[2]))
const input = byteRingOver(m.memory, m.layout.INPUT)
const output = byteRingOver(m.memory, m.layout.OUTPUT)
const total = (bytes) => bytes.reduce((a, b) => a + b, 0) & 65535
const out = {}
{
  let ok = true
  let next = 0
  let second = 0
  for (let round = 0; round < 300; round++) {
    const a = Uint8Array.from({ length: (round * 5) % 11 }, () => next++ & 255)
    const b = Uint8Array.from({ length: (round * 3) % 13 }, () => next++ & 255)
    ok &&= m.peek() === -1 && input.free() === m.room() && input.push(a)
    ok &&= input.free() === m.room()
    const fits = input.free() >= b.length
    ok &&= input.push(b) === fits && m.peek() === a.length && input.peekLength() === a.length
    ok &&= m.consume() === a.length && m.sum(a.length) === total(a)
    if (fits) {
      ok &&= m.peek() === b.length && m.consume() === b.length && m.sum(b.length) === total(b)
      second++
    }
  }
  out.toModule = [ok, second > 100, second < 300, m.consume()].join(",")
}
{
  let ok = true
  const dst = new Uint8Array(24)
  for (let round = 0; round < 300; round++) {
    const n = (round * 7) % 21
    const seed = round * 3
    ok &&= m.produce(n, seed) === 1 && output.peekLength() === n && output.shift(dst, 2) === n
    for (let i = 0; i < n; i++) ok &&= dst[2 + i] === (((seed & 255) + i) & 255)
  }
  out.fromModule = [ok, m.produce(20, 1), output.free(), m.produce(0, 1), output.shift(dst), dst[0], output.shift(dst)].join(",")
}
{
  const dst = new Uint8Array(8)
  const a = [input.push(Uint8Array.of(1, 2, 3)), input.push(new Uint8Array(0)), input.push(Uint8Array.of(254, 255)), m.echo(), m.peek()]
  for (let i = 0; i < 4; i++) a.push(output.shift(dst), dst.subarray(0, 3).join("."))
  out.echo = a.join(",")
}
{
  // The page writes the input's counts out of protocol; the module reads them.
  const lines = []
  for (const [head, tail] of [[-7, 0], [0, -7], [2147483647, 0], [-2147483648, 2147483647], [0, 25], [3, 1000003], [47, 49]]) {
    const v = new DataView(m.memory.buffer)
    v.setInt32(m.layout.INPUT.at, head, true)
    v.setInt32(m.layout.INPUT.at + 4, tail, true)
    const seen = [m.room(), m.peek()]
    let drained = false
    for (let i = 0; i < 12 && !drained; i++) {
      const n = m.consume()
      seen.push(n)
      drained = n === -1
    }
    const inRange = seen.every((n) => n >= -3 && n !== -2 && n <= 20)
    const after = input.push(Uint8Array.of(9, 8, 7)) && m.consume() === 3 && m.sum(3) === 24
    lines.push(head + "," + tail + " " + (inRange && drained && after ? "held" : "broke " + seen))
  }
  out.pageForged = lines.join(";")
}
{
  // A record length past what waits, written by the page.
  const bytes = new Uint8Array(m.memory.buffer, m.layout.INPUT.at, 32)
  bytes.fill(0)
  bytes.set([8, 0, 0, 0], 4)
  bytes.set([100, 0, 0, 0], 8)
  out.pageLength = [m.peek(), m.consume(), m.peek(), m.consume(), input.push(Uint8Array.of(5)), m.consume(), m.sum(1)].join(",")
}
{
  // The module writes the output's counts out of protocol; the page reads them.
  const lines = []
  const dst = new Uint8Array(24)
  for (const [head, tail] of [[-7, 0], [0, -7], [2147483647, 0], [-2147483648, 2147483647], [0, 25], [3, 1000003], [47, 49]]) {
    m.forge(head, tail)
    const seen = [output.free(), output.peekLength()]
    let drained = false
    for (let i = 0; i < 12 && !drained; i++) {
      const n = output.shift(dst)
      seen.push(n)
      drained = n === -1
    }
    const inRange = seen.every((n) => n >= -3 && n !== -2 && n <= 20)
    const after = m.produce(3, 9) === 1 && output.shift(dst) === 3 && dst[0] === 9 && dst[2] === 11
    lines.push(head + "," + tail + " " + (inRange && drained && after ? "held" : "broke " + seen))
  }
  out.moduleForged = lines.join(";")
}
console.log(JSON.stringify(out))
`
      )
      const compiled = spawnNish(
        [at("main.ts"), "--target", "wasm32", "--emit-dts", at("main.d.ts"), "-o", `${at("ll")}/`],
        {
          cwd: root,
          encoding: "utf8",
        }
      )
      check(
        "byte-ring: a module with two byte rings in module storage compiles for wasm32 with no panic site",
        compiled.status === 0,
        shown(compiled)
      )
      const linked =
        compiled.status === 0
          ? wasmHostLink(
              [at("ll/main.ll"), at("ll/ring.ll"), "runtime/runtime-wasm.c"],
              ["-o", at("main.wasm"), "--profile", "wasm-host"]
            )
          : null
      check(
        "byte-ring: it links under --profile wasm-host with no module but main.ll and ring.ll",
        linked?.status === 0,
        linked === null ? "" : shown(linked)
      )
      if (linked?.status === 0) {
        const res = spawnSync(process.execPath, [at("drive.mjs"), at("main.wasm")], {
          cwd: dir,
          encoding: "utf8",
        })
        let both = {}
        try {
          both = res.status === 0 ? JSON.parse(res.stdout) : {}
        } catch {
          both = {}
        }
        const forged = [
          "-7,0",
          "0,-7",
          "2147483647,0",
          "-2147483648,2147483647",
          "0,25",
          "3,1000003",
          "47,49",
        ]
          .map((p) => `${p} held`)
          .join(";")
        check(
          "byte-ring: the page produces and the module consumes: 300 rounds of two records, lengths, room and bytes agreeing on both sides",
          both.toModule === "true,true,true,-1",
          shown(res)
        )
        check(
          "byte-ring: the module produces and the page consumes: 300 records byte for byte, then a full ring both sides refuse to fill",
          both.fromModule === "true,1,-1,0,20,1,-1",
          shown(res)
        )
        check(
          "byte-ring: records the page pushes come back through the module's echo in order, an empty one among them",
          both.echo === "true,true,true,3,-1,3,2.3.4,0,2.3.4,2,255.0.4,-1,255.0.4",
          shown(res)
        )
        check(
          "byte-ring: the module reads input counts the page forged without a trap, and the ring works after",
          both.pageForged === forged,
          shown(res)
        )
        check(
          "byte-ring: the module answers -3 for a record length the page wrote past what waits, and empties the ring",
          both.pageLength === "-3,-3,-1,-1,true,1,5",
          shown(res)
        )
        check(
          "byte-ring: the page reads output counts the module forged, and the ring works after",
          both.moduleForged === forged,
          shown(res)
        )
      }
    }
  }
}

export const cImport2Sections = () => {
  if (!picks("cImport2")) {
    return
  }
  // --- WP99 S8: a variable only a Windows target can refuse ---
  // `goldens.js` writes every header for one target, and `__declspec(dllimport)`
  // is an attribute only a Windows target's AST carries, so this header is read
  // for one here.
  if (!only || "c-import".includes(only)) {
    if (!HAS_CLANG) {
      skip("c-import: a dllimport variable: no clang")
    } else {
      const dir = path.join(buildDir, "c-import-dllimport")
      fs.rmSync(dir, { recursive: true, force: true })
      fs.mkdirSync(dir, { recursive: true })
      fs.writeFileSync(
        path.join(dir, "dll.h"),
        "extern __declspec(dllimport) int shared;\nextern int plain;\n"
      )
      const run = spawnNish(["c-import", "dll.h", "--target", "x86_64-w64-windows-gnu", "-o", "dll.ts"], {
        cwd: dir,
        encoding: "utf8",
        timeout: 60000,
      })
      const text = run.status === 0 ? fs.readFileSync(path.join(dir, "dll.ts"), "utf8") : ""
      check(
        "c-import: a `dllimport` variable is listed as not bound, and its plain neighbour is bound",
        text.includes("\nexport declare let plain: i32\n") &&
          !text.includes("declare let shared") &&
          text.includes(" *   shared: declared `dllimport`, so it is reached through an import table\n"),
        shown(run)
      )
    }
  }

  // --- WP99 S8: a header's variables, bound by c-import, read and written in C's memory ---
  // The goldens pin the text c-import writes; this links that text with the C
  // file that defines the variables, so a wrong type or symbol fails here.
  if (!only || "c-import".includes(only)) {
    if (!HAS_CLANG) {
      skip("c-import: a header's variables link and run: no clang")
    } else {
      const dir = path.join(buildDir, "c-import-variables")
      fs.rmSync(dir, { recursive: true, force: true })
      fs.mkdirSync(dir, { recursive: true })
      const files = {
        "vars.h":
          "#include <stdint.h>\ntypedef struct { int32_t x; int32_t y; } spot;\n" +
          "extern const int32_t limit;\nextern int64_t total;\nextern _Bool ready;\n" +
          "extern double ratio;\nextern spot origin;\nint64_t total_in_c(void);\n",
        "vars.c":
          '#include "vars.h"\nconst int32_t limit = 7;\nint64_t total = 5;\n_Bool ready = 0;\n' +
          "double ratio = 1.5;\nspot origin = { 3, 4 };\n" +
          "int64_t total_in_c(void) { return ready ? total : -1; }\n",
        "main.ts":
          'import { limit, total, ready, ratio, originCoded, set, total_in_c } from "./vars"\n\n' +
          "export const main = (): i32 => {\n  set()\n" +
          "  console.log(`${limit} ${total} ${total_in_c()} ${ready} ${ratio} ${originCoded()}`)\n  return 0\n}\n",
        "package.json":
          '{ "name": "c-import-variables", "private": true, "nish": { "link": { "sources": ["vars.c"] } } }\n',
      }
      for (const [name, text] of Object.entries(files)) {
        fs.writeFileSync(path.join(dir, name), text)
      }
      const nish = (args) => spawnNish(args, { cwd: dir, encoding: "utf8", timeout: 60000 })
      const bound = nish(["c-import", "vars.h", "-o", "vars.ts"])
      if (bound.status === 0) {
        // A struct's layout stays in its module, and only that module writes a variable,
        // so the reader of `origin` and the writer of the two are added there.
        const vars = path.join(dir, "vars.ts")
        fs.writeFileSync(
          vars,
          `import { readStruct, wrappingAdd, wrappingMul } from "nish:unsafe"\n${fs.readFileSync(vars, "utf8")}\n` +
            "export const originCoded = (): i32 => {\n  const at: spot = readStruct(origin)\n  return wrappingAdd(wrappingMul(at.x, 100), at.y)\n}\n" +
            "export const set = (): void => {\n  total = toI64(limit)\n  ready = true\n}\n"
        )
      }
      const built = bound.status === 0 ? nish(["main.ts", "-o", "out/", "--link", "vars"]) : bound
      const ran =
        built.status === 0
          ? spawnSync(path.join(dir, "vars"), [], { encoding: "utf8", timeout: 60000 })
          : built
      check(
        "c-import: a header's variables link with the C file that defines them, and a write is seen by C",
        ran.status === 0 && ran.stdout === "7 7 7 true 1.5 304\n",
        shown(ran)
      )
    }
  }

  // --- WP99 S8: `&` joins types in a C variable alone ---
  // The parser refuses it on a module constant, so it is checked here for the
  // same reason as the line break below.
  if (!only || "ffi_global_joined_elsewhere".includes(only)) {
    const dir = path.join(buildDir, "ffi-global-joined-elsewhere")
    fs.rmSync(dir, { recursive: true, force: true })
    fs.mkdirSync(dir, { recursive: true })
    fs.writeFileSync(
      path.join(dir, "main.ts"),
      "declare class Point {\n  x: i32;\n  y: i32;\n}\nconst origin: Point & CPtr = 0;\n\n" +
        "export const main = (): i32 => 0;\n"
    )
    const run = spawnNish(["main.ts", "-o", "out/"], { cwd: dir, encoding: "utf8", timeout: 60000 })
    check(
      "ffi_global_joined_elsewhere: `Point & CPtr` on a module constant is a syntax error",
      run.status === 1 && run.stderr.includes("main.ts:5:21: syntax error: expected `;`, found `&`"),
      shown(run)
    )
  }

  // --- WP99 S8: `declare` and its `const` stand on one line ---
  // A line break after `declare` makes it an expression statement, which the
  // parser refuses. It is checked here and not as a `tests/link` case, since the
  // refusal is no rule of C variables and holds for any stray name at module level.
  if (!only || "ffi_global_newline".includes(only)) {
    const dir = path.join(buildDir, "ffi-global-newline")
    fs.rmSync(dir, { recursive: true, force: true })
    fs.mkdirSync(dir, { recursive: true })
    fs.writeFileSync(
      path.join(dir, "main.ts"),
      "declare\nconst limit: i32 = 4\n\nexport const main = (): i32 => limit\n"
    )
    const run = spawnNish(["main.ts", "-o", "out/"], { cwd: dir, encoding: "utf8", timeout: 60000 })
    check(
      "ffi_global_newline: `declare` alone on a line does not make the `const` below it a C variable",
      run.status === 1 && run.stderr.includes("found `IDENT`"),
      shown(run)
    )
  }
}

export const interopLibSections = async () => {
  if (!picks("interopLib")) {
    return
  }
  // A root file a dependency reaches by path, which its package's grant does not cover: `main`
  // calls the function the dependency hands it, so `--sandbox` leaves the directory open. The
  // answer is one whether the build names that file or not, though its symbol is not.
  if (!only || "named_files".includes(only)) {
    const work = path.join(buildDir, "named-files-sandbox")
    fs.rmSync(work, { recursive: true, force: true })
    const app = path.join(work, "app")
    const dependency = path.join(app, "node_modules", "reads")
    fs.mkdirSync(path.join(dependency, "src"), { recursive: true })
    fs.mkdirSync(path.join(work, "shared"))
    fs.mkdirSync(path.join(app, "data"))
    const grant = { capabilities: { dependencies: { reads: ["fs.read=./data"] } } }
    fs.writeFileSync(
      path.join(app, "package.json"),
      JSON.stringify({ name: "named-files-sandbox", private: true, nish: grant })
    )
    fs.writeFileSync(
      path.join(dependency, "package.json"),
      JSON.stringify({ name: "reads", exports: { ".": { nish: "./src/index.ts" } } })
    )
    fs.writeFileSync(
      path.join(dependency, "src", "index.ts"),
      `import { reader } from "../../../../shared/reader";

export type Reader = (path: string) => i32;

export const pick = (): Reader => reader;
`
    )
    const shared = path.join(work, "shared", "reader.ts")
    fs.writeFileSync(
      shared,
      `import { readFileSync } from "nish:fs";

export const reader = (path: string): i32 => {
  const text = readFileSync(path);
  return text.isOk() ? text.value.length : -1;
};
`
    )
    const entry = path.join(app, "main.ts")
    fs.writeFileSync(
      entry,
      `import { pick } from "reads";

export const main = (): i32 => {
  const args = process.argv;
  if (args.length < 2) {
    return 0;
  }
  const read = pick();
  return read(args[1]) < 0 ? 1 : 0;
};
`
    )
    for (const [label, sources] of [
      ["unnamed", [entry]],
      ["named", [entry, shared]],
    ]) {
      const out = path.join(work, label)
      const line = [...sources, "--target", "x86_64-linux-gnu", "--sandbox", "-o", `${out}/`]
      const built = spawnNish(line, { cwd: root, encoding: "utf8" })
      const ir = built.status === 0 ? fs.readFileSync(path.join(out, "main.ll"), "utf8") : ""
      const confined = /^ *call void @nish_sandbox\(.*$/m.exec(ir)?.[0] ?? "no call"
      check(
        `named_files --sandbox, ${label}: a function a dependency hands \`main\` is held to no directory`,
        confined.includes("i8* null, i8* null, i8* null") && !ir.includes("@.sandbox.read"),
        `${confined}\n${shown(built)}`
      )
    }

    // A report gives each function its LLVM name, so an unnamed file's is the one the IR defines.
    const reports = path.join(work, "reports")
    fs.mkdirSync(reports)
    fs.writeFileSync(
      path.join(reports, "main.ts"),
      `import { fill } from "./util";

export const total = (n: i32): i32 => fill(n).length;
`
    )
    fs.writeFileSync(
      path.join(reports, "util.ts"),
      `export const fill = (n: i32): i32[] => {
  if (n < 0) {
    panic("negative");
  }
  const xs: i32[] = [];
  xs.push(n);
  return xs;
};
`
    )
    const arena = path.join(reports, "arena.json")
    const panics = path.join(reports, "panics.json")
    const reported = spawnNish(
      [path.join(reports, "main.ts"), "--emit-arena", arena, "--emit-panics", panics, "-o", `${reports}/`],
      { cwd: root, encoding: "utf8" }
    )
    const util = path.join(reports, "util.ll")
    const defined = reported.status === 0 && /^define .*@fill\$\(/m.test(fs.readFileSync(util, "utf8"))
    for (const [flag, file] of [
      ["--emit-arena", arena],
      ["--emit-panics", panics],
    ]) {
      const text = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : ""
      check(
        `named_files ${flag}: an unnamed file's function is listed under the symbol its IR defines`,
        defined && text.includes('"symbol":"fill$"') && !text.includes('"symbol":"fill"'),
        `defined: ${defined}\n${text}\n${shown(reported)}`
      )
    }
  }
  // --- WP99 S14: a library a C host links, `--lib static|shared` ---
  // The library is written here and its host is tests/interop/lib-output/host.c.
  // Each build is the CLI's own, and a run is judged by the host's exit status, its stdout (the
  // host's lines and the hook's) and its stderr (the runtime's message).
  const libraryWanted = !only || "interop-lib".includes(only) || "named_files".includes(only)
  if (!HAS_CLANG && libraryWanted) {
    skip("interop-lib: the libraries and their C host are built with clang, and clang is missing")
  } else if (libraryWanted) {
    const limit = { encoding: "utf8", timeout: 60_000 }
    const work = path.join(buildDir, "interop-lib")
    fs.rmSync(work, { recursive: true, force: true })
    fs.mkdirSync(work, { recursive: true })
    const lib = path.join(work, "lib.ts")
    // `quad` answers; the others each end in a panic, one per path the runtime
    // prints through: `panic`, a failed index or slice, `expect`'s chain. The program's own
    // `main` must stay out of the library, where it would clash with the host's.
    fs.writeFileSync(
      lib,
      `import { trimStart } from "nish/text";
import { twice } from "./twice";

export const quad = (n: number): number => twice(twice(n));

export const trimmed = (s: string): string => trimStart(s);

export const at = (xs: readonly number[], i: number): number => xs[i];

export const part = (s: string, end: number): string => s.slice(1, end);

export const boom = (message: string): void => panic(message);

const load = (why: string): Result<number, string> => (why.length > 0 ? Err(why) : Ok(0));

export const expected = (why: string): number => load(why).expect("load");

export const main = (): void => {
  console.log(quad(1));
};
`
    )
    const helper = path.join(work, "twice.ts")
    fs.writeFileSync(
      helper,
      `// A host is offered this export only by the build that names the file.
export const twice = (n: number): number => n + n;
`
    )
    const sharedExt = IS_MACHO ? "dylib" : "so"
    const nmTool = IS_MACHO ? "nm" : (["llvm-nm", "llvm-nm-18"].find(has) ?? "nm")
    // Compiles the library into its own directory, with its header beside it.
    const buildLibrary = async (dir, kind, args, sources = [lib]) => {
      const out = path.join(work, dir)
      fs.mkdirSync(out, { recursive: true })
      const file = path.join(out, `libhost.${kind === "static" ? "a" : sharedExt}`)
      const line = [...sources, "-o", `${out}/`]
      line.push("--emit-header", path.join(out, "lib.h"), "--lib", kind, "--link", file, ...args)
      return {
        out,
        file,
        named: sources.includes(helper),
        built: await spawnAsync(NISH, withAllowPanics(NISH, line), { cwd: root, timeout: 120_000 }),
      }
    }
    const libraries = await Promise.all([
      buildLibrary("static", "static", ["--profile", "speed"]),
      buildLibrary("shared", "shared", ["--profile", "speed"]),
      buildLibrary("static-threads", "static", ["--profile", "debug", "--threads"]),
      buildLibrary("shared-threads", "shared", ["--profile", "size", "--threads"]),
      buildLibrary("static-named", "static", ["--profile", "speed"], [lib, helper]),
    ])
    // Links host.c, with nish.h's thread mode as given, against one library.
    const linkHost = ({ out, file }, threads) => {
      const exe = path.join(out, threads ? "host-threads" : "host")
      const line = [
        "-Wall",
        "-Wextra",
        "-Werror",
        ...(threads ? ["-DNISH_THREADS"] : []),
        "-I",
        out,
        "-I",
        path.join(root, "runtime"),
      ]
      line.push(
        path.join(root, "tests", "interop", "lib-output", "host.c"),
        file,
        `-Wl,-rpath,${out}`,
        "-lm",
        "-pthread",
        "-o",
        exe
      )
      const linked = spawnSync("clang", line, limit)
      return linked.status === 0 ? (mode) => spawnSync(exe, mode ? [mode] : [], limit) : () => linked
    }
    // Without its comments, which name runtime functions a host cannot call.
    const nishH = fs
      .readFileSync(path.join(root, "runtime", "nish.h"), "utf8")
      .replace(/\/\*[\s\S]*?\*\//g, "")
    const chained = `load: ${"a".repeat(2000)}`
    // Per mode of host.c: its exit status, the lines after `12 nish`, and stderr. `atexit` is the
    // host's own handler, which `exit` runs and `_exit` does not.
    const modes = [
      ["", 0, "atexit\n", "", "calls two exports and exits 0"],
      [
        "boom",
        1,
        "hook 4 [bang]\natexit\n",
        "bang\n",
        "`panic` gives the hook its message, then exits 1 through the host's atexit handler",
      ],
      [
        "index",
        1,
        "hook 26 [index out of range: 7 >= 2]\n",
        "index out of range: 7 >= 2\n",
        "a failed index gives the hook its message, then exits 1 past the host's atexit handler",
      ],
      [
        "slice",
        1,
        "hook 38 [slice out of range: [1, 9) of length 4]\n",
        "slice out of range: [1, 9) of length 4\n",
        "a failed slice gives the hook its message, then exits 1",
      ],
      [
        "expect",
        1,
        `hook 1024 [${chained.slice(0, 40)}]\natexit\n`,
        `${chained}\n`,
        "`expect` gives the hook the first 1024 bytes and stderr all of them",
      ],
      [
        "again",
        1,
        "hook 4 [bang]\natexit\n",
        "bang\nagain\n",
        "a hook that panics is not entered a second time",
      ],
      ["unset", 1, "atexit\n", "bang\n", "a null hook is no hook"],
    ]
    for (const library of libraries) {
      const label = path.basename(library.out)
      const threads = label.endsWith("-threads")
      check(
        `interop-lib ${label}: \`--lib\` with \`--link\` writes the library`,
        library.built.status === 0 && fs.existsSync(library.file),
        shown(library.built)
      )
      if (library.built.status !== 0) {
        continue
      }
      const run = linkHost(library, threads)
      for (const [mode, status, hooked, stderr, claim] of modes) {
        const r = run(mode)
        check(
          `interop-lib ${label}: ${claim}`,
          r.status === status && r.stdout === `12 nish\n${hooked}` && r.stderr === stderr,
          shown(r)
        )
      }
      const abi = run("abi")
      check(
        `interop-lib ${label}: nish_init refuses a host with another NISH_LIB_ABI, through the hook`,
        abi.status === 1 &&
          abi.stdout.startsWith("hook 71 [nish_init: ") &&
          abi.stderr === "nish_init: the host's nish.h has another NISH_LIB_ABI than this library\n",
        shown(abi)
      )
      const other = linkHost(library, !threads)("")
      const told = threads
        ? "with --threads: compile the host with -DNISH_THREADS"
        : "without --threads: compile the host without -DNISH_THREADS"
      check(
        `interop-lib ${label}: nish_init refuses a host whose NISH_THREADS differs, before any export runs`,
        other.status === 1 &&
          other.stdout.startsWith("hook ") &&
          other.stderr === `nish_init: this library was built ${told}\n`,
        shown(other)
      )
      // What the file exports: the header's functions, and names the runtime owns.
      const shared = label.startsWith("shared")
      const nm = spawnSync(
        nmTool,
        IS_MACHO ? ["-gU", library.file] : ["-g", "--defined-only", ...(shared ? ["-D"] : []), library.file],
        limit
      )
      const names = nm.stdout
        .split("\n")
        .map((l) => /^[0-9a-f]* ?[A-Zu] (\S+)$/.exec(l)?.[1] ?? "")
        .filter((name) => name !== "")
        .map((name) => (IS_MACHO ? name.replace(/^_/, "") : name))
      const own = names.filter((name) => !name.startsWith("nish_")).sort()
      const offered = `at boom expected part quad trimmed${library.named ? " twice" : ""}`
      check(
        `interop-lib ${label}: exports the header's functions, nish_ names, and nothing else`,
        nm.status === 0 && own.join(" ") === offered,
        `${own.join(" ")}\n${nm.stderr}`
      )
      // Which runtime names: those nish.h spells, so none of the runtime's own.
      const hidden = names.filter(
        (name) => name.startsWith("nish_") && !new RegExp(`\\b${name}\\b`).test(nishH)
      )
      check(
        `interop-lib ${label}: every nish_ name it exports is one nish.h declares`,
        names.includes("nish_init") && names.includes("nish_set_panic_hook") && hidden.length === 0,
        `not in nish.h: ${hidden.join(" ")}`
      )
      check(
        `interop-lib ${label}: the export list is not left beside the library`,
        !fs.existsSync(`${library.file}.exports`),
        library.file
      )
    }

    // A C host that calls `twice`, which `quad` reaches in every one of these libraries: it
    // links only where the build named `twice.ts`. It writes its own prototype, so that what
    // answers is the library and not the header, which is asked on its own.
    const caller = path.join(work, "twice.c")
    fs.writeFileSync(
      caller,
      `extern int twice(int n);

int main(void) {
  return twice(21) == 42 ? 0 : 1;
}
`
    )
    for (const library of libraries) {
      const label = path.basename(library.out)
      if (library.built.status !== 0) {
        continue
      }
      const named = library.named
      const exe = path.join(library.out, "twice")
      const linked = spawnSync(
        "clang",
        [caller, library.file, `-Wl,-rpath,${library.out}`, "-lm", "-pthread", "-o", exe],
        limit
      )
      const declared = /\btwice\b/.test(fs.readFileSync(path.join(library.out, "lib.h"), "utf8"))
      check(
        named
          ? `named_files ${label}: the header declares \`twice\` and a C host that calls it links`
          : `named_files ${label}: the header is silent on \`twice\` and a C host that calls it does not link`,
        declared === named &&
          (named
            ? linked.status === 0 && spawnSync(exe, [], limit).status === 0
            : linked.status !== 0 && /undefined (reference to|symbol:?) [`'"]?_?twice\b/.test(linked.stderr)),
        `declared: ${declared}\n${shown(linked)}`
      )
    }

    const abiOf = (file, macro) =>
      new RegExp(`^#define ${macro} (\\d+)$`, "m").exec(
        fs.readFileSync(path.join(root, "runtime", file), "utf8")
      )?.[1]
    check(
      "interop-lib: the runtime's NISH_BUILT_ABI is nish.h's NISH_LIB_ABI",
      abiOf("nish.h", "NISH_LIB_ABI") !== undefined &&
        abiOf("nish.h", "NISH_LIB_ABI") === abiOf("runtime.c", "NISH_BUILT_ABI"),
      `${abiOf("nish.h", "NISH_LIB_ABI")} and ${abiOf("runtime.c", "NISH_BUILT_ABI")}`
    )

    // Refused command lines: nothing is written, and the line says why.
    const refused = path.join(work, "refused")
    fs.mkdirSync(refused, { recursive: true })
    const target = path.join(refused, "libno.a")
    const none = path.join(refused, "none.ts")
    fs.writeFileSync(none, "const id = (n: number): number => n;\nconsole.log(`${id(1)}`);\n")
    const header = ["--emit-header", path.join(refused, "no.h")]
    // C cannot hold a `Builder`. Only the header's checks say so, so the line
    // without a header is refused before it could export one.
    const builder = path.join(refused, "builder.ts")
    fs.writeFileSync(
      builder,
      'import { Builder, builder } from "nish:string";\n\nexport const lines = (): Builder[] => [builder()];\n'
    )
    const cli = [
      [[builder, "--link", target, "--lib", "static"], 2, "--lib needs --emit-header <file.h>"],
      [[builder, "--link", target, "--lib", "static", ...header], 1, "`lines` takes or answers a `Builder`"],
      [[lib, "--lib", "static", ...header], 2, "--lib needs --link <file>"],
      [[lib, "--link", target, "--lib"], 2, "--lib needs `static` or `shared`"],
      [[lib, "--link", target, "--lib", "object"], 2, "object"],
      [
        [lib, "--link", target, "--lib", "static", ...header, "--profile", "wasi"],
        2,
        "--lib writes a native library",
      ],
      [
        [lib, "--link", target, "--lib", "static", ...header, "--target", "wasm32"],
        2,
        "--lib writes a native library",
      ],
      [
        [lib, "--link", target, "--lib", "static", ...header, "--target", "x86_64-w64-windows-gnu"],
        2,
        "--lib does not write a library for x86_64-w64-windows-gnu yet",
      ],
      [
        [lib, "--link", target, "--lib", "static", ...header, "--sandbox"],
        2,
        "`--sandbox` cannot be used with --lib",
      ],
      [
        [lib, "--link", target, "--lib", "static", ...header, "--pgo-generate", path.join(refused, "p")],
        2,
        "--pgo-generate",
      ],
      [[lib, "--lib", "static", "--emit-ts", refused], 2, "`--lib` cannot be used with --emit-ts"],
      [
        [none, "--link", target, "--lib", "static", ...header],
        1,
        "--lib: the program exports no function a C host can call",
      ],
    ]
    for (const [args, status, message] of cli) {
      const r = spawnNish(args, { ...limit, cwd: refused })
      check(
        `interop-lib: nish ${args
          .slice(1)
          .map((a) => path.basename(a))
          .join(" ")} is refused (${message})`,
        r.status === status && r.stderr.includes(message) && !fs.existsSync(target),
        shown(r)
      )
    }
    const irOf = (dir) =>
      fs
        .readdirSync(path.join(work, dir))
        .filter((f) => f.endsWith(".ll"))
        .map((f) => path.join(work, dir, f))
    const runtimeC = path.join(root, "runtime", "runtime.c")
    const list = path.join(refused, "names")
    fs.writeFileSync(list, "quad\nabsent\n")
    const plain = irOf("static")
    const gfxIr = path.join(refused, "gfx.ll")
    fs.writeFileSync(gfxIr, "declare i32 @nishgfx_init()\n")
    const script = [
      [["--lib", "object", ...plain, runtimeC], 2, "--lib takes static or shared, not 'object'"],
      [
        ["--lib", "static", "--lib-exports", path.join(refused, "gone"), ...plain, runtimeC],
        2,
        "is not a file",
      ],
      [["--lib-exports", list, ...plain, runtimeC], 2, "--lib-exports takes --lib"],
      [["--lib", "static", ...plain], 2, "--lib needs runtime/runtime.c among its inputs"],
      [
        ["--lib", "static", "--lib-exports", list, ...plain, runtimeC],
        1,
        "names 'absent', which no input defines",
      ],
      [
        ["--lib", "static", "--profile", "wasm-host", ...plain, runtimeC],
        2,
        "--lib takes the debug, speed and size profiles, not 'wasm-host'",
      ],
      [["--lib", "static", "--pgo-generate", ...plain, runtimeC], 2, "--lib does not take --pgo-*"],
      [
        ["--lib", "static", "--runtime-objects", path.join(refused, "o"), ...plain, runtimeC],
        2,
        "--lib compiles its own objects",
      ],
      [
        ["--lib", "static", "--target", "x86_64-w64-windows-gnu", "--sysroot", "/usr", ...plain, runtimeC],
        2,
        "a Windows library is not supported",
      ],
      [["--lib", "static", gfxIr, runtimeC], 2, "the module calls runtime/gfx/"],
      [["--lib", "static", "--threads", ...plain, runtimeC], 2, "the runtime differ on --threads"],
      [["--lib", "static", ...irOf("static-threads"), runtimeC], 2, "the runtime differ on --threads"],
    ]
    for (const [args, status, message] of script) {
      const r = spawnSync("bash", [path.join(root, "scripts", "build.sh"), "-o", target, ...args], {
        ...limit,
        cwd: refused,
      })
      const flags = args.filter((a) => !/\.(ll|c)$/.test(a)).map((a) => path.basename(a))
      check(
        `interop-lib: build.sh ${flags.join(" ")} is refused (${message})`,
        r.status === status && r.stderr.includes(message) && !fs.existsSync(target),
        shown(r)
      )
    }

    // WP99 S8: a C variable the library reads is C's, so no list of the
    // library's exports names it, `export declare` or not. The host has
    // variables of the same names, which meet the library's own in a link if
    // one is exported.
    const cGlobals = path.join(work, "c-globals")
    fs.mkdirSync(path.join(cGlobals, "c"), { recursive: true })
    const globalsLib = path.join(cGlobals, "lib.ts")
    fs.writeFileSync(
      globalsLib,
      `import { readStruct } from "nish:unsafe";

declare class Spot {
  x: i32;
  y: i32;
}
declare const limit: i32;
export declare let level: i32;
declare const origin: Spot & CPtr;

export const lift = (by: i32): i32 => {
  const at: Spot = readStruct(origin);
  level += by;
  return level + limit + at.y;
};
`
    )
    fs.writeFileSync(
      path.join(cGlobals, "c", "state.c"),
      "const int limit = 7;\nint level = 10;\nstruct { int x, y; } origin = {1, 2};\n"
    )
    fs.writeFileSync(
      path.join(cGlobals, "package.json"),
      '{ "name": "c-globals", "private": true, "nish": { "link": { "sources": ["c/state.c"] } } }\n'
    )
    const globalsHost = path.join(cGlobals, "host.c")
    fs.writeFileSync(
      globalsHost,
      `#include "lib.h"
#include <stdio.h>
int limit = 100, level = 200, origin = 300;
int main(void) {
  nish_init(NISH_LIB_THREADS, NISH_LIB_ABI);
  printf("%d ", (int)lift(3));
  printf("%d %d %d\\n", limit, level, origin);
  return 0;
}
`
    )
    await Promise.all(
      ["static", "shared"].map(async (kind) => {
        const { out, file, built } = await buildLibrary(`c-globals-${kind}`, kind, [], [globalsLib])
        const written = built.status === 0 ? fs.readFileSync(path.join(out, "lib.h"), "utf8") : ""
        check(
          `interop-lib c-globals-${kind}: the header declares the function and none of the C variables it reads`,
          /\blift\(/.test(written) && !/\b(limit|level|origin)\b/.test(written),
          `${shown(built)}\n${written}`
        )
        const flags = IS_MACHO ? ["-gU"] : ["-g", "--defined-only", ...(kind === "shared" ? ["-D"] : [])]
        const nm = spawnSync(nmTool, [...flags, file], limit)
        const variables = nm.stdout.split("\n").filter((l) => /\b_?(limit|level|origin)$/.test(l))
        check(
          `interop-lib c-globals-${kind}: the library exports the function and no C variable`,
          nm.status === 0 && /\b_?lift$/m.test(nm.stdout) && variables.length === 0,
          shown(nm)
        )
        const exe = path.join(out, "host")
        const line = ["-Wall", "-Werror", "-I", out, "-I", path.join(root, "runtime"), globalsHost, file]
        line.push(`-Wl,-rpath,${out}`, "-lm", "-pthread", "-o", exe)
        const linked = spawnSync("clang", line, limit)
        const ran = linked.status === 0 ? spawnSync(exe, [], limit) : linked
        check(
          `interop-lib c-globals-${kind}: a host with variables of those names links it, and each side keeps its own`,
          ran.status === 0 && ran.stdout === "22 100 200 300\n",
          shown(ran)
        )
      })
    )
    // --- WP99 S15: a type the header writes, one directory each ---
    // `tests/interop/header-<shape>/` holds a library, the C host that calls
    // it through its header, and what the host prints. The header is also read
    // alone, by the strictest C and C++ a host's own build might be.
    const shapesDir = path.join(root, "tests", "interop")
    const shapes = fs.readdirSync(shapesDir).filter((name) => name.startsWith("header-"))
    await Promise.all(
      shapes.map(async (shape) => {
        const dir = path.join(shapesDir, shape)
        // The host calls what `shapes.ts` exports too, so the build names it.
        const sources = ["lib.ts", "shapes.ts"]
          .map((name) => path.join(dir, name))
          .filter((source) => fs.existsSync(source))
        const { out, file, built } = await buildLibrary(shape, "static", [], sources)
        check(`interop-lib ${shape}: the library builds`, built.status === 0, shown(built))
        const strict = ["-Wall", "-Wextra", "-Werror", "-I", out, "-I", path.join(root, "runtime")]
        // `-pedantic` in C only: `runtime/nish.h`, which every header includes,
        // ends its structs in a flexible array member, and C++ has none.
        for (const [language, standard, ...pedantic] of [
          ["c", "c11", "-pedantic"],
          ["c", "c2x", "-pedantic"],
          ["c++", "c++17"],
          ["c++", "c++20"],
        ]) {
          const alone = [...pedantic, `-std=${standard}`, "-fsyntax-only", "-x", language]
          const read = spawnSync("clang", [...strict, ...alone, path.join(out, "lib.h")], limit)
          check(`interop-lib ${shape}: the header is ${standard}`, read.status === 0, shown(read))
        }
        const exe = path.join(out, "host")
        const line = [...strict, path.join(dir, "host.c"), file, "-lm", "-pthread", "-o", exe]
        const linked = spawnSync("clang", line, limit)
        const ran = linked.status === 0 ? spawnSync(exe, [], limit) : linked
        const expected = fs.readFileSync(path.join(dir, "expected.out"), "utf8")
        check(
          `interop-lib ${shape}: a C host calls every export through it`,
          ran.status === 0 && ran.stdout === expected,
          shown(ran)
        )
      })
    )
  }
}

export const hppSections = async () => {
  if (!picks("hpp")) {
    return
  }
  // --- WP99 S18: `--emit-hpp`, the C++ header over the C one ---
  // `tests/hpp/<case>/` holds a library, a C++ host that reaches it through
  // `lib.hpp` alone, and what the host prints under every standard below.
  if (!selects("hpp")) {
    return
  }
  if (!HAS_CLANG) {
    skip("hpp: the libraries and their C++ hosts are built with clang, and clang is missing")
    return
  }
  const limit = { encoding: "utf8", timeout: 120_000 }
  const work = path.join(buildDir, "hpp")
  fs.rmSync(work, { recursive: true, force: true })
  fs.mkdirSync(work, { recursive: true })
  const hppDir = path.join(root, "tests", "hpp")
  const warnings = ["-Wall", "-Wextra", "-Werror"]
  // Writes both headers of `source` to `out`, `lib.hpp` unless `stem` says
  // other. A `nish.h` there would stand in for the runtime's own.
  const emit = (source, out, stem = "lib", args = []) => {
    const line = [source, "-o", `${out}/`, "--emit-header", path.join(out, `c-${stem}.h`)]
    line.push("--emit-hpp", path.join(out, `${stem}.hpp`), ...args)
    return spawnAsync(NISH, withAllowPanics(NISH, line), { cwd: root, ...limit })
  }
  // The plan's two standards, then the two shapes clang's library may not
  // have: a real `std::expected`, and a host built without exceptions.
  const gxx = "g++"
  const HAS_GXX = has(gxx) && !IS_MACHO
  const hasExpected =
    HAS_GXX &&
    spawnSync(gxx, ["-std=c++23", "-x", "c++", "-fsyntax-only", "-"], {
      input: "#include <expected>\n#ifndef __cpp_lib_expected\n#error none\n#endif\n",
      ...limit,
    }).status === 0
  const compilers = [
    ["clang++", "-std=c++17"],
    ["clang++", "-std=c++23"],
  ]
  if (HAS_GXX) {
    compilers.push([gxx, "-std=c++17", "-fno-exceptions"])
  } else {
    skip("hpp: the hosts built with -fno-exceptions, which are g++'s")
  }
  if (hasExpected) {
    compilers.push([gxx, "-std=c++23"])
  } else {
    skip(
      "hpp: `std::expected` itself, and one program of a C++17 and a C++23 unit, which need a g++ whose C++23 library has it"
    )
  }

  const names = fs.readdirSync(hppDir)
  const built = {}
  await Promise.all(
    names.map(async (name) => {
      const dir = path.join(hppDir, name)
      const out = path.join(work, name)
      fs.mkdirSync(out)
      const archive = path.join(out, "liblib.a")
      const lib = await emit(path.join(dir, "lib.ts"), out, "lib", ["--lib", "static", "--link", archive])
      check(`hpp ${name}: the library builds, and writes both headers`, lib.status === 0, shown(lib))
      if (lib.status !== 0) {
        return
      }
      built[name] = { out, archive }
      const expected = fs.readFileSync(path.join(dir, "expected.out"), "utf8")
      await Promise.all(
        compilers.map(async ([cxx, ...flags], i) => {
          const exe = path.join(out, `host${i}`)
          const line = [...flags, ...warnings, "-I", out, "-I", path.join(root, "runtime")]
          line.push(path.join(dir, "host.cpp"), archive, "-lm", "-pthread", "-o", exe)
          const linked = await spawnAsync(cxx, line, limit)
          const ran = linked.status === 0 ? await spawnAsync(exe, [], limit) : linked
          check(
            `hpp ${name}: a ${cxx} ${flags.join(" ")} host prints what it should`,
            ran.status === 0 && ran.stdout === expected,
            shown(ran)
          )
        })
      )
    })
  )

  const syntax = (file, include, ...flags) => {
    const line = ["-std=c++17", "-fsyntax-only", ...warnings, ...flags]
    line.push("-I", include, "-I", path.join(root, "runtime"), file)
    return spawnAsync("clang++", line, limit)
  }

  if (built.handles) {
    const header = fs.readFileSync(path.join(built.handles.out, "lib.hpp"), "utf8")
    check(
      "hpp handles: a handle class's constructor is named as not wrapped, and has no wrapper",
      header.includes(
        "/* Door.constructor(this: Door, id: number): void: not wrapped; call an exported function that opens one. */"
      ) && !header.includes("Door_constructor"),
      header
    )
  }

  if (built.values) {
    const { out, archive } = built.values
    const header = fs.readFileSync(path.join(out, "lib.hpp"), "utf8")
    check(
      "hpp values: a function the C header does not declare is named with its reason, and not declared",
      ["c-lib.h", "lib.hpp"].every((file) => {
        const text = fs.readFileSync(path.join(out, file), "utf8")
        return (
          text.includes(
            "/* countDigits(digits: integer<0, 9>[]): number: not declared; no C spelling for one of its types. */"
          ) && !/\bcountDigits\(/.test(text.replace(/\/\*[\s\S]*?\*\//g, ""))
        )
      }),
      header
    )

    // One program from a C++17 and a C++23 unit.
    if (hasExpected) {
      const unit = path.join(hppDir, "values", "unit.cpp")
      const object = async (name, ...flags) => {
        const file = path.join(out, `${name}.o`)
        const line = ["-c", "-O0", `-DUNIT=${name}`, ...flags, ...warnings]
        line.push("-I", out, "-I", path.join(root, "runtime"), unit, "-o", file)
        return [file, await spawnAsync(gxx, line, limit)]
      }
      const [[old, oldBuilt], [fresh, freshBuilt]] = await Promise.all([
        object("old", "-std=c++17"),
        object("fresh", "-std=c++23", "-DUNIT_MAIN"),
      ])
      const exe = path.join(out, "mixed")
      const line = [old, fresh, archive, "-lm", "-pthread", "-o", exe]
      const linked = await spawnAsync(gxx, line, limit)
      const ran = linked.status === 0 ? await spawnAsync(exe, [], limit) : linked
      check(
        "hpp values: a C++17 and a C++23 unit of one program each keep their own result type",
        ran.status === 0 && ran.stdout === "4 4 -8 -8\n",
        [oldBuilt, freshBuilt, ran].map(shown).join("\n")
      )
    }
  }

  // The namespace is the file's name made an identifier no header has.
  const named = path.join(work, "names-of-files")
  fs.mkdirSync(named)
  const one = path.join(named, "one.ts")
  fs.writeFileSync(one, "export const one = (): i32 => 1;\n")
  const other = path.join(named, "other.ts")
  fs.writeFileSync(other, "export const other = (): i32 => 2;\n")
  const stems = [
    ["my-lib", "my_lib", one, "one"],
    ["class", "class_", other, "other"],
    ["2d", "n2d", one, "one"],
    ["_x", "n_x", one, "one"],
    ["std", "std_", one, "one"],
    ["nish", "nish_", one, "one"],
    ["EOF", "EOF_", one, "one"],
    ["rand", "rand_", one, "one"],
    ["div", "div_", one, "one"],
    ["at_quick_exit", "at_quick_exit_", one, "one"],
  ]
  await Promise.all(
    stems.map(async ([stem, space, source, fn]) => {
      const wrote = await emit(source, named, stem)
      const user = path.join(named, `${stem}-user.cpp`)
      fs.writeFileSync(user, `#include "${stem}.hpp"\nint use() { return ${space}::${fn}(); }\n`)
      const read = wrote.status === 0 ? await syntax(user, named) : wrote
      check(`hpp: ${stem}.hpp declares namespace ${space}`, read.status === 0, shown(read))
    })
  )
  // The other two endings a C++ header has are no part of the name either.
  await Promise.all(
    [".hh", ".hxx"].map(async (ending) => {
      const file = path.join(named, `ended${ending}`)
      const line = [
        one,
        "-o",
        `${named}/`,
        "--emit-header",
        path.join(named, "c-ended.h"),
        "--emit-hpp",
        file,
      ]
      const wrote = await spawnAsync(NISH, withAllowPanics(NISH, line), { cwd: root, ...limit })
      check(
        `hpp: ended${ending} declares namespace ended`,
        wrote.status === 0 && fs.readFileSync(file, "utf8").includes("\nnamespace ended {\n"),
        shown(wrote)
      )
    })
  )
  const both = path.join(named, "both.cpp")
  fs.writeFileSync(
    both,
    `#include "my-lib.hpp"\n#include "class.hpp"\n#include "my-lib.hpp"\nint use() { return my_lib::one() + class_::other(); }\n`
  )
  const read = await syntax(both, named)
  check(
    "hpp: one C++ file includes two libraries' headers, and one of them twice",
    read.status === 0,
    shown(read)
  )

  // C keeps a struct's tag apart from a function, so one library may have both
  // under one name: the namespace takes the function, and not the C one too.
  fs.writeFileSync(
    path.join(named, "point.ts"),
    `export interface Point {
  x: i32;
}
export const first = (p: Point): i32 => p.x;
`
  )
  const tagged = path.join(named, "tagged.ts")
  fs.writeFileSync(
    tagged,
    `import { first, Point as P } from "./point";
export const Point = (x: i32): P => ({ x });
export const firstOf = (p: P): i32 => first(p);
`
  )
  const tag = await emit(tagged, named, "tagged")
  const tagUser = path.join(named, "tagged-user.cpp")
  fs.writeFileSync(
    tagUser,
    `#include "tagged.hpp"\nint use() { return tagged::firstOf(tagged::Point(1)); }\n`
  )
  const tagRead = tag.status === 0 ? await syntax(tagUser, named) : tag
  check(
    "hpp: a function named as another module's struct is the one the namespace has",
    tagRead.status === 0,
    shown(tagRead)
  )

  // <stdlib.h>, <ctype.h> and <stdio.h> have these, and the C++ headers the
  // generated one includes bring all three in.
  const taken = path.join(named, "taken.ts")
  fs.writeFileSync(
    taken,
    `export const rand = (): i32 => 1;
export const div = (a: i32): i32 => a;
export const toupper = (c: i32): i32 => c;
export const isinf = (x: i32): i32 => x;
export const wcscat = (x: i32): i32 => x;
export enum SEEK {
  SET = 1,
}
export const seek = (s: SEEK): SEEK => s;
`
  )
  const refused = await emit(taken, named, "taken")
  check(
    "hpp: a function or an enum member C spells like the C library's is refused",
    refused.status === 1 &&
      ["rand", "div", "toupper", "isinf", "wcscat", "SEEK_SET"].every((name) =>
        refused.stderr.includes(`is \`${name}\` in C,`)
      ),
    shown(refused)
  )

  // Command lines that cannot write one.
  const h = path.join(named, "x.h")
  const hpp = path.join(named, "x.hpp")
  for (const [claim, args, message] of [
    ["without --emit-header", ["--emit-hpp", hpp], "--emit-hpp needs --emit-header <file.h>"],
    [
      "over the C header",
      ["--emit-header", h, "--emit-hpp", path.join(named, ".", "..", path.basename(named), "x.h")],
      "--emit-hpp and --emit-header name one file",
    ],
    [
      "over the C header, one of them spelled from the working directory",
      ["--emit-header", path.relative(root, h), "--emit-hpp", h],
      "--emit-hpp and --emit-header name one file",
    ],
    [
      "over the C header, in a directory neither has made yet",
      [
        "--emit-header",
        path.relative(root, path.join(named, "new", "x.h")),
        "--emit-hpp",
        path.join(named, "new", "x.h"),
      ],
      "--emit-hpp and --emit-header name one file",
    ],
    ["with no file", ["--emit-hpp"], "--emit-hpp needs a file"],
    [
      "with --emit-ts",
      ["--emit-ts", `${named}/`, "--emit-hpp", hpp],
      "`--emit-hpp` cannot be used with --emit-ts,",
    ],
  ]) {
    const r = await spawnAsync(NISH, withAllowPanics(NISH, [one, ...args]), { cwd: root, ...limit })
    check(
      `hpp: --emit-hpp ${claim} is refused`,
      r.status === 2 && r.stderr.includes(message) && !fs.existsSync(h) && !fs.existsSync(hpp),
      shown(r)
    )
  }
}

export const rustSections = async () => {
  if (!picks("rust")) {
    return
  }
  // --- WP99 S16: a Nish library from Rust, and a Rust one from Nish ---
  if (!selects("rust")) {
    return
  }
  await runRustChecks({ has, hasClang: HAS_CLANG, check, skip, shown, nishFile: NISH, root, buildDir })
}

export const stdJsonValueRangesSections = async () => {
  if (!picks("stdJsonValueRanges")) {
    return
  }
  // `parseRanged`'s ranges are the ones a finding is placed by, and Spectral's
  // come from jsonc-parser: every value and key of `tests/json-ranges/` has to be
  // where jsonc-parser 2.2 put it, driven as `@stoplight/json` drives it, from
  // `parseRanged` and from `parseTextRanged`, natively and under Node.
  // `scripts/gen-json-ranges.mjs` recorded those, so nothing here installs a
  // parser.
  if (!only || "std_json_value_ranges".includes(only)) {
    const at = (name) => pathToFileURL(path.join(root, "tests", "json-ranges", name)).href
    const { documents } = await import(at("corpus.mjs"))
    const { KNOWN_DIFFERENCES, documentArguments, rangeProblems, readFixture } = await import(
      at("compare.mjs")
    )
    const fixture = path.join(root, "tests", "json-ranges", "ranges.json")
    const recorded = readFixture(fs.existsSync(fixture) ? fs.readFileSync(fixture, "utf8") : "")
    const entry = path.join(linkDir, "std_json_value_ranges", "reference.ts")
    const outDir = path.join(buildDir, "link", "std_json_value_ranges_reference") + path.sep
    fs.rmSync(outDir, { recursive: true, force: true })
    const args = documentArguments(recorded)
    /** Hold what `run` answers for the arguments of each of the two methods that record ranges. */
    const held = (where, run) => {
      for (const method of ["parseRanged", "parseTextRanged"]) {
        const ran = run([method, ...args])
        const problems = ran.status === 0 ? rangeProblems(documents, recorded, ran.stdout) : [shown(ran)]
        check(
          `link/std_json_value_ranges: every value and key range ${method} gives in tests/json-ranges is jsonc-parser's, or a known difference, ${where}`,
          problems.length === 0,
          problems.join("\n")
        )
      }
    }
    // `-e` has no script path, and `process.argv[0]` is one: the entry stands in.
    held("under Node", (given) => runUnderPrelude(entry, [entry, ...given], "main", { timeout: 60_000 }))
    if (HAS_CLANG) {
      const app = path.join(outDir, "app")
      const built = spawnNish([entry, "-o", outDir, "--link", app, ...linkProfile("std_json_value_ranges")], {
        cwd: root,
        encoding: "utf8",
        timeout: 300_000,
      })
      held("natively", (given) =>
        built.status === 0 ? spawnSync(app, given, { encoding: "utf8", timeout: 60_000 }) : built
      )
    } else {
      skip("skipped: link/std_json_value_ranges: no clang, so reference.ts is not built natively")
    }
    // The comparison has to be able to fail: each of these is one thing wrong
    // with an otherwise right run, and the message that must name it.
    const one = {
      name: "one",
      text: '{"é":[1]}',
      ranges: [
        ["", 0, 9],
        ["/é", 5, 3, 1, 3],
        ["/é/0", 6, 1],
      ],
    }
    const right = "document 0\n$ 0 10\n$/kc3a9 6 9 1 5\n$/kc3a9/i0 7 8\n"
    const compared = (output, { of = [one], recorded: against = of, known = [] } = {}) =>
      rangeProblems(of, { documents: against }, output, known).join("\n")
    // What `parseRanged` answers for a value one unit long, listed as known.
    const long = { document: "one", pointer: "/é/0", range: "value", answer: "6..8" }
    const stale = "ranges.json is not of corpus.mjs's documents: run node scripts/gen-json-ranges.mjs"
    const unreadable = (text) =>
      rangeProblems([one], readFixture(text), "document 0\n").join("\n").split("\n")[0]
    const wrong = [
      ["a right run", compared(right), ""],
      [
        "a key without its opening quote",
        compared(right.replace(" 1 5", " 2 5")),
        "one: key /é: Nish 2..4, jsonc-parser 1..4",
      ],
      [
        "a value one unit long",
        compared(right.replace(" 7 8", " 7 9")),
        "one: value /é/0: Nish 6..8, jsonc-parser 6..7",
      ],
      [
        "an offset inside a character",
        compared(right.replace(" 1 5", " 3 5")),
        "one: key /é: Nish byte 3, not at a character..4, jsonc-parser 1..4",
      ],
      [
        "a value not printed",
        compared(right.replace("$/kc3a9/i0 7 8\n", "")),
        "one: value /é/0: Nish none, jsonc-parser 6..7",
      ],
      ["a value not recorded", compared(`${right}$/i0 7 8\n`), "one: value /0: Nish 6..7, jsonc-parser none"],
      ["a refused document", compared("document -3\n"), "one: Nish answers -3"],
      ["a document not printed", compared(""), "0 documents printed, 1 recorded\none: Nish answers nothing"],
      [
        "a document with no ranges",
        compared("document 0\n", { recorded: [{ ...one, ranges: [] }] }),
        "one: no range is recorded",
      ],
      ["an empty corpus and fixture", compared("", { of: [] }), stale],
      ["a fixture of another corpus", compared("", { recorded: [] }), stale],
      ["a fixture that is missing", unreadable(""), stale],
      ["a fixture with no documents", unreadable("{}"), stale],
      ["a fixture whose document has no list of ranges", unreadable('{"documents":[{"name":"one"}]}'), stale],
      [
        "a fixture with a range that is not a list",
        unreadable('{"documents":[{"name":"one","text":"1","ranges":[null]}]}'),
        stale,
      ],
      ["a line that is no range", compared(`${right}$ 7\n`), 'one: Nish prints "$ 7", which is no range'],
      [
        "a character of two units",
        compared("document 0\n$ 0 6\n", { of: [{ name: "two", text: '"\u{1f600}"', ranges: [["", 0, 4]] }] }),
        "",
      ],
      ["a known difference", compared(right.replace(" 7 8", " 7 9"), { known: [long] }), ""],
      [
        "another wrong range where a difference is known",
        compared(right.replace(" 7 8", " 0 0"), { known: [long] }),
        "one: value /é/0: Nish 0..0, jsonc-parser 6..7, and the known difference is 6..8",
      ],
      [
        "no range where a difference is known",
        compared(right.replace("$/kc3a9/i0 7 8\n", ""), { known: [long] }),
        "one: value /é/0: Nish none, jsonc-parser 6..7, and the known difference is 6..8",
      ],
      [
        "a known difference that is gone",
        compared(right, { known: [long] }),
        "one: value /é/0: a known difference that no longer differs",
      ],
    ].filter(([, got, want]) => got !== want)
    check(
      `link/std_json_value_ranges: the comparison with jsonc-parser reports a moved, missing, extra or refused range, an empty or unreadable fixture, a wrong answer at a known difference and a stale one of its ${KNOWN_DIFFERENCES.length} known differences`,
      wrong.length === 0,
      wrong.map(([what, got, want]) => `${what}\n  want ${want}\n  got  ${got}`).join("\n")
    )
  }
}

export const yamlJsonOptionsNodeSections = () => {
  if (!picks("yamlJsonOptionsNode")) {
    return
  }
  // The YAML options answer under Node what they answer natively: a resolved key
  // is spelled with JavaScript's own number text there, and NaN and the
  // infinities are V8's. The program names each check it makes, so its native
  // `expected.out` is the oracle.
  if (selects("yaml-json-options-node", "std_yaml_json_options")) {
    const dir = path.join(linkDir, "std_yaml_json_options")
    const out = path.join(buildDir, "yaml-json-options-node")
    fs.rmSync(out, { recursive: true, force: true })
    const emitted = spawnNish([path.join(dir, "main.ts"), "--allow-panics", "--emit-ts", out], {
      cwd: root,
      encoding: "utf8",
      timeout: 120_000,
    })
    const run =
      emitted.status === 0
        ? spawnSync("node", [...emitTsNodeFlags, path.join(out, "entry.ts")], {
            cwd: root,
            encoding: "utf8",
            timeout: 120_000,
          })
        : emitted
    check(
      "yaml-json-options-node: the options program prints its native output under --emit-ts and Node",
      run.status === 0 && run.stdout === fs.readFileSync(path.join(dir, "expected.out"), "utf8"),
      shown(run)
    )
  }
}

export const stdJsonRecoverSections = async () => {
  if (!picks("stdJsonRecover")) {
    return
  }
  // What a golden cannot show of `nish/json-recover`: its errors and its partial
  // trees come from jsonc-parser. Every error and every value of
  // `tests/json-recover/` has to be what jsonc-parser 2.2 made of the document,
  // driven as `@stoplight/json` drives it, with comments accepted and refused,
  // natively, under Node and in the `--emit-ts` output.
  // `scripts/gen-json-recover.mjs` recorded those, so nothing here installs a
  // parser.
  if (selects("std_json_recover")) {
    const at = (name) => pathToFileURL(path.join(root, "tests", "json-recover", name)).href
    const { documents } = await import(at("corpus.mjs"))
    const { MODES, asEmitted, documentArguments, readFixture, recoverProblems } = await import(
      at("compare.mjs")
    )
    const fixture = path.join(root, "tests", "json-recover", "recovered.json")
    const recorded = readFixture(fs.existsSync(fixture) ? fs.readFileSync(fixture, "utf8") : "")
    const entry = path.join(linkDir, "std_json_recover", "reference.ts")
    const outDir = path.join(buildDir, "link", "std_json_recover_reference") + path.sep
    fs.rmSync(outDir, { recursive: true, force: true })
    const args = documentArguments(recorded)
    const held = (where, run, answers = recorded) => {
      for (const mode of MODES) {
        const ran = run([mode, ...args])
        const problems =
          ran.status === 0 ? recoverProblems(documents, answers, mode, ran.stdout) : [shown(ran)]
        check(
          `link/std_json_recover: every error and value read from tests/json-recover, ${mode === "strict" ? "comments refused" : "comments accepted"}, is jsonc-parser's, ${where}`,
          problems.length === 0,
          problems.join("\n")
        )
      }
    }
    // `-e` has no script path, and `process.argv[0]` is one: the entry stands in.
    held("under Node", (given) => runUnderPrelude(entry, [entry, ...given], "main", { timeout: 60_000 }))
    if (HAS_CLANG) {
      const app = path.join(outDir, "app")
      const built = spawnNish([entry, "-o", outDir, "--link", app, ...linkProfile("std_json_recover")], {
        cwd: root,
        encoding: "utf8",
        timeout: 300_000,
      })
      held("natively", (given) =>
        built.status === 0 ? spawnSync(app, given, { encoding: "utf8", timeout: 60_000 }) : built
      )
    } else {
      skip("skipped: link/std_json_recover: no clang, so reference.ts is not built natively")
    }
    // The `--emit-ts` output reads a string as text, not as one unit per byte, so
    // a byte that goes through a string there has to be part of a whole character.
    const emitted = spawnNish(
      [entry, "--emit-ts", path.join(outDir, "ts"), ...linkProfile("std_json_recover")],
      {
        cwd: root,
        encoding: "utf8",
        timeout: 60_000,
      }
    )
    held(
      "in the --emit-ts output",
      (given) =>
        emitted.status === 0
          ? spawnSync("node", [...emitTsNodeFlags, path.join(outDir, "ts", "entry.ts"), ...given], {
              encoding: "utf8",
              timeout: 60_000,
            })
          : emitted,
      asEmitted(recorded)
    )
    // The documents whose answer is known to differ from jsonc-parser's as it
    // stands are recorded with the difference, so there have to be some.
    for (const kind of ["quirk", "past"]) {
      check(
        `link/std_json_recover: the corpus holds documents marked ${kind}`,
        recorded.documents.some((marked) => marked[kind] === true)
      )
    }
    // The comparison has to be able to fail: each of these is one thing wrong
    // with an otherwise right run, and the message that must name it.
    const one = {
      name: "one",
      text: '{"é":[1,]}//',
      errors: [["ValueExpected", 8, 1]],
      strict: [
        ["ValueExpected", 8, 1],
        ["InvalidCommentToken", 10, 2],
      ],
      rows: [
        [[], 0, 10, "{"],
        [["é"], 5, 9, "[", 1, 4],
        [["é", 0], 6, 7, "n1"],
      ],
    }
    const right = "document tree\nerror ValueExpected 9 10\n$ { 0 11\n$/kc3a9 [ 6 10 1 5\n$/kc3a9/i0 n1 7 8\n"
    const compared = (output, { of = [one], recorded: against = of, mode = "comments" } = {}) =>
      recoverProblems(of, { documents: against }, mode, output).join("\n")
    const stale = "recovered.json is not of corpus.mjs's documents: run node scripts/gen-json-recover.mjs"
    const unreadable = (text) =>
      recoverProblems([one], readFixture(text), "comments", "document none\n").join("\n").split("\n")[0]
    const strictRight = right.replace("9 10\n", "9 10\nerror InvalidCommentToken 11 13\n")
    const wrong = [
      ["a right run", compared(right), ""],
      ["a right run with comments refused", compared(strictRight, { mode: "strict" }), ""],
      [
        "a comment not reported",
        compared(right, { mode: "strict" }),
        'one: Nish "$ { 0 10", jsonc-parser "error InvalidCommentToken 10 12"',
      ],
      [
        "an error at another place",
        compared(right.replace("9 10", "8 10")),
        'one: Nish "error ValueExpected 7 9", jsonc-parser "error ValueExpected 8 9"',
      ],
      [
        "another error",
        compared(right.replace("ValueExpected", "CommaExpected")),
        'one: Nish "error CommaExpected 8 9", jsonc-parser "error ValueExpected 8 9"',
      ],
      [
        "an error not reported",
        compared(right.replace("error ValueExpected 9 10\n", "")),
        'one: Nish "$ { 0 10", jsonc-parser "error ValueExpected 8 9"',
      ],
      [
        "a run that ends at the first error",
        compared("document tree\nerror ValueExpected 9 10\n"),
        'one: Nish "nothing", jsonc-parser "$ { 0 10"',
      ],
      [
        "a key at another place",
        compared(right.replace(" 1 5", " 2 5")),
        'one: Nish "$/kc3a9 [ 5 9 2 4", jsonc-parser "$/kc3a9 [ 5 9 1 4"',
      ],
      [
        "an offset inside a character",
        compared(right.replace(" 1 5", " 3 5")),
        'one: Nish "$/kc3a9 [ 5 9 byte-3-inside-a-character 4", jsonc-parser "$/kc3a9 [ 5 9 1 4"',
      ],
      [
        "another value",
        compared(right.replace("n1", "n2")),
        'one: Nish "$/kc3a9/i0 n2 6 7", jsonc-parser "$/kc3a9/i0 n1 6 7"',
      ],
      ["a number written another way", compared(right.replace("n1", "n1.0")), ""],
      [
        "a value not printed",
        compared(right.replace("$/kc3a9/i0 n1 7 8\n", "")),
        'one: Nish "nothing", jsonc-parser "$/kc3a9/i0 n1 6 7"',
      ],
      [
        "a value not recorded",
        compared(`${right}$/i0 n1 7 8\n`),
        'one: Nish "$/i0 n1 6 7", jsonc-parser "nothing"',
      ],
      [
        "a refused document",
        compared("document -67\n").split("\n")[0],
        'one: Nish "-67", jsonc-parser "tree"',
      ],
      [
        "a document not printed",
        compared(""),
        '0 documents printed, 1 recorded\none: Nish "nothing", jsonc-parser "tree"',
      ],
      ["an empty corpus and fixture", compared("", { of: [] }), stale],
      ["a fixture of another corpus", compared("", { recorded: [] }), stale],
      ["a fixture that is missing", unreadable(""), stale],
      ["a fixture with no documents", unreadable("{}"), stale],
      [
        "a fixture whose document has no rows",
        unreadable('{"documents":[{"name":"one","text":"1"}]}'),
        stale,
      ],
      [
        "a fixture with an error that is not a list",
        unreadable('{"documents":[{"name":"one","text":"1","errors":[null],"rows":[]}]}'),
        stale,
      ],
      [
        "a character of two units",
        compared("document tree\n$ sf09f9880 0 6\n", {
          of: [{ name: "two", text: '"\u{1f600}"', errors: [], rows: [[[], 0, 4, "s\u{1f600}"]] }],
        }),
        "",
      ],
    ].filter(([, got, want]) => got !== want)
    check(
      "link/std_json_recover: the comparison with jsonc-parser reports a moved, missing, extra or other error or value, a refused document and an empty or unreadable fixture",
      wrong.length === 0,
      wrong.map(([what, got, want]) => `${what}\n  want ${want}\n  got  ${got}`).join("\n")
    )
  }

  // --- the credential store on a macOS Keychain (WP77 S2) ---
  // CI's `macos-keychain` job runs this section and fails on any SKIP. The
  // keychain is a file of the check's own, named by path in every command, so
  // the user's login keychain is never opened, locked or searched.
  if (selects("credential-keychain")) {
    if (process.platform !== "darwin") {
      skip(
        `credential-keychain: nish/credential on a throwaway Keychain (needs macOS and /usr/bin/security; this is ${process.platform})`
      )
    } else {
      const home = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "nish-keychain-")))
      fs.mkdirSync(path.join(home, "Library"))
      // The space holds the store to quoting the path too.
      const keychain = path.join(home, "throw away.keychain-db")
      const exe = path.join(home, "store")
      const options = { cwd: home, env: { ...process.env, HOME: home }, encoding: "utf8", timeout: 180000 }
      const security = (...args) => spawnSync("/usr/bin/security", args, options)
      const store = (role) => spawnSync(exe, [role, keychain], options)
      try {
        const made = [
          security("create-keychain", "-p", "throwaway", keychain),
          // No flag is no timeout and no lock on sleep.
          security("set-keychain-settings", keychain),
          security("unlock-keychain", "-p", "throwaway", keychain),
        ]
        check(
          "credential-keychain: a throwaway keychain is made and unlocked",
          made.every((r) => r.status === 0),
          made.map(shown).join("\n")
        )
        const built = spawnNish(
          [path.join(linkDir, "std_credential_keychain", "main.ts"), "-o", home + path.sep, "--link", exe],
          {
            cwd: root,
            encoding: "utf8",
            timeout: 300000,
          }
        )
        check("credential-keychain: the program builds", built.status === 0, shown(built))

        // What the store relies on from the tool itself, asked without the store.
        const added = spawnSync("/usr/bin/security", ["-i"], {
          ...options,
          input: `add-generic-password -U -s "probe" -a "a \\"b\\" \\\\" -w probe-secret "${keychain}"\n`,
        })
        check(
          "credential-keychain: security -i adds an item and prints no secret",
          added.status === 0 && !`${added.stdout}${added.stderr}`.includes("probe-secret"),
          shown(added)
        )
        const probe = security("find-generic-password", "-s", "probe", "-a", 'a "b" \\', "-w", keychain)
        check(
          "credential-keychain: its line parser takes the store's quoting",
          probe.status === 0 && probe.stdout === "probe-secret\n",
          shown(probe)
        )
        const absent = spawnSync("/usr/bin/security", ["-i"], {
          ...options,
          input: `find-generic-password -s "probe" -a "nobody" -w "${keychain}"\n`,
        })
        check(
          "credential-keychain: security -i ends with 44 for a missing item",
          absent.status === 44 && absent.stdout === "",
          shown(absent)
        )

        const suite = store("suite")
        check(
          "credential-keychain: the store's round trips, quoting, limits and index",
          suite.status === 0,
          shown(suite)
        )
        const service = 'nish "credential" \\ test'
        const item = security("find-generic-password", "-s", service, "-a", "alice", "-w", keychain)
        const kept = `nish-credential:${Buffer.from("second").toString("base64")}\n`
        check(
          "credential-keychain: the item holds the prefix and the secret's base64",
          item.status === 0 && item.stdout === kept,
          shown(item)
        )

        // Every process of the machine, sampled for as long as the store runs.
        // `security` is short-lived, and ps on macOS lists the processes first
        // and reads their arguments afterwards, so a child is often gone by then.
        // Each sample therefore holds the store's child still (SIGSTOP), and the
        // store runs until 20 samples had a live one, or for 60 s, which fails
        // below when none did.
        const samples = path.join(home, "ps.txt")
        const watch = [
          '"$1" churn "$2" & pid=$!',
          'echo "$pid"',
          "live=0",
          'while kill -0 "$pid" 2>/dev/null; do',
          '  pkill -STOP -P "$pid"',
          '  ps -axww -o ppid=,stat=,args= >"$3.now"',
          '  pkill -CONT -P "$pid"',
          '  cat "$3.now" >>"$3"',
          '  if grep -Eq "^ *$pid +[^ ]+ +/usr/bin/security -i *$" "$3.now"; then live=$((live + 1)); fi',
          '  if [ "$live" -ge 20 ] || [ "$SECONDS" -ge 60 ]; then : >"$2.seen"; fi',
          "done",
          'wait "$pid"',
        ].join("\n")
        const watched = spawnSync("bash", ["-c", watch, "watch", exe, keychain, samples], options)
        const rows = fs.existsSync(samples) ? fs.readFileSync(samples, "utf8").split("\n") : []
        const pid = watched.stdout.split("\n")[0]
        const children = rows
          .map((row) => /^\s*(\d+)\s+(\S+)\s*(.*?)\s*$/.exec(row))
          .filter((m) => m && m[1] === pid)
          .map((m) => ({ stat: m[2], args: m[3] }))
        const started = children.filter(({ args }) => args === "/usr/bin/security -i")
        // A child sampled between the fork and the exec still shows the store's own arguments.
        const strange = children.filter(
          ({ args }) => args !== "/usr/bin/security -i" && args !== `${exe} churn ${keychain}`
        )
        // One that has ended and is not reaped has no arguments left to read, and
        // ps on macOS prints one of these in their place: `<defunct>` for a zombie,
        // or the name alone in parentheses. Any other text is reported.
        const unread = ["(security)", "(store)", "<defunct>"]
        const ended = ({ args }) => unread.includes(args)
        const others = strange.filter((child) => !ended(child))
        const spelled = (list) => [...new Set(list.map(({ stat, args }) => `${stat} ${args}`))].join(" | ")
        console.log(
          `      ${started.length} samples of security -i; left out as ended: ${spelled(strange.filter(ended)) || "none"}`
        )
        check(
          "credential-keychain: the only argument list the store starts is /usr/bin/security -i",
          watched.status === 0 && started.length > 0 && others.length === 0,
          `${shown(watched)}\n${started.length} seen; others: ${spelled(others)}`
        )
        const leaked = rows.filter(
          (row) => row.includes("hunter2") || row.includes(Buffer.from("hunter2").toString("base64"))
        )
        check(
          "credential-keychain: no process's arguments hold the secret",
          rows.length > 0 && leaked.length === 0,
          leaked.join("\n")
        )

        // Over ssh the tool answers 36 at once; in a session with a window server
        // it may wait on a dialog until the store's deadline. Neither is "not found".
        const locked = security("lock-keychain", keychain)
        const refused = store("get")
        console.log(`      locked, the store answers: ${refused.stdout.trim()}`)
        check(
          "credential-keychain: a locked keychain is an error and not a missing secret",
          locked.status === 0 &&
            /^get STORE: (the Keychain is locked|\/usr\/bin\/security did not finish: status -3)\n$/.test(
              refused.stdout
            ),
          `${shown(locked)}\n${shown(refused)}`
        )
        const unlocked = security("unlock-keychain", "-p", "throwaway", keychain)
        const again = store("get")
        check(
          "credential-keychain: unlocked, the secret is there again",
          unlocked.status === 0 && again.stdout.startsWith("get second: "),
          shown(again)
        )
        const dropped = security("delete-generic-password", "-s", service, "-a", "alice", keychain)
        const gone = store("get")
        check(
          "credential-keychain: an item deleted behind the store's back is not found",
          dropped.status === 0 && gone.stdout.startsWith("get NOT_FOUND: "),
          `${shown(dropped)}\n${shown(gone)}`
        )
      } finally {
        security("delete-keychain", keychain)
        fs.rmSync(home, { recursive: true, force: true })
      }
    }
  }

  // PKI-R7 against the real thing: a root the machine's administrator trusts is
  // trusted by a fetch, one it denies is not, and a setting narrowed to a host, an
  // application, a use or another policy denies but never trusts. The change is made in the
  // admin domain, because one in the user domain asks on the screen, and root
  // changes the admin domain on CI's runners without being asked. The
  // certificates go into the System keychain, because the admin domain lists
  // only those it finds there. Both are the whole machine's, so it runs only
  // where NISH_TRUST_SETTINGS_TEST says the machine is a throwaway one: CI's
  // macos-keychain job sets it, and an ordinary run on a Mac skips.
  if (selects("keychain-roots")) {
    if (process.platform !== "darwin" || process.env.NISH_TRUST_SETTINGS_TEST !== "1") {
      skip(
        `keychain-roots: pkiLoadSystemRoots and the macOS trust settings (needs macOS and NISH_TRUST_SETTINGS_TEST=1, which lets it change what the whole machine trusts; this is ${process.platform})`
      )
    } else {
      const home = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "nish-trust-")))
      const file = (name) => path.join(home, name)
      const systemKeychain = "/Library/Keychains/System.keychain"
      const env = { ...process.env }
      delete env.SSL_CERT_FILE
      delete env.SSL_CERT_DIR
      const options = { cwd: home, env, encoding: "utf8", timeout: 60000 }
      const timedOut = (r) => r.error?.code === "ETIMEDOUT"
      const pidFile = file("security.pid")
      /**
       * Runs `security` as root. The timeout reaches `sudo`, and a `security` it
       * left running could hold up the next one, so the shell records the process
       * id that `exec` keeps, and a call that times out is killed by that id.
       */
      const sudo = (args) => {
        fs.rmSync(pidFile, { force: true })
        const run = 'echo $$ > "$0" && exec /usr/bin/security "$@"'
        const r = spawnSync("sudo", ["-n", "/bin/sh", "-c", run, pidFile, ...args], options)
        if (timedOut(r) && fs.existsSync(pidFile)) {
          const pid = fs.readFileSync(pidFile, "utf8").trim()
          if (/^[1-9]\d*$/.test(pid)) {
            spawnSync("sudo", ["-n", "/bin/kill", "-KILL", pid], options)
          }
        }
        return r
      }
      const failed = (runs) =>
        runs
          .filter((r) => r.status !== 0)
          .map(shown)
          .join("\n")
      const refused = "HTTP_E_CERTIFICATE"
      const answered = "status 200"
      // One setting each, the options `security` narrows it with, and what a
      // fetch and a file's copy of the root come to under it. The denies fetch
      // nothing useful, since a root no setting trusts is refused anyway: what
      // they show is whether the file keeps it. The narrowed one carries every
      // narrowing at once, so ignoring a deny for any one of them keeps the root.
      const narrowed = [
        {
          ca: "tls",
          result: "trustRoot",
          by: ["-p", "ssl"],
          want: [answered, "kept"],
          says: "a trust for the TLS policy counts",
        },
        {
          ca: "host",
          result: "trustRoot",
          by: ["-p", "ssl", "-s", "localhost"],
          want: [refused, "kept"],
          says: "a trust for one host name does not count, even for that host",
        },
        {
          ca: "app",
          result: "trustRoot",
          by: ["-a", "/usr/bin/curl"],
          want: [refused, "kept"],
          says: "a trust for one application does not count",
        },
        {
          ca: "usage",
          result: "trustRoot",
          by: ["-u", "8"],
          want: [refused, "kept"],
          says: "a trust for one key usage does not count",
        },
        {
          ca: "mail",
          result: "trustRoot",
          by: ["-p", "smime"],
          want: [refused, "kept"],
          says: "a trust for the mail policy does not count",
        },
        {
          ca: "under",
          result: "trustAsRoot",
          by: [],
          want: [answered, "kept"],
          says: "a certificate another one signed counts when it is trusted as a root",
        },
        {
          ca: "deny",
          result: "deny",
          by: ["-p", "ssl", "-s", "other.example", "-a", "/usr/bin/curl", "-u", "8"],
          want: [refused, "dropped"],
          says: "a deny for one host, application and key usage still denies",
        },
        {
          ca: "maildeny",
          result: "deny",
          by: ["-p", "smime"],
          want: [refused, "kept"],
          says: "a deny for the mail policy does not count",
        },
      ]
      // `over` only signs `under`: it gets no setting and no server.
      const authorities = ["good", "bad", ...narrowed.map(({ ca }) => ca)]
      // What the machine has been given, for the end of the check to take back:
      // the certificates, and the result each one's setting has now.
      const installed = new Set()
      const settled = new Map()
      const trust = (ca, result, by = []) => {
        installed.add(ca)
        const r = sudo([
          "add-trusted-cert",
          "-d",
          "-r",
          result,
          ...by,
          "-k",
          systemKeychain,
          file(`${ca}.pem`),
        ])
        if (r.status === 0) {
          settled.set(ca, result)
        }
        return r
      }
      const distrust = (ca) => {
        const r = sudo(["remove-trusted-cert", "-d", file(`${ca}.pem`)])
        if (r.status === 0) {
          settled.delete(ca)
        }
        return r
      }
      /** The certificates a `dump-trust-settings` names, or null when it gives no answer. */
      const holds = (r) => {
        const none = `${r.stdout}${r.stderr}`.includes("No Trust Settings were found")
        return r.status === 0 || (none && r.status !== null)
          ? [...r.stdout.matchAll(/^Cert \d+: (.*)$/gm)].map(([, name]) => name).sort()
          : null
      }
      // What the admin domain held before this section, for its end to match.
      const heldBefore = holds(sudo(["dump-trust-settings", "-d"]))
      let server = null
      try {
        // A configuration file rather than `-addext`, which not every LibreSSL has.
        fs.writeFileSync(
          file("pki.cnf"),
          [
            "[req]",
            "distinguished_name = dn",
            "[dn]",
            "[ca]",
            "basicConstraints = critical,CA:TRUE",
            "keyUsage = critical,keyCertSign",
            "subjectKeyIdentifier = hash",
            // `[ca]` for a certificate another one signs. An OpenSSL that adds no
            // authority key identifier of its own would leave it without one, and
            // `nish/crypto/pki` then refuses it whatever the settings say.
            "[under]",
            "basicConstraints = critical,CA:TRUE",
            "keyUsage = critical,keyCertSign",
            "subjectKeyIdentifier = hash",
            "authorityKeyIdentifier = keyid",
            "[leaf]",
            "subjectAltName = DNS:localhost",
            "basicConstraints = CA:FALSE",
            "authorityKeyIdentifier = keyid",
            "",
          ].join("\n")
        )
        const openssl = (...args) => spawnSync("openssl", args, options)
        const makeKey = (name) =>
          openssl("ecparam", "-name", "prime256v1", "-genkey", "-noout", "-out", `${name}.key`)
        const selfSigned = (ca) => [
          makeKey(ca),
          openssl(
            ...["req", "-x509", "-new", "-sha256", "-config", "pki.cnf", "-extensions", "ca", "-days", "2"],
            ...["-key", `${ca}.key`, "-out", `${ca}.pem`, "-subj", `/CN=nish trust test ${ca} ${process.pid}`]
          ),
        ]
        const signedBy = (ca, name, extensions, subject) => [
          makeKey(name),
          openssl(
            ...["req", "-new", "-sha256", "-config", "pki.cnf", "-key", `${name}.key`, "-out", `${name}.csr`],
            ...["-subj", subject]
          ),
          openssl(
            ...["x509", "-req", "-sha256", "-in", `${name}.csr`, "-CA", `${ca}.pem`, "-CAkey", `${ca}.key`],
            ...["-set_serial", "2", "-days", "1", "-extfile", "pki.cnf", "-extensions", extensions],
            ...["-out", `${name}.pem`]
          ),
        ]
        const made = [
          ...selfSigned("over"),
          ...authorities.flatMap((ca) => [
            ...(ca === "under"
              ? signedBy("over", ca, "under", `/CN=nish trust test ${ca} ${process.pid}`)
              : selfSigned(ca)),
            ...signedBy(ca, `${ca}-leaf`, "leaf", "/CN=localhost"),
          ]),
        ]
        check(
          "keychain-roots: the authorities are made, with a leaf each",
          made.every((r) => r.status === 0),
          failed(made)
        )

        const exe = file("client")
        const built = spawnNish(
          [path.join(linkDir, "crypto_pki_roots_keychain", "main.ts"), "-o", home + path.sep, "--link", exe],
          { cwd: root, encoding: "utf8", timeout: 300000 }
        )
        check("keychain-roots: the program builds", built.status === 0, shown(built))

        // A process of its own, since every other step here blocks this one's event loop.
        fs.writeFileSync(
          file("server.mjs"),
          [
            'import fs from "node:fs"',
            'import https from "node:https"',
            "const ports = []",
            "for (const ca of process.argv.slice(2)) {",
            "  const pair = { key: fs.readFileSync(`${ca}-leaf.key`), cert: fs.readFileSync(`${ca}-leaf.pem`) }",
            '  const server = https.createServer(pair, (_, res) => res.end("ok"))',
            '  await new Promise((up) => server.listen(0, "localhost", up))',
            "  ports.push(server.address().port)",
            "}",
            'fs.writeFileSync("ports.now", ports.join(" "))',
            'fs.renameSync("ports.now", "ports")',
            "setTimeout(() => process.exit(0), 600000)",
            "",
          ].join("\n")
        )
        server = spawn(process.execPath, ["server.mjs", ...authorities], { cwd: home, env, stdio: "ignore" })
        const pause = new Int32Array(new SharedArrayBuffer(4))
        for (let waited = 0; !fs.existsSync(file("ports")) && waited < 30000; waited += 50) {
          Atomics.wait(pause, 0, 0, 50)
        }
        const up = fs.existsSync(file("ports"))
        check("keychain-roots: a server for each authority listens", up, "no ports after 30 s")
        const ports = up ? fs.readFileSync(file("ports"), "utf8").split(" ") : authorities.map(() => "1")
        const url = (ca) => `https://localhost:${ports[authorities.indexOf(ca)]}/`
        /**
         * What a fetch from the server of each of `cas` gives, in their order,
         * then whether each one's root survives in a file.
         */
        const fetches = (name, cas, want) => {
          const r = spawnSync(exe, [...cas.map(url), ...cas.map((ca) => file(`${ca}.pem`))], options)
          check(`keychain-roots: ${name}`, r.status === 0 && r.stdout === `${want.join("\n")}\n`, shown(r))
        }
        const both = ["good", "bad"]

        // A refusal below is the setting's doing only if nothing else is wrong
        // with that server or its certificates.
        fs.writeFileSync(
          file("all.pem"),
          authorities.map((ca) => fs.readFileSync(file(`${ca}.pem`), "utf8")).join("")
        )
        const sound = spawnSync(exe, authorities.map(url), {
          ...options,
          env: { ...env, SSL_CERT_FILE: file("all.pem") },
        })
        check(
          "keychain-roots: every server is answered when SSL_CERT_FILE holds the roots",
          sound.status === 0 && sound.stdout === `${answered}\n`.repeat(authorities.length),
          shown(sound)
        )

        fetches("neither root is trusted before a setting says so", both, [refused, refused, "kept", "kept"])

        const trusted = both.map((ca) => trust(ca, "trustRoot"))
        check(
          "keychain-roots: security trusts both roots",
          trusted.every((r) => r.status === 0),
          failed(trusted)
        )
        fetches("a root the admin settings trust is trusted", both, [answered, answered, "kept", "kept"])

        const denied = trust("bad", "deny")
        check("keychain-roots: security denies one of them", denied.status === 0, shown(denied))
        fetches("a root the admin settings deny is not, and the other still is", both, [
          answered,
          refused,
          "kept",
          "dropped",
        ])

        const removed = distrust("good")
        check("keychain-roots: security removes the other's setting", removed.status === 0, shown(removed))
        fetches("a root whose setting is removed is not trusted", both, [refused, refused, "kept", "dropped"])

        const set = narrowed.map(({ ca, result, by }) => trust(ca, result, by))
        check(
          "keychain-roots: security takes every narrowed setting",
          set.every((r) => r.status === 0),
          failed(set)
        )
        for (const { ca, want, says } of narrowed) {
          fetches(says, [ca], want)
        }
      } finally {
        if (server !== null) {
          server.kill("SIGKILL")
        }
        // The machine's own lists decide, before and after: a removal killed by
        // its timeout passes only if what it was to remove is gone, with the one
        // exception below, and any other failure still fails.
        options.timeout = 20000
        const calls = []
        const timed = (what, run) => {
          const start = Date.now()
          const r = run()
          calls.push({ what, ms: Date.now() - start, r })
          return r
        }
        /** A command that only lists, asked once more when it times out. */
        const list = (...args) => {
          const ask = () => timed(args[0], () => sudo(args))
          const first = ask()
          return timedOut(first) ? ask() : first
        }
        /**
         * Takes `cas` back with `remove`, and again those that a call which timed
         * out left behind. `listed` is what the machine holds of them, or null
         * when it cannot say.
         */
        const takeBack = (cas, remove, listed) => {
          const before = listed()
          for (const ca of cas) {
            remove(ca)
          }
          let left = listed()
          if (left !== null && left.length > 0 && calls.some(({ r }) => timedOut(r))) {
            for (const ca of left) {
              remove(ca)
            }
            left = listed()
          }
          return { before, left, clean: before?.length === cas.length && left?.length === 0 }
        }
        // The settings first: the admin domain lists only certificates it finds
        // in a keychain, so a setting left behind would not show afterwards.
        const added = [...installed]
        // The denies go last, so that what the exception below can leave behind
        // is never a trusted root.
        const denies = (ca) => settled.get(ca) === "deny"
        const newest = [...settled.keys()].reverse()
        const withSetting = [...newest.filter((ca) => !denies(ca)), ...newest.filter(denies)]
        const subject = (ca) => `nish trust test ${ca} ${process.pid}`
        const heldNow = () => holds(list("dump-trust-settings", "-d"))
        const settings = takeBack(
          withSetting,
          (ca) => timed(`remove-trusted-cert ${ca}`, () => distrust(ca)),
          () => {
            const held = heldNow()
            return held && withSetting.filter((ca) => held.includes(subject(ca)))
          }
        )
        const heldAfter = heldNow()
        // The exception: on CI's runners the removal that would leave the admin
        // domain empty hangs, whichever root it is for, and so does importing an
        // empty domain over it. Why is not known. So where the domain was empty
        // before, its last setting may stay, if it is a deny for a root made here
        // and every removal of it was killed by its timeout.
        const last = withSetting.at(-1)
        const stuck =
          heldBefore?.length === 0 &&
          settings.before?.length === withSetting.length &&
          settings.left?.length === 1 &&
          settings.left[0] === last &&
          denies(last) &&
          calls.filter(({ what }) => what === `remove-trusted-cert ${last}`).every(({ r }) => timedOut(r))
        const expected = stuck ? [subject(last)] : heldBefore
        const asBefore = expected !== null && JSON.stringify(heldAfter) === JSON.stringify(expected)
        const sha1 = (ca) =>
          new crypto.X509Certificate(fs.readFileSync(file(`${ca}.pem`))).fingerprint.replaceAll(":", "")
        const certificates = takeBack(
          added,
          (ca) =>
            timed(`delete-certificate ${ca}`, () =>
              sudo(["delete-certificate", "-Z", sha1(ca), systemKeychain])
            ),
          () => {
            const r = list("find-certificate", "-a", "-Z", systemKeychain)
            return r.status === 0 ? added.filter((ca) => r.stdout.includes(sha1(ca))) : null
          }
        )
        const told = calls.map(({ what, ms, r }) => `${what}: ${ms} ms, ${shown(r)}`).join("\n")
        for (const { what, ms } of calls.filter(({ r }) => timedOut(r))) {
          console.log(`NOTE  keychain-roots: security ${what} was killed by its timeout after ${ms} ms`)
        }
        if (stuck) {
          console.log(
            `NOTE  keychain-roots: the deny for "${subject(last)}" is still in the admin trust settings, since the removal that would empty them hangs`
          )
        }
        const removals = calls.filter(({ what }) => /^(remove|delete)-/.test(what))
        check(
          "keychain-roots: every setting and certificate is taken back, but for a last deny whose removal hangs",
          (settings.clean || stuck) &&
            asBefore &&
            certificates.clean &&
            removals.every(({ r }) => r.status === 0 || timedOut(r)),
          `settings ${JSON.stringify(settings)}, before ${JSON.stringify(heldBefore)}, after ${JSON.stringify(heldAfter)}\ncertificates ${JSON.stringify(certificates)}\n${told}`
        )
        fs.rmSync(home, { recursive: true, force: true })
      }
    }
  }

  // --- the credential store on a Linux Secret Service (WP77 S3) ---
  // First against a `secret-tool` made here, which can be told to fail in every
  // way the real one does and records what it was given; then against the real
  // one and a gnome-keyring-daemon of the check's own, on a bus of its own, so
  // the user's keyring is never opened.
  if (selects("credential-secret-service")) {
    if (process.platform !== "linux") {
      skip(
        `credential-secret-service: nish/credential on the Secret Service (needs Linux; this is ${process.platform})`
      )
    } else {
      const home = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "nish-secret-service-")))
      const exe = path.join(home, "store")
      const bin = path.join(home, "bin")
      const items = path.join(home, "items.json")
      const calls = path.join(home, "calls.jsonl")
      const index = path.join(home, "config", "tool", "credentials.index")
      const hex = (text) => Buffer.from(text).toString("hex")
      const b64 = (text) => Buffer.from(text).toString("base64")
      // MODE says how it fails: a comma-separated list of the words below. The
      // name of a command kills that command before it does anything. "moving"
      // has another process move the secret to a file just before a lookup.
      // "twice" has a second match in a locked collection: `clear` removes the
      // first and ends with 0, and only `search` still finds the other. "older"
      // has that match unlocked, with another secret in it.
      const stub = `#!${process.execPath}
const fs = require("node:fs")
const [command, ...args] = process.argv.slice(2)
const input = command === "store" ? fs.readFileSync(0) : Buffer.alloc(0)
fs.appendFileSync(${JSON.stringify(calls)}, JSON.stringify({ command, args, input: input.toString("latin1") }) + "\\n")
const mode = (process.env.MODE ?? "").split(",")
if (mode.includes(command)) process.kill(process.pid, "SIGKILL")
if (mode.includes("moving") && command === "lookup") {
  const env = { ...process.env, MODE: "full" }
  require("node:child_process").spawnSync(${JSON.stringify(exe)}, ["auto", "set", "alice", "new"], { env })
}
const file = ${JSON.stringify(items)}
const items = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : {}
const save = () => fs.writeFileSync(file, JSON.stringify(items))
const at = args.indexOf("--")
const key = args.slice(at + 1).join(" ")
const end = (status) => process.exit(status)
if (at < 0 || args.length - at !== 5) end(2)
if (mode.includes("absent")) end(1)
if (command === "store") {
  if (mode.includes("full")) end(1)
  // The real one keeps 8192 bytes, says so on stderr, and exits 0.
  items[key] = input.subarray(0, 8192).toString("latin1")
  save()
  if (mode.includes("killed")) process.kill(process.pid, "SIGKILL")
} else if (command === "search") {
  if (mode.includes("twice")) process.stdout.write("[/2]\\nlabel = tool\\n")
  else if (key in items) process.stdout.write("[/1]\\nlabel = tool\\n" + (mode.includes("locked") ? "" : "secret = " + items[key] + "\\n"))
} else if (command === "lookup") {
  if (mode.includes("locked") || !(key in items)) end(1)
  process.stdout.write(items[key])
} else if (command === "clear") {
  if (mode.includes("locked") || mode.includes("kept") || !(key in items)) end(1)
  if (mode.includes("older")) items[key] = "nish-credential:b2xkZXI="
  else delete items[key]
  save()
  if (mode.includes("cleared")) end(1)
  if (mode.includes("cut")) process.kill(process.pid, "SIGKILL")
}
`
      const env = { ...process.env, HOME: home, XDG_CONFIG_HOME: path.join(home, "config") }
      const options = { cwd: home, encoding: "utf8", timeout: 180000 }
      const shim = path.join(home, "move.so")
      // The MODE "moved" has another process store alice's secret anew, as auto
      // does, once the call has read the index.
      const moved = {
        LD_PRELOAD: shim,
        MOVE_AT: `/${hex("alice")}`,
        MOVE: `'${exe}' auto set alice new >/dev/null`,
      }
      // One call in a fresh process: its answer, where the account is then, and the detail.
      const call = (mode, ...args) => {
        const r = spawnSync(exe, args, {
          ...options,
          env: { ...env, PATH: bin, MODE: mode, ...(mode === "moved" ? moved : {}) },
        })
        return r.status === 0 ? r.stdout.replace(/\n$/, "") : shown(r)
      }
      const recorded = () =>
        fs.existsSync(calls)
          ? fs
              .readFileSync(calls, "utf8")
              .trimEnd()
              .split("\n")
              .map((line) => JSON.parse(line))
          : []
      const held = () => (fs.existsSync(items) ? JSON.parse(fs.readFileSync(items, "utf8")) : {})
      const listed = () =>
        fs.existsSync(index) ? fs.readFileSync(index, "utf8").split("\n").slice(1, -2).join("|") : "no index"
      const files = () => fs.readdirSync(path.dirname(index)).filter((name) => /^[0-9a-f]+$/.test(name))
      const reset = () => {
        for (const made of [items, calls, path.join(home, "config")]) {
          fs.rmSync(made, { recursive: true, force: true })
        }
      }
      // Each step is [mode, arguments, what the call prints, the index after it].
      const story = (name, steps, after = () => true) => {
        reset()
        const wrong = []
        for (const [mode, args, want, lines] of steps) {
          const got = call(mode, ...args)
          if (got !== want || listed() !== lines) {
            wrong.push(
              `${mode} ${args.join(" ").slice(0, 60)}\n  want ${want} [${lines}]\n  got  ${got} [${listed()}]`
            )
          }
        }
        const kept = after()
        check(
          `credential-secret-service: ${name}`,
          wrong.length === 0 && kept,
          `${wrong.join("\n")}\nafter: ${kept}\n${JSON.stringify(recorded())}`
        )
      }
      const tool = path.join(bin, "secret-tool")
      const inService = `secret-service ${hex("alice")}`
      const inFile = `file ${hex("alice")}`
      const inBoth = `file+secret-service ${hex("alice")}`
      const OK_SERVICE = "OK secret-service\n"
      const OK_FILE = "OK file\n"
      const GONE = "NOT_FOUND NOT_FOUND\nno secret for that account"
      const elsewhere = "another backend holds that account: delete it first"
      const service = (...args) => ["service", ...args]
      const auto = (...args) => ["auto", ...args]
      const file = (...args) => ["file", ...args]
      const key = "service tool account alice"
      try {
        fs.mkdirSync(bin)
        fs.writeFileSync(tool, stub, { mode: 0o755 })
        const built = spawnNish(
          [
            path.join(linkDir, "std_credential_secret_service", "main.ts"),
            "-o",
            home + path.sep,
            "--link",
            exe,
          ],
          { cwd: root, encoding: "utf8", timeout: 300000 }
        )
        check("credential-secret-service: the program builds", built.status === 0, shown(built))
        const source = path.join(linkDir, "std_credential_secret_service", "move.c")
        const cc = spawnSync(
          "clang",
          ["-O1", "-shared", "-fPIC", "-Wall", "-Werror", "-o", shim, source, "-ldl"],
          { cwd: root, encoding: "utf8", timeout: 120000 }
        )
        check("credential-secret-service: the shim that moves a secret builds", cc.status === 0, shown(cc))

        story(
          "each call runs secret-tool with the attributes after --, and the secret on stdin alone",
          [
            ["", service("set", "-w", "hunter2"), OK_SERVICE, `secret-service ${hex("-w")}`],
            ["", service("get", "-w"), "hunter2 secret-service\n", `secret-service ${hex("-w")}`],
            ["", service("delete", "-w"), "OK NOT_FOUND\n", ""],
          ],
          () => {
            const attributes = ["--", "service", "tool", "account", "-w"]
            const want = [
              {
                command: "store",
                args: ["--label=tool", ...attributes],
                input: `nish-credential:${b64("hunter2")}`,
              },
              { command: "lookup", args: attributes, input: "" },
              { command: "clear", args: attributes, input: "" },
              { command: "search", args: attributes, input: "" },
            ]
            return JSON.stringify(recorded()) === JSON.stringify(want) && files().length === 0
          }
        )
        story(
          "a secret of 6129 bytes is stored whole, and one of 6130 starts no tool",
          [
            ["", service("set", "alice", "#6129"), OK_SERVICE, inService],
            [
              "",
              service("set", "alice", "#6130"),
              "STORE secret-service\nthe secret is too long for the Secret Service backend",
              inService,
            ],
          ],
          () => recorded().length === 1 && held()[key].length === 8188
        )
        story("with no service, a store made with the backend keeps nothing", [
          ["absent", service("set", "alice", "x"), `STORE NOT_FOUND\n${tool} ended with status 1`, ""],
          ["", service("set", "alice", "x"), OK_SERVICE, inService],
          ["absent", service("get", "alice"), `STORE secret-service\n${tool} ended with status 1`, inService],
          [
            "absent",
            service("delete", "alice"),
            `STORE secret-service\n${tool} ended with status 1`,
            inService,
          ],
          ["", service("get", "alice"), "x secret-service\n", inService],
        ])
        story("a locked item is neither missing nor dropped", [
          ["", service("set", "alice", "x"), OK_SERVICE, inService],
          [
            "locked",
            service("get", "alice"),
            "STORE secret-service\nthe Secret Service item is locked or could not be read",
            inService,
          ],
          [
            "locked",
            service("delete", "alice"),
            "STORE secret-service\nthe Secret Service item is locked or could not be removed",
            inService,
          ],
          ["", service("get", "alice"), "x secret-service\n", inService],
        ])
        const matchLeft = "the Secret Service item is locked or could not be removed"
        story("a delete whose clear left a locked match keeps the line until that is gone", [
          ["", service("set", "alice", "x"), OK_SERVICE, inService],
          ["twice", service("delete", "alice"), `STORE secret-service\n${matchLeft}`, inService],
          ["", service("delete", "alice"), GONE, ""],
        ])
        story("a delete that cannot look after its clear keeps the line", [
          ["", service("set", "alice", "x"), OK_SERVICE, inService],
          [
            "search",
            service("delete", "alice"),
            `STORE secret-service\n${tool} did not finish: status 137`,
            inService,
          ],
          ["", service("delete", "alice"), GONE, ""],
        ])
        story("a delete whose clear failed after it worked drops the line", [
          ["", service("set", "alice", "x"), OK_SERVICE, inService],
          ["cleared", service("delete", "alice"), GONE, ""],
        ])
        story(
          "an item another program wrote is refused",
          [
            ["", service("set", "alice", "x"), OK_SERVICE, inService],
            ["", service("set", "bob", "y"), OK_SERVICE, `${inService}|secret-service ${hex("bob")}`],
          ],
          () => {
            const refused = [
              "hunter2",
              `nish-credential:${b64("x")}\n`,
              `nish-credentiaL:${b64("x")}`,
              "nish-credential:eA=",
              "nish-credential:e===",
              "nish-credential",
            ]
            return refused.every((value) => {
              fs.writeFileSync(items, JSON.stringify({ [key]: value }))
              return call("", ...service("get", "alice")).startsWith(
                "STORE secret-service\nthe Secret Service item is not one"
              )
            })
          }
        )
        story(
          "auto keeps a secret in a file when no service answers, and get and delete act on that file",
          [
            ["absent", auto("set", "alice", "x"), OK_FILE, inFile],
            ["", auto("get", "alice"), "x file\n", inFile],
            ["", auto("delete", "alice"), "OK NOT_FOUND\n", ""],
          ],
          () => recorded().length === 1 && files().length === 0
        )
        story(
          "auto moves a secret between a file and the service, and leaves no old copy",
          [
            ["full", auto("set", "alice", "one"), OK_FILE, inFile],
            ["", auto("set", "alice", "two"), OK_SERVICE, inService],
            ["", auto("get", "alice"), "two secret-service\n", inService],
          ],
          () => {
            const there = files().length === 0 && key in held()
            const back = call("full", ...auto("set", "alice", "three"))
            const read = call("", ...auto("get", "alice"))
            return (
              there && back === OK_FILE && read === "three file\n" && listed() === inFile && !(key in held())
            )
          }
        )
        story(
          "auto leaves the old secret stored when it cannot remove it",
          [
            ["", auto("set", "alice", "old"), OK_SERVICE, inService],
            [
              "full,locked",
              auto("set", "alice", "new"),
              "STORE secret-service\nthe Secret Service item is locked or could not be read",
              inService,
            ],
            [
              "full,kept",
              auto("set", "alice", "new"),
              "STORE secret-service\nthe Secret Service item is locked or could not be removed",
              inService,
            ],
            ["", auto("get", "alice"), "old secret-service\n", inService],
          ],
          () => files().length === 0
        )
        story(
          "auto moves to a file when the old item is gone, before or in spite of a failed clear",
          [
            ["", auto("set", "alice", "old"), OK_SERVICE, inService],
            ["full,cleared", auto("set", "alice", "new"), OK_FILE, inFile],
            ["", auto("set", "alice", "back"), OK_SERVICE, inService],
            ["full,cut", auto("set", "alice", "newer"), OK_FILE, inFile],
            ["", auto("set", "alice", "again"), OK_SERVICE, inService],
          ],
          () => {
            fs.rmSync(items)
            return call("full", ...auto("set", "alice", "last")) === OK_FILE && listed() === inFile
          }
        )
        const stopped = `${tool} did not finish: status 137`
        story(
          "a store that was stopped keeps its line, and auto writes no file over it",
          [
            ["killed", auto("set", "alice", "x"), `STORE secret-service\n${stopped}`, inService],
            ["", auto("get", "alice"), "x secret-service\n", inService],
            ["", auto("delete", "alice"), "OK NOT_FOUND\n", ""],
            ["killed", service("set", "alice", "y"), `STORE secret-service\n${stopped}`, inService],
            ["", service("get", "alice"), "y secret-service\n", inService],
          ],
          () => files().length === 0
        )
        story(
          "a delete removes the item and a file left beside it",
          [["", auto("set", "alice", "x"), OK_SERVICE, inService]],
          () => {
            fs.writeFileSync(path.join(path.dirname(index), hex("alice")), "old", { mode: 0o600 })
            const gone = call("", ...auto("delete", "alice")) === "OK NOT_FOUND\n" && listed() === ""
            return gone && files().length === 0 && !(key in held())
          }
        )
        story(
          "a store that was stopped over a file removes what it stored and keeps the file",
          [
            ["absent", auto("set", "alice", "old"), OK_FILE, inFile],
            ["killed", auto("set", "alice", "new"), `STORE file\n${stopped}`, inFile],
            ["", auto("get", "alice"), "old file\n", inFile],
          ],
          () => !(key in held())
        )
        story("a store made with one backend does not write over what another holds", [
          ["", service("set", "alice", "x"), OK_SERVICE, inService],
          ["", file("set", "alice", "y"), `STORE secret-service\n${elsewhere}`, inService],
          ["locked", file("set", "alice", "y"), `STORE secret-service\n${elsewhere}`, inService],
          ["absent", file("set", "alice", "y"), `STORE secret-service\n${elsewhere}`, inService],
          ["", file("get", "alice"), "x secret-service\n", inService],
          ["", file("delete", "alice"), "OK NOT_FOUND\n", ""],
          ["", file("set", "alice", "y"), OK_FILE, inFile],
          ["", service("set", "alice", "z"), `STORE file\n${elsewhere}`, inFile],
        ])
        story(
          "a line whose backend holds nothing is replaced (#3976)",
          [["", service("set", "alice", "x"), OK_SERVICE, inService]],
          () => {
            fs.rmSync(items)
            const toFile = call("", ...file("set", "alice", "y")) === OK_FILE && listed() === inFile
            fs.rmSync(path.join(path.dirname(index), hex("alice")))
            const toService =
              call("", ...service("set", "alice", "z")) === OK_SERVICE && listed() === inService
            return toFile && toService
          }
        )
        story("a get finds a secret that a set moves to a file while it looks", [
          ["", auto("set", "alice", "old"), OK_SERVICE, inService],
          ["moving", auto("get", "alice"), "new file\n", inFile],
        ])
        story("a get finds a secret that a set moves to the service while it looks", [
          ["full", auto("set", "alice", "old"), OK_FILE, inFile],
          ["moved", auto("get", "alice"), "new secret-service\n", inService],
        ])
        story("backendOf and accounts do too", [
          ["full", auto("set", "alice", "old"), OK_FILE, inFile],
          ["moved", auto("where", "alice"), "secret-service secret-service\n", inService],
          ["full", auto("set", "alice", "old"), OK_FILE, inFile],
          ["moved", auto("accounts", "alice"), "alice secret-service\n", inService],
        ])
        const both = [
          ["full", auto("set", "alice", "old"), OK_FILE, inFile],
          ["killed,clear", auto("set", "alice", "new"), `STORE file\n${stopped}`, inBoth],
        ]
        const nothing = () => files().length === 0 && Object.keys(held()).length === 0
        story(
          "a delete removes an item that a stopped set left beside the file, or nothing",
          [
            ...both,
            ["", auto("get", "alice"), "old file\n", inBoth],
            ["clear", auto("delete", "alice"), `STORE file\n${stopped}`, inBoth],
            ["", auto("get", "alice"), "old file\n", inBoth],
            ["", auto("delete", "alice"), "OK NOT_FOUND\n", ""],
          ],
          nothing
        )
        const mayBeLeft = "the secret is in a file, and an old copy may be left: "
        story(
          "a move to a file whose clear left a locked match keeps the file, and names the item",
          [
            ["", auto("set", "alice", "old"), OK_SERVICE, inService],
            ["full,twice", auto("set", "alice", "new"), `STORE file\n${mayBeLeft}${matchLeft}`, inBoth],
            ["twice", auto("get", "alice"), "new file\n", inBoth],
            ["full,twice", auto("set", "alice", "newer"), OK_FILE, inBoth],
            ["twice", auto("delete", "alice"), `STORE file\n${matchLeft}`, inBoth],
            ["", auto("get", "alice"), "newer file\n", inBoth],
            ["", auto("delete", "alice"), "OK NOT_FOUND\n", ""],
          ],
          nothing
        )
        story("a move to a file does not go back to a secret that is not the old one", [
          ["", auto("set", "alice", "old"), OK_SERVICE, inService],
          ["full,older", auto("set", "alice", "new"), `STORE file\n${mayBeLeft}${matchLeft}`, inBoth],
          ["", auto("get", "alice"), "new file\n", inBoth],
        ])
        story(
          "a delete removes an old item that a move to a file could not",
          [
            ["", auto("set", "alice", "old"), OK_SERVICE, inService],
            ["full,clear", auto("set", "alice", "new"), `STORE secret-service\n${stopped}`, inService],
            ["", auto("get", "alice"), "old secret-service\n", inService],
            ["full,cut,search", auto("set", "alice", "new"), `STORE file\n${mayBeLeft}${stopped}`, inBoth],
            ["", auto("get", "alice"), "new file\n", inBoth],
            ["", file("delete", "alice"), "OK NOT_FOUND\n", ""],
          ],
          nothing
        )
        story(
          "a set over a file with an item beside it",
          [
            ...both,
            ["", service("set", "alice", "x"), `STORE file\n${elsewhere}`, inBoth],
            ["", file("set", "alice", "x"), OK_FILE, inBoth],
            ["full", auto("set", "alice", "y"), OK_FILE, inBoth],
            ["", auto("get", "alice"), "y file\n", inBoth],
            ["", auto("set", "alice", "z"), OK_SERVICE, inService],
            ["", auto("get", "alice"), "z secret-service\n", inService],
          ],
          () => files().length === 0
        )
        story("a refused set over a line whose file is gone still names the item", both, () => {
          fs.rmSync(path.join(path.dirname(index), hex("alice")))
          const refused = `STORE NOT_FOUND\n${tool} ended with status 1`
          return call("full", ...service("set", "alice", "x")) === refused && listed() === inBoth
        })
        story(
          "a delete answers for a file whose item is gone, and names a path it will not touch",
          [["", auto("set", "alice", "x"), OK_SERVICE, inService]],
          () => {
            const at = path.join(path.dirname(index), hex("alice"))
            fs.rmSync(items)
            fs.writeFileSync(at, "old", { mode: 0o600 })
            const removed = call("", ...auto("delete", "alice")) === "OK NOT_FOUND\n" && listed() === ""
            const stored = call("", ...auto("set", "alice", "x")) === OK_SERVICE
            fs.symlinkSync("elsewhere", at)
            const refused = `STORE secret-service\n${at} is not a file only this user can reach`
            const named = call("", ...auto("delete", "alice")) === refused && !(key in held())
            fs.unlinkSync(at)
            return removed && stored && named && call("", ...auto("delete", "alice")) === GONE && nothing()
          }
        )
        story("a secret-tool that is a link is run", [], () => {
          const target = path.join(bin, "target")
          fs.renameSync(tool, target)
          fs.symlinkSync("target", tool)
          const stored = call("", ...service("set", "alice", "x")) === OK_SERVICE
          fs.renameSync(target, tool)
          return stored
        })

        const needs = ["secret-tool", "gnome-keyring-daemon", "dbus-run-session"]
        const onPath = (name) =>
          (process.env.PATH ?? "")
            .split(":")
            .filter((dir) => dir.startsWith("/"))
            .map((dir) => path.join(dir, name))
            .find((entry) => fs.existsSync(entry))
        const missing = needs.filter((name) => onPath(name) === undefined)
        if (missing.length > 0) {
          skip(`credential-secret-service: the real Secret Service (needs ${missing.join(", ")} on PATH)`)
        } else {
          const runtime = path.join(home, "run")
          fs.mkdirSync(runtime, { mode: 0o700 })
          reset()
          // The daemon stays in the foreground, so its process id is the shell's
          // own child, and it is stopped by that id. A new home has no keyring:
          // --unlock makes one with the password it reads.
          const session = [
            'mkfifo "$XDG_RUNTIME_DIR/ready"',
            'printf throwaway | gnome-keyring-daemon --foreground --unlock --components=secrets >"$XDG_RUNTIME_DIR/ready" 2>/dev/null & daemon=$!',
            "trap 'kill \"$daemon\"' EXIT",
            // It prints its settings once it is up. The daemon keeps the pipe open.
            'read -r _ <"$XDG_RUNTIME_DIR/ready"',
            // Its settings can come before its name is on the bus.
            "answers() { for _ in 1 2 3 4 5 6 7 8 9 10; do secret-tool search -- probe probe >/dev/null 2>&1 && return 0; done; return 1; }",
            "answers || exit 90",
            '"$1" trips || exit 91',
            '"$1" service set locked hunter2 || exit 92',
            '"$1" service set twice hunter2 || exit 94',
            // secret-tool reads its arguments in the locale's encoding.
            "echo ---",
            'LC_ALL=C "$1" service set é plain',
            'LC_ALL=C "$1" auto set é plain',
            "secret-tool lock --collection=login || exit 93",
            "echo ---",
            '"$1" service get locked',
            '"$1" service delete locked',
            '"$1" service set locked other',
            '"$1" auto set locked other',
            // Another item with the same names, in the collection that is never locked.
            "echo ---",
            `other() { printf nish-credential:${b64("x")} | secret-tool store --collection=session --label=other service tool account twice of other; }`,
            "other || exit 95",
            '"$1" service delete twice',
            "secret-tool search -- service tool account twice of other 2>&1",
            '"$1" service where twice',
            "other || exit 96",
            '"$1" auto set twice "#6130"',
            "secret-tool search -- service tool account twice of other 2>&1",
          ].join("\n")
          // With a display, the daemon would ask the person there to unlock what
          // the test locked. `timeout` stops everything the session started, the
          // bus and the daemon included; spawnSync would stop its own child only.
          const { DISPLAY: _display, WAYLAND_DISPLAY: _wayland, ...noDisplay } = env
          const command = [onPath("dbus-run-session"), "--", "bash", "-c", session, "session", exe]
          const real = spawnSync("timeout", ["-k", "5", "150", ...command], {
            ...options,
            env: {
              ...noDisplay,
              LC_ALL: "C.UTF-8",
              XDG_RUNTIME_DIR: runtime,
              XDG_DATA_HOME: path.join(home, "data"),
            },
          })
          const found = onPath("secret-tool")
          const [trips, locale, locked, twice] = String(real.stdout).split("---\n")
          const said = `status ${real.status}\n${real.stdout}${real.stderr}`
          check(
            "credential-secret-service: every round trip passes against a real Secret Service",
            real.status === 0 && (trips ?? "").includes(" passed, 0 failed"),
            said
          )
          check(
            "credential-secret-service: a real secret-tool refuses a name its locale cannot read, and auto uses a file",
            locale === `STORE NOT_FOUND\n${found} ended with status 2\n${OK_FILE}\n`,
            said
          )
          check(
            "credential-secret-service: a locked item is neither missing, dropped nor written over",
            locked ===
              [
                "STORE secret-service\nthe Secret Service item is locked or could not be read\n",
                "STORE secret-service\nthe Secret Service item is locked or could not be removed\n",
                `STORE secret-service\n${found} ended with status 1\n`,
                "STORE secret-service\nthe Secret Service item is locked or could not be read\n",
              ].join(""),
            said
          )
          check(
            "credential-secret-service: a real clear that leaves a locked match is not the end of a delete or a move",
            twice ===
              [
                `STORE secret-service\n${matchLeft}\n`,
                "secret-service secret-service\n\n",
                `STORE file\nthe secret is in a file, and an old copy may be left: ${matchLeft}\n`,
              ].join(""),
            said
          )
        }
      } finally {
        fs.rmSync(home, { recursive: true, force: true })
      }
    }
  }
}
