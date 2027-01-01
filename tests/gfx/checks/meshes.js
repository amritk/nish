// WP111 S3's checks: nish/gfx/mesh. tests/gfx/meshes.ts draws a 16 by 9 grid
// of pixels, a row for each thing the module does, natively offscreen through
// tests/gfx/meshes-native.ts (under Mesa's lavapipe in CI's `gfx` job) and in
// headless Chromium through nish/page/gfx: both legs are held to one golden,
// tests/gfx/grids/meshes.txt. tests/gfx/meshes-refuse.ts prints what each
// refusal of the module answers, with no device, and NATIVE_MUTANTS is that
// program over an edited copy of the module with one refusal gone.
// runtime/page-gfx-mesh.mjs checks the same tables again before a page draws
// from them: pageRun drives it over a fake device, and PAGE_MUTANTS and
// REPLAY_MUTANTS are edited copies of the page's files with one check gone.
// docs/security/gfx.md cites each check by its exact name.
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { spawnSync } from "node:child_process"
import { fileURLToPath, pathToFileURL } from "node:url"
import { passesDrawable } from "../../../runtime/page-gfx.mjs"
import { createGfxMeshes } from "../../../runtime/page-gfx-mesh.mjs"
import { runScript, writePage } from "./audio.js"
import {
  chromiumRead,
  draw,
  GRID,
  nativeRun,
  pageBuild,
  pass,
  storageOf,
  TOLERANCE,
  WIDTH,
} from "./passes.js"
import { gfxPrefix } from "./game.js"
import { demoKit } from "../demo-kit.js"
import { gridOf, matchGrid } from "../grid.js"

// Each refusal's line of tests/gfx/meshes-refuse.ts: a call the rule allows,
// then the calls it refuses. A draw is two digits, its answer and whether the
// frame was still ready.
const REFUSALS = [
  ["GFX_MESH_INSTANCES holds 65,536 floats", "instance floats 65536"],
  ["an attribute that ends outside its vertex stride answers -1", "stride 1 0"],
  ["an attribute that ends outside its instance stride answers -1", "instance stride 1 0"],
  ["a location used twice, over 15 or negative answers -1", "location 1 0 0 0"],
  ["a format that is no GFX_VERTEX_* value answers -1", "format 1 1 0 0"],
  ["an attribute offset that is negative or no multiple of 4 answers -1", "offset 1 0 0"],
  ["a 17th attribute answers -1", "count 1 0"],
  ["a description holding more attributes than it counts leaves the next shader's row alone", "row 0"],
  ["a cull mode that is no GFX_CULL_* value answers -1", "cull 1 0 0"],
  ["a stride over 2,048, negative or no multiple of 4 answers -1", "strides 1 0 0 0 0 0"],
  ["a shader with an empty entry point name answers -1", "entry 1 0"],
  ["a refused shader leaves none of its entry point names' bytes", "bytes left 1012 0 0"],
  ["an index not below a mesh's floats or negative answers -1", "index 0 -1 -1"],
  ["a mesh with no vertices or no indices answers -1", "empty -1 -1"],
  ["an index past 65,535 answers -1", "16 bits 2 -1"],
  ["a sphere of 65,533 vertices is declared and one of 65,790 answers -1", "sphere 3 -1"],
  ["a mesh whose arrays are refused is never asked for", "asked 4"],
  ["a mesh of the last floats of 128 MiB is declared and the next answers -1", "floats 4 -1"],
  ["a mesh of the last index words of 64 MiB is declared and the next answers -1", "indices 5 -1"],
  [
    "a mesh of 150,000 floats and indices crosses in windows of 65,536 at most, each element in its place",
    "windows 1 3 65536 150000 3 65536 150000",
  ],
  [
    "a mesh whose vertices the host refuses part way answers -1 and is never drawn",
    "vertices refused -1 1 00",
  ],
  ["a mesh whose indices the host refuses part way answers -1 and is never drawn", "indices refused -1 1 00"],
  ["a mesh the host refuses, as with no device, answers -1 and is not declared", "no device -1 0 00"],
  ["a mesh the host numbers otherwise answers -1 and is not declared", "another id -1 0 00"],
  ["one instance past GFX_MESH_INSTANCES refuses the draw and the frame", "instances 11 00 00"],
  ["a first instance past GFX_MESH_INSTANCES refuses the draw and the frame", "last instance 11 00"],
  ["no instances, a negative first and a sum past i32 refuse the draw and the frame", "range 11 00 00 00"],
  ["a mesh that is not declared refuses the draw and the frame", "mesh 11 00 00 00"],
  ["a dead shader refuses the draw and the frame", "dead shader 11 00"],
  ["a shader that is not declared refuses the draw and the frame", "shader 11 00 00 00"],
  [
    "a shader with no vertex layout draws no mesh, and one with a layout nothing else",
    "no layout 11 00 11 00",
  ],
  ["a mesh with too few floats for the shader's stride refuses the draw and the frame", "vertices 11 00"],
  ["a frame uniform past the block's 256 floats answers false", "frame uniform 1 1 0 0"],
  ["a changing mesh of no floats, no indices or an index past it answers -1", "moving 1 -1 -1 -1 -1 0"],
  ["a changing mesh is drawn before it is written", "moving unwritten 0 0 0 11"],
  ["a changing mesh takes its floats from the same 128 MiB", "moving floats 1 -1"],
  ["a changing mesh with no device answers -1", "moving no device -1"],
  ["a changing mesh is written anywhere, and again", "write 11/8 11/8 11/1"],
  ["a write past the mesh's end refuses the write and the frame", "write end 11/8 00/0 00/0 00/0 00/0"],
  ["a write from a negative float refuses the write and the frame", "write to 11/1 00/0"],
  ["a write of no floats refuses the write and the frame", "write count 11/1 00/0 00/0 00/0"],
  ["a write of more floats than its data refuses the write and the frame", "write data 11/65536 00/0"],
  ["a write to a mesh gfxMesh made refuses the write and the frame", "write fixed 11/1 00/0 11"],
  [
    "a write to a mesh that is not declared refuses the write and the frame",
    "write mesh 11/1 00/0 00/0 00/0",
  ],
  [
    "a part of up to 1,024 floats crosses in the largest power of two that fits, a longer one in one window for each 65,536 floats, and each ends where it was asked to",
    "write parts 11 1 1500 1500 1505 11 2 512 1024 1005 11 2 64 128 105 11 2 2 4 8",
  ],
  ["a part whose second window the host refuses refuses the frame", "write part refused 00"],
  [
    "a write makes at most 2 calls for a part of up to 1,024 floats, one per 65,536 floats above, and one for a whole array",
    "write calls 2 2037 1024 1 1 2 3 1",
  ],
  [
    "a part of up to 1,024 floats and a whole array of up to 65,536 allocate nothing, and a longer part copies",
    "write copies 0 0 0 1",
  ],
  ["100 frames that each write 140,003 floats keep nothing of their copies", "write keeps 0"],
  [
    "a write of 140,000 floats crosses in windows, and one the host refuses part way refuses the frame",
    "write windows 11 3 65536 140000 00 2 65536 131072",
  ],
  ["1,024 meshes are declared and a 1,025th of either kind answers -1", "meshes 1024 -1 -1"],
]

