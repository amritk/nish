// nish/gfx/mesh's page half: the vertex, index and instance buffers its
// meshes are drawn from, the vertex layout and culling of a GfxShaderDesc,
// and the checks a mesh draw is held to. page-gfx.mjs imports this file for a
// game that imports nish/gfx/mesh, so a page that draws no mesh never
// requests it. Plain ECMAScript importing nothing.

// std/gfx/mesh.ts's limits and records.
const MAX_SHADERS = 32;
const MAX_MESHES = 256;
const MAX_MESH_FLOATS = 49152;
const MAX_MESH_INDICES = 32768;
const MAX_INSTANCE_FLOATS = 65536;
const MAX_ATTRIBUTES = 16;
const MAX_STRIDE = 2048;
const FRAME_BYTES = 1024;
// GFX_MESH_TABLE's row: first float, floats, first index, indices, largest
// index, and 1 once the runner holds the mesh.
const MESH_INTS = 6;
const MESH_LIVE = 5;
// GFX_MESH_ATTRIBUTES's row: format, offset, location, 1 for per instance.
const ATTRIBUTE_INTS = 4;
/** GFX_VERTEX_F32 and the three after it, by floats. */
const VERTEX_F32 = 0x1c;
const VERTEX_FORMATS = ["float32", "float32x2", "float32x3", "float32x4"];
/** GFX_MAX_INSTANCES. */
const MAX_INSTANCES = 4194304;
/** GFX_CULL_NONE, GFX_CULL_BACK and GFX_CULL_FRONT. */
const CULL_MODES = ["none", "back", "front"];
// A row of GFX_PASS_SHADERS: the cull mode, the two entry point names'
// places in GFX_PASS_SHADER_BYTES, the two strides and the attribute count.
const SHADER_INTS = 18;
const SHADER_CULL = 6;
const SHADER_ENTRIES = 7;
const SHADER_LAYOUT = 11;
// GFX_PASS_STATE's mesh slots.
const STATE_MESHES = 22;
const STATE_VERTEX_FLOATS = 23;
const STATE_INDEX_WORDS = 24;
const STATE_INSTANCE_FLOATS = 25;

/** Whether `n` is a whole number from `low` to `high`. */
const within = (n, low, high) => Number.isInteger(n) && n >= low && n <= high;

/**
 * The meshes `setup` declared, each `{ start, floats, firstIndex, count,
 * largest }`, or null for one whose ranges leave the pools. The largest index
 * is read from the indices again: a draw trusts nothing the table says of it.
 */
const readMeshes = (s, vertexFloats, indices) => {
  const table = s.GFX_MESH_TABLE;
  const n = s.GFX_PASS_STATE[STATE_MESHES];
  const out = [];
  for (let id = 0; id < n && id < MAX_MESHES; id++) {
    const [start, floats, firstIndex, count] = table.subarray(id * MESH_INTS);
    const ok =
      within(start, 0, vertexFloats) &&
      within(floats, 1, vertexFloats - start) &&
      within(firstIndex, 0, indices) &&
      within(count, 1, indices - firstIndex);
    let largest = 0;
    for (let i = firstIndex; ok && i < firstIndex + count; i++) {
      const pair = s.GFX_MESH_INDICES[i >> 1];
      largest = Math.max(largest, (i & 1 ? pair >>> 16 : pair) & 0xffff);
    }
    out.push(ok ? { start, floats, firstIndex, count, largest } : null);
  }
  return out;
};

/**
 * A GfxShaderDesc's entry point names, vertex buffers and cull mode, as
 * `createRenderPipeline` takes them.
 *
 * @throws an `Error` saying which part of the row is out of bounds
 */
const readShader = (s, id) => {
  const row = s.GFX_PASS_SHADERS.subarray(id * SHADER_INTS, (id + 1) * SHADER_INTS);
  const name = (at, fallback) => {
    const start = row[at];
    const end = row[at + 1];
    if (end === 0) return fallback;
    if (!within(start, 0, end) || end > s.GFX_PASS_SHADER_BYTES.length) {
      throw new Error("the shader's entry point name is out of bounds");
    }
    return new TextDecoder().decode(Uint8Array.from(s.GFX_PASS_SHADER_BYTES.subarray(start, end)));
  };
  const cullMode = CULL_MODES[row[SHADER_CULL]];
  if (cullMode === undefined) throw new Error("the shader's cull mode is none nish/gfx/mesh has");
  const strides = [row[SHADER_LAYOUT], row[SHADER_LAYOUT + 1]];
  const count = row[SHADER_LAYOUT + 2];
  const fits = strides.every((n) => within(n, 0, MAX_STRIDE) && n % 4 === 0);
  // Instances with no vertices would take the vertices' slot, in a plain draw.
  if (!fits || (strides[0] === 0 && strides[1] > 0) || !within(count, 0, MAX_ATTRIBUTES)) {
    throw new Error("the shader's vertex layout is out of bounds");
  }
  const attributes = [[], []];
  const taken = new Set();
  for (let a = 0; a < count; a++) {
    const at = (id * MAX_ATTRIBUTES + a) * ATTRIBUTE_INTS;
    const [code, offset, shaderLocation, step] = s.GFX_MESH_ATTRIBUTES.subarray(at, at + ATTRIBUTE_INTS);
    const floats = code - VERTEX_F32 + 1;
    const ok =
      within(floats, 1, VERTEX_FORMATS.length) &&
      within(step, 0, 1) &&
      within(offset, 0, strides[step] - floats * 4) &&
      offset % 4 === 0 &&
      within(shaderLocation, 0, MAX_ATTRIBUTES - 1) &&
      !taken.has(shaderLocation);
    if (!ok) throw new Error(`the shader's attribute ${a} is outside its stride, or its location is taken`);
    taken.add(shaderLocation);
    attributes[step].push({ format: VERTEX_FORMATS[floats - 1], offset, shaderLocation });
  }
  const buffers = [];
  if (strides[0] > 0) buffers.push({ arrayStride: strides[0], stepMode: "vertex", attributes: attributes[0] });
  if (strides[1] > 0) buffers.push({ arrayStride: strides[1], stepMode: "instance", attributes: attributes[1] });
  // An end of -1 says the shader has no fragment entry: it draws depth only.
  const fragment = row[SHADER_ENTRIES + 3] === -1 ? null : name(SHADER_ENTRIES + 2, "fs");
  return { vertex: name(SHADER_ENTRIES, "vs"), fragment, cullMode, buffers, strides };
};

