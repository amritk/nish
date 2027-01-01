// WP97 S3: strings, arrays and a `Result` cross a `<name>Async` addon export.
// The words leave out the subject's first one, whose case the changelog
// generator changes when nothing stands before it.
const changelog = "strings through name-Async addon exports"

/** The note above the skipped exports, as each compiler writes it. */
const NOTE = [
  " * Float32Array / Float64Array / BigInt64Array, a `Result` passed by value",
  " * and a returned `Result` over those; anything else needs a host that can",
  " * follow an arena pointer, which JavaScript is not. */",
].join("\n")
const REFERENCE_NOTE = [
  " * Float32Array / Float64Array / BigInt64Array, and a `Result` passed or",
  " * returned by value over those; anything else needs a host that can follow",
  " * an arena pointer, which JavaScript is not. */",
].join("\n")

/** The candidate's shim with the reference's note, wrapper names and local for a bigint. */
const withReferenceNames = (text) =>
  text
    .split(NOTE)
    .join(REFERENCE_NOTE)
    .replaceAll("nish_shim_sync_", "nish_napi_")
    .replace(/\bnish_lossless\b/g, "lossless")

/** One declaration for each `[program, file]`. */
const each = (why, files) => files.map(([program, file]) => ({ program, file, changelog, why }))

// These export a function whose `Result` is too wide for a register.
const bridged = [
  ["tests/cases/caps_file_read.ts", "caps_file_read.napi.c"],
  ["tests/cases/mem_read_bytes_scope.ts", "mem_read_bytes_scope.napi.c"],
  ["tests/cases/mem_read_import_scope.ts", "mem_read_import_scope.napi.c"],
  ["tests/cases/mem_read_scope.ts", "mem_read_scope.napi.c"],
  ["docs/cookbook/builtin-host-entropy-result.ts", "builtin-host-entropy-result.napi.c"],
  ["tests/link/alias_export_result/main.ts", "main.napi.c"],
  ["tests/link/async_lane_cancel/main.ts", "main.napi.c"],
  ["tests/link/async_lane_deadline/main.ts", "main.napi.c"],
  ["tests/link/async_lane_spawn/main.ts", "main.napi.c"],
  ["tests/link/async_race_all/main.ts", "main.napi.c"],
  ["tests/link/deny_panics_entropy/main.ts", "main.napi.c"],
]

// These export a function that takes a `Result`.
const reordered = [
  ["tests/cases/res_module_arms.ts", "res_module_arms.napi.c"],
  ["tests/link/async_lane_abi/main.ts", "main.napi.c"],
]

export const declared = [
  {
    changelog,
    why: "a wrapper is named `nish_shim_sync_<export>`, apart from the shim's own helpers, its bigint local starts `nish_`, and the note above the skipped exports says a returned `Result` crosses whatever its width; putting those names and the note's three lines back gives the reference's shim",
    undo: withReferenceNames,
  },
  {
    changelog,
    why: "the wrapper has a local named `payload`, so a parameter of that name is spelled `payload_` inside the shim and nowhere else",
    undo: (text) => withReferenceNames(text).replace(/\bpayload_(_hdr|_took)?\b/g, "payload$1"),
  },
  ...each(
    "a function that returns a `Result` too wide for a register was listed as not bridged and now has a wrapper that returns the tagged object",
    bridged
  ),
  ...each(
    "a `Result` argument is read before the arena is marked and before an array is borrowed, so a getter on it cannot detach a borrowed array",
    reordered
  ),
  ...each("a case new in this change, whose exports return a `Result` the reference does not bridge", [
    ["tests/link/napi_async_bytes/main.ts", "main.napi.c"],
  ]),
]
