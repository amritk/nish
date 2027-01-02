// The programs of #2895: a string or an object that came out of a `Result`
// used to be released with the call or the loop pass that made the `Result`.
const changelog = "Keep a payload read out of a Result as long as the value that holds it"

const ownCases = [
  ["mem_result_payload_value", "a helper returns `r.value`"],
  ["mem_result_payload_unwrap_or", "a helper returns `unwrapOr` of its `Result`"],
  ["mem_result_payload_expect", "a helper returns `expect` of its `Result`"],
  ["mem_result_payload_or_return", "a helper returns what `orReturn` gave it"],
  [
    "mem_result_payload_forms",
    "a helper stores the payload in an older object or array, or hands on an element of it",
  ],
  [
    "mem_result_payload_shapes",
    "a helper hands the payload on inside a literal, a new `Result`, a generic or a method",
  ],
  ["mem_result_payload_loop", "a loop keeps `r.value` in a local declared outside it"],
  [
    "mem_result_payload_elements",
    "a function returns or stores an element of an array it read out of a `Result`",
  ],
  [
    "mem_result_payload_held",
    "a helper keeps the payload through an object, an array, a `let` or a recursion",
  ],
  [
    "mem_result_payload_holder_kept",
    "a helper puts the payload in an object or array of its own and hands it on from there",
  ],
  [
    "mem_result_payload_outlives",
    "a loop or a recursion keeps the payload in a holder older than the pass or the call",
  ],
].map(([name, what]) => ({
  program: `tests/cases/${name}.ts`,
  file: `${name}.ll`,
  changelog,
  why: `a program new in this change: ${what}, and the caller no longer releases it while it is still read`,
}))

