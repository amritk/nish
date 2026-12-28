// `nish/property` is a std/ module the last release does not have.
const changelog = "nish/property, property tests that shrink and replay"
const why =
  "the program imports `nish/property`, which the reference's standard library does not have, so only the candidate compiles it"

// The tests/link/std_property* programs agree, so they are not listed.
export const declared = ["bench/std-property.ts"].map((program) => ({
  program,
  file: "exit",
  changelog,
  why,
}))
