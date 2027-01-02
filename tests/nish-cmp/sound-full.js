// bench/sound-full.ts is the mixer, a room and a whole song in one program, so
// it moves with the settings nish/sound/parts gained since the last release.
const changelog = "Settings for the six gun sounds, and settings and a seed for drumHit"

export const declared = ["instruments.ll", "music.ll", "parts.ll", "sound-full.h", "sound-full.ll"].map(
  (file) => ({
    program: "bench/sound-full.ts",
    file,
    changelog,
    why: "nish/sound/parts gains the class `Tuning`, which every module that imports it declares, and a gun sound and a drum take one as a last parameter that may be null",
  })
)
