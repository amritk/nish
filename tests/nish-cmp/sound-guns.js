// WP112 S5: nish/sound/guns is a module the last release's standard library lacks.
const changelog = "WP112 S5 — guns, grenades and the bomb"
const why =
  "a program new in this change: it imports nish/sound/guns, which the reference's standard library does not have, so the reference refuses it"

export const declared = ["bench/sound-guns.ts", "examples/sound/wav.ts", "tests/link/sound_guns/main.ts"].map(
  (program) => ({
    program,
    file: "exit",
    changelog,
    why,
  })
)
