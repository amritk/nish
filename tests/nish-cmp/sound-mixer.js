// WP112 S3: nish/sound/mixer is a module the last release's standard library lacks.
const changelog = "WP112 S3 — the 3D mixer"
const why =
  "a program new in this change: it imports nish/sound/mixer, which the reference's standard library does not have, so the reference refuses it"

export const declared = ["bench/sound-mixer.ts", "tests/link/sound_mixer/main.ts"].map((program) => ({
  program,
  file: "exit",
  changelog,
  why,
}))
