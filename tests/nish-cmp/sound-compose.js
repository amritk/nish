// WP112 S9: nish/sound/compose is a module the last release's standard library lacks.

const changelog = "WP112 S9 — music that writes itself"
const why =
  "a program new in this change: it imports nish/sound/compose, which the reference's standard library does not have, so the reference refuses it"

export const declared = ["bench/sound-compose.ts", "tests/link/sound_compose/main.ts"].map((program) => ({
  program,
  file: "exit",
  changelog,
  why,
}))
