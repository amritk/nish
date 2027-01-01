// WP112 S7: nish/sound/ambience is a module the last release's standard library lacks.
const changelog = "WP112 S7 — ambience that never repeats"
const why =
  "a program new in this change: it imports nish/sound/ambience, which the reference's standard library does not have, so the reference refuses it"

export const declared = ["bench/sound-ambience.ts", "tests/link/sound_ambience/main.ts"].map((program) => ({
  program,
  file: "exit",
  changelog,
  why,
}))