// One refusal of std/gfx/mesh.ts or std/gfx/pass.ts gone, and the line of
// REFUSALS that shows it. PICKED is true in the run that names the mutant.
// The mutant's sum of an offset and its bytes is an i64, because the other
// mutants take away what proves the i32 one fits.
// Not here: a bound the module also needs for its own index (a location over
// 15, a 1,025th mesh, a mesh that is not declared, a dead shader's id, a frame
// uniform past the block), where a second check or the prover stands behind
// the first.
const NATIVE_MUTANTS = [
  {
    guard: "the cull mode",
    file: "mesh.ts",
    was: "desc.cull < GFX_CULL_NONE || desc.cull > GFX_CULL_FRONT ||",
    to: "(!PICKED && (desc.cull < GFX_CULL_NONE || desc.cull > GFX_CULL_FRONT)) ||",
    line: "cull 1 0 0",
  },
  {
    guard: "the strides",
    file: "mesh.ts",
    was: "if (!strideOk(desc.vertexStride) || !strideOk(desc.instanceStride)) {",
    to: "if (!PICKED && (!strideOk(desc.vertexStride) || !strideOk(desc.instanceStride))) {",
    line: "strides 1 0 0 0 0 0",
  },
  {
    guard: "an instance stride with no vertex stride",
    file: "mesh.ts",
    was: "(desc.vertexStride === 0 && desc.instanceStride > 0)",
    to: "(!PICKED && desc.vertexStride === 0 && desc.instanceStride > 0)",
    line: "strides 1 0 0 0 0 0",
  },
  {
    guard: "the attribute count",
    file: "mesh.ts",
    was: "desc.count > GFX_MAX_ATTRIBUTES ||",
    to: "(!PICKED && desc.count > GFX_MAX_ATTRIBUTES) ||",
    line: "count 1 0",
  },
  {
    guard: "the end of a shader's attribute row",
    file: "mesh.ts",
    was: "to < end &&",
    to: "(PICKED || to < end) &&",
    line: "row 0",
  },
  {
    guard: "the format",
    file: "mesh.ts",
    was: "bytes < 4 || bytes > 16 ||",
    to: "(!PICKED && (bytes < 4 || bytes > 16)) ||",
    line: "format 1 1 0 0",
  },
  {
    guard: "a negative offset",
    file: "mesh.ts",
    was: "offset < 0 ||",
    to: "(!PICKED && offset < 0) ||",
    line: "offset 1 0 0",
  },
  {
    guard: "the offset's alignment",
    file: "mesh.ts",
    was: "|| offset % 4 !== 0",
    to: "|| (!PICKED && offset % 4 !== 0)",
    line: "offset 1 0 0",
  },
  {
    guard: "an attribute's end against its stride",
    file: "mesh.ts",
    was: "if (offset + bytes > stride) {",
    to: "if (toI64(offset) + toI64(bytes) > toI64(stride) && !PICKED) {",
    line: "stride 1 0",
  },
  {
    guard: "a location used twice",
    file: "mesh.ts",
    was: "if ((locations & bit) !== 0) {",
    to: "if (!PICKED && (locations & bit) !== 0) {",
    line: "location 1 0 0 0",
  },
  {
    guard: "an empty entry point name",
    file: "mesh.ts",
    was: "vertexTo < 0 || fragmentTo < 0",
    to: "!PICKED && (vertexTo < 0 || fragmentTo < 0)",
    line: "entry 1 0",
  },
  {
    guard: "a refused shader's bytes",
    file: "mesh.ts",
    was: "    GFX_PASS_STATE[GFX_PASS_BYTES_AT] = used",
    to: "    if (!PICKED) GFX_PASS_STATE[GFX_PASS_BYTES_AT] = used",
    line: "bytes left 1012 0 0",
  },
  {
    guard: "an index not below the floats",
    file: "mesh.ts",
    was: "|| index >= floats",
    to: "|| (!PICKED && index >= floats)",
    line: "index 0 -1 -1",
  },
  {
    guard: "a negative index",
    file: "mesh.ts",
    was: "a float.\n    if (index < 0 ||",
    to: "a float.\n    if ((!PICKED && index < 0) ||",
    line: "index 0 -1 -1",
  },
  {
    guard: "a mesh with no indices",
    file: "mesh.ts",
    was: "|| floats < 1 || count < 1",
    to: "|| floats < 1 || (!PICKED && count < 1)",
    // The mesh is still refused, once it has been asked for.
    line: "asked 4",
  },
  {
    guard: "an index past 16 bits",
    file: "mesh.ts",
    was: "|| index > MESH_LARGEST_INDEX",
    to: "|| (!PICKED && index > MESH_LARGEST_INDEX)",
    line: "16 bits 2 -1",
  },
  {
    guard: "the floats of every mesh",
    file: "mesh.ts",
    was: "!(usedFloats + toF64(floats) <= toF64(MESH_FLOATS)) ||",
    to: "(!PICKED && !(usedFloats + toF64(floats) <= toF64(MESH_FLOATS))) ||",
    line: "floats 4 -1",
  },
  {
    guard: "the index words of every mesh",
    file: "mesh.ts",
    was: "!(usedWords + words <= toF64(MESH_INDEX_WORDS))",
    to: "(!PICKED && !(usedWords + words <= toF64(MESH_INDEX_WORDS)))",
    line: "indices 5 -1",
  },
  {
    guard: "the word a last odd index takes",
    file: "mesh.ts",
    was: "(toF64(count) + 1.0) / 2.0",
    to: "(toF64(count) + (PICKED ? 0.0 : 1.0)) / 2.0",
    line: "indices 5 -1",
  },
  {
    guard: "the windows of the vertices",
    file: "mesh.ts",
    was: "if (count === floats && count <= MESH_WINDOW) {",
    to: "if (PICKED || (count === floats && count <= MESH_WINDOW)) {",
    line: "windows 1 3 65536 150000 3 65536 150000",
  },
  {
    guard: "the windows of the indices",
    file: "mesh.ts",
    was: "if (count <= MESH_WINDOW) {",
    to: "if (PICKED || count <= MESH_WINDOW) {",
    line: "windows 1 3 65536 150000 3 65536 150000",
  },
  {
    guard: "the whole array lent without a copy",
    file: "mesh.ts",
    was: "return nishPageGfxMeshVertices(id, toU32(to), vertices,",
    to: "return PICKED ? sendVertexPart(id, to, vertices, 0, count) : nishPageGfxMeshVertices(id, toU32(to), vertices,",
    line: "write copies 0 0 0 1",
  },
  {
    guard: "a refused write of vertices",
    file: "mesh.ts",
    was: "if (!sendVertexPart(id, to + from, vertices, from, end)) {",
    to: "if (!sendVertexPart(id, to + from, vertices, from, end) && !PICKED) {",
    line: "vertices refused -1 1 00",
  },
  {
    guard: "a refused write of indices",
    file: "mesh.ts",
    was: "if (!sendIndexPart(id, indices, from, end)) {",
    to: "if (!sendIndexPart(id, indices, from, end) && !PICKED) {",
    line: "indices refused -1 1 00",
  },
  {
    guard: "a refused mesh",
    file: "mesh.ts",
    was: "!== id + 1) {",
    to: "!== id + 1 && !PICKED) {",
    line: "no device -1 0 00",
  },
  {
    guard: "a negative first instance",
    file: "mesh.ts",
    was: "if (first < 0 ||",
    to: "if ((!PICKED && first < 0) ||",
    line: "range 11 00 00 00",
  },
  {
    guard: "a draw of no instances",
    file: "mesh.ts",
    was: "|| count < 1 || count > GFX_MAX_INSTANCES",
    to: "|| (!PICKED && count < 1) || count > GFX_MAX_INSTANCES",
    line: "range 11 00 00 00",
  },
  {
    guard: "a mesh that is not all sent",
    file: "mesh.ts",
    was: "if (GFX_MESH_TABLE[at + 3] < MESH_FIXED) {",
    to: "if (!PICKED && GFX_MESH_TABLE[at + 3] < MESH_FIXED) {",
    line: "vertices refused -1 1 00",
  },
  {
    guard: "the mesh's floats against the shader's stride",
    file: "mesh.ts",
    was: "if ((toF64(GFX_MESH_TABLE[at + 2]) + 1.0) * vertexFloats > toF64(GFX_MESH_TABLE[at])) {",
    to: "if (!PICKED && (toF64(GFX_MESH_TABLE[at + 2]) + 1.0) * vertexFloats > toF64(GFX_MESH_TABLE[at])) {",
    line: "vertices 11 00",
  },
  {
    guard: "the instances against GFX_MESH_INSTANCES",
    file: "mesh.ts",
    was: "if (floats > toF64(GFX_MESH_INSTANCES.length)) {",
    to: "if (!PICKED && floats > toF64(GFX_MESH_INSTANCES.length)) {",
    line: "instances 11 00 00",
  },
  {
    guard: "the kind a mesh is declared with",
    file: "mesh.ts",
    was: "kind === MESH_MOVING ? 1 : 0",
    to: "kind === MESH_MOVING && !PICKED ? 1 : 0",
    line: "write 11/8 11/8 11/1",
  },
  {
    guard: "the kind a mesh is kept as",
    file: "mesh.ts",
    was: "GFX_MESH_TABLE[at] = kind\n",
    to: "GFX_MESH_TABLE[at] = PICKED ? MESH_MOVING : kind\n",
    line: "write fixed 11/1 00/0 11",
  },
  {
    guard: "a write to a mesh that does not change",
    file: "mesh.ts",
    was: "|| GFX_MESH_TABLE[at + 3] !== MESH_MOVING) {",
    to: "|| (!PICKED && GFX_MESH_TABLE[at + 3] !== MESH_MOVING)) {",
    line: "write fixed 11/1 00/0 11",
  },
  {
    guard: "a write before the mesh's start",
    file: "mesh.ts",
    was: "if (to < 0 || count < 1",
    to: "if ((!PICKED && to < 0) || count < 1",
    line: "write to 11/1 00/0",
  },
  {
    guard: "a write of no floats",
    file: "mesh.ts",
    was: "|| count < 1 || count > floats",
    to: "|| (!PICKED && count < 1) || count > floats",
    line: "write count 11/1 00/0 00/0 00/0",
  },
  {
    guard: "the end of a write against its mesh's",
    file: "mesh.ts",
    was: "if (toF64(to) + toF64(count) > toF64(GFX_MESH_TABLE[at])) {",
    to: "if (!PICKED && toF64(to) + toF64(count) > toF64(GFX_MESH_TABLE[at])) {",
    line: "write end 11/8 00/0 00/0 00/0 00/0",
  },
  {
    guard: "the floats of a write's data",
    file: "mesh.ts",
    was: ") || count > floats) {",
    to: ") || (!PICKED && count > floats)) {",
    line: "write data 11/65536 00/0",
  },
  {
    guard: "a whole array sent as it is",
    file: "mesh.ts",
    was: "const part: boolean = count < floats && count",
    to: "const part: boolean = (PICKED || count < floats) && count",
    line: "write calls 2 2037 1024 1 1 2 3 1",
  },
  {
    guard: "the floats a part copies on the stack",
    file: "mesh.ts",
    was: "count <= PART_FLOATS\n",
    to: "(PICKED || count <= PART_FLOATS)\n",
    line: "write calls 2 2037 1024 1 1 2 3 1",
  },
  // Each window of a part: without one, its counts take smaller windows.
  ...[1024, 512, 256, 128, 64, 32, 16, 8, 4, 2].map((floats) => ({
    guard: `the window of ${floats} floats`,
    file: "mesh.ts",
    was: `if (count >= ${floats}) {`,
    to: `if (!PICKED && count >= ${floats}) {`,
    line: "write calls 2 2037 1024 1 1 2 3 1",
  })),
  {
    guard: "the last window over the one before it",
    file: "mesh.ts",
    was: "count - sent < size ? count - size : sent",
    to: "count - sent < size && !PICKED ? count - size : sent",
    line: "write parts 11 1 1500 1500 1505 11 2 512 1024 1005 11 2 64 128 105 11 2 2 4 8",
  },
  {
    guard: "a window of a part the host refuses",
    file: "mesh.ts",
    was: "toU32(part.length)) !== 1) {",
    to: "toU32(part.length)) !== 1 && !PICKED) {",
    line: "write part refused 00",
  },
  {
    guard: "a write the host refuses",
    file: "mesh.ts",
    was: "return sent || gfxPassRefuse()",
    to: "return sent || (!PICKED && gfxPassRefuse())",
    line: "write windows 11 3 65536 140000 00 2 65536 131072",
  },
  {
    guard: "a draw of the kind the shader's layout is not for",
    file: "pass.ts",
    was: "GFX_PASS_SHADERS[layoutAt] > 0 !== (op === GFX_OP_MESH)",
    to: "(!PICKED && GFX_PASS_SHADERS[layoutAt] > 0 !== (op === GFX_OP_MESH))",
    line: "no layout 11 00 11 00",
  },
]

