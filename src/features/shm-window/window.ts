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

/** None of the window intrinsics. */
const SHM_NONE: i32 = 0
/** `shmLend(h, at, len, reuse)`: `nishshm_lend`. */
export const SHM_LEND: i32 = 1
/** `shmGiveBack(h, window)`: `nishshm_give_back`. */
export const SHM_GIVE_BACK: i32 = 2
/** `sqliteLend(h)`: `nishsqlite_cursor_lend`, null on a refusal. */
export const SQLITE_LEND: i32 = 3
/** `sqliteGiveBack(window)`: `nishsqlite_cursor_give_back`. */
const SQLITE_GIVE_BACK: i32 = 4

/** Whether `program` is `std/sync/shm.ts` as `nish/sync/shm` loads it. */
export const isShmSource = (program: CheckedProgram): boolean =>
  program.packageName === CLI && program.source.path === stdModuleName("nish/sync/shm")

/** Whether `program` is `std/sqlite.ts` as `nish/sqlite` loads it. */
export const isSqliteSource = (program: CheckedProgram): boolean =>
  program.packageName === CLI && program.source.path === stdModuleName("nish/sqlite")

/** The `SHM_*` or `SQLITE_*` role of `sig` where `program` defines it: a module function, no method or instance. */
export const shmWindowRole = (program: CheckedProgram, sig: FunctionSig): i32 => {
  if (sig.instance !== null || sig.owner !== null || !sig.definedIn(program.source)) {
    return SHM_NONE
  }
  if (isShmSource(program)) {
    if (sig.sourceName === "shmLend") {
      return SHM_LEND
    }
    return sig.sourceName === "shmGiveBack" ? SHM_GIVE_BACK : SHM_NONE
  }
  if (!isSqliteSource(program)) {
    return SHM_NONE
  }
  if (sig.sourceName === "sqliteLend") {
    return SQLITE_LEND
  }
  return sig.sourceName === "sqliteGiveBack" ? SQLITE_GIVE_BACK : SHM_NONE
}

/** Whether `sig` is one of the window intrinsics. */
export const isShmWindowIntrinsic = (program: CheckedProgram, sig: FunctionSig): boolean =>
  shmWindowRole(program, sig) !== SHM_NONE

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
