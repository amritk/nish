// The module new in this change reaches `src/features/parallel/parallel.ts` through its
// imports and exports functions that take a string, so it moves where its siblings do.
const program = "src/features/module-storage/mirror.ts"

// The programs whose IR gains hulls and touches: each names a storage over 64 KiB, or a
// pass array of gfx, in a module compiled for two memories.
const touched = [
  ["tests/link/gfx_shapes_wasm/main.ts", ["mesh.ll", "pass.ll"]],
  ["tests/link/gfx_stream/main.ts", ["main.ll"]],
  ["tests/link/std_host_datagram_wasm32/main.ts", ["datagram.wasm32.ll"]],
  ["tests/link/std_host_game/main.ts", ["game.ll", "main.ll"]],
  ["tests/link/std_host_socket_wasm32/main.ts", ["socket.wasm32.ll"]],
]

export const declared = [
  {
    program,
    file: "parallel.ll",
    changelog: "Keep an array grown through a helper's answer",
    why: "`isFreshValue` pushes to an array it may have been handed, so it opens no arena scope, and the numbering after its mark moves",
  },
  {
    program,
    file: "json-format.ll",
    changelog: "Refuse a hostname label IDNA reserves and run every format test of the suite",
    why: "it imports nish/json-format, which refuses more hostname labels than the release's; nothing in this program's own code differs",
  },
  ...["d.ts", "mjs"].map((sidecar) => ({
    program,
    file: `mirror.${sidecar}`,
    changelog: "page passes a string to a wasm export",
    why: "an export that takes a string is declared in the `.d.ts` and wrapped in the `.mjs`, where the reference lists it as a comment",
  })),
  ...touched.flatMap(([source, files]) =>
    files.map((file) => ({
      program: source,
      file,
      changelog: "a page call copies only the storage it touches",
      why: "a function that names a large storage touches it before use, so it has a write effect, and the `; nish.mirror` line names the hull",
    }))
  ),
]
