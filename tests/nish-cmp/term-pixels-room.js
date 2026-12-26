// `Framebuffer` keeps the room its array has, so a size change inside it moves
// nothing (WP92 S7).
const changelog = "the nish/ui display list and CPU reference painter"
const why =
  "nish/term-pixels' `Framebuffer` gains a fourth field, `room`, so the struct every module that holds one lays out grows from 16 bytes to 24, and each function that takes one says so"

const moved = {
  "src/break/director.ts": ["director.h"],
  "src/break/game.ts": ["game.h"],
  "src/break/gfx.ts": ["gfx.h"],
  "src/break/intro.ts": ["intro.h"],
  "src/break/menu.ts": ["menu.h"],
  "src/break/settings-file.ts": ["settings-file.h"],
  "src/break/sound.ts": ["sound.h"],
  "src/break/voices.ts": ["voices.h"],
  "tests/link/break_core/main.ts": ["director.ll", "game.ll", "gfx.ll", "intro.ll", "menu.ll"],
  "tests/link/break_gfx/main.ts": ["gfx.ll"],
  "tests/link/break_intro/main.ts": ["game.ll", "gfx.ll", "intro.ll", "menu.ll"],
  "tests/link/break_menu/main.ts": ["gfx.ll", "menu.ll"],
  "tests/link/break_settings/main.ts": ["gfx.ll", "menu.ll"],
  "tests/link/break_sound/main.ts": ["game.ll", "gfx.ll"],
  "tests/link/break_sound_wav/main.ts": ["game.ll", "gfx.ll"],
  "tests/link/std_term_io_framebuffer_size/main.ts": ["main.h"],
  "tests/link/std_term_pixels_cause/main.ts": ["main.h"],
  "tests/link/std_term_pixels_try/main.ts": ["main.h", "main.ll"],
}

export const declared = Object.entries(moved).flatMap(([program, files]) =>
  files.map((file) => ({ program, file, changelog, why }))
)