// Two meshes, a square and a triangle of two floats a vertex, and one shader
// over 16-byte instances, sent to a device that only keeps a log. `edit` changes the storage first. Self-contained: pageRun is also run
// from its source text.
const meshWorld = (createMeshes, edit = () => undefined, failAt = -1) => {
  const memory = { buffer: new ArrayBuffer(524288) }
  new Float32Array(memory.buffer, 4096).set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14])
  new Int32Array(memory.buffer, 8192).set([0, 1, 2, 2, 3, 0, 0, 1, 2, 65535, 65536, -1])
  const state = new Float64Array(31)
  state.set([2, 14, 5, 64], 22)
  const shaders = new Int32Array(32 * 19)
  shaders.set([1, 0, 0, 0, 0, 8, 16, 2], 6)
  const attributes = new Int32Array(32 * 16 * 4)
  attributes.set([0x1d, 0, 0, 0, 0x1f, 0, 1, 1])
  const bytes = new Int32Array(65536)
  bytes.set([..."vertexmainfragmentmain"].map((c) => c.charCodeAt(0)))
  const s = {
    GFX_PASS_STATE: state,
    GFX_PASS_SHADERS: shaders,
    GFX_PASS_SHADER_BYTES: bytes,
    GFX_MESH_ATTRIBUTES: attributes,
  }
  edit(s)
  const made = []
  const destroyed = []
  const writes = []
  const device = {
    createBuffer: ({ size }) => {
      if (made.length === failAt) {
        throw new Error("no memory")
      }
      const id = made.push(size) - 1
      return { id, destroy: () => destroyed.push(id) }
    },
    queue: {
      writeBuffer: (buffer, offset, source, from = 0, length = source.length) => {
        // The module's arrays start at 4096, past the storage a frame writes.
        const floats = source === memory.buffer && from >= 4096
        const read = floats ? new Float32Array(source, from, length / 4) : source
        const what =
          read === memory.buffer
            ? ["memory", from, length]
            : [...(floats ? read : read.subarray(from, from + length))]
        writes.push([buffer.id, offset, ...what].join(" "))
      },
    },
  }
  const layout = { GFX_MESH_FRAME: { at: 256 }, GFX_MESH_INSTANCES: { at: 2048 } }
  // No mesh yet; then with the meshes setup sends: 8 floats and 6 indices, and 6 floats and 3.
  const bare = () => createMeshes({ device, memory, layout })
  const answers = []
  const open = () => {
    const meshes = bare()
    answers.push(
      meshes.make(8, 6, 0),
      meshes.vertices(0, 0, 4096, 0, 8),
      meshes.indices(0, 0, 8192, 0, 6),
      meshes.make(6, 3, 0),
      meshes.vertices(1, 0, 4096, 8, 6),
      meshes.indices(1, 0, 8192, 6, 3)
    )
    return meshes
  }
  return { bare, open, s, answers, made, destroyed, writes }
}