// A program that imports `src/driver/packages.ts`. `joinSegments` there
// puts elements of its parameter in a local array and returns a new string, so
// it keeps none of them, and a call of `packageDirOf` now releases what it
// allocated but its answer. The IR gains a
// `nish_arena_mark` and a `nish_arena_keep` around each such call. `compile.ts` also
// gains a scope in `makePrivateRoot`.
const reclaims = [
  "src/analysis/arena-report.ts",
  "src/analysis/attributes.ts",
  "src/analysis/bounds.ts",
  "src/analysis/compact-rule.ts",
  "src/analysis/escape.ts",
  "src/analysis/fill-dead.ts",
  "src/analysis/inline-arrays.ts",
  "src/analysis/panics.ts",
  "src/analysis/ranges.ts",
  "src/capabilities/report.ts",
  "src/checker/annotations.ts",
  "src/checker/arrays.ts",
  "src/checker/assignment.ts",
  "src/checker/builtins.ts",
  "src/checker/c-layout.ts",
  "src/checker/checker.ts",
  "src/checker/constants.ts",
  "src/checker/context.ts",
  "src/checker/declarations.ts",
  "src/checker/expressions.ts",
  "src/checker/generics.ts",
  "src/checker/hygiene.ts",
  "src/checker/loop-flow.ts",
  "src/checker/members.ts",
  "src/checker/program.ts",
  "src/checker/result.ts",
  "src/checker/statements.ts",
  "src/checker/structs.ts",
  "src/checker/validator.ts",
  "src/checker/variadic.ts",
  "src/checker/visibility.ts",
  "src/codegen/arrays.ts",
  "src/codegen/builtins.ts",
  "src/codegen/by-value.ts",
  "src/codegen/c-abi.ts",
  "src/codegen/c-fields.ts",
  "src/codegen/c-union.ts",
  "src/codegen/checked-strings.ts",
  "src/codegen/classes.ts",
  "src/codegen/control.ts",
  "src/codegen/debug.ts",
  "src/codegen/emit.ts",
  "src/codegen/ops.ts",
  "src/codegen/result.ts",
  "src/codegen/strings.ts",
  "src/codegen/tbaa.ts",
  "src/codegen/util.ts",
  "src/contracts/caller.ts",
  "src/contracts/fault-eval.ts",
  "src/contracts/fault.ts",
  "src/contracts/violation.ts",
  "src/contracts/window.ts",
  "src/diagnostics/fix.ts",
  "src/driver/build-cache.ts",
  "src/driver/compilation.ts",
  "src/driver/options.ts",
  "src/driver/run-cache.ts",
  "src/driver/upgrade.ts",
  "src/driver/watch.ts",
  "src/dump/checked.ts",
  "src/dump/dump.ts",
  "src/emit-ts/control.ts",
  "src/emit-ts/edits.ts",
  "src/emit-ts/emit-ts.ts",
  "src/emit-ts/failure.ts",
  "src/emit-ts/numbers.ts",
  "src/emit-ts/records.ts",
  "src/emit-ts/storage.ts",
  "src/emit-ts/strings.ts",
  "src/features/accumulate/check.ts",
  "src/features/accumulate/emit.ts",
  "src/features/async/check.ts",
  "src/features/async/emit.ts",
  "src/features/builder/check.ts",
  "src/features/builder/emit.ts",
  "src/features/builder/report.ts",
  "src/features/collections/emit.ts",
  "src/features/collections/fusion.ts",
  "src/features/compat/compat.ts",
  "src/features/compat/date.ts",
  "src/features/compat/defaults.ts",
  "src/features/compat/overloads.ts",
  "src/features/dyn/dispatch.ts",
  "src/features/dyn/emit.ts",
  "src/features/dyn/places.ts",
  "src/features/dyn/refuse.ts",
  "src/features/failure/failure.ts",
  "src/features/failure/seams.ts",
  "src/features/fnrefs/emit.ts",
  "src/features/fnrefs/fnrefs.ts",
  "src/features/fnrefs/places.ts",
  "src/features/handles/handles.ts",
  "src/features/handles/ties.ts",
  "src/features/json/emit.ts",
  "src/features/json/literal-key.ts",
  "src/features/json/typed.ts",
  "src/features/module-storage/c-global-rules.ts",
  "src/features/module-storage/c-globals.ts",
  "src/features/module-storage/mirror.ts",
  "src/features/module-storage/root.ts",
  "src/features/module-storage/storage.ts",
  "src/features/parallel/emit.ts",
  "src/features/parallel/parallel.ts",
  "src/features/region/check.ts",
  "src/features/region/emit.ts",
  "src/features/region/rules.ts",
  "src/features/secret/emit.ts",
  "src/features/secret/secret.ts",
  "src/features/shm-window/emit.ts",
  "src/features/shm-window/window.ts",
  "src/features/simd/hints.ts",
  "src/features/simd/kernels.ts",
  "src/features/simd/simd.ts",
  "src/interop/abi.ts",
  "src/interop/cargo.ts",
  "src/interop/dts.ts",
  "src/interop/header.ts",
  "src/interop/hpp.ts",
  "src/interop/napi.ts",
  "src/interop/rust.ts",
  "src/interop/store-class.ts",
  "src/interop/store-loader.ts",
  "src/interop/wasm.ts",
  "src/portability/numbers.ts",
  "src/portability/portability.ts",
  "src/portability/records.ts",
  "src/portability/strings.ts",
  "src/tools/c-import/annotations.ts",
  "src/tools/c-import/c-import.ts",
  "src/tools/c-import/cpp-import.ts",
  "src/tools/c-import/layout.ts",
  "src/tools/proto/cli.ts",
  "src/tools/schema/cli.ts",
  "tests/link/module_target_std_twin/main.ts",
]

const reclaimed = (program, file) => ({
  program,
  file,
  changelog,
  why: "a call of `packageDirOf` is bracketed by an arena mark and keep: it releases what it allocated but the path it returns",
})

const DEFINE = /^define .*?@("[^"]*"|[\w.$-]+)\(/
const SCOPE =
  /^ {2}(?:%arena\.mark = call i64 @nish_arena_mark\(\)|call void @nish_arena_release\(i64 %arena\.mark\))(?:, !dbg !\d+)?$/

