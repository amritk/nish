/**
 * WP103 S4: an `awaitAll` whose every call answers a `Result` gives each call a
 * lane record in the caller's frame. The programs here are new, and the
 * reference compiles their joins as the plain ones.
 */
const LANE_CANCEL = "An awaitAll of Results cancels its other calls on the first Err"

export const declared = [
  ...[
    ["tests/cases/async_await_all_results.ts", "async_await_all_results.ll"],
    ["tests/cases/async_await_all_or_return.ts", "async_await_all_or_return.ll"],
    ["docs/cookbook/async-await-all-results.ts", "async-await-all-results.ll"],
    ["tests/link/async_lane_abi/main.ts", "main.ll"],
    ["tests/link/async_lane_cancel/main.ts", "main.ll"],
    ["tests/link/async_lane_deadline/main.ts", "main.ll"],
    ["tests/link/async_lane_spawn/main.ts", "main.ll"],
    ["tests/link/net_fetch_async_sibling/main.ts", "main.ll"],
  ].map(([program, file]) => ({
    program,
    file,
    changelog: LANE_CANCEL,
    why: "a case new in this change: it joins calls that answer a Result, so its frame holds a lane record per call and its code enters, leaves and cancels lanes, which the reference never does",
  })),
  {
    program: "docs/cookbook/runtime-prelude.ts",
    file: "runtime-prelude.ll",
    changelog: LANE_CANCEL,
    why: "the prelude declares every runtime function, so it gains `nish_async_lane_enter`, `nish_async_lane_leave` and `nish_async_lane_cancel`",
  },
  {
    program: "tests/link/net_fetch_async_sibling/main.ts",
    file: "fetch.ll",
    changelog: "Bounded waits answer a WaitOutcome, and std reads it",
    why: "a program new in this change that reaches nish/net/fetch, which keeps a wait's answer as an i32 where the release kept a boolean, so its tasks' frames change",
  },
  {
    program: "tests/link/net_fetch_async_sibling/main.ts",
    file: "main.h",
    changelog: "numeric enums for closed families of kind constants",
    why: "a program new in this change that reaches std/net, whose state and kind enums the header writes as `int32_t` typedefs where the release wrote `int32_t`",
  },
  {
    program: "tests/link/async_lane_cancel/main.ts",
    file: "exit",
    changelog: "Bounded waits answer a WaitOutcome, and std reads it",
    why: "a program new in this change that imports `WaitOutcome` from nish:async, which the release does not export, so only the candidate compiles it",
  },
  {
    program: "tests/link/async_lane_probe/main.ts",
    file: "main.d.ts",
    changelog: "page passes a string to a wasm export",
    why: "a program new in this change with an export that takes a string, which is declared where the reference lists it as a comment",
  },
  {
    program: "tests/link/async_lane_probe/main.ts",
    file: "main.mjs",
    changelog: "page passes a string to a wasm export",
    why: "a program new in this change whose loader wraps an export that takes a string and carries `stringIn` to encode it",
  },
]
