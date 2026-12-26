// WP112 S6: nish/sound/foley and nish/sound/effects are modules the last release's standard library lacks.
const changelog = "WP112 S6 — footsteps, impacts and effects"
const why =
  "a program new in this change: it imports nish/sound/foley or nish/sound/effects, which the reference's standard library does not have, so the reference refuses it"

export const declared = [
  "bench/sound-foley.ts",
  "tests/link/sound_effects/main.ts",
  "tests/link/sound_foley/main.ts",
].map((program) => ({
  program,
  file: "exit",
  changelog,
  why,
}))
