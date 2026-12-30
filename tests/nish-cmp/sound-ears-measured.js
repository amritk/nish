// WP112 S10: nish/sound/ears-measured is a module the last release's standard
// library lacks, and the mixer's test runs its table beside the computed one.
export const declared = [
  {
    program: "tests/link/sound_mixer/main.ts",
    file: "exit",
    changelog: "WP112 S10 — ears measured from a real head",
    why: "it imports nish/sound/ears-measured, which the reference's standard library does not have, so the reference refuses it",
  },
]
