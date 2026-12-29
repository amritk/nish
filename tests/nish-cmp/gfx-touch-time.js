// WP115 S3: each input record says when it happened, so every module that reads the ring or the step's moment moves.
const changelog = "WP115 S3 — when a touch really happened"
const why =
  "an input record gains a time word, GFX_APP the step's moment, and GfxTouch pressed, released, downAt and changedAt, so the modules that declare those types and storage change"

export const declared = [
  ["tests/cases/ui_app_events/main.ts", ["app.ll", "clock.ll", "main.ll", "std_gfx_input.ll"]],
  ["tests/cases/ui_app_frame/main.ts", ["app.ll", "clock.ll", "std_gfx_input.ll"]],
  ["bench/std-ui-app.ts", ["app.ll", "clock.ll", "std_gfx_input.ll"]],
  // Seen only under --no-sidecars.
  ["tests/cases/ui_app_measure/main.ts", ["app.ll", "clock.ll", "std_gfx_input.ll"]],
  ["tests/cases/ui_app_present/main.ts", ["app.ll", "clock.ll", "std_gfx_input.ll"]],
  [
    "bench/gfx-arena/main.ts",
    [
      "actions.ll",
      "arena-run.ll",
      "clock.ll",
      "gfx.ll",
      "harness.ll",
      "hud.ll",
      "std_gfx_input.ll",
      "sys.ll",
      "touch.ll",
    ],
  ],
  ["bench/gfx-idle/main.ts", ["clock.ll", "gfx.ll", "main.ll", "std_gfx_input.ll", "sys.ll"]],
  ["bench/gfx-sprites/main.ts", ["clock.ll", "gfx.ll", "std_gfx_input.ll", "sys.ll"]],
].flatMap(([program, files]) => files.map((file) => ({ program, file, changelog, why })))
