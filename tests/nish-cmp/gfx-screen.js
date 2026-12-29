// WP115 S4: a game's screen settings and safe edges, so every module that lays out App or GfxInput, or reads their storage, moves.
const changelog = "WP115 S4 — the screen stays on, turns and clears the notch"
const why =
  "App gains keepAwake and landscape, GFX_APP a slot for each, GfxInput the four safe edges, and std/gpu/sys.ts the two window calls behind them, so the modules that declare those types, storage and calls change"

export const declared = [
  ["tests/cases/ui_app_events/main.ts", ["app.ll", "clock.ll", "main.ll", "std_gfx_input.ll"]],
  ["tests/cases/ui_app_frame/main.ts", ["app.ll", "clock.ll", "std_gfx_input.ll"]],
  ["tests/cases/ui_app_measure/main.ts", ["app.ll", "clock.ll", "std_gfx_input.ll"]],
  ["tests/cases/ui_app_present/main.ts", ["app.ll", "clock.ll", "std_gfx_input.ll"]],
  ["bench/std-gfx-scale.ts", ["clock.ll"]],
  ["bench/std-ui-app.ts", ["app.ll", "clock.ll", "std_gfx_input.ll"]],
  // Seen only under --no-sidecars.
  [
    "bench/gfx-arena/main.ts",
    [
      "actions.ll",
      "arena-run.ll",
      "clock.ll",
      "gfx.ll",
      "harness.ll",
      "hud.ll",
      "main.ll",
      "std_gfx_input.ll",
      "sys.ll",
      "touch.ll",
    ],
  ],
  ["bench/gfx-idle/main.ts", ["clock.ll", "gfx.ll", "main.ll", "std_gfx_input.ll", "sys.ll"]],
  ["bench/gfx-sprites/main.ts", ["clock.ll", "gfx.ll", "main.ll", "std_gfx_input.ll", "sys.ll"]],
].flatMap(([program, files]) => files.map((file) => ({ program, file, changelog, why })))
