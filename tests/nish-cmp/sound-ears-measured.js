// WP112 S10: nish/sound/ears-measured is a module the last release's standard
// library lacks, and the mixer's test runs its table beside the computed one.
// `Ears` and `SoundWorld` take a table, so every program that makes a world moves.
const changelog = "WP112 S10 — ears measured from a real head"

const moved = {
  "bench/sound-guns.ts": ["ears.ll", "guns.ll", "mixer.ll", "sound-guns.h", "sound-guns.ll"],
  "bench/sound-mixer.ts": ["ears.ll", "mixer.ll", "sound-mixer.h", "sound-mixer.ll"],
  "bench/sound-music.ts": [
    "ears.ll",
    "instruments.ll",
    "mixer.ll",
    "music.ll",
    "sound-music.h",
    "sound-music.ll",
  ],
  "bench/sound-room.ts": ["ears.ll", "mixer.ll", "sound-room.h", "sound-room.ll"],
  "examples/sound/wav.ts": ["ears.ll", "guns.ll", "mixer.ll"],
  "tests/link/sound_guns/main.ts": ["ears.ll", "guns.ll", "main.h", "main.ll", "mixer.ll"],
  "tests/link/sound_music/main.ts": [
    "changes.ll",
    "ears.ll",
    "instruments.ll",
    "listen.ll",
    "main.h",
    "mixer.ll",
    "music.ll",
    "sequencer.ll",
    "std_sound_instruments.ll",
    "twin.ll",
    "writing.ll",
  ],
  "tests/link/sound_room/main.ts": ["ears.ll", "main.h", "main.ll", "mixer.ll"],
}

export const declared = [
  {
    program: "tests/link/sound_mixer/main.ts",
    file: "exit",
    changelog,
    why: "it imports nish/sound/ears-measured, which the reference's standard library does not have, so the reference refuses it",
  },
  ...Object.entries(moved).flatMap(([program, files]) =>
    files.map((file) => ({
      program,
      file,
      changelog,
      why: "the constructors of Ears and SoundWorld take a table and ears, both null unless given, and an Ears says whether it was given one",
    }))
  ),
]
