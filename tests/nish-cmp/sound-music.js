// WP112 S8: nish/sound/music and nish/sound/instruments are modules the last release's standard library lacks.
const changelog = "WP112 S8 — written music with layers"
const why =
  "a program new in this change: it imports nish/sound/music or nish/sound/instruments, which the reference's standard library does not have, so the reference refuses it"

export const declared = ["bench/sound-music.ts", "tests/link/sound_music/main.ts"].map((program) => ({
  program,
  file: "exit",
  changelog,
  why,
}))
