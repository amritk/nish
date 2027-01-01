/**
 * The name of every section of the suite, and the exact lists a run can be
 * given in place of the one-word filter (`--sections`, `--links`, `--cases`).
 *
 * Importing this file does nothing else: `scripts/section-reads.mjs` takes the
 * list of sections from it without building the compiler under test.
 */
import fs from "node:fs"
import path from "node:path"

/**
 * The sections that are not dealt, in the order the suite reaches them. The
 * dealt ones are the keys of `DEALT_SECTIONS` in `tests/suite/harness.js`.
 *
 * A section that every shard runs, or shard 1 before the link programs, asks
 * `picks("<key>")` in its own condition. One that shard 1 alone runs after the
 * link programs is a group of its own, `<key>Sections`, which returns at once
 * unless `picks("<key>")`. `keyProblems` in `tests/suite/ci.js` fails on a
 * section that asks for no key, and on a key no section asks for.
 */
export const KEYED_SECTIONS = [
  "fileFixtures",
  "nativeRunLimit",
  "caseReaders",
  "caseLlByHand",
  "panicOracle",
  "panicKinds",
  "mapSeed",
  "localNames",
  "fileWasmStubs",
  "constRefused",
  "hygieneHeld",
  "handleRefusals",
  "computedSkip",
  "refusedOnce",
  "netTcpConnect",
  "netSetOption",
  "netUdp",
  "netDualStack",
  "netLoop",
  "tlsRecordSizeLimit",
  "netWindowBounds",
  "spawnFds",
  "misuse",
  "nishImport",
  "temporalTzdata",
  "portability",
  "arenaRemoved",
  "ciScope",
  "sectionReads",
  "classPrivate",
  "workflowPermissions",
  "stdRelativeImport",
  "buildId",
  "cryptoX509RandomWasm",
  "netMultipart",
  "cryptoPki",
  "parDstShort",
  "netTlsResumeBench",
  "threadChannelStringMany",
  "sandbox",
  "netStatic",
  "unsafeGetSet",
  "nishSimd",
  "rt4Nofollow",
  "arenaUsingExitPaths",
  "stdRandomReversed",
  "stdTerm",
  "histogramAtomic",
  "runFfiStringChecks",
  "parMapVector",
  "stdJsonTokenizer",
  "netUrlEncode",
  "stdTextIndexOf",
  "rangeExport",
  "cpuLevel",
  "hardening",
  "arrowCorpus",
  "linkSpecimensSize0",
  "fsExistsSyncThreadsLl",
  "capabilities",
  "ctorEmptyInit",
  "cImport",
  "wasmHostExports",
  "gfxMat4Alloc",
  "fnrefEscapeJoinHeap",
  "guideJsonLines",
  "ajvAnswers",
  "jsonTokLanes",
  "fbS4CountedPanics",
  "speedFlags",
  "playgroundLlvm",
  "hostDatagramE2e",
  "gameInstall",
  "playground",
  "closureNoAlloc",
  "closureSignalsWasi",
  "genConstraintIfaceMethod",
  "cImport2",
  "cryptoPkiPublicSuffix",
  "signals",
  "netSseAlloc",
  "ctAsmConstantTime",
  "interopLib",
  "hpp",
  "rust",
  "tfbLockStress",
  "cryptoDit",
  "netRelayF64",
  "stdJsonValueRanges",
  "builderRuntime",
  "netHttpServerFlush",
  "wp68BeLoad",
  "pageSizes",
  "realtimeBench",
  "gfxPageScope",
  "yamlJsonOptionsNode",
  "gatheredGuard",
  "stdJsonRecover",
  "netHttp2TlsClock",
  "wasmSymbols",
  "tiers",
  "pageC",
  "pageJolt",
  "pageBox3d",
  "outputKey",
  "linkGroups",
  "syncMain",
  "ciCost",
  "codeReservations",
  "suiteBudget",
]

/**
 * The path the harness opens when start-up is over, for the trace
 * `scripts/section-reads.mjs` reads. It does not exist: only a trace sees the
 * attempt.
 */
export const START_MARK = "/nish-section-start"

let startUpOver = false
/** Mark the end of start-up: what the run reads after this is a section's. */
export const markStartUpOver = () => {
  startUpOver = true
  fs.existsSync(START_MARK)
}

/**
 * The array `names`, listed from `dir` at import, for sections to share. A
 * trace credits a listing to whoever makes it, which for a shared array is
 * start-up, so a section that filters the array would seem not to depend on
 * what `dir` holds. Once start-up is over, the first use of the array lists
 * `dir` again, and `includes` looks for the one file it asks about, `fileOf(name)`.
 */
export const creditedList = (names, dir, fileOf) => {
  let listed = false
  return new Proxy(names, {
    get(target, property) {
      if (startUpOver && property === "includes") {
        return (name) => {
          fs.existsSync(fileOf(name))
          return target.includes(name)
        }
      }
      if (startUpOver && !listed) {
        listed = true
        fs.readdirSync(dir)
      }
      return target[property]
    },
  })
}

