// Every module compiled for a page names the functions the page may call, on one comment line `scripts/build.sh` takes a `wasm-host` export list from.
export const declared = [
  {
    changelog: "export only the root package's functions from a wasm-host module",
    why: "a module compiled for a page carries a `; nish.exports` line naming its root-package functions, empty in a dependency's module, and nothing else of it moves",
    // In a module with no other global the line is a section alone, and takes its blank line with it.
    undo: (text) =>
      text.replace(/\n\n; nish\.exports[^\n]*\n\n/, "\n\n").replace(/^; nish\.exports[^\n]*\n/m, ""),
  },
]
