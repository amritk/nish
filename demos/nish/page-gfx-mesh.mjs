// nish/gfx/mesh's page half: its three host calls, the vertex, index and
// instance buffers its meshes are drawn from, the vertex layout and culling of
// a GfxShaderDesc, and the checks a mesh draw is held to. page-gfx.mjs imports
// this file for a game that imports nish/gfx/mesh, so a page that draws no mesh
// never requests it. Plain ECMAScript importing nothing.

// std/gfx/mesh.ts's limits and records.
const MAX_SHADERS = 32;
const MAX_MESHES = 1024;
const MAX_MESH_FLOATS = 33554432;
const MAX_MESH_WORDS = 16777216;
const MAX_INDEX = 65535;
const MAX_WINDOW = 65536;
const MAX_INSTANCE_FLOATS = 65536;
const MAX_ATTRIBUTES = 16;
const MAX_STRIDE = 2048;
const FRAME_BYTES = 1024;
// The bytes of a buffer meshes share, as nish-gfx.c has them. A mesh larger
// than one has a buffer of its own.
const VERTEX_BUFFER = 4194304;
const INDEX_BUFFER = 1048576;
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
const SHADER_INTS = 19;
const SHADER_CULL = 6;
const SHADER_ENTRIES = 7;
const SHADER_LAYOUT = 11;
// GFX_PASS_STATE's slot of the frame's instance floats.
const STATE_INSTANCE_FLOATS = 25;

/** Whether `n` is a whole number from `low` to `high`. */
const within = (n, low, high) => Number.isInteger(n) && n >= low && n <= high;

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
 * The mesh half of a game's passes, made before `setup` on `device`: the
 * module's calls make its meshes, fill them front to back and write the moving
 * ones again, and one instance buffer is written once a frame. A call answers 0
 * for what it will not do, and nothing the module says of a mesh is taken on
 * trust.
 */
export const createGfxMeshes = ({ device, memory, layout }) => {
  const usage = globalThis.GPUBufferUsage ?? { INDEX: 0x10, VERTEX: 0x20, COPY_DST: 0x8 };
  /**
   * Each `{ floats, count, vertices, indices, moving, sentFloats, sentIndices, largest }`.
   * A moving mesh is written at any float in any frame. Its buffer starts as
   * zeroes, so all its floats count as sent.
   */
  const meshes = [];
  const buffers = [];
  const strides = new Array(MAX_SHADERS).fill(null);
  const packed = new Uint16Array(MAX_WINDOW);
  let instances = null;
  let heldFloats = 0;
  let heldWords = 0;
  const buffer = (size, kind) => {
    const b = device.createBuffer({ size, usage: kind | usage.COPY_DST });
    buffers.push(b);
    return b;
  };
  // Finds `bytes` for one half of a mesh, in the buffer being filled, in the
  // next one, or in its own.
  const shelf = (size, kind) => {
    let current = null;
    let used = size;
    return (bytes) => {
      if (bytes > size) return { buffer: buffer(bytes, kind), at: 0 };
      if (used + bytes > size) {
        current = buffer(size, kind);
        used = 0;
      }
      used += bytes;
      return { buffer: current, at: used - bytes };
    };
  };
  const placeVertices = shelf(VERTEX_BUFFER, usage.VERTEX);
  const placeIndices = shelf(INDEX_BUFFER, usage.INDEX);
  // The first byte of the module's window of `n` elements of 4 bytes, or -1 when
  // it leaves memory, does not start at `sent` or passes the `size` its mesh
  // declared. Not a view: a moving mesh's writes make no garbage in a frame.
  const window = (ptr, at, n, to, sent, size) => {
    const from = (ptr >>> 0) + (at >>> 0) * 4;
    const ok = within(n, 1, MAX_WINDOW) && to >>> 0 === sent && sent + n <= size && from % 4 === 0;
    return ok && from + n * 4 <= memory.buffer.byteLength ? from : -1;
  };
  /** The mesh the open pass drew last, or null before its first. */
  let bound = null;
  return {
    make(floats, count, flags) {
      const words = Math.ceil(count / 2);
      const ok =
        within(flags, 0, 1) &&
        meshes.length < MAX_MESHES &&
        within(floats, 1, MAX_MESH_FLOATS - heldFloats) &&
        within(count, 1, (MAX_MESH_WORDS - heldWords) * 2);
      if (!ok) return 0;
      instances ??= buffer(MAX_INSTANCE_FLOATS * 4, usage.VERTEX);
      const vertices = placeVertices(floats * 4);
      const indices = placeIndices(words * 4);
      heldFloats += floats;
      heldWords += words;
      const moving = flags === 1;
      const sentFloats = moving ? floats : 0;
      return meshes.push({ floats, count, vertices, indices, moving, sentFloats, sentIndices: 0, largest: 0 });
    },
    vertices(id, to, ptr, at, n) {
      const m = meshes[id];
      const start = m?.moving ? to >>> 0 : m?.sentFloats;
      const from = m ? window(ptr, at, n, to, start, m.floats) : -1;
      if (from < 0) return 0;
      device.queue.writeBuffer(m.vertices.buffer, m.vertices.at + start * 4, memory.buffer, from, n * 4);
      if (!m.moving) m.sentFloats += n;
      return 1;
    },
    // A write is a multiple of 4 bytes, so only a mesh's last window may be
    // odd: a 0 follows it.
    indices(id, to, ptr, at, n) {
      const m = meshes[id];
      const start = m ? window(ptr, at, n, to, m.sentIndices, m.count) : -1;
      if (start < 0 || (n % 2 !== 0 && m.sentIndices + n !== m.count)) return 0;
      const from = new Uint32Array(memory.buffer, start, n);
      let largest = m.largest;
      for (let i = 0; i < n; i++) {
        largest = Math.max(largest, from[i]);
        packed[i] = from[i];
      }
      if (largest > MAX_INDEX) return 0;
      if (n % 2 !== 0) packed[n] = 0;
      device.queue.writeBuffer(m.indices.buffer, m.indices.at + m.sentIndices * 2, packed, 0, n + (n % 2));
      m.largest = largest;
      m.sentIndices += n;
      return 1;
    },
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
        mesh.sentFloats === mesh.floats &&
        mesh.sentIndices === mesh.count &&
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
      bound = null;
    },
    draw(pass, commands, at) {
      const mesh = meshes[commands[at + 2]];
      const { vertices, indices } = mesh;
      if (bound === null) pass.setVertexBuffer(1, instances);
      if (bound?.indices.buffer !== indices.buffer) pass.setIndexBuffer(indices.buffer, "uint16");
      if (bound !== mesh) pass.setVertexBuffer(0, vertices.buffer, vertices.at, mesh.floats * 4);
      bound = mesh;
      pass.drawIndexed(mesh.count, commands[at + 7], indices.at / 2, 0, commands[at + 9]);
    },
    destroy() {
      for (const b of buffers) b.destroy();
    },
  };
};