/** Drops the attribute groups nothing names any more, and moves the later ones up. */
const renumbered = (text) => {
  const lines = text.split("\n")
  const used = new Set()
  for (const line of lines) {
    if (!line.startsWith("attributes #")) {
      for (const match of line.matchAll(/ #(\d+)/g)) {
        used.add(match[1])
      }
    }
  }
  const moved = new Map()
  let gone = 0
  const kept = lines.filter((line) => {
    const group = /^attributes #(\d+) = /.exec(line)
    if (group === null) {
      return true
    }
    if (!used.has(group[1])) {
      gone++
      return false
    }
    moved.set(group[1], String(Number(group[1]) - gone))
    return true
  })
  return gone === 0
    ? text
    : kept.map((line) => line.replace(/ #(\d+)/g, (_, id) => ` #${moved.get(id) ?? id}`)).join("\n")
}

/** Takes the scope of a whole call out of every function `picked` names, with what only it needed. */
const withoutScope = (text, picked) => {
  const kept = []
  let inside = null
  for (const line of text.split("\n")) {
    const define = DEFINE.exec(line)
    if (define !== null) {
      inside = define[1]
    } else if (line === "}") {
      inside = null
    }
    if (inside === null || !picked(inside) || !SCOPE.test(line)) {
      kept.push(line)
    }
  }
  let rest = kept.join("\n")
  for (const name of ["nish_arena_mark", "nish_arena_release"]) {
    if (!kept.some((line) => !line.startsWith("declare ") && line.includes(`@${name}(`))) {
      rest = rest.replace(new RegExp(`^declare [^\\n]*@${name}\\([^\\n]*\\n`, "m"), "")
    }
  }
  return renumbered(rest)
}

/** Puts that scope back around every function `picked` names. */
const withScope = (text, picked) => {
  const out = []
  let inside = null
  let opening = false
  for (const line of text.split("\n")) {
    const define = DEFINE.exec(line)
    if (define !== null) {
      inside = define[1]
    }
    const here = inside !== null && picked(inside)
    if (here && opening && !/^ {2}%[\w.]+ = alloca /.test(line)) {
      out.push("  %arena.mark = call i64 @nish_arena_mark()")
      opening = false
    }
    if (here && line === "entry:") {
      opening = true
    }
    if (here && line.startsWith("  ret ")) {
      out.push("  call void @nish_arena_release(i64 %arena.mark)")
    }
    out.push(line)
    if (line === "}") {
      inside = null
    }
  }
  return out.join("\n")
}

/**
 * The modules many programs share, by the functions whose scope moved: the ones
 * that gained one, and the callers that had it in their place. A program built
 * as one file spells a name without its `nish.`.
 */
const shared = [
  {
    source: "std/net/tls/schedule.ts",
    gained: ["TlsTranscript.restartWithMessageHash", "TlsTranscript.tryRestartWithMessageHash"],
    lost: [],
    why: "the two restarts of the handshake transcript release the hash they computed, which nothing keeps",
  },
  {
    source: "std/cli.ts",
    gained: ["envSaysNo", "envSaysYes", "paletteOf"],
    lost: ["agentDriven"],
    why: "the functions that read an environment variable release the string, which `agentDriven` did for two of them",
  },
  {
    source: "std/net/prefork.ts",
    gained: ["preforkChannel"],
    lost: ["preforkSupervisorChannel", "preforkServiceChannel", "preforkServiceChannelOf"],
    why: "`preforkChannel` releases the strings it read, which its three callers did",
  },
  {
    source: "tests/link/net_relay/grants.ts",
    gained: ["keptBy"],
    lost: [],
    why: "the checks of a grant release the tokens they made",
  },
]

const undoShared =
  ({ source, gained, lost }) =>
  (text) => {
    if (!text.includes(`source_filename = "${source}"`)) {
      return text
    }
    const among = (names) => (name) => names.includes(name.replace(/^nish\./, ""))
    return withoutScope(withScope(text, among(lost)), among(gained))
  }

/**
 * Programs where a function that kept what it allocated releases it on its way out.
 *
 * The `bench/gfx-*`, `docs/cookbook/*union*`, `*compact*` and `*union*` rows here and below
 * come from a `--no-sidecars` run: a default run reports those programs as refused by both.
 */
const released = [
  ["bench/awfy/main.ts", "main.ll"],
  ["bench/gfx-arena/main.ts", "arena-draw.ll"],
  ["bench/gfx-sprites/main.ts", "main.ll"],
  ["bench/jwt-verify/main.ts", "main.ll"],
  ["bench/postgres/main.ts", "main.ll"],
  ["bench/sound-mixer.ts", "sound-mixer.ll"],
  ["docs/cookbook/mem-compact-class.ts", "mem-compact-class.ll"],
  ["docs/cookbook/mem-file-per-function.ts", "mem-file-per-function.ll"],
  ["src/break/break.ts", "sound.ll"],
  ["src/break/sound.ts", "sound.ll"],
  ["src/compile.ts", "sound.ll"],
  ["src/compile.ts", "tools_schema_emit.ll"],
  ["src/compile.ts", "upgrade.ll"],
  ["src/driver/upgrade.ts", "upgrade.ll"],
  ["src/tools/schema/cli.ts", "emit.ll"],
  ["src/tools/schema/emit.ts", "emit.ll"],
  ["src/tools/schema/read-module.ts", "emit.ll"],
  ["src/tools/schema/reverse.ts", "emit.ll"],
  ["tests/cases/arr_nofill_kept.ts", "arr_nofill_kept.ll"],
  ["tests/cases/arr_ref_unrelated.ts", "arr_ref_unrelated.ll"],
  ["tests/cases/arr_sort_loop_answer.ts", "arr_sort_loop_answer.ll"],
  ["tests/cases/arr_sort_loop_answer_kept.ts", "arr_sort_loop_answer_kept.ll"],
  ["tests/cases/arr_sort_loop_kept.ts", "arr_sort_loop_kept.ll"],
  ["tests/cases/caps_process_spawn.ts", "caps_process_spawn.ll"],
  ["tests/cases/caps_process_spawn_fds.ts", "caps_process_spawn_fds.ll"],
  ["tests/cases/cg_sec_readdir_pass.ts", "cg_sec_readdir_pass.ll"],
  ["tests/cases/cg_sec_readdir_pass_unwrap.ts", "cg_sec_readdir_pass_unwrap.ll"],
  ["tests/cases/cg_sec_readdir_pass_value.ts", "cg_sec_readdir_pass_value.ll"],
  ["tests/cases/compact_no_stack.ts", "compact_no_stack.ll"],
  ["tests/cases/destructure_zero_cost.ts", "destructure_zero_cost.ll"],
  ["tests/cases/dyn_no_store.ts", "dyn_no_store.ll"],
  ["tests/cases/dyn_places.ts", "dyn_places.ll"],
  ["tests/cases/dyn_places_members.ts", "dyn_places_members.ll"],
  ["tests/cases/dyn_unfollowed.ts", "dyn_unfollowed.ll"],
  ["tests/cases/explain_memory_calls.ts", "explain_memory_calls.ll"],
  ["tests/cases/ffi_bytes.ts", "ffi_bytes.ll"],
  ["tests/cases/ffi_c_union_escape.ts", "ffi_c_union_escape.ll"],
  ["tests/cases/ffi_handle_owned.ts", "ffi_handle_owned.ll"],
  ["tests/cases/ffi_owned_string.ts", "ffi_owned_string.ll"],
  ["tests/cases/ffi_string_async_loop.ts", "ffi_string_async_loop.ll"],
  ["tests/cases/ffi_string_loops.ts", "ffi_string_loops.ll"],
  ["tests/cases/fnref_capture_ctor.ts", "fnref_capture_ctor.ll"],
  ["tests/cases/fnref_capture_method.ts", "fnref_capture_method.ll"],
  ["tests/cases/fnref_capture_param.ts", "fnref_capture_param.ll"],
  ["tests/cases/font_roboto/main.ts", "main.ll"],
  ["tests/cases/io_spawn.ts", "io_spawn.ll"],
  ["tests/cases/mem_capture_async.ts", "mem_capture_async.ll"],
  ["tests/cases/mem_file_stream_flat.ts", "mem_file_stream_flat.ll"],
  ["tests/cases/mem_grow_alias_control.ts", "mem_grow_alias_control.ll"],
  ["tests/cases/mem_grow_alias_wrapped.ts", "mem_grow_alias_wrapped.ll"],
  ["tests/cases/mem_read_value_scope.ts", "mem_read_value_scope.ll"],
  ["tests/cases/mem_result_payload_confined.ts", "mem_result_payload_confined.ll"],
  ["tests/cases/mem_result_payload_fn_value.ts", "mem_result_payload_fn_value.ll"],
  ["tests/cases/mem_result_payload_old.ts", "mem_result_payload_old.ll"],
  ["tests/cases/mem_result_payload_old_kept.ts", "mem_result_payload_old_kept.ll"],
  ["tests/cases/mem_stack_escape.ts", "mem_stack_escape.ll"],
  ["tests/cases/mem_using_arena_payload_old.ts", "mem_using_arena_payload_old.ll"],
  ["tests/cases/nullish_nullable_escapes.ts", "nullish_nullable_escapes.ll"],
  ["tests/cases/panics_ffi_union_tag.ts", "panics_ffi_union_tag.ll"],
  ["tests/cases/perf_arena_unbounded_quiet.ts", "perf_arena_unbounded_quiet.ll"],
  ["tests/cases/perf_collections_quiet.ts", "perf_collections_quiet.ll"],
  ["tests/cases/perf_kept_memory.ts", "perf_kept_memory.ll"],
  ["tests/cases/perf_kept_memory_direct.ts", "perf_kept_memory_direct.ll"],
  ["tests/cases/region_copied_churn.ts", "region_copied_churn.ll"],
  ["tests/cases/res_let_reassign.ts", "res_let_reassign.ll"],
  ["tests/cases/union_arena.ts", "union_arena.ll"],
  ["tests/cases/union_narrowing_paths.ts", "union_narrowing_paths.ll"],
  ["tests/differential/corpus/arr_2d.ts", "arr_2d.ll"],
  ["tests/link/async_await_all_lanes/main.ts", "main.ll"],
  ["tests/link/async_lane_cancel/main.ts", "main.ll"],
  ["tests/link/async_spawn_args/main.ts", "main.ll"],
  ["tests/link/async_spawn_shared_outlives/main.ts", "lib.ll"],
  ["tests/link/break_settings/main.ts", "main.ll"],
  ["tests/link/break_sound/main.ts", "sound.ll"],
  ["tests/link/break_sound_wav/main.ts", "sound.ll"],
  ["tests/link/httparena_entry/main.ts", "main.ll"],
  ["tests/link/mem_result_payload_holder_modules/main.ts", "store.ll"],
  ["tests/link/mem_result_payload_parallel/main.ts", "main.ll"],
  ["tests/link/net_fetch_async/main.ts", "main.ll"],
  ["tests/link/net_fetch_async_dns_slow/main.ts", "main.ll"],
  ["tests/link/net_fetch_async_flat/main.ts", "main.ll"],
  ["tests/link/net_fetch_async_h2_pool/main.ts", "batch.ll"],
  ["tests/link/net_fetch_async_https_flat/main.ts", "main.ll"],
  ["tests/link/net_fetch_gzip_split_header/main.ts", "main.ll"],
  ["tests/link/net_http1/main.ts", "checks.ll"],
  ["tests/link/net_http1_f64/main.ts", "checks.ll"],
  ["tests/link/net_http_fetch_tls/main.ts", "h2.ll"],
  ["tests/link/net_outbound/main.ts", "checks.ll"],
  ["tests/link/net_outbound_f64/main.ts", "checks.ll"],
  ["tests/link/net_prefork_channels/main.ts", "main.ll"],
  ["tests/link/net_prefork_pin/main.ts", "main.ll"],
  ["tests/link/net_prefork_spread/main.ts", "main.ll"],
  ["tests/link/net_static/main.ts", "main.ll"],
  ["tests/link/par_json_decode/main.ts", "main.ll"],
  ["tests/link/par_json_tokenizer/main.ts", "main.ll"],
  ["tests/link/par_map_join_mixed/main.ts", "main.ll"],
  ["tests/link/par_map_reclaim_escapes/main.ts", "main.ll"],
  ["tests/link/par_map_reclaim_strings/main.ts", "main.ll"],
  ["tests/link/par_map_string/main.ts", "main.ll"],
  ["tests/link/par_owned_beside_capture/main.ts", "main.ll"],
  ["tests/link/par_owned_ctor/main.ts", "main.ll"],
  ["tests/link/par_owned_nested/main.ts", "main.ll"],
  ["tests/link/std_http1_mss/main.ts", "main.ll"],
  ["tests/link/std_json_writer/main.ts", "main.ll"],
  ["tests/link/std_json_writer_plain/main.ts", "main.ll"],
  ["tests/link/std_postgres_async_tls_panic/main.ts", "main.ll"],
  ["tests/link/std_random/main.ts", "main.ll"],
  ["tests/link/std_sqlite_cursor_shapes/main.ts", "main.ll"],
  ["tests/link/std_sqlite_excl/main.ts", "main.ll"],
  ["tests/link/std_sqlite_excl_second/main.ts", "main.ll"],
  ["tests/link/std_sqlite_functions/main.ts", "main.ll"],
  ["tests/link/std_term/main.ts", "main.ll"],
  ["tests/link/tfb_entry/main.ts", "main.ll"],
  ["tests/link/thread_adopt_lifetime/main.ts", "main.ll"],
  ["tests/link/thread_channel_string/main.ts", "main.ll"],
  ["tests/link/thread_channel_string_many/main.ts", "main.ll"],
  ["tests/link/thread_mutex_string/main.ts", "main.ll"],
  ["tests/link/thread_scope_reclaim_escapes/main.ts", "main.ll"],
  ["tests/link/thread_task_string/main.ts", "main.ll"],
  ["tests/link/web_frameworks_entry/main.ts", "main.ll"],
]

/** Programs where a function releases what it allocated, and its caller, with nothing left to release, has no scope any more. */
const moved = [
  ["bench/awfy/main.ts", "bounce.ll"],
  ["bench/gfx-arena/main.ts", "arena-run.ll"],
  ["bench/runtime-copies/main.ts", "main.ll"],
  ["docs/cookbook/decl-union-generic.ts", "decl-union-generic.ll"],
  ["tests/cases/arr_sort_loop_again.ts", "arr_sort_loop_again.ll"],
  ["tests/cases/arr_sort_loop_again_kept.ts", "arr_sort_loop_again_kept.ll"],
  ["tests/cases/ffi_string_return.ts", "ffi_string_return.ll"],
  ["tests/cases/mem_result_payload_confined_kept.ts", "mem_result_payload_confined_kept.ll"],
  ["tests/cases/mem_result_payload_holder_called.ts", "mem_result_payload_holder_called.ll"],
  ["tests/cases/mem_result_payload_holder_chain.ts", "mem_result_payload_holder_chain.ll"],
  ["tests/cases/perf_kept_memory_quiet.ts", "perf_kept_memory_quiet.ll"],
  ["tests/link/caps_dep_arg_granted/main.ts", "index.ll"],
  ["tests/link/gfx_math/main.ts", "main.ll"],
  ["tests/link/gfx_math_wasm/main.ts", "main.ll"],
  ["tests/link/net_serve_pg/main.ts", "postgres-async.ll"],
  ["tests/link/sqlite_busy_backoff/main.ts", "main.ll"],
  ["tests/link/std_host_save/main.ts", "save.ll"],
  ["tests/link/std_postgres_async/main.ts", "postgres-async.ll"],
  ["tests/link/std_postgres_async_cancel/main.ts", "postgres-async.ll"],
  ["tests/link/std_postgres_async_caps_panic/main.ts", "postgres-async.ll"],
  ["tests/link/std_postgres_async_depth_panic/main.ts", "postgres-async.ll"],
  ["tests/link/std_postgres_async_double_release_panic/main.ts", "postgres-async.ll"],
  ["tests/link/std_postgres_async_flat/main.ts", "postgres-async.ll"],
  ["tests/link/std_postgres_async_handshake/main.ts", "postgres-async.ll"],
  ["tests/link/std_postgres_async_pipeline/main.ts", "postgres-async.ll"],
  ["tests/link/std_postgres_async_reconnect/main.ts", "postgres-async.ll"],
  ["tests/link/std_postgres_async_release_closed_panic/main.ts", "postgres-async.ll"],
  ["tests/link/std_postgres_async_release_panic/main.ts", "postgres-async.ll"],
  ["tests/link/std_postgres_async_seat_statement_panic/main.ts", "postgres-async.ll"],
  ["tests/link/std_postgres_async_seat_ticket_panic/main.ts", "postgres-async.ll"],
  ["tests/link/std_postgres_async_size_panic/main.ts", "postgres-async.ll"],
  ["tests/link/std_postgres_async_tls_panic/main.ts", "postgres-async.ll"],
  ["tests/link/tfb_async_db/main.ts", "postgres-async.ll"],
  ["tests/link/thread_mutex_null_store/main.ts", "main.ll"],
  ["tests/link/thread_mutex_nullable_string/main.ts", "main.ll"],
]

/** Programs where only the second half shows: a function calls one that releases its own memory, and has nothing left to release. */
const emptied = [
  ["bench/gfx-arena/main.ts", "main.ll"],
  ["bench/gfx-sprites/main.ts", "gfx.ll"],
  ["tests/cases/mem_result_payload_holder_cycle.ts", "mem_result_payload_holder_cycle.ll"],
  ["tests/link/async_cancel/main.ts", "main.ll"],
  ["tests/link/async_fd_reuse/main.ts", "main.ll"],
  ["tests/link/async_lane_probe/main.ts", "main.ll"],
  ["tests/link/async_late_completion/main.ts", "main.ll"],
  ["tests/link/async_region_per_task/main.ts", "main.ll"],
  ["tests/link/async_region_recycle/main.ts", "main.ll"],
  ["tests/link/async_slab_flat/main.ts", "main.ll"],
  ["tests/link/async_spawn_shared_outlives/main.ts", "main.ll"],
  ["tests/link/caps_dep_spawn_exec_granted/main.ts", "main.ll"],
  ["tests/link/caps_dep_spawn_granted/main.ts", "main.ll"],
  ["tests/link/thread_channel_string_many/main.ts", "threads.ll"],
]

/**
 * Programs where a loop releases what one pass allocated, and did not. In
 * `union_generic_escape.ts` the pass calls `probe`, which has a scope now.
 */
const passed = [
  ["bench/quic-goodput.ts", "quic-goodput.ll"],
  ["src/compile.ts", "tools_schema_cli.ll"],
  ["src/tools/schema/cli.ts", "cli.ll"],
  ["tests/cases/union_generic_escape.ts", "union_generic_escape.ll"],
]

/** Programs where only the size of an `async` frame moved, because it embeds the frame of a task whose arena mark moved. */
const framed = [
  ["tests/link/net_serve_pg/main.ts", "main.ll"],
  ["tests/link/std_postgres_async/main.ts", "main.ll"],
  ["tests/link/std_postgres_async_cancel/main.ts", "main.ll"],
  ["tests/link/std_postgres_async_flat/main.ts", "main.ll"],
  ["tests/link/std_postgres_async_handshake/main.ts", "main.ll"],
  ["tests/link/std_postgres_async_pipeline/main.ts", "main.ll"],
  ["tests/link/std_postgres_async_reconnect/main.ts", "main.ll"],
  ["tests/link/tfb_async_db/main.ts", "async-db-server.ll"],
  ["tests/link/tfb_async_db/main.ts", "main.ll"],
]

const all = (programs, why) => programs.map(([program, file]) => ({ program, file, changelog, why }))

export const declared = [
  {
    changelog,
    why: "a function that hands no pointer to anything older and returns a scalar releases what it allocated, where the release kept it until the program ended: only these scopes moved in the file",
    undo: (text) => withoutScope(text, () => true),
  },
  {
    changelog,
    why: "`main` releases what it allocated, where the release kept it: the other scopes in the file were there before",
    undo: (text) => withoutScope(text, (name) => name === "main" || name === "nish_main"),
  },
  ...shared.map((module) => ({ changelog, why: module.why, undo: undoShared(module) })),
  ...all(released, "a function here releases what it allocated when it returns, where the release kept it"),
  ...all(
    moved,
    "a function here releases what it allocated, and the one that calls it has nothing left to release"
  ),
  ...all(emptied, "what this function calls releases its own memory now, so it has nothing left to release"),
  ...all(passed, "a loop here releases what each pass allocated, where the release kept it"),
  ...all(
    framed,
    "the arena mark of a task this module runs moved to another function, so the frame it embeds has another size"
  ),
  {
    program: "tests/cases/deny_retention_released.ts",
    file: "exit",
    changelog,
    why: "a program new in this change: its function releases what it allocated, so `--deny-retention` accepts it, where the release refused it",
  },
  ...ownCases,
  {
    program: "tests/link/mem_result_payload_modules/main.ts",
    file: "main.ll",
    changelog,
    why: "a program new in this change: a helper in another module keeps the payload, and the loop that called it no longer releases it",
  },
  {
    program: "tests/cases/mem_result_payload_holder.ts",
    file: "mem_result_payload_holder.ll",
    changelog,
    why: "a program new in this change: `olderPayload` releases the file it read into an array of its own, which leaves `main` nothing to release",
  },
  ...reclaims.flatMap((program) => [reclaimed(program, "packages.ll"), reclaimed(program, "compilation.ll")]),
  reclaimed("src/compile.ts", "compilation.ll"),
  reclaimed("src/compile.ts", "compile.ll"),
  reclaimed("src/compile.ts", "packages.ll"),
  reclaimed("src/driver/packages.ts", "packages.ll"),
]