// What page-gfx-mesh.mjs does with the tables of a game's memory, each check
// told to `check` by name. A refusal that throws where it should answer false
// is a failed check, not a pass.
const pageRun = (createMeshes, check) => {
  const attempt = (f) => {
    try {
      return f()
    } catch (e) {
      return `threw ${e.message}`
    }
  }
  const row = (id = 0, mesh = 0, instances = 2, first = 0) =>
    Float64Array.of(5, id, mesh, 0, -1, -1, -1, instances, -1, first)

  const good = meshWorld(createMeshes)
  const meshes = good.open()
  check(
    "gfx meshes: setup's meshes are written as they cross, one after another in one vertex and one index buffer",
    good.answers.join() === "1,1,1,2,1,1" &&
      good.made.join() === "262144,4194304,1048576" &&
      good.writes.join() ===
        [
          "1 0 1 2 3 4 5 6 7 8",
          "2 0 0 1 2 2 3 0",
          "1 32 9 10 11 12 13 14",
          // A write is a multiple of 4 bytes, so a 0 follows the third index.
          "2 12 0 1 2 0",
        ].join()
  )

  const asked = (name, expected, ...asks) =>
    check(
      `gfx meshes: ${name}`,
      attempt(() => {
        const made = meshWorld(createMeshes).bare()
        return asks.map((ask) => made.make(...ask)).join()
      }) === expected
    )
  asked("a mesh with an unknown flag is not made", "1,0", [6, 3, 1], [6, 3, 2])
  asked("a mesh with no floats is not made", "0", [0, 3, 0])
  asked("a mesh with no indices is not made", "0", [6, 0, 0])
  asked("the last floats of 128 MiB are given, and no more", "1,2,0", [33554426, 1, 0], [6, 1, 0], [1, 1, 0])
  asked(
    "the last index words of 64 MiB are given, and no more",
    "1,2,0",
    [1, 33554429, 0],
    [1, 1, 0],
    [1, 1, 0]
  )
  const most = attempt(() => {
    const made = meshWorld(createMeshes).bare()
    return Array.from({ length: 1025 }, () => made.make(1, 1, 0))
  })
  check("gfx meshes: the 1,025th mesh is not made", most[1023] === 1024 && most[1024] === 0)
  const packed = meshWorld(createMeshes)
  attempt(() => {
    const made = packed.bare()
    // 4 MiB, a float, one over 4 MiB and a float more.
    for (const floats of [1048576, 1, 1048577, 1]) {
      made.make(floats, 1, 0)
    }
    made.vertices(3, 0, 4096, 0, 1)
  })
  check(
    "gfx meshes: a mesh that does not fit starts the next buffer, and one larger than a buffer has its own",
    packed.made.join() === "262144,4194304,1048576,4194304,4194308" && packed.writes.join() === "3 4 1"
  )

  // Each window is written to a mesh of 4 floats and 5 indices, and to one of 65,537.
  const windows = (name, method, expected, ...asks) =>
    check(
      `gfx meshes: a window of ${name}`,
      attempt(() => {
        const made = meshWorld(createMeshes).bare()
        made.make(4, 5, 0)
        made.make(65537, 65537, 0)
        return asks.map((ask) => made[method](...ask)).join()
      }) === expected
    )
  windows(
    "a mesh that is not made is not written",
    "vertices",
    "0,0",
    [2, 0, 4096, 0, 1],
    [-1, 0, 4096, 0, 1]
  )
  windows(
    "indices of a mesh that is not made is not written",
    "indices",
    "0,0",
    [2, 0, 8192, 0, 2],
    [-1, 0, 8192, 0, 2]
  )
  windows("nothing is not written", "vertices", "0", [0, 0, 4096, 0, 0])
  windows(
    "65,536 elements is written, and one of 65,537 is not",
    "vertices",
    "0,1",
    [1, 0, 4096, 0, 65537],
    [1, 0, 4096, 0, 65536]
  )
  windows(
    "floats that are not the mesh's next is not written",
    "vertices",
    "0,1,0",
    [0, 1, 4096, 0, 2],
    [0, 0, 4096, 0, 2],
    [0, 0, 4096, 0, 2]
  )
  windows(
    "floats past the mesh's is not written",
    "vertices",
    "0,1,0",
    [0, 0, 4096, 0, 5],
    [0, 0, 4096, 0, 4],
    [0, 4, 4096, 0, 1]
  )
  windows("floats at no multiple of 4 is not written", "vertices", "0", [0, 0, 4098, 0, 1])
  windows(
    "floats that leaves memory is not written",
    "vertices",
    "0,1",
    [0, 0, 524280, 0, 3],
    [0, 0, 524280, 0, 2]
  )
  windows(
    "indices of an odd count is written only when it ends the mesh",
    "indices",
    "0,1,1",
    [0, 0, 8192, 0, 3],
    [0, 0, 8192, 0, 2],
    [0, 2, 8192, 0, 3]
  )
  windows(
    "indices past 65,535 is not written",
    "indices",
    "0,0,1",
    [0, 0, 8192, 9, 2],
    [0, 0, 8192, 10, 2],
    [0, 0, 8192, 8, 2]
  )

  // A changing mesh of 8 floats between two fixed ones, written as `asks` say.
  const moved = (name, expected, asks, written) => {
    const w = meshWorld(createMeshes)
    const answers = attempt(() => {
      const made = w.bare()
      made.make(4, 3, 0)
      made.make(8, 3, 1)
      made.make(4, 3, 0)
      return asks.map((ask) => made.vertices(...ask)).join()
    })
    check(`gfx meshes: ${name}`, answers === expected && w.writes.join() === written.join())
  }
  moved(
    "a changing mesh is written at any float and again, at its own place in the buffer",
    "1,1,1,1",
    [
      [1, 6, 4096, 0, 2],
      [1, 0, 4096, 2, 2],
      [1, 0, 4096, 0, 8],
      [1, 6, 4096, 4, 2],
    ],
    ["1 40 1 2", "1 16 3 4", "1 16 1 2 3 4 5 6 7 8", "1 40 5 6"]
  )
  moved(
    "a write past a changing mesh's end is not written",
    "0,0,0,1",
    [
      [1, 7, 4096, 0, 2],
      [1, 0, 4096, 0, 9],
      [1, -1, 4096, 0, 1],
      [1, 7, 4096, 0, 1],
    ],
    ["1 44 1"]
  )
  const steady = meshWorld(createMeshes)
  check(
    "gfx meshes: 100 writes of a changing mesh make no buffer",
    attempt(() => {
      const made = steady.bare()
      made.make(8, 3, 1)
      const before = steady.made.length
      const landed = Array.from({ length: 100 }, () => made.vertices(0, 0, 4096, 0, 8))
      return landed.every((one) => one === 1) && steady.writes.length === 100 && steady.made.length === before
    }) === true
  )
  moved(
    "a fixed mesh is not written again",
    "1,0,0",
    [
      [2, 0, 4096, 0, 4],
      [2, 0, 4096, 0, 4],
      [2, 2, 4096, 0, 1],
    ],
    ["1 48 1 2 3 4"]
  )

  const shader = attempt(() => meshes.shader(good.s, 0))
  check(
    "gfx meshes: a shader's cull mode, strides and attributes are read as the pipeline takes them",
    JSON.stringify(shader) ===
      JSON.stringify({
        vertex: "vs",
        fragment: "fs",
        cullMode: "back",
        buffers: [
          {
            arrayStride: 8,
            stepMode: "vertex",
            attributes: [{ format: "float32x2", offset: 0, shaderLocation: 0 }],
          },
          {
            arrayStride: 16,
            stepMode: "instance",
            attributes: [{ format: "float32x4", offset: 0, shaderLocation: 1 }],
          },
        ],
        strides: [8, 16],
      })
  )
  good.s.GFX_PASS_SHADERS.set([0, 10, 10, 22], 7)
  const named = attempt(() => meshes.shader(good.s, 0))
  check(
    "gfx meshes: a shader's entry point names are read from its bytes",
    named.vertex === "vertexmain" && named.fragment === "fragmentmain"
  )

  const refused = (name, says, edit) => {
    const w = meshWorld(createMeshes)
    const made = w.open()
    edit(w.s.GFX_PASS_SHADERS, w.s.GFX_MESH_ATTRIBUTES)
    const got = attempt(() => made.shader(w.s, 0))
    check(`gfx meshes: a shader whose ${name} is not built`, got === `threw the shader's ${says}`)
  }
  const layout = "vertex layout is out of bounds"
  const attribute = (a) => `attribute ${a} is outside its stride, or its location is taken`
  const entry = "entry point name is out of bounds"
  refused("cull mode is unknown", "cull mode is none nish/gfx/mesh has", (t) => (t[6] = 3))
  refused("stride is past 2,048", layout, (t) => (t[11] = 2052))
  refused("stride is no multiple of 4", layout, (t) => (t[11] = 10))
  refused("instances come with no vertices", layout, (t) => t.set([0, 16, 0], 11))
  refused("attribute count is past 16", layout, (t) => (t[13] = 17))
  refused("attribute format is unknown", attribute(0), (_, a) => (a[0] = 0x1b))
  refused("attribute is of neither buffer", attribute(0), (_, a) => (a[3] = 2))
  refused("attribute ends past its stride", attribute(0), (_, a) => (a[1] = 4))
  refused("attribute offset is no multiple of 4", attribute(0), (t, a) => {
    t[11] = 12
    a[1] = 2
  })
  refused("attribute location is past 15", attribute(0), (_, a) => (a[2] = 16))
  refused("attribute location is used twice", attribute(1), (_, a) => (a[6] = 0))
  refused("entry point name starts past its end", entry, (t) => t.set([5, 4], 7))
  refused("entry point name ends past the bytes", entry, (t) => t.set([0, 65537], 7))

  const drawn = (commands, edit = () => undefined, more = () => undefined) => {
    const w = meshWorld(createMeshes, edit)
    return attempt(() => {
      const made = w.open()
      made.shader(w.s, 0)
      more(made)
      return made.drawable(commands, 0, w.s.GFX_PASS_STATE)
    })
  }
  check(
    "gfx meshes: a draw of the last instance written is drawn",
    drawn(row(0, 0, 2, 14)) === true && drawn(row(0, 1, 16, 0)) === true
  )
  // Its buffer starts as zeroes, so it is drawn with no write, and after one of a part of it.
  const changing = (made) => {
    made.make(8, 3, 1)
    made.indices(2, 0, 8192, 0, 3)
  }
  check(
    "gfx meshes: a changing mesh is drawn before it is written, and after a part of it is",
    drawn(row(0, 2), undefined, changing) === true &&
      drawn(row(0, 2), undefined, (made) => {
        changing(made)
        made.vertices(2, 4, 4096, 0, 2)
      }) === true
  )
  const noInstances = (s) => s.GFX_PASS_SHADERS.set([8, 0, 1], 11)
  check(
    "gfx meshes: a draw from the largest first instance of a shader with no instance stride is drawn",
    drawn(row(0, 0, 1, 4194304), noInstances) === true
  )
  const noted = meshWorld(createMeshes)
  const built = attempt(noted.open)
  attempt(() => built.shader(noted.s, 0))
  noted.s.GFX_PASS_SHADERS[11] = 0
  noted.s.GFX_PASS_SHADERS[14 + 11] = 8
  check(
    "gfx meshes: a shader takes meshes by the stride it was built with, not the one its row holds now",
    attempt(() => built.strided(0)) === true && attempt(() => built.strided(1)) === false
  )
  const undrawn = (name, commands, edit, more) =>
    check(`gfx meshes: a draw ${name} is not drawn`, drawn(commands, edit, more) === false)
  undrawn("of a shader that was never built", row(1))
  undrawn("of a mesh that is not declared", row(0, 2))
  undrawn("of a shader with no vertex stride", row(), (s) => {
    s.GFX_PASS_SHADERS.set([0, 0, 0], 11)
  })
  undrawn(
    "of a mesh with too few floats for the shader's stride",
    row(),
    (s) => (s.GFX_PASS_SHADERS[11] = 12)
  )
  undrawn("of a mesh with half its floats", row(0, 2), undefined, (made) => {
    made.make(8, 3, 0)
    made.vertices(2, 0, 4096, 0, 4)
    made.indices(2, 0, 8192, 0, 3)
  })
  undrawn("of a mesh with half its indices", row(0, 2), undefined, (made) => {
    made.make(8, 4, 0)
    made.vertices(2, 0, 4096, 0, 8)
    made.indices(2, 0, 8192, 0, 2)
  })
  // The first window holds 3 and 0, and the second, 0 and 1, fits.
  undrawn("of a mesh whose largest index came in an earlier window", row(0, 2), undefined, (made) => {
    made.make(4, 4, 0)
    made.vertices(2, 0, 4096, 0, 4)
    made.indices(2, 0, 8192, 4, 2)
    made.indices(2, 2, 8192, 0, 2)
  })
  undrawn("from a negative first instance", row(0, 0, 2, -1))
  undrawn("from a first instance past the largest", row(0, 0, 1, 4194305), noInstances)
  undrawn("of an instance past the last one written", row(0, 0, 2, 15))
  undrawn("over more instance floats than GFX_MESH_INSTANCES holds", row(0, 0, 2, 5000), (s) => {
    s.GFX_PASS_STATE[25] = 65540
  })

  good.writes.length = 0
  meshes.write(good.s.GFX_PASS_STATE, { id: "frame" })
  check(
    "gfx meshes: a frame's instances cross in one write, straight from GFX_MESH_INSTANCES",
    good.writes.join() === "frame 0 memory 256 1024,0 0 memory 2048 256"
  )
  good.writes.length = 0
  good.s.GFX_PASS_STATE[25] = 65537
  meshes.write(good.s.GFX_PASS_STATE, { id: "frame" })
  check(
    "gfx meshes: instances past GFX_MESH_INSTANCES are not written",
    good.writes.join() === "frame 0 memory 256 1024"
  )
  const none = meshWorld(createMeshes)
  const wrote = attempt(() => none.bare().write(none.s.GFX_PASS_STATE, { id: "frame" }))
  check(
    "gfx meshes: a game that declares no mesh makes no buffer and writes no instance",
    wrote === undefined && none.made.length === 0 && none.writes.join() === "frame 0 memory 256 1024"
  )

  const calls = []
  const encoder = {
    setIndexBuffer: (b, format) => calls.push(`index ${b.id} ${format}`),
    setVertexBuffer: (slot, b, ...range) => calls.push(["vertex", slot, b.id, ...range].join(" ")),
    drawIndexed: (...args) => calls.push(`draw ${args.join(" ")}`),
  }
  // More than a shared buffer's indices, so mesh 2 has an index buffer of its own.
  meshes.make(1, 524289, 0)
  meshes.begin()
  meshes.draw(encoder, row(0, 0, 2, 0), 0)
  meshes.draw(encoder, row(0, 0, 3, 2), 0)
  meshes.draw(encoder, row(0, 1, 1, 5), 0)
  meshes.draw(encoder, row(0, 2, 1, 0), 0)
  meshes.begin()
  meshes.draw(encoder, row(0, 1, 1, 6), 0)
  check(
    "gfx meshes: a pass binds the instances once, the vertices for another mesh and the indices for another buffer",
    calls.join() ===
      [
        "vertex 1 0,index 2 uint16,vertex 0 1 0 32,draw 6 2 0 0 0,draw 6 3 0 0 2",
        "vertex 0 1 32 24,draw 3 1 6 0 5",
        "index 3 uint16,vertex 0 1 56 4,draw 524289 1 0 0 0",
        "vertex 1 0,index 2 uint16,vertex 0 1 32 24,draw 3 1 6 0 6",
      ].join()
  )

  meshes.destroy()
  const half = meshWorld(createMeshes, () => undefined, 2)
  const unmade = half.bare()
  const failed = attempt(() => unmade.make(1, 1, 0))
  unmade.destroy()
  check(
    "gfx meshes: the buffers are destroyed with the game, and when a later one cannot be made",
    good.destroyed.join() === "0,1,2,3" && failed === "threw no memory" && half.destroyed.join() === "0,1"
  )
}

const PAGE_CHECKS = 57

