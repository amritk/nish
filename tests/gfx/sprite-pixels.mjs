// What tests/gfx/sprites-offscreen.ts prints when it draws examples/gfx/sprites.ts
// right, shared by the Linux checks (tests/gfx/checks/game.js) and the Windows
// readback (tests/gfx/windows-readback.mjs). It imports nothing, so CI's
// Windows job can run the readback from the two files alone, with no checkout.

// The last frame's pixels: the clear, the white rect, the atlas's red texel
// and its green one. Native frames are 64 pixels a side; the page's canvas is
// 512, eight times that.
export const SPRITE_PIXELS = [
  ["background", 32, 2, "0,0,51,255"],
  ["rect", 8, 8, "255,255,255,255"],
  ["red", 48, 16, "255,0,0,255"],
  ["green", 16, 48, "0,255,0,255"],
]

// runApp on a fake 60 Hz clock draws 5 frames and runs 4 steps.
export const SPRITE_FRAMES_LINE = "frames 5 steps 4"
// runApp under GFX_RUN_WAIT_EVENTS draws one frame, waits out the other 4
// turns, and runs no step.
export const SPRITE_WAIT_LINE = "wait frames 1 waits 4 steps 0"
