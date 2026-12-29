// WP99 S16: `src/interop/rust.ts` and `src/interop/cargo.ts` are programs new
// in this change. They import the modules their siblings in `src/interop/` do,
// so they move where those move.
export const declared = ["rust", "cargo"].map((stem) => ({
  program: `src/interop/${stem}.ts`,
  file: "parallel.ll",
  changelog: "Keep an array grown through a helper's answer",
  why: "`isFreshValue` pushes to an array it may have been handed, so it opens no arena scope, and the numbering after its mark moves",
}))