// One check of page-gfx-mesh.mjs gone, and the check of pageRun that fails. Not
// here: an attribute's step, which its stride, then undefined, refuses again.
const PAGE_MUTANTS = [
  ["within(flags, 0, 1) &&", "", "a mesh with an unknown flag is not made"],
  [
    "within(floats, 1, MAX_MESH_FLOATS - heldFloats) &&",
    "floats <= MAX_MESH_FLOATS - heldFloats &&",
    "a mesh with no floats is not made",
  ],
  [
    "within(floats, 1, MAX_MESH_FLOATS - heldFloats) &&",
    "within(floats, 1, MAX_MESH_FLOATS) &&",
    "the last floats of 128 MiB are given, and no more",
  ],
  [
    "within(count, 1, (MAX_MESH_WORDS - heldWords) * 2);",
    "count <= (MAX_MESH_WORDS - heldWords) * 2;",
    "a mesh with no indices is not made",
  ],
  [
    "within(count, 1, (MAX_MESH_WORDS - heldWords) * 2);",
    "within(count, 1, MAX_MESH_WORDS * 2);",
    "the last index words of 64 MiB are given, and no more",
  ],
  ["Math.ceil(count / 2)", "Math.floor(count / 2)", "the last index words of 64 MiB are given, and no more"],
  ["meshes.length < MAX_MESHES &&", "", "the 1,025th mesh is not made"],
  [
    "if (bytes > size) return { buffer: buffer(bytes, kind), at: 0 };",
    "",
    "a mesh that does not fit starts the next buffer, and one larger than a buffer has its own",
  ],
  [
    "if (used + bytes > size) {",
    "if (current === null) {",
    "a mesh that does not fit starts the next buffer, and one larger than a buffer has its own",
  ],
  [
    "const from = m ? window(ptr, at, n, to, start, m.floats) : -1;",
    "const from = window(ptr, at, n, to, start, m.floats);",
    "a window of a mesh that is not made is not written",
  ],
  [
    "const start = m ? window(ptr, at, n, to, m.sentIndices, m.count) : -1;",
    "const start = window(ptr, at, n, to, m.sentIndices, m.count);",
    "a window of indices of a mesh that is not made is not written",
  ],
  ["within(n, 1, MAX_WINDOW) &&", "within(n, 0, MAX_WINDOW) &&", "a window of nothing is not written"],
  [
    "within(n, 1, MAX_WINDOW) &&",
    "n > 0 &&",
    "a window of 65,536 elements is written, and one of 65,537 is not",
  ],
  ["to >>> 0 === sent &&", "", "a window of floats that are not the mesh's next is not written"],
  ["sent + n <= size &&", "", "a window of floats past the mesh's is not written"],
  [
    "m?.moving ? to >>> 0 : m?.sentFloats",
    "m?.sentFloats",
    "a changing mesh is written at any float and again, at its own place in the buffer",
  ],
  ["m?.moving ? to >>> 0 : m?.sentFloats", "to >>> 0", "a fixed mesh is not written again"],
  ["sent + n <= size &&", "", "a write past a changing mesh's end is not written"],
  [
    "if (!m.moving) m.sentFloats += n;",
    "m.sentFloats += n;",
    "a changing mesh is drawn before it is written, and after a part of it is",
  ],
  ["moving ? floats : 0;", "0;", "a changing mesh is drawn before it is written, and after a part of it is"],
  ["const moving = flags === 1;", "const moving = true;", "a fixed mesh is not written again"],
  ["&& from % 4 === 0;", ";", "a window of floats at no multiple of 4 is not written"],
  [
    "ok && from + n * 4 <= memory.buffer.byteLength ?",
    "ok ?",
    "a window of floats that leaves memory is not written",
  ],
  [
    " || (n % 2 !== 0 && m.sentIndices + n !== m.count)",
    "",
    "a window of indices of an odd count is written only when it ends the mesh",
  ],
  ["if (largest > MAX_INDEX) return 0;", "", "a window of indices past 65,535 is not written"],
  [
    "if (n % 2 !== 0) packed[n] = 0;",
    "",
    "setup's meshes are written as they cross, one after another in one vertex and one index buffer",
  ],
  [
    "let largest = m.largest;",
    "let largest = 0;",
    "a draw of a mesh whose largest index came in an earlier window is not drawn",
  ],
  ["mesh.sentFloats === mesh.floats &&", "", "a draw of a mesh with half its floats is not drawn"],
  ["mesh.sentIndices === mesh.count &&", "", "a draw of a mesh with half its indices is not drawn"],
  [
    "instances !== null && within(used",
    "within(used",
    "a game that declares no mesh makes no buffer and writes no instance",
  ],
  [
    "if (bound?.indices.buffer !== indices.buffer)",
    "if (bound === null)",
    "a pass binds the instances once, the vertices for another mesh and the indices for another buffer",
  ],
  [
    "if (cullMode === undefined) throw",
    "if (false) throw",
    "a shader whose cull mode is unknown is not built",
  ],
  [
    "within(n, 0, MAX_STRIDE) && n % 4 === 0",
    "n % 4 === 0",
    "a shader whose stride is past 2,048 is not built",
  ],
  [
    "within(n, 0, MAX_STRIDE) && n % 4 === 0",
    "within(n, 0, MAX_STRIDE)",
    "a shader whose stride is no multiple of 4 is not built",
  ],
  [
    " || (strides[0] === 0 && strides[1] > 0)",
    "",
    "a shader whose instances come with no vertices is not built",
  ],
  ["|| !within(count, 0, MAX_ATTRIBUTES)", "", "a shader whose attribute count is past 16 is not built"],
  [
    "within(floats, 1, VERTEX_FORMATS.length) &&",
    "",
    "a shader whose attribute format is unknown is not built",
  ],
  [
    "within(offset, 0, strides[step] - floats * 4) &&",
    "",
    "a shader whose attribute ends past its stride is not built",
  ],
  ["offset % 4 === 0 &&", "", "a shader whose attribute offset is no multiple of 4 is not built"],
  [
    "within(shaderLocation, 0, MAX_ATTRIBUTES - 1) &&",
    "",
    "a shader whose attribute location is past 15 is not built",
  ],
  ["!taken.has(shaderLocation);", "true;", "a shader whose attribute location is used twice is not built"],
  ["!within(start, 0, end) ||", "", "a shader whose entry point name starts past its end is not built"],
  [
    "|| end > s.GFX_PASS_SHADER_BYTES.length",
    "",
    "a shader whose entry point name ends past the bytes is not built",
  ],
  [
    "strided: (id) => (strides[id]?.[0] ?? 0) > 0,",
    "strided: (id) => (strides[id]?.[0] ?? 0) >= 0,",
    "a shader takes meshes by the stride it was built with, not the one its row holds now",
  ],
  ["stride !== null &&", "", "a draw of a shader that was never built is not drawn"],
  ["mesh !== null &&", "", "a draw of a mesh that is not declared is not drawn"],
  ["stride[0] > 0 &&", "", "a draw of a shader with no vertex stride is not drawn"],
  [
    "(mesh.largest + 1) * stride[0] <= mesh.floats * 4 &&",
    "",
    "a draw of a mesh with too few floats for the shader's stride is not drawn",
  ],
  ["within(first, 0, MAX_INSTANCES) &&", "", "a draw from a negative first instance is not drawn"],
  [
    "within(first, 0, MAX_INSTANCES) &&",
    "first >= 0 &&",
    "a draw from a first instance past the largest is not drawn",
  ],
  [
    "within(first, 0, MAX_INSTANCES) &&",
    "within(first, 0, MAX_INSTANCE_FLOATS) &&",
    "a draw from the largest first instance of a shader with no instance stride is drawn",
  ],
  [
    "within(used, 0, MAX_INSTANCE_FLOATS) &&",
    "",
    "a draw over more instance floats than GFX_MESH_INSTANCES holds is not drawn",
  ],
  [
    "(first + count) * stride[1] <= used * 4",
    "true",
    "a draw of an instance past the last one written is not drawn",
  ],
  ["&& within(used, 1, MAX_INSTANCE_FLOATS)", "", "instances past GFX_MESH_INSTANCES are not written"],
]

// What page-gfx.mjs asks of a mesh draw before page-gfx-mesh.mjs is asked, and
// of a plain draw of a shader that takes meshes.
const replayRun = (drawable, records, check) => {
  const half = (answers, takes = false) => ({ drawable: () => answers, strided: () => takes })
  const record = (shader, instances) => [5, shader, 0, 0, -1, -1, -1, instances, -1, 0, -1]
  const answer = (command, meshes) => {
    const s = records.storageOf([records.pass(8), command], { draws: 1 })
    try {
      return drawable(s, 2, meshes)
    } catch (e) {
      return `threw ${e.message}`
    }
  }
  check(
    "gfx meshes: the page draws a frame with a mesh draw in bounds",
    answer(record(0, 1), half(true)) === true
  )
  const refused = (name, ...args) =>
    check(`gfx meshes: the page does not draw a frame with ${name}`, answer(...args) === false)
  refused("a mesh draw page-gfx-mesh.mjs refuses", record(0, 1), half(false))
  refused("a mesh draw in a game with no meshes", record(0, 1), null)
  refused("a mesh draw of a dead shader", record(1, 1), half(true))
  refused("a mesh draw of no instances", record(0, 0), half(true))
  refused("a plain draw of a shader that takes meshes", records.draw(0, 0), half(true, true))
  check(
    "gfx meshes: the page draws a plain draw of a shader that takes none, with meshes and without",
    answer(records.draw(0, 0), half(true)) === true && answer(records.draw(0, 0), null) === true
  )
}

const REPLAY_CHECKS = 7

const REPLAY_MUTANTS = [
  [
    "(op === PASS_OP_DRAW || meshes.drawable(commands, at, st));",
    "true;",
    "a mesh draw page-gfx-mesh.mjs refuses",
  ],
  ["? meshes !== null", "? true", "a mesh draw in a game with no meshes"],
  [" && !meshes?.strided(shader)", "", "a plain draw of a shader that takes meshes"],
]

/** A script's text that prints, as JSON, what each `check` call of `body` answered. */
export const answersOf = (body) => `const got = {}
const check = (name, ok) => {
  got[name] = ok
}
try {
${body}
} catch (e) {
  got.threw = String(e)
}
console.log(JSON.stringify(got))
`

/**
 * `source` copied to `dir` once unedited, where `script` answers `count` checks
 * and all of them true, and once for each of `mutants`, `[was, to, fails]`,
 * where the check named `fails` answers false: a throw or a missing answer
 * is no kill. `label` opens each check's name.
 */