/** `indexOfAny`'s edge sets (empty, over 16 bytes, non-ASCII), each a link program run under Node after the loop. */
export const INDEX_OF_ANY_EDGES = [
  "std_text_index_of_any_empty_set",
  "std_text_index_of_any_long_set",
  "std_text_index_of_any_non_ascii_set",
]

/** `split`'s empty separator and the pads' non-ASCII fill, each a link program run under Node after the loop. */
export const TEXT_EDGES = [
  "std_text_split_empty_separator",
  "std_text_pad_non_ascii_fill",
  "std_text_pad_start_non_ascii_fill",
  "std_text_split_limit_empty_separator",
]

/** `toFixed`'s refused digit counts, each a link program and its panic (read after the loop). */
export const TEXT_REFUSALS = [
  ["std_text_to_fixed_negative_digits", "toFixed: digits must be 0 to 100"],
  ["std_text_to_fixed_too_many_digits", "toFixed: digits must be 0 to 100"],
]

/**
 * The link programs whose output a section after the loop reads, by the
 * section's key: by path, from `build/test/link/<name>/`. They always run in
 * shard 1, the shard that makes those checks, and an exact run that picks the
 * section runs them too. A new check that reads another program's output adds
 * its name here, or it reads nothing in a sharded run. It is in this file so
 * that `scripts/ci-scope.mjs` can read it without starting the suite.
 */
export const SECTION_LINKS = {
  parDstShort: ["par_dst_short"],
  netTlsResumeBench: ["net_tls_resume_bench"],
  threadChannelStringMany: [
    "async_await_all_retain",
    "async_poller_fail",
    "async_wait_poller_fail",
    "par_map_idle",
    "par_map_join_small",
    "par_map_reclaim",
    "par_map_release",
    "thread_channel_string_many",
    "thread_scope_reclaim",
    "thread_task_release",
  ],
  stdJsonTokenizer: ["std_json_tokenizer"],
  stdTextIndexOf: [
    ...INDEX_OF_ANY_EDGES,
    ...TEXT_EDGES,
    ...TEXT_REFUSALS.map(([name]) => name),
    "std_compress_node",
    "std_gzip_into",
    "std_gzip_small",
    "std_json_conformance",
    "std_json_typed",
    "std_json_value",
    "std_temporal_zoned",
  ],
  rangeExport: [
    "range_exit_export",
    "range_export",
    "range_export_dts",
    "range_export_foreign",
    "range_export_header",
    "range_export_napi",
    "range_export_napi_async",
    "range_export_unproven",
  ],
}

/**
 * The link programs that run alone, one at a time, after the pool of
 * `tests/suite/link.js` has drained, each with why. A program belongs here when
 * other programs beside it change what it measures (a wall-clock bound, a
 * resident size), not when it shares a file or a port: no program does (see
 * `runLinkProgram`).
 *
 * Every other program stays in the pool, including the ones that look serial:
 * fixed ports (the literal ports in tests/link are a server's argument or
 * trace bytes; sockets bind port 0), timing (their bounds are not tighter than
 * a loaded machine meets), panic-once programs (they write only under their
 * own name) and the `thread_` and `par_` programs (each runs its own thread
 * counts inside one program, `NISH_NUM_THREADS` handed to that spawn alone).
 * A program that stops holding for one of these is added here with its
 * reason, not made to retry.
 */
export const LINK_SERIAL = new Map([
  [
    "net_relay_soak",
    "bounds its resident growth per checkpoint interval, and pooled programs beside it change that (#927)",
  ],
])

/** The programs `tests/speed-link.txt` links under the speed profile, each with why. */
export const speedLinks = (root) =>
  new Map(
    fs
      .readFileSync(path.join(root, "tests", "speed-link.txt"), "utf8")
      .split("\n")
      .filter((line) => line.trim() !== "" && !line.startsWith("#"))
      .map((line) => {
        const [name, ...reason] = line.trim().split(/\s+/)
        return [name, reason.join(" ")]
      })
  )

/**
 * Seconds a `tests/link` program is dealt at: its measured cost, and at the
 * least what a link takes, or a refusal, which never links. `linkShard` in
 * `tests/suite/harness.js` has the measurement.
 */
export const linkCost = (measured, refused) => Math.max(measured ?? 0, refused ? 0.05 : 0.5)

/** The three exact lists, by the flag that gives each. */
export const EXACT_FLAGS = { sections: "--sections", links: "--links", cases: "--cases" }

