// The `std/` windows: `SharedRegion.lend`'s (`std/sync/shm.ts`) and
// `Cursor.withRecord`'s (`std/sqlite.ts`). Which of those modules' functions
// are the intrinsics whose bodies `src/features/shm-window/emit.ts` writes. A window is
// a `u8[]` whose data is memory the runtime owns (the mapping, or SQLite's
// record), and no foreign function can make one: FFI answers no `u8[]` and
// lends one as its data, never its header. So each module is known by its
// package and path, as `nish:region` is, and a root-package file at the same
// path is an ordinary module.

import { CLI } from "../../driver/branding"
import { CheckedProgram, FunctionSig, TemplateInfo } from "../../checker/program"
import { stdModuleName } from "../../checker/std-modules"

/** Which of the window intrinsics a call is. */
export enum WindowCall {
  /** None of the window intrinsics. */
  None = 0,
  /** `shmLend(h, at, len, reuse)`: `nishshm_lend`. */
  ShmLend = 1,
  /** `shmGiveBack(h, window)`: `nishshm_give_back`. */
  ShmGiveBack = 2,
  /** `sqliteLend(h)`: `nishsqlite_cursor_lend`, null on a refusal. */
  SqliteLend = 3,
  /** `sqliteGiveBack(window)`: `nishsqlite_cursor_give_back`. */
  SqliteGiveBack = 4,
}

/** Whether `program` is `std/sync/shm.ts` as `nish/sync/shm` loads it. */
export const isShmSource = (program: CheckedProgram): boolean =>
  program.packageName === CLI && program.source.path === stdModuleName("nish/sync/shm")

/** Whether `program` is `std/sqlite.ts` as `nish/sqlite` loads it. */
export const isSqliteSource = (program: CheckedProgram): boolean =>
  program.packageName === CLI && program.source.path === stdModuleName("nish/sqlite")

/** The `SHM_*` or `SQLITE_*` role of `sig` where `program` defines it: a module function, no method or instance. */
export const shmWindowRole = (program: CheckedProgram, sig: FunctionSig): WindowCall => {
  if (sig.instance !== null || sig.owner !== null || !sig.definedIn(program.source)) {
    return WindowCall.None
  }
  if (isShmSource(program)) {
    if (sig.sourceName === "shmLend") {
      return WindowCall.ShmLend
    }
    return sig.sourceName === "shmGiveBack" ? WindowCall.ShmGiveBack : WindowCall.None
  }
  if (!isSqliteSource(program)) {
    return WindowCall.None
  }
  if (sig.sourceName === "sqliteLend") {
    return WindowCall.SqliteLend
  }
  return sig.sourceName === "sqliteGiveBack" ? WindowCall.SqliteGiveBack : WindowCall.None
}

/** Whether `sig` is one of the window intrinsics. */
export const isShmWindowIntrinsic = (program: CheckedProgram, sig: FunctionSig): boolean =>
  shmWindowRole(program, sig) !== WindowCall.None

/**
 * Whether `template` is `Cursor.withRecord` from `nish/sqlite`: besides
 * `ThreadScope.spawn`, the one method whose parameter may be a function, so
 * its callee is named at the call and may capture, as a top-level function's
 * is (docs/LANGUAGE.md, "Function parameters").
 */
export const isWithRecordTemplate = (template: TemplateInfo): boolean => {
  const owner = template.owner
  return (
    owner !== null &&
    owner.name === "Cursor" &&
    template.decl.children[0].text === "withRecord" &&
    isSqliteSource(template.home.program)
  )
}
