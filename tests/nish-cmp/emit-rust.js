// WP99 S16: `src/interop/rust.ts` and `src/interop/cargo.ts` are programs new
// in this change. They import the modules their siblings in `src/interop/` do,
// so they move where those move.
export const declared = ["rust", "cargo"].flatMap((stem) => {
  const program = `src/interop/${stem}.ts`
  const changelog = "page passes a string to a wasm export"
  return [
    {
      program,
      file: "parallel.ll",
      changelog: "Keep an array grown through a helper's answer",
      why: "`isFreshValue` pushes to an array it may have been handed, so it opens no arena scope, and the numbering after its mark moves",
    },
    {
      program,
      file: `${stem}.d.ts`,
      changelog,
      why: "an export that takes a string is declared, where the reference lists it as a comment",
    },
    {
      program,
      file: `${stem}.mjs`,
      changelog,
      why: "the loader wraps an export that takes a string and carries `stringIn` to encode it",
    },
  ]
})
