// biome-ignore-all lint/plugin: a C callback is a top-level `function` declaration; an arrow there is refused (NL2877)
// biome-ignore-all lint/style/useNamingConvention: the declared functions keep their C names
// WP66 S6's bench: SQLite's `sqlite3_exec` calling back once per row, into a
// Nish function (the `nish-*` modes) or into twin.c's C function that does the
// same work (the `c-*` modes), in one binary on one SQLite object. run.mjs
// counts each mode's instructions under cachegrind at two row counts; the
// difference over the rows between is one callback, SQLite's own row work
// included, and a Nish row less its C row is what the Nish entry adds.
//
//   main <mode> <rows>, mode one of nish-scalar nish-struct nish-cstring
//   c-scalar c-struct c-cstring; prints `rows <n> sum <checksum>`.
import { readCString, readStruct } from "nish:unsafe"

declare class Pair {
  first: CPtr
  second: CPtr
}

declare function cb_bench_open(): CPtr | null
declare function cb_bench_close(db: CPtr): i32
declare function cb_bench_twin(db: CPtr, sql: string, mode: i32): i32
declare function cb_bench_rows(): i32
declare function cb_bench_sum(): i32
declare function cb_sink_n(n: i32): void
declare function cb_sink_pp(a: CPtr, b: CPtr): void
declare function cb_sink_len(n: i32): void
declare function sqlite3_exec(
  db: CPtr,
  sql: string,
  callback: (ctx: CPtr | null, n: i32, values: CPtr, names: CPtr) => i32,
  ctx: CPtr | null,
  errmsg: CPtr | null
): i32

/** The scalar-only row: reads nothing C hands it but the column count. */
function scalar(ctx: CPtr | null, n: i32, values: CPtr, names: CPtr): i32 {
  cb_sink_n(n)
  return 0
}

/** Reads the row's `char **` as two pointers. */
function pair(ctx: CPtr | null, n: i32, values: CPtr, names: CPtr): i32 {
  const v: Pair = readStruct(values)
  cb_sink_pp(v.first, v.second)
  return 0
}

/** Copies the row's second column into a Nish string. */
function text(ctx: CPtr | null, n: i32, values: CPtr, names: CPtr): i32 {
  const v: Pair = readStruct(values)
  cb_sink_len(readCString(v.second).length)
  return 0
}

export const main = (): i32 => {
  const args = process.argv
  if (args.length !== 3) {
    console.error("usage: main <mode> <rows>")
    return 2
  }
  const mode = args[1]
  const db = cb_bench_open()
  if (db === null) {
    return 1
  }
  const sql = `WITH RECURSIVE c(x) AS (SELECT 1 UNION ALL SELECT x + 1 FROM c WHERE x < ${args[2]}) SELECT x, 'row' || x FROM c`
  let rc: i32 = 0
  if (mode === "nish-scalar") {
    rc = sqlite3_exec(db, sql, scalar, null, null)
  } else if (mode === "nish-struct") {
    rc = sqlite3_exec(db, sql, pair, null, null)
  } else if (mode === "nish-cstring") {
    rc = sqlite3_exec(db, sql, text, null, null)
  } else if (mode === "c-scalar") {
    rc = cb_bench_twin(db, sql, 0)
  } else if (mode === "c-struct") {
    rc = cb_bench_twin(db, sql, 1)
  } else if (mode === "c-cstring") {
    rc = cb_bench_twin(db, sql, 2)
  } else {
    console.error(`unknown mode ${mode}`)
    rc = 2
  }
  console.log(`rows ${cb_bench_rows()} sum ${cb_bench_sum()}`)
  return rc + cb_bench_close(db)
}
