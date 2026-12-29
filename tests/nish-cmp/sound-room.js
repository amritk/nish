// WP112 S4: nish/sound/room is a module the last release's standard library lacks.
const changelog = "WP112 S4 — rooms"
const why =
  "a program new in this change: it imports nish/sound/room, which the reference's standard library does not have, so the reference refuses it"

export const declared = ["bench/sound-room.ts", "tests/link/sound_room/main.ts"].map((program) => ({
  program,
  file: "exit",
  changelog,
  why,
}))