export const pageMutants = ({ check }, label, dir, script, source, count, mutants) => {
  const run = (name, edits) => {
    const page = writePage(dir, name, edits, source)
    return page.file === null
      ? { got: null, why: page.why }
      : runScript(script, [pathToFileURL(page.file).href])
  }
  const base = run(`${source}-none`, [])
  const names = Object.keys(base.got ?? {})
  check(
    `${label}: the page run over an unedited copy of ${source}, in a process of its own, answers every check true`,
    names.length === count && names.every((n) => base.got[n] === true),
    base.got === null ? base.why : JSON.stringify(base.got)
  )
  mutants.forEach(([was, to, fails], i) => {
    const { got, why } = run(`${source}-${i}`, [[was, to]])
    const named = names.find((n) => n.endsWith(fails))
    check(
      `${label}: a page mutant with no "${was}" fails "${fails}"`,
      got !== null && named !== undefined && got[named] === false,
      got === null ? why : JSON.stringify(got)
    )
  })
}

// The page's vertex write through a view of the module's window.
const GARBAGE_EDIT = [
  "m.vertices.at + start * 4, memory.buffer, from, n * 4);",
  "m.vertices.at + start * 4, new Float32Array(memory.buffer, from, n));",
]

/**
 * What a write of a moving mesh allocates in the page, with the optimizer's
 * escape analysis off, as checks/image.js measures a draw.
 */
const garbageChecks = ({ check, shown }, dir) => {
  const bytesOf = (name, edits) => {
    const page = writePage(dir, name, edits, "page-gfx-mesh.mjs")
    if (page.file === null) {
      return { bytes: Number.NaN, why: page.why }
    }
    const ran = spawnSync(
      process.execPath,
      [
        "--expose-gc",
        "--single-threaded",
        "--no-turbo-escape",
        "--min-semi-space-size=64",
        "--max-semi-space-size=64",
        fileURLToPath(new URL("../meshes-garbage.mjs", import.meta.url)),
        pathToFileURL(page.file).href,
      ],
      { encoding: "utf8", timeout: 120000 }
    )
    return { bytes: ran.status === 0 ? Number.parseFloat(ran.stdout) : Number.NaN, why: shown(ran) }
  }
  const kept = bytesOf("garbage-none", [])
  check("gfx meshes: a write of a moving mesh allocates under 8 bytes in the page", kept.bytes < 8, kept.why)
  const edited = bytesOf("garbage-0", [GARBAGE_EDIT])
  check(
    "gfx meshes: a page mutant that writes a moving mesh through a view allocates 8 bytes a write or more",
    edited.bytes >= 8,
    edited.why
  )
}

/**
 * Every call `gfxMeshWrite` can make, followed through the IR of nish/gfx/mesh
 * and nish/gfx/pass: a game writes in any frame, so only the copy of a long
 * write may reach an allocator, and it releases what it took. Which writes
 * take that copy is the "write copies" line of `refusalChecks`. The runner's
 * call that takes the floats is the one it leaves by.
 */
