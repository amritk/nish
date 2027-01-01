// The skeletons of `nish/gfx/skin` and the joints the runner sends (WP114 S3).
const changelog = "WP114 S3 — characters that move on a skeleton"

/** The programs of the new module, which the reference's standard library does not have. */
const NEW = ["bench/std-gfx-skin.ts", "tests/link/gfx_skin/main.ts", "tests/link/gfx_skin_wasm/main.ts"]

/** The programs that link `nish/gfx/pass`, by the stem their sidecars take. */
const PROGRAMS = [
  ["bench/std-gfx-math.ts", "std-gfx-math"],
  ["tests/link/gfx_image/main.ts", "main"],
  ["tests/link/gfx_picture/main.ts", "main"],
  ["tests/link/gfx_shapes/main.ts", "main"],
  ["tests/link/gfx_shapes_wasm/main.ts", "main"],
]

/** The ones both compilers refuse with sidecars on, so only the `--no-sidecars` pass compares them. */
const IR_ONLY = ["bench/gfx-arena/main.ts", "bench/gfx-idle/main.ts", "bench/gfx-sprites/main.ts"]

/** The modules that come with the block of joints, for a program whose reference build had none of them. */
const ADDED = ["mat4.ll", "quat.ll", "skin.ll"]

/** The modules that only hold a storage whose number moved when those joined, by program. */
const RENUMBERED = {
  "bench/gfx-arena/main.ts": ["arena-draw.ll", "arena-game.ll", "arena-run.ll", "harness.ll", "hud.ll"],
}

const PASS_IR = "GFX_PASS_STATE is three slots longer, and gfxPassReset zeroes them"

export const declared = [
  ...NEW.map((program) => ({
    program,
    file: "exit",
    changelog,
    why: "a case new in this change: it imports nish/gfx/skin, which the reference's standard library does not have, so the reference refuses it",
  })),
  ...PROGRAMS.flatMap(([program, stem]) => [
    { program, file: "pass.ll", changelog, why: PASS_IR },
    ...[`${stem}.d.ts`, `${stem}.mjs`].map((file) => ({
      program,
      file,
      changelog,
      why: "the storage length a page reads for GFX_PASS_STATE is the longer one",
    })),
  ]),
  ...IR_ONLY.flatMap((program) => [
    { program, file: "pass.ll", changelog, why: PASS_IR },
    {
      program,
      file: "gfx.ll",
      changelog,
      why: "the runner makes, binds and releases binding 15's buffer and sends the joints a frame posed",
    },
    ...ADDED.map((file) => ({
      program,
      file,
      changelog,
      why: "the runner imports the block of joints from nish/gfx/skin, so that module and the two it imports are compiled too",
    })),
    ...["audio.ll", "framebuffer.ll", "std_gfx_input.ll", ...(RENUMBERED[program] ?? [])].map((file) => ({
      program,
      file,
      changelog,
      why: "the modules nish/gfx/skin adds shift the number in the symbol of every storage and constant declared after them, and nothing else changes",
    })),
  ]),
]
