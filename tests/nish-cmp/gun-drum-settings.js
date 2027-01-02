// The seven one-shot sounds take a `Tuning`, a class new in nish/sound/parts,
// and a drum takes a seed.
const changelog = "Settings for the six gun sounds, and settings and a seed for drumHit"

const unknown = ["tests/link/sound_guns/main.ts", "tests/link/sound_music/main.ts"].map((program) => ({
  program,
  file: "exit",
  changelog,
  why: "the program tests `Tuning`, which the reference's standard library does not have, so the reference refuses it",
}))

const moved = {
  "bench/sound-ambience.ts": ["parts.ll", "sound-ambience.h"],
  "bench/sound-compose.ts": [
    "compose.ll",
    "instruments.ll",
    "music.ll",
    "parts.ll",
    "sound-compose.h",
    "sound-compose.ll",
  ],
  "bench/sound-foley.ts": ["parts.ll", "sound-foley.h"],
  "bench/sound-guns.ts": ["guns.ll", "parts.ll", "sound-guns.h", "sound-guns.ll"],
  "bench/sound-mixer.ts": ["parts.ll", "sound-mixer.h"],
  "bench/sound-music.ts": ["instruments.ll", "music.ll", "parts.ll", "sound-music.h", "sound-music.ll"],
  "bench/sound-parts.ts": ["parts.ll", "sound-parts.h"],
  "bench/sound-room.ts": ["parts.ll", "sound-room.h"],
  "tests/link/sound_ambience/main.ts": ["parts.ll"],
  "tests/link/sound_compose/main.ts": [
    "bars.ll",
    "compose.ll",
    "instruments.ll",
    "main.h",
    "moods.ll",
    "music.ll",
    "parts.ll",
    "playing.ll",
    "reading.ll",
    "tunes.ll",
  ],
  "tests/link/sound_effects/main.ts": ["main.h", "parts.ll"],
  "tests/link/sound_foley/main.ts": ["main.h", "parts.ll"],
  "tests/link/sound_parts/main.ts": ["main.h", "parts.ll"],
}

export const declared = [
  ...unknown,
  ...Object.entries(moved).flatMap(([program, files]) =>
    files.map((file) => ({
      program,
      file,
      changelog,
      why: "nish/sound/parts gains the class `Tuning`, which every module that imports it declares, and a gun sound and a drum take one as a last parameter that may be null",
    }))
  ),
]