/** The keys of the `DEALT_SECTIONS` table in the text of `tests/suite/harness.js`. */
export const dealtKeys = (harness) => {
  const [, table = ""] = harness.match(/^export const DEALT_SECTIONS = \{\n(.*?)^\}$/ms) ?? []
  return [...table.matchAll(/^ {2}(\w+): \{/gm)].map(([, key]) => key)
}

/** Every section `--sections` can name, read from the checkout at `root`. */
export const sectionKeys = (root) => [
  ...KEYED_SECTIONS,
  ...dealtKeys(fs.readFileSync(path.join(root, "tests", "suite", "harness.js"), "utf8")),
]

/** The places in `argv` of the exact flags, whose values are not the one-word filter. */
export const exactFlagsAt = (argv) =>
  argv.flatMap((arg, at) => (Object.values(EXACT_FLAGS).includes(arg) ? [at] : []))

/** `argv` without the exact flags and their values. */
export const withoutExact = (argv) => {
  const at = exactFlagsAt(argv)
  return argv.filter((_, i) => !at.includes(i) && !at.includes(i - 1))
}

/**
 * The list `given` as the names in it, or null when it is `@<file>` and the file
 * cannot be read. A file holds a name on each line, and an empty one no name.
 */
const listedIn = (given) => {
  if (!given.startsWith("@")) {
    return given === "" ? [] : given.split(",")
  }
  try {
    return fs
      .readFileSync(given.slice(1), "utf8")
      .split("\n")
      .filter((line) => line !== "")
  } catch {
    return null
  }
}

/**
 * The names after `flag` in `argv`, as a set that is empty without the flag, or
 * the `error` the run stops with. A name is taken whole and has to be one of
 * `known`; `*` as the whole list is every one of them, and `@<file>` is the
 * names in that file, because the 2,400 link programs do not fit in an argument.
 */
const namesAfter = (argv, flag, known) => {
  if (argv.some((arg) => arg.startsWith(`${flag}=`))) {
    return { error: `${flag} wants its names after a space, as \`${flag} a,b\`` }
  }
  const at = argv.indexOf(flag)
  if (at >= 0 && (argv[at + 1] === undefined || argv[at + 1].startsWith("-"))) {
    return { error: `${flag} wants a list of names after it, as \`${flag} a,b\`` }
  }
  if (argv.lastIndexOf(flag) !== at) {
    return { error: `${flag} is given twice; name everything in one list` }
  }
  const given = at < 0 ? "" : argv[at + 1]
  const listed = listedIn(given)
  if (listed === null) {
    return { error: `${flag}: cannot read the list ${given.slice(1) || '""'}` }
  }
  const names = given === "*" ? known : listed
  const unknown = names.filter((name) => !known.includes(name))
  return unknown.length > 0
    ? { error: `${flag}: no such name: ${unknown.map((name) => name || '""').join(", ")}` }
    : { names: new Set(names) }
}

/**
 * What the exact flags in `argv` select: a set of names for each of
 * `sections`, `links` and `cases`, `null` when no flag is given, or the
 * `error` the run stops with. A name is taken whole and has to be one of
 * `known`, so a misspelt name never passes as a run that checked nothing. One
 * list may be empty (`--sections ""`) as long as another is not, and `*` as a
 * whole list is every name there is: all 4,400 cases would not fit in the one
 * environment variable CI passes a list in. `@<file>` reads a list from a file.
 *
 * @param {string[]} argv the suite's arguments
 * @param {{ sections: string[], links: string[], cases: string[] }} known every name there is
 * @param {string | undefined} filter the one-word filter, which an exact list replaces
 */
export const exactLists = (argv, known, filter) => {
  const exact = {}
  for (const [list, flag] of Object.entries(EXACT_FLAGS)) {
    const { names, error } = namesAfter(argv, flag, known[list])
    if (error !== undefined) {
      return { error }
    }
    exact[list] = names
  }
  if (exactFlagsAt(argv).length === 0) {
    return { exact: null }
  }
  if (filter !== undefined) {
    return { error: `the filter "${filter}" and an exact list cannot be combined` }
  }
  if (Object.values(exact).every((names) => names.size === 0)) {
    return { error: "the exact lists are empty, so the run would check nothing" }
  }
  return { exact }
}

/** The flag that names the link programs a run may build several to a program. */
const SHARE_FLAG = "--share"

/** The place in `argv` of `--share`, whose value is not the one-word filter; -1 without it. */
export const shareFlagAt = (argv) => argv.indexOf(SHARE_FLAG)

/** `argv` without `--share` and its value, which decide how a program is built and not what it answers. */
export const withoutShare = (argv) => {
  const at = shareFlagAt(argv)
  return at < 0 ? argv : argv.toSpliced(at, 2)
}

/**
 * The link programs `--share` in `argv` names, as a set: empty without the
 * flag, or the `error` the run stops with. Names are read as the exact lists
 * are (`exactLists`), except that an empty list is a run that shares nothing,
 * and that a name the run does not link is no mistake: the flag says what may
 * share, never what runs.
 *
 * @param {string[]} argv the suite's arguments
 * @param {string[]} known every link program there is
 */
export const shareList = (argv, known) => {
  const { names, error } = namesAfter(argv, SHARE_FLAG, known)
  return error === undefined ? { share: names } : { error }
}
