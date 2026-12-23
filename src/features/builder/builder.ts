// `nish:string`'s identity: which module is the source behind it. The rules
// are in `src/features/builder/check.ts` and the lowering in
// `src/features/builder/emit.ts`; this file imports nothing of the checker's,
// so `src/checker/program.ts` can ask it.

import { CLI } from "../../driver/branding"
import { stdModuleName } from "../../checker/std-modules"

/**
 * The library name of `nish:string`'s source, which an import may not use. No
 * file has it: the text is `BUILDER_TEXT` (`src/features/builder/module.ts`).
 */
export const STRING_STD_SPECIFIER: string = "nish/string"

/** Whether a module is `nish:string`'s source: the package is part of the test, as for `isRegionModule`. */
export const isBuilderModule = (packageName: string, name: string): boolean =>
  packageName === CLI && name === stdModuleName(STRING_STD_SPECIFIER)
