// The string crossings of a `declare function`, made cheaper (WP27 §8c and §8d):
// the search for a NUL and the copy of a returned string are bodies this
// compiler writes, so every module that makes one moves.
const changelog = "Test a string argument for NUL once a loop"
const why =
  "a foreign call's string crossing: @nish.ffi.nul tests 16 to 32 bytes with two vectors, a loop that hands C a string it never assigns tests it once behind an i1 slot, a second call handed the same local has no test, and @nish.ffi.str writes its copy itself in place of nish_str_new"

// The programs whose own module makes the crossing.
const own = [
  "docs/cookbook/decl-ffi-errno.ts",
  "docs/cookbook/decl-ffi-handle.ts",
  "docs/cookbook/decl-ffi-owned-string.ts",
  "docs/cookbook/decl-ffi-string-result.ts",
  "docs/cookbook/decl-ffi-string.ts",
  "tests/cases/caps_ffi_handle.ts",
  "tests/cases/ffi_errno.ts",
  "tests/cases/ffi_handle_arena.ts",
  "tests/cases/ffi_handle_class_template.ts",
  "tests/cases/ffi_handle_exits.ts",
  "tests/cases/ffi_handle_file.ts",
  "tests/cases/ffi_owned_string.ts",
  "tests/cases/ffi_string_async_loop.ts",
  "tests/cases/ffi_string_loops.ts",
  "tests/cases/ffi_string_param.ts",
  "tests/cases/ffi_string_param_arena.ts",
  "tests/cases/ffi_string_return.ts",
  "tests/cases/ffi_struct_read.ts",
  "tests/cases/map_hash_kat.ts",
  "tests/cases/net_unix_paths.ts",
  "tests/cases/panics_ffi_nul.ts",
  "tests/cases/panics_ffi_nul_loop.ts",
  "tests/cases/panics_ffi_null.ts",
  "tests/cases/panics_ffi_read_cstring_null.ts",
].map((program) => ({ program, file: program.replace(/^.*\/|\.ts$/g, "").concat(".ll") }))

// The programs that load a module which makes it.
const loaded = Object.entries({
  "main.ll": [
    "bench/c-callback/main.ts",
    "bench/ffi-crossing/main.ts",
    "bench/postgres/main.ts",
    "tests/link/ffi_handle_mutex/main.ts",
    "tests/link/using_declarator_exit/main.ts",
  ],
  "sqlite.ll": [
    "bench/sqlite-feed/main.ts",
    "bench/sqlite/main.ts",
    "tests/link/sqlite_busy_backoff/main.ts",
    "tests/link/std_sqlite/main.ts",
    "tests/link/std_sqlite_caps/main.ts",
    "tests/link/std_sqlite_cause/main.ts",
    "tests/link/std_sqlite_cursor/main.ts",
    "tests/link/std_sqlite_cursor_count/main.ts",
    "tests/link/std_sqlite_cursor_feed/main.ts",
    "tests/link/std_sqlite_cursor_record/main.ts",
    "tests/link/std_sqlite_cursor_row/main.ts",
    "tests/link/std_sqlite_cursor_rowid/main.ts",
    "tests/link/std_sqlite_cursor_schema/main.ts",
    "tests/link/std_sqlite_cursor_shapes/main.ts",
    "tests/link/std_sqlite_cursor_sql/main.ts",
    "tests/link/std_sqlite_cursor_stale/main.ts",
    "tests/link/std_sqlite_excl/main.ts",
    "tests/link/std_sqlite_excl_second/main.ts",
    "tests/link/std_sqlite_expr_depth/main.ts",
    "tests/link/std_sqlite_norow/main.ts",
    "tests/link/std_sqlite_nul/main.ts",
    "tests/link/std_sqlite_vfs_wasi/main.ts",
    "tests/link/std_sqlite_wasi/main.ts",
    "tests/link/std_sqlite_with_record/main.ts",
    "tests/link/std_sqlite_with_record_threads/main.ts",
  ],
  "shm.ll": [
    "bench/std-ring.ts",
    "examples/prefork-jobs.ts",
    "tests/link/std_shm_cause/main.ts",
    "tests/link/sync_ring/main.ts",
    "tests/link/sync_ring_bytes_saturate/main.ts",
    "tests/link/sync_ring_checked/main.ts",
    "tests/link/sync_ring_inplace/main.ts",
    "tests/link/sync_ring_inplace_memmove/main.ts",
    "tests/link/sync_ring_inplace_partial/main.ts",
    "tests/link/sync_shm/main.ts",
    "tests/link/sync_shm_window/main.ts",
  ],
  "db.ll": ["tests/link/c_callback_sqlite/main.ts"],
  "digits.ll": ["tests/link/ffi_errno_modules/main.ts"],
  "node_modules_cstr_index.ll": ["tests/link/ffi_package_declare/main.ts"],
  "version.ll": ["tests/link/sqlite_link/main.ts"],
  "memory.ll": ["tests/link/sqlite_memory/main.ts"],
}).flatMap(([file, programs]) => programs.map((program) => ({ program, file })))

export const declared = [...own, ...loaded].map((entry) => ({ ...entry, changelog, why }))
