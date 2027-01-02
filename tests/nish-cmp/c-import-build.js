// The release note of this change, word for word: `tests/nish-cmp.js` looks for it in the subjects since the last release.
const changelog = "generate c modules from the headers named in nish.cImports"
const why =
  "the last release has no `c:` import and refuses the specifier, and this one writes the module from the header `nish.cImports` names"

export const declared = [
  { program: "tests/link/c_import_build/main.ts", file: "exit", changelog, why },
  { program: "tests/link/c_import_cpp/main.ts", file: "exit", changelog, why },
  { program: "tests/link/c_import_dep/main.ts", file: "exit", changelog, why },
  { program: "tests/link/c_import_unannotated/main.ts", file: "exit", changelog, why },
]
