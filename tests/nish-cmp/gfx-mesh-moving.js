// The meshes of `nish/gfx/mesh` that take new vertices in any frame (WP114 S4).
const changelog = "WP114 S4 — meshes that change every frame"

/** The programs that link `nish/gfx/mesh`; the last three only the `--no-sidecars` pass compares. */
const PROGRAMS = [
  "bench/std-gfx-math.ts",
  "tests/link/gfx_shapes/main.ts",
  "tests/link/gfx_shapes_wasm/main.ts",
  "bench/gfx-arena/main.ts",
  "bench/gfx-idle/main.ts",
  "bench/gfx-sprites/main.ts",
]

export const declared = PROGRAMS.map((program) => ({
  program,
  file: "mesh.ll",
  changelog,
  why: "gfxMesh declares through declareMesh and finishMesh, which gfxMeshMoving shares; sendVertices and sendVertexPart take the float of the mesh to write at, and sendVertices a count, for gfxMeshWrite; gfxMeshWrite, writePart and writeWindows are new; and gfxDrawMesh refuses a mesh whose state is 0",
}))
