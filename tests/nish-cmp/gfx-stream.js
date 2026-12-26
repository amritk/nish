// The wasm32 program that streams blocks from `nish/gfx/stream` (WP112 S2). The
// reference links one memory where this tree links two, as for every wasm32
// program `tests/nish-cmp.js` lists under the same words.
const changelog = "two memories by default for the wasm-host profile"
const why =
  "a --target wasm32 build without --threads now crosses two memories with no flag: each module gains the `; nish.memories 2` marker line, and its `; nish.crossing` and `; nish.mirror` lines, which move every line below them"

export const declared = [
  ...["main.ll", "stream.wasm32.ll"].map((file) => ({
    program: "tests/link/gfx_stream/main.ts",
    file,
    changelog,
    why,
  })),
  {
    program: "tests/link/gfx_stream/main.ts",
    file: "main.mjs",
    changelog,
    why: "the loader of the same build gains the `crossing` test for a module that exports `nish_exchange` and the paths that lend and copy values through the exchange area",
  },
]
