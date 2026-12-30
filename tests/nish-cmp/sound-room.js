// WP112 S4: nish/sound/room is a module the last release's standard library
// lacks, and nish/sound/mixer plays through it.
const changelog = "WP112 S4 — rooms"

const unknown = ["bench/sound-room.ts", "tests/link/sound_room/main.ts"].map((program) => ({
  program,
  file: "exit",
  changelog,
  why: "a program new in this change: it imports nish/sound/room, which the reference's standard library does not have, so the reference refuses it",
}))

const moved = {
  "bench/sound-guns.ts": ["guns.ll", "mixer.ll", "room.ll", "sound-guns.h", "sound-guns.ll"],
  "bench/sound-mixer.ts": ["mixer.ll", "room.ll", "sound-mixer.h", "sound-mixer.ll"],
  "bench/sound-music.ts": [
    "instruments.ll",
    "mixer.ll",
    "music.ll",
    "room.ll",
    "sound-music.h",
    "sound-music.ll",
  ],
  "tests/link/sound_guns/main.ts": ["guns.ll", "main.h", "main.ll", "mixer.ll", "room.ll"],
  "tests/link/sound_mixer/main.ts": ["main.h", "main.ll", "mixer.ll", "room.ll"],
  "tests/link/sound_music/main.ts": [
    "changes.ll",
    "instruments.ll",
    "listen.ll",
    "main.h",
    "mixer.ll",
    "music.ll",
    "room.ll",
    "sequencer.ll",
    "std_sound_instruments.ll",
    "twin.ll",
    "writing.ll",
  ],
}

export const declared = [
  ...unknown,
  ...Object.entries(moved).flatMap(([program, files]) =>
    files.map((file) => ({
      program,
      file,
      changelog,
      why: "the mixer imports nish/sound/room, a module the reference does not have, and a world, a voice, a slot and a bus each gain the fields that a room needs",
    }))
  ),
]
