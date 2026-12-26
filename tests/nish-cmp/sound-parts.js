// WP112 S1: nish/sound/parts is a module the last release's standard library lacks.
const changelog = "WP112 S1 — the parts every sound is made of"
const why =
  "a program new in this change: it imports nish/sound/parts, which the reference's standard library does not have, so the reference refuses it"

export const declared = ["bench/sound-parts.ts", "tests/link/sound_parts/main.ts"].map((program) => ({
  program,
  file: "exit",
  changelog,
  why,
}))
