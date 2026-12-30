// The module new in this change imports `src/features/parallel/parallel.ts` and exports
// functions that take a string, so it moves where its siblings do. No program's output does.
const program = "src/features/module-storage/mirror.ts"

export const declared = [
  {
    program,
    file: "parallel.ll",
    changelog: "Keep an array grown through a helper's answer",
    why: "`isFreshValue` pushes to an array it may have been handed, so it opens no arena scope, and the numbering after its mark moves",
  },
  ...["d.ts", "mjs"].map((sidecar) => ({
    program,
    file: `mirror.${sidecar}`,
    changelog: "page passes a string to a wasm export",
    why: "an export that takes a string is declared in the `.d.ts` and wrapped in the `.mjs`, where the reference lists it as a comment",
  })),
]