const writeAllocates = ({ check, shown, nish, root, buildDir }) => {
  const dir = path.join(buildDir, "gfx-mesh-write") + path.sep
  fs.rmSync(dir, { recursive: true, force: true })
  const main = path.join(root, "tests", "gfx", "meshes-moving.ts")
  const built = spawnSync(nish, [main, "--deny-panics", "-o", dir], { cwd: root, encoding: "utf8" })
  const units = ["mesh.ll", "pass.ll"].map((name) => path.join(dir, name))
  const read = built.status === 0 && units.every((unit) => fs.existsSync(unit))
  const ir = read ? units.map((unit) => fs.readFileSync(unit, "utf8")).join("\n") : ""
  const bodies = new Map(
    [...ir.matchAll(/^define [^@]*@"?([\w.$]+)"?\([\s\S]*?^\}/gm)].map((m) => [m[1], m[0]])
  )
  const reached = new Set(["nish.gfxMeshWrite"])
  const outside = []
  let sends = 0
  for (const name of reached) {
    for (const [, to] of (bodies.get(name) ?? "").matchAll(/\bcall\b[^@\n]*@"?([\w.$]+)"?\(/g)) {
      if (to === "nishPageGfxMeshVertices") {
        sends++
      } else if (bodies.has(to) && !to.startsWith("nish_alloc")) {
        reached.add(to)
      } else if (!to.startsWith("llvm.") && name !== "nish.sendVertexPart") {
        outside.push(`${name} calls ${to}`)
      }
    }
  }
  // Three sends, the lent array's, a stack window's and a copy's: a walk that
  // found fewer read too little.
  check(
    "gfx meshes: no call gfxMeshWrite makes allocates, but the copy of a long write in sendVertexPart",
    sends === 3 && reached.has("nish.sendVertexPart") && outside.length === 0,
    read
      ? `${[...reached].join(", ")} read; ${sends} sends; ${outside.join(", ") || "no call allocates"}`
      : shown(built)
  )
}

const pageChecks = (helpers) => {
  const { check, buildDir } = helpers
  pageRun(createGfxMeshes, check)
  replayRun(passesDrawable, { draw, pass, storageOf }, check)
  const dir = path.join(buildDir, "gfx-mesh-page")
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const script = path.join(dir, "page-run.mjs")
  fs.writeFileSync(
    script,
    `const { createGfxMeshes } = await import(process.argv[2])
const meshWorld = ${meshWorld.toString()}
const pageRun = ${pageRun.toString()}
${answersOf("  pageRun(createGfxMeshes, check)")}`
  )
  pageMutants(helpers, "gfx meshes", dir, script, "page-gfx-mesh.mjs", PAGE_CHECKS, PAGE_MUTANTS)
  garbageChecks(helpers, dir)
  const replay = path.join(dir, "replay-run.mjs")
  fs.writeFileSync(
    replay,
    `const { passesDrawable } = await import(process.argv[2])
import * as records from ${JSON.stringify(new URL("./passes.js", import.meta.url).href)}
const replayRun = ${replayRun.toString()}
${answersOf("  replayRun(passesDrawable, records, check)")}`
  )
  pageMutants(helpers, "gfx meshes", dir, replay, "page-gfx.mjs", REPLAY_CHECKS, REPLAY_MUTANTS)
}

/**
 * The line of a run of tests/gfx/meshes-native.ts that counts its frames:
 * none was left undrawn, and `leftover` is the arena bytes the frames left
 * behind.
 */
const RAN = /^frames (\d+) unready 0 leftover 0$/

/**
 * The memory tests/gfx/meshes-big.ts is pinned to: the arrays of its largest
 * mesh take 2.6 MiB and those of all its meshes together 10.1 MiB.
 */
const BIG_MEMORY_MIB = 8

const nativeChecks = (helpers) => {
  const { check, shown, buildDir } = helpers
  const ran = nativeRun(helpers, "meshes-native.ts", "gfx-meshes")
  if (ran === null) {
    return
  }
  const [stored, frames, ...rest] = ran.stdout.trimEnd().split("\n")
  const grid = rest.slice(0, -1)
  const buffers = rest.at(-1) ?? ""
  const off = matchGrid("meshes", grid.join("\n"), TOLERANCE)
  check("gfx meshes: natively, tests/gfx/meshes.ts draws its reference grid", off === null, off ?? "")
  check(
    "gfx meshes: natively, a second shader of one source stores its bytes once",
    stored === "stored 12",
    stored
  )
  check("gfx meshes: natively, 3 frames are all drawn", frames === "frames 3 unready 0 leftover 0", frames)
  const exe = path.join(buildDir, "gfx-meshes", "gfx-meshes")
  const long = spawnSync(exe, ["--long"], { encoding: "utf8", timeout: 120000 })
  check(
    "gfx meshes: natively, 600 frames allocate nothing, the first that draws a mesh among them",
    long.status === 0 && long.stdout.split("\n")[1] === "frames 600 unready 0 leftover 0",
    shown(long)
  )
  // The same setup with no mesh drawn: what it made, no frame had to.
  const idle = spawnSync(exe, ["--idle"], { encoding: "utf8", timeout: 120000 })
  const idleBuffers = idle.stdout.trimEnd().split("\n").at(-1)
  check(
    "gfx meshes: natively, the first frame that draws a mesh makes no GPU buffer when setup declared it",
    idle.status === 0 && /^buffers [1-9]\d*$/.test(buffers) && idleBuffers === buffers,
    `drawn ${buffers}\n${shown(idle)}`
  )
  const big = nativeRun(helpers, "meshes-big-native.ts", "gfx-meshes-big")
  if (big === null) {
    return
  }
  const [refused, drawn, ...cells] = big.stdout.trimEnd().split("\n")
  const wrong = matchGrid("meshes-big", cells.join("\n"), TOLERANCE)
  check(
    "gfx meshes: natively, 300 meshes declared after the loop has started, one of 62,500 vertices, draw their reference grid",
    refused === "refused 0" && drawn === "frames 3 unready 0" && wrong === null,
    `${refused}\n${drawn}\n${wrong ?? ""}`
  )
}

/** tests/gfx/meshes-moving.ts natively, over the two frames its grid needs and over 100. */
const nativeMoving = (helpers) => {
  const { check, shown, buildDir } = helpers
  const ran = nativeRun(helpers, "meshes-moving-native.ts", "gfx-meshes-moving")
  if (ran === null) {
    return
  }
  const exe = path.join(buildDir, "gfx-meshes-moving", "gfx-meshes-moving")
  const long = spawnSync(exe, ["--long"], { encoding: "utf8", timeout: 120000 })
  const [[, , ...few], [, , ...many]] = [ran, long].map((run) => run.stdout.trimEnd().split("\n"))
  for (const [run, frames, cells] of [
    [ran, 2, few],
    [long, 100, many],
  ]) {
    const off = matchGrid("meshes-moving", cells.slice(0, -1).join("\n"), TOLERANCE)
    check(
      `gfx meshes: natively, ${frames} frames that write a ribbon, part of a mesh and 70,000 floats draw their reference grid and leave nothing in the arena`,
      run.status === 0 &&
        run.stdout.startsWith(`refused 0\nframes ${frames} unready 0 leftover 0\n`) &&
        off === null,
      `${shown(run)}\n${off ?? ""}`
    )
  }
  check(
    "gfx meshes: natively, 100 frames of writes make no GPU buffer that 2 frames did not",
    /^buffers [1-9]\d*$/.test(few.at(-1) ?? "") && few.at(-1) === many.at(-1),
    `${few.at(-1)}\n${many.at(-1)}`
  )
}

/**
 * tests/gfx/meshes-shim.c over copies of runtime/gfx/nish-gfx.c with one guard
 * changed, `[was, to, fails]`: `fails` is the line it then prints, or `null`
 * where the guard kept it from reading memory that is not there.
 */
const SHIM_MUTANTS = [
  ["dev == NULL || mesh_device != NULL", "mesh_device != NULL", "a null device was lent"],
  ["dev == NULL || mesh_device != NULL", "dev == NULL", "a device was not lent once"],
  ["if (lend != (void *)&mesh_device) return;", "", "a pointer that is no lend ended it"],
  ["  mesh_count = 0;\n", "", "the meshes of an earlier lend were counted"],
  ["  mesh_floats = 0;\n", "", "the meshes of an earlier lend were counted"],
  ["  mesh_words = 0;\n", "", "the indices of an earlier lend were counted"],
  ["mesh_device == NULL || flags > 1", "flags > 1", null],
  ["mesh_device == NULL || flags > 1", "mesh_device == NULL", "an unknown flag was not refused"],
  [" || mesh_count >= MESHES_MAX", "", "a mesh past 1,024 was not refused"],
  ["|| floats == 0 ", "", "a mesh of no vertices was not refused"],
  [" || indices == 0) return 0;", ") return 0;", "a mesh of no indices was not refused"],
  ["floats > MESH_FLOATS_MAX - mesh_floats", "0", "vertices past 128 MiB were not refused"],
  ["MESH_FLOATS_MAX - mesh_floats", "MESH_FLOATS_MAX", "vertices past 128 MiB together were not refused"],
  ["words > MESH_WORDS_MAX - mesh_words", "0", "indices past 64 MiB were not refused"],
  ["MESH_WORDS_MAX - mesh_words", "MESH_WORDS_MAX", "indices past 64 MiB together were not refused"],
  ["indices / 2 + indices % 2;", "indices / 2;", "indices past 64 MiB were not refused"],
  ["size > shelf->size - shelf->used", "0", "a full buffer took another mesh"],
  ["mesh >= 0 && mesh < mesh_count", "mesh < mesh_count", null],
  ["mesh >= 0 && mesh < mesh_count", "mesh >= 0", null],
  ["data == NULL || n == 0 ||", "n == 0 ||", null],
  ["n == 0 || n > MESH_WINDOW_MAX", "n > MESH_WINDOW_MAX", "a window of no vertices was not refused"],
  [" || n > MESH_WINDOW_MAX", "", "a window past 65,536 vertices was not refused"],
  [
    "mesh_written(mesh, data, n);\n  if (m == NULL) return 0;\n  if (m->moving",
    "mesh_written(mesh, data, n);\n  if (m->moving",
    null,
  ],
  [
    "mesh_written(mesh, data, n);\n  if (m == NULL) return 0;\n  if (to != m->sent_indices",
    "mesh_written(mesh, data, n);\n  if (to != m->sent_indices",
    null,
  ],
  [
    "m->moving ? to > m->floats : to != m->sent_floats",
    "to > m->floats",
    "vertices out of turn were not refused",
  ],
  [
    "m->moving ? to > m->floats : to != m->sent_floats",
    "to != m->sent_floats",
    "a changing mesh was not written where asked",
  ],
  [
    "m->moving ? to > m->floats : to != m->sent_floats",
    "!m->moving && to != m->sent_floats",
    "a write from past a changing mesh was not refused",
  ],
  ["m->moving = flags == 1;", "m->moving = 0;", "a changing mesh was not written where asked"],
  ["m->moving = flags == 1;", "m->moving = 1;", "vertices out of turn were not refused"],
  ["flags == 1 ? floats : 0;", "0;", "a changing mesh is not drawable before a write"],
  [
    "if (!m->moving) m->sent_floats += n;",
    "m->sent_floats += n;",
    "a changing mesh is not drawable after a write",
  ],
  ["if (n > m->floats - to) return 0;", "", "vertices past the mesh were not refused"],
  ["to != m->sent_indices || ", "", "indices out of turn were not refused"],
  [" || n > m->indices - to", "", "indices past the mesh were not refused"],
  ["if (n % 2 != 0 && n != m->indices - to) return 0;", "", "an odd window before the last was not refused"],
  ["if (index > MESH_INDEX_MAX) return 0;", "", "an index past 65,535 was not refused"],
  ["m == NULL || stride == 0 ||", "stride == 0 ||", null],
  ["m == NULL || stride == 0 ||", "m == NULL ||", "a stride of 0 is drawable"],
  ["m->sent_floats != m->floats || ", "", "a mesh short of a vertex is drawable"],
  [" || m->sent_indices != m->indices", "", "a mesh short of an index is drawable"],
  ["uint32_t largest = m->largest;", "uint32_t largest = 0;", "an index past the vertices is drawable"],
  ["((uint64_t)m->largest + 1) * stride", "(uint64_t)stride", "an index past the vertices is drawable"],
  ["if (p == NULL || m == NULL) return;", "", null],
  ["mesh_device == NULL || data == NULL || floats == 0", "data == NULL || floats == 0", null],
  ["data == NULL || floats == 0 ||", "floats == 0 ||", null],
  ["floats == 0 || floats > count", "floats > count", "a frame of no instances made a buffer"],
  ["floats > count ||", "", "instances past their array were not refused"],
  [" || floats > MESH_INSTANCE_FLOATS_MAX", "", "instances past 65,536 floats were not refused"],
  ["  if (mesh_instances == NULL)\n", "", "the frames' instances do not share one buffer"],
  [
    "  if (mesh_instances != NULL) wgpuBufferRelease(mesh_instances);\n  mesh_instances = NULL;\n",
    "",
    "the instances outlived their lend",
  ],
]

// What a link of the shim needs beside the two archives: scripts/build.sh's
// `gfx_objects` list.
const systemLibs = () =>
  os.platform() === "darwin"
    ? [
        ..."Cocoa CoreFoundation CoreVideo Foundation IOKit Carbon Metal QuartzCore CoreAudio AudioToolbox"
          .split(" ")
          .flatMap((f) => ["-framework", f]),
        "-weak_framework",
        "UniformTypeIdentifiers",
      ]
    : ["-pthread", "-ldl", "-lm"]

// macOS answers a read of an address it keeps reserved with SIGBUS, and one of
// an address nothing maps with SIGSEGV.
const BAD_READ = os.platform() === "darwin" ? ["SIGSEGV", "SIGBUS"] : ["SIGSEGV"]

const shimChecks = ({ check, skip, shown, buildDir, root }) => {
  const prefix = gfxPrefix(root)
  if (prefix === null) {
    skip("gfx meshes: no build of the graphics libraries here, so tests/gfx/meshes-shim.c is not built")
    return
  }
  const dir = path.join(buildDir, "gfx-mesh-shim")
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const cc = (args) => spawnSync("clang", args, { encoding: "utf8", timeout: 60000 })
  const include = ["-O0", "-I", path.join(root, "runtime", "gfx"), "-I", path.join(prefix, "include")]
  const test = path.join(dir, "test.o")
  const built = cc([...include, "-c", path.join(root, "tests", "gfx", "meshes-shim.c"), "-o", test])
  if (built.status !== 0) {
    check("gfx meshes: tests/gfx/meshes-shim.c compiles", false, shown(built))
    return
  }
  const source = fs.readFileSync(path.join(root, "runtime", "gfx", "nish-gfx.c"), "utf8")
  const run = (name, text) => {
    const file = path.join(dir, `${name}.c`)
    const exe = path.join(dir, name)
    fs.writeFileSync(file, text)
    const libs = ["-L", path.join(prefix, "lib"), "-lSDL3", "-lwgpu_native", ...systemLibs()]
    const link = cc([...include, test, file, ...libs, "-o", exe])
    const ran = link.status === 0 ? spawnSync(exe, [], { encoding: "utf8", timeout: 60000 }) : link
    fs.rmSync(exe, { force: true })
    return { linked: link.status === 0, ran }
  }
  const { linked, ran } = run("whole", source)
  if (linked && ran.status === 77) {
    skip(`gfx: no GPU adapter answered (${ran.stdout.trim()}), so tests/gfx/meshes-shim.c is not run`)
    return
  }
  check(
    "gfx meshes: natively, runtime/gfx/nish-gfx.c holds every number a mesh call is handed to its own limits",
    ran.status === 0 && ran.stdout === "every guard held\n",
    shown(ran)
  )
  SHIM_MUTANTS.forEach(([was, to, fails], i) => {
    const mutant = source.includes(was)
      ? run(
          `mutant-${i}`,
          source.replace(was, () => to)
        )
      : null
    check(
      `gfx meshes: natively, a shim with ${to === "" ? "no" : `"${to}" for`} "${was.trim()}" ${fails === null ? "reads memory that is not there" : `fails "${fails}"`}`,
      mutant?.linked === true &&
        (fails === null ? BAD_READ.includes(mutant.ran.signal) : mutant.ran.stderr === `${fails}\n`),
      mutant === null ? "not in the shim" : shown(mutant.ran)
    )
  })
}

/**
 * `program` over the modules and over their mutants, with no device. It prints
 * a line for each of `refusals`, `[what, line]`, and `mutants` drop one refusal
 * each. `label` opens each check's name, `file` is the checks file that asks,
 * and `dir` is the folder under the build directory the mutants go in.
 * `modules` names the `std/gfx` modules that are edited, and `stub`, when
 * given, is the program that stands in for `nish/gfx/page` beside them: the
 * two define the same C symbols, so the unedited run is over copies as well.
 */
export const refusalRun = (
  helpers,
  { label, file, program, dir, refusals, mutants: all, modules = ["mesh", "pass"], stub }
) => {
  const { has, check, skip, shown, root, buildDir } = helpers
  if (!has("clang")) {
    skip(`${label}: clang is not on PATH, so ${program} is not run`)
    return
  }
  const from = path.join(buildDir, dir)
  fs.rmSync(from, { recursive: true, force: true })
  fs.mkdirSync(from, { recursive: true })
  const local = (source, name) => {
    let text = fs.readFileSync(path.join(root, source), "utf8")
    for (const module of modules) {
      text = text.replaceAll(`"nish/gfx/${module}"`, `"./${module}"`)
    }
    if (stub !== undefined) {
      text = text.replaceAll('"nish/gfx/page"', `"./${path.basename(stub, ".ts")}"`)
    }
    fs.writeFileSync(path.join(from, name), text)
  }
  local(program, "main.ts")
  for (const module of modules) {
    local(`std/gfx/${module}.ts`, `${module}.ts`)
  }
  if (stub !== undefined) {
    local(stub, path.basename(stub))
  }

  const kit = demoKit(helpers, file)
  const { exe, result } = kit.link(stub === undefined ? program : path.join(from, "main.ts"))
  const ran = exe === null ? result : kit.run(exe)
  const lines = ran.stdout.trimEnd().split("\n")
  for (const [what, line] of refusals) {
    check(`${label}: ${what}`, ran.status === 0 && lines.includes(line), shown(ran))
  }
  check(
    `${label}: ${program} prints a line for each refusal and no other`,
    ran.status === 0 && lines.length === refusals.length,
    shown(ran)
  )

  for (const target of modules.map((module) => `${module}.ts`)) {
    const mutants = all.filter((m) => m.file === target)
    // A function of its own, so the text it reads is freed there: a write's
    // memory is the same with the mutants in the program as without.
    fs.appendFileSync(
      path.join(from, target),
      '\nconst isPicked = (guard: string): boolean => (getenv("NISH_GFX_MUTANT") ?? "") === guard\n'
    )
    const edits = mutants.map(({ guard, was, to }) => [
      was,
      to.replaceAll("PICKED", `isPicked(${JSON.stringify(guard)})`),
    ])
    const built = kit.mutant(path.basename(target, ".ts"), { from, program: "main.ts", target, edits })
    const run = (guard) =>
      built.exe === null
        ? { status: null, stdout: "", stderr: built.why }
        : spawnSync(built.exe, [], {
            encoding: "utf8",
            timeout: 60000,
            env: { ...process.env, NISH_GFX_MUTANT: guard },
          })
    const base = run("none")
    check(
      `${label}: with no mutant picked, the mutants' ${target} answers every line`,
      base.status === 0 && base.stdout === ran.stdout,
      shown(base)
    )
    for (const { guard, line } of mutants) {
      const got = run(guard)
      const printed = got.stdout.trimEnd().split("\n")
      // A kill is this line's answer changing in a run that reaches the end.
      check(
        `${label}: a mutant of ${target} that drops ${guard} changes the line "${line}"`,
        got.status === 0 && printed.length === lines.length && !printed.includes(line),
        shown(got)
      )
    }
  }
  kit.done()
}

/** Whether `text` declares nish/gfx/mesh's storage. */
const holdsMeshes = (text) => text.includes("GFX_MESH_")

/** The functions of nish/page/gfx a mesh crosses by. */
const MESH_CALLS = ["nishPageGfxMeshNew", "nishPageGfxMeshVertices", "nishPageGfxMeshIndices"]

/** The page in `dir`, built from tests/gfx/<scene>.ts: what it answers in Chromium, and its grid. */
const drawnInChromium = (helpers, dir, { scene, how, answered, name }) => {
  const { check, skip } = helpers
  const answer = chromiumRead(helpers, dir)
  if (answer.skip !== undefined || answer.adapter === false) {
    const why = answer.skip ?? "no GPU adapter answered (Chromium's WebGPU)"
    skip(`gfx: ${why}, so tests/gfx/${scene}.ts${how} is not drawn in the browser`)
    return
  }
  const pixels = answer.pixels ?? []
  const off = matchGrid(scene, gridOf(pixels, WIDTH, GRID), TOLERANCE)
  check(
    `gfx meshes: in Chromium, ${name}`,
    answer.error === undefined &&
      answer.errors?.length === 0 &&
      answer.failures?.length === 0 &&
      answered.test(answer.answered ?? "") &&
      off === null,
    `${JSON.stringify({ ...answer, pixels: pixels.length })}\n${off ?? ""}`
  )
}

/**
 * tests/gfx/meshes-big.ts in Chromium, linked once as a page links by default
 * and once with `--memory` pinned to less than its meshes' arrays take
 * together, where the exchange area cannot grow past its 1 MiB either.
 */
const bigInBrowser = (helpers) => {
  const { check } = helpers
  for (const [how, name, link] of [
    ["", "gfx-meshes-big-page", []],
    [` with --memory ${BIG_MEMORY_MIB}`, "gfx-meshes-big-pinned", ["--memory", String(BIG_MEMORY_MIB)]],
  ]) {
    const dir = pageBuild(helpers, "meshes-big.ts", name, link)
    if (dir === null) {
      continue
    }
    const imports = WebAssembly.Module.imports(
      new WebAssembly.Module(fs.readFileSync(path.join(dir, "main.wasm")))
    )
      .filter((entry) => entry.module === "nish/page/gfx")
      .map((entry) => entry.name)
    check(
      `gfx meshes: a page that imports nish/gfx/mesh${how} imports the three mesh calls`,
      MESH_CALLS.every((call) => imports.includes(call)),
      imports.join(" ")
    )
    drawnInChromium(helpers, dir, {
      scene: "meshes-big",
      how,
      answered: /^refused 0\nframes \d+ unready 0$/,
      name: `300 meshes, one of 62,500 vertices,${how} draw the native reference grid`,
    })
  }
}

/** tests/gfx/meshes-moving.ts in Chromium, held to the grid its native leg draws. */
const movingInBrowser = (helpers) => {
  const dir = pageBuild(helpers, "meshes-moving.ts", "gfx-meshes-moving-page")
  if (dir !== null) {
    drawnInChromium(helpers, dir, {
      scene: "meshes-moving",
      how: "",
      answered: /^refused 0\nframes \d+ unready 0 leftover 0$/,
      name: "frames that write a ribbon, part of a mesh and 70,000 floats draw the native reference grid and leave nothing in the arena",
    })
  }
}

const browserChecks = (helpers) => {
  const { has, check, skip, shown, nish, root, buildDir } = helpers
  // A program's modules are the .ll files `-o dir/` writes, so what a game
  // that draws no mesh would link shows here with no linker.
  const modules = (file, name) => {
    const dir = path.join(buildDir, name)
    fs.rmSync(dir, { recursive: true, force: true })
    const built = spawnSync(nish, [`tests/gfx/${file}`, "--target", "wasm32", "-o", `${dir}/`], {
      cwd: root,
      encoding: "utf8",
    })
    check(`gfx meshes: tests/gfx/${file} compiles for wasm32`, built.status === 0, shown(built))
    const files = built.status === 0 ? fs.readdirSync(dir).filter((f) => f.endsWith(".ll")) : []
    return {
      files,
      holds: files.filter((f) => holdsMeshes(fs.readFileSync(path.join(dir, f), "utf8"))),
    }
  }
  const without = modules("passes.ts", "gfx-mesh-without")
  const withMeshes = modules("meshes.ts", "gfx-mesh-with")
  check(
    "gfx meshes: a wasm32 program that does not import nish/gfx/mesh holds none of its storage",
    without.files.length > 0 &&
      !without.files.includes("mesh.ll") &&
      without.holds.length === 0 &&
      withMeshes.holds.includes("mesh.ll"),
    JSON.stringify({ without, withMeshes })
  )

  if (!has("clang") || !(has("wasm-ld") || has("wasm-ld-18"))) {
    skip("gfx meshes: clang or wasm-ld not on PATH, so tests/gfx/meshes.ts is not built for the browser")
    return
  }
  const dir = pageBuild(helpers, "meshes.ts", "gfx-meshes-page")
  if (dir === null) {
    return
  }
  const answer = chromiumRead(helpers, dir)
  if (answer.skip !== undefined || answer.adapter === false) {
    const why = answer.skip ?? "no GPU adapter answered (Chromium's WebGPU)"
    skip(`gfx: ${why}, so tests/gfx/meshes.ts is not drawn in the browser`)
    bigInBrowser(helpers)
    movingInBrowser(helpers)
    return
  }
  const pixels = answer.pixels ?? []
  const [stored, frames] = String(answer.answered ?? "").split("\n")
  const drawn = Number(RAN.exec(frames ?? "")?.[1] ?? 0)
  check(
    "gfx meshes: nish/page/gfx draws 5 frames or more of tests/gfx/meshes.ts with no device error, and none allocates",
    answer.error === undefined &&
      answer.running === true &&
      answer.errors?.length === 0 &&
      answer.failures?.length === 0 &&
      stored === "stored 12" &&
      drawn >= 5,
    JSON.stringify({ ...answer, pixels: pixels.length })
  )
  const off = matchGrid("meshes", gridOf(pixels, WIDTH, GRID), TOLERANCE)
  check(
    "gfx meshes: in Chromium, tests/gfx/meshes.ts draws the native reference grid",
    off === null,
    off ?? ""
  )
  bigInBrowser(helpers)
  movingInBrowser(helpers)
}

// biome-ignore lint/style/noDefaultExport: tests/gfx.js calls each checks module's default export.
export default (helpers) => {
  pageChecks(helpers)
  refusalRun(helpers, {
    label: "gfx meshes",
    file: "meshes.js",
    program: "tests/gfx/meshes-refuse.ts",
    stub: "tests/gfx/meshes-stub.ts",
    dir: "gfx-mesh-mutants",
    refusals: REFUSALS,
    mutants: NATIVE_MUTANTS,
    modules: ["mesh", "pass", "shapes"],
  })
  writeAllocates(helpers)
  shimChecks(helpers)
  nativeChecks(helpers)
  nativeMoving(helpers)
  browserChecks(helpers)
}
