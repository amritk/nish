// `nish/png` is a new module of the package, so the last release does not know
// its name.
const changelog = "nish/png, a PNG decoder"
const why =
  "the program imports `nish/png`, which the seed refuses as an unknown module, so only the candidate compiles it"

export const declared = [
  "bench/std-png.ts",
  "tests/cases/png_decode/main.ts",
  "tests/cases/png_limits/main.ts",
  "tests/cases/png_refused/main.ts",
].map((program) => ({ program, file: "exit", changelog, why }))
