// `gfxMesh` hands a mesh's arrays to the page when the mesh is declared, instead
// of copying them into two pools the drain uploads from.
const changelog = "end meshes to the GPU as they are declared"

const renumbered =
  "nish/gfx/mesh now imports nish/gfx/page, which takes a storage number, so the storage globals of the modules after it are renumbered"

const poolsGone =
  "`gfxMesh` hands the arrays to nish/gfx/page, so the vertex and index pools are gone and the mesh table holds 4096 meshes, not 1536"

const interfacePools =
  "the program's interface no longer lists nish/gfx/mesh's vertex and index pools, and its mesh table is 4096 long, not 1536"

const passedOn =
  "`gfxMesh` passes its two arrays on to nish/gfx/page, so their parameters in its declaration are no longer `readonly`"

const rows = (program, files) => files.map(([file, why]) => ({ program, file, changelog, why }))

export const declared = [
  ...rows("bench/std-gfx-math.ts", [
    ["mesh.ll", poolsGone],
    ["pass.ll", renumbered],
    ["std-gfx-math.d.ts", interfacePools],
    ["std-gfx-math.mjs", `${interfacePools}; ${renumbered}`],
  ]),
  ...["tests/link/gfx_shapes/main.ts", "tests/link/gfx_shapes_wasm/main.ts"].flatMap((program) =>
    rows(program, [
      ["main.d.ts", interfacePools],
      ["main.ll", passedOn],
      ["main.mjs", `${interfacePools}; ${renumbered}`],
      ["mesh.ll", poolsGone],
      ["pass.ll", renumbered],
    ])
  ),
]