/**
 * The mesh half of a game's passes, made after `setup` on `device`: the
 * declared meshes uploaded once, and one instance buffer written once a frame.
 */
export const createGfxMeshes = ({ device, memory, layout, storage }) => {
  const usage = globalThis.GPUBufferUsage ?? { INDEX: 0x10, VERTEX: 0x20, COPY_DST: 0x8 };
  const s = storage();
  const st = s.GFX_PASS_STATE;
  const vertexFloats = within(st[STATE_VERTEX_FLOATS], 0, MAX_MESH_FLOATS) ? st[STATE_VERTEX_FLOATS] : 0;
  const indexWords = within(st[STATE_INDEX_WORDS], 0, MAX_MESH_INDICES / 2) ? st[STATE_INDEX_WORDS] : 0;
  const meshes = readMeshes(s, vertexFloats, indexWords * 2);
  const strides = new Array(MAX_SHADERS).fill(null);
  let vertices = null;
  let indices = null;
  let instances = null;
  const destroy = () => {
    vertices?.destroy();
    indices?.destroy();
    instances?.destroy();
  };
  if (meshes.some((m) => m !== null)) {
    const buffer = (size, kind) => device.createBuffer({ size, usage: kind | usage.COPY_DST });
    try {
      vertices = buffer(vertexFloats * 4, usage.VERTEX);
      indices = buffer(indexWords * 4, usage.INDEX);
      instances = buffer(MAX_INSTANCE_FLOATS * 4, usage.VERTEX);
      device.queue.writeBuffer(vertices, 0, memory.buffer, layout.GFX_MESH_POOL.at, vertexFloats * 4);
      device.queue.writeBuffer(indices, 0, memory.buffer, layout.GFX_MESH_INDICES.at, indexWords * 4);
    } catch (e) {
      destroy();
      throw e;
    }
  }
  meshes.forEach((m, id) => {
    s.GFX_MESH_TABLE[id * MESH_INTS + MESH_LIVE] = m === null ? 0 : 1;
  });
  /** The mesh whose vertices the open pass has bound, or -1 before its first. */
  let bound = -1;
  return {
    shader(views, id) {
      const options = readShader(views, id);
      strides[id] = options.strides;
      return options;
    },
    // The stride the shader's pipeline was built with, whatever its row says
    // now: a plain draw binds no vertex buffer, and that pipeline needs one.
    strided: (id) => (strides[id]?.[0] ?? 0) > 0,
    drawable(commands, at, state) {
      const stride = strides[commands[at + 1]] ?? null;
      const mesh = meshes[commands[at + 2]] ?? null;
      const count = commands[at + 7];
      const first = commands[at + 9];
      const used = state[STATE_INSTANCE_FLOATS];
      return (
        stride !== null &&
        mesh !== null &&
        stride[0] > 0 &&
        (mesh.largest + 1) * stride[0] <= mesh.floats * 4 &&
        within(first, 0, MAX_INSTANCES) &&
        within(used, 0, MAX_INSTANCE_FLOATS) &&
        (first + count) * stride[1] <= used * 4
      );
    },
    write(state, frame) {
      device.queue.writeBuffer(frame, 0, memory.buffer, layout.GFX_MESH_FRAME.at, FRAME_BYTES);
      const used = state[STATE_INSTANCE_FLOATS];
      if (instances !== null && within(used, 1, MAX_INSTANCE_FLOATS)) {
        device.queue.writeBuffer(instances, 0, memory.buffer, layout.GFX_MESH_INSTANCES.at, used * 4);
      }
    },
    begin() {
      bound = -1;
    },
    draw(pass, commands, at) {
      const id = commands[at + 2];
      const mesh = meshes[id];
      if (bound === -1) {
        pass.setIndexBuffer(indices, "uint16");
        pass.setVertexBuffer(1, instances);
      }
      if (bound !== id) {
        pass.setVertexBuffer(0, vertices, mesh.start * 4);
        bound = id;
      }
      pass.drawIndexed(mesh.count, commands[at + 7], mesh.firstIndex, 0, commands[at + 9]);
    },
    destroy,
  };
};
