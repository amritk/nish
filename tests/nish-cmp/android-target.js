// The two Android triples. The last release has neither target and refuses it.
const changelog = "Nish programs build for Android"
const why =
  "the program names an Android triple: the reference has no such target and refuses it, and the candidate compiles it"

export const declared = ["ffi_by_value_android", "ffi_narrow_android"].map((name) => ({
  program: `tests/cases/${name}.ts`,
  file: "exit",
  changelog,
  why,
}))
