// nish/page/gpu: the page's half of std/gpu on wasm32. A program built with
// `--target wasm32 --host std/gpu/web.ts` calls the functions `createGpuHost`
// answers, one import per call: every WebGPU object stays here, in a
// `HostTable`, and crosses as a `HostHandle` (std/gpu/web.ts). WebGPU answers
// an adapter and a device only with a promise, and a wasm program cannot
// await, so `openGpuHost` requests both before the module runs and `runGpu`
// calls the entry once they have come. There is no command decoder: an
// encoder call is one import (docs/wp89-gfx.md §5).
//
// Every function answers 0 or does nothing for a 0 handle, and 0 when the
// browser throws: a program tests the last object of a chain, as natively
// it tests a null pointer. A handle no table holds throws a RangeError, which
// ends the module (runtime/page.mjs). A value the program gives that WebGPU
// would throw on, or that would reach past what it names (a write past a
// buffer's end, a window past module memory), is refused here and queued as
// a validation error, so the program reads it from `nextError` as it would
// natively. Plain ECMAScript; browser objects are read from `globalThis`
// when called, so tests/gfx/checks/web.js runs this under Node with fakes.

import { HostTable } from "./page.mjs";

/** The errors a device keeps queued, as runtime/gfx/nish-gfx.c's NISHGFX_ERROR_RING: one more is counted, not kept. */
export const ERROR_RING = 16;
/** The bytes of a queued message, as natively: a longer one is cut. */
export const ERROR_MESSAGE_MAX = 255;
/** The entries a bind group holds. */
export const MAX_BINDINGS = 16;
/** The attributes a pipeline takes, as the shim's NISHGFX_MAX_ATTRIBUTES. */
export const MAX_ATTRIBUTES = 16;
/** The longest vertex stride WebGPU guarantees: maxVertexBufferArrayStride. */
export const MAX_STRIDE = 2048;

// The kinds `gpuErrorNext` answers: std/gpu/context.ts's GPU_ERROR_*.
const VALIDATION = 1;
const OUT_OF_MEMORY = 2;
const INTERNAL = 3;
const DEVICE_LOST = 4;

// The specification's flag values, spelled here so the module reads no
// global that exists only where WebGPU does.
const BUFFER_MAP_READ = 0x01;
const BUFFER_COPY_SRC = 0x04;
const BUFFER_COPY_DST = 0x08;
const BUFFER_USES = 0x10 | 0x20 | 0x40 | 0x80; // INDEX | VERTEX | UNIFORM | STORAGE
/** `GPUMapMode.READ`, spelled here so the page needs no browser global for it. */
const MAP_MODE_READ = 0x01;
/** A dispatch's largest count on each axis: WebGPU's default `maxComputeWorkgroupsPerDimension`. */
export const MAX_WORKGROUPS = 65535;
const TEXTURE_COPY_SRC = 0x01;
const TEXTURE_COPY_DST = 0x02;
const TEXTURE_BINDING = 0x04;
const RENDER_ATTACHMENT = 0x10;

/** The bytes a pixel takes in each format a sampled texture is made with. */
const TEXELS = { rgba8unorm: 4, r8unorm: 1 };
/** WGPUTextureFormat values the page names, both ways. */
const FORMATS = new Map([
  [0x16, "rgba8unorm"],
  [0x17, "rgba8unorm-srgb"],
  [0x1b, "bgra8unorm"],
]);
const FORMAT_CODES = new Map([
  ["rgba8unorm", 0x16],
  ["rgba8unorm-srgb", 0x17],
  ["bgra8unorm", 0x1b],
]);
/** GPU_VERTEX_* to a vertex format. */
const VERTEX_FORMATS = new Map([
  [0x1d, "float32x2"],
  [0x1e, "float32x3"],
  [0x1f, "float32x4"],
]);
/** The bytes each vertex format reads. */
const VERTEX_SIZES = new Map([
  [0x1d, 8],
  [0x1e, 12],
  [0x1f, 16],
]);
/** GPU_TOPOLOGY_* to a topology. */
const TOPOLOGIES = new Map([
  [1, "point-list"],
  [2, "line-list"],
  [4, "triangle-list"],
  [5, "triangle-strip"],
]);
/** GPU_INDEX_* to an index format. */
const INDEX_FORMATS = new Map([
  [1, "uint16"],
  [2, "uint32"],
]);
/** GPU_FILTER_* to a filter. */
const FILTERS = new Map([
  [0, "nearest"],
  [1, "linear"],
]);
/** GPU_BLEND_ALPHA: what the shim's alpha blend is (runtime/gfx/nish-gfx.c). */
const ALPHA_BLEND = Object.freeze({
  color: { operation: "add", srcFactor: "src-alpha", dstFactor: "one-minus-src-alpha" },
  alpha: { operation: "add", srcFactor: "one", dstFactor: "one-minus-src-alpha" },
});

const messageOf = (error) => (error instanceof Error ? error.message : String(error));

// The vertex buffer's step modes a pipeline takes: WGPUVertexStepMode's values,
// as nish-gfx.h's NISHGFX_STEP_VERTEX and NISHGFX_STEP_INSTANCE spell them.
const STEP_VERTEX = 1;
const STEP_INSTANCE = 2;
// The largest u32: the most a draw's first vertex or first instance is.
const U32_MAX = 0xffffffff;
/** A whole number in [0, limit]: what every count, offset and size the page checks must be. */
const within = (value, limit) => Number.isInteger(value) && value >= 0 && value <= limit;

/**
 * A device's queued errors: the oldest `ERROR_RING` are kept, in order, and
 * one that finds the queue full is counted in `dropped`. A message is cut to
 * `ERROR_MESSAGE_MAX` UTF-8 bytes when it is written out.
 */
const errorQueue = () => ({
  entries: [],
  dropped: 0,
  push(kind, message) {
    if (this.entries.length >= ERROR_RING) {
      this.dropped++;
      return;
    }
    this.entries.push({ kind, message });
  },
});

/**
 * The host functions `std/gpu/web.ts` declares, over `gpu` (the page's
 * `navigator.gpu`), the `adapter` and `device` the page requested from it,
 * and the `canvas` a windowed context draws into (or none). `host` is what
 * the loader takes as `load(bytes, { host })`; `tables` holds every object a
 * handle names, by kind, so a page or a test reads what the program has open.
 */
export const createGpuHost = ({ gpu = null, adapter = null, device = null, canvas = null } = {}) => {
  const tables = {
    instances: new HostTable(),
    adapters: new HostTable(),
    devices: new HostTable(),
    canvases: new HostTable(),
    surfaces: new HostTable(),
    buffers: new HostTable(),
    shaders: new HostTable(),
    pipelines: new HostTable(),
    computePipelines: new HostTable(),
    textures: new HostTable(),
    samplers: new HostTable(),
    groups: new HostTable(),
    encoders: new HostTable(),
    passes: new HostTable(),
    computePasses: new HostTable(),
  };
  // The maps of the reads a program started that have not resolved yet:
  // `runGpu` awaits them all before it calls `after`.
  const pending = new Set();
  // Every read a program started and has not taken, oldest first: `floats`
  // is null until its map resolves, and `failed` is set when the map failed.
  // The page copies the floats out of the staging buffer as the map resolves
  // and never writes module memory on its own; `gpuReadTake` copies them in,
  // inside a call the program makes.
  const reads = [];
  // The device's errors, listened for from the moment the host exists, so an
  // error of a call made before the program asks is still there when it does.
  const errors = errorQueue();
  let lost = false;
  if (device !== null) {
    device.addEventListener("uncapturederror", (event) => {
      const error = event.error;
      const name = error === null || error === undefined ? "" : error.constructor.name;
      const kind = name === "GPUOutOfMemoryError" ? OUT_OF_MEMORY : name === "GPUInternalError" ? INTERNAL : VALIDATION;
      errors.push(kind, messageOf(error === null || error === undefined ? "" : error.message));
    });
    Promise.resolve(device.lost).then((info) => {
      lost = true;
      const reason = info === null || info === undefined ? "" : `${info.reason}: ${info.message}`;
      errors.push(DEVICE_LOST, `device lost (${reason})`);
    });
  }
  let canvasTaken = false;
  const encoder = new TextEncoder();

  /** The object `handle` names in `table`, or null for 0. */
  const opt = (table, handle) => (handle === 0 ? null : table.get(handle));
  /** Runs `make`; what it answers, or null when the browser threw, its message queued. */
  const attempt = (make) => {
    try {
      return make();
    } catch (error) {
      errors.push(VALIDATION, messageOf(error));
      return null;
    }
  };
  /** A refusal the program reads from `nextError`, as WebGPU's own would be. */
  const refuse = (message) => {
    errors.push(VALIDATION, `nish/page/gpu: ${message}`);
  };
  /** `table.add(value)` for a value, 0 for null. */
  const handleOf = (table, value) => (value === null || value === undefined ? 0 : table.add(value));
  /** `view[at, at + n)` when it lies inside `view`, else null. */
  const windowOf = (view, at, n) => (within(at, view.length) && within(n, view.length - at) ? view.subarray(at, at + n) : null);

  /**
   * Copies `n` elements of `view` from `at` into `b` at byte `offset`. The
   * queue copies whole 4-byte words, so an odd run of 2-byte elements is
   * copied with one zero element after it.
   */
  const writeBuffer = (d, b, offset, view, at, n, size) => {
    const dev = opt(tables.devices, d);
    const buf = opt(tables.buffers, b);
    if (dev === null || buf === null) {
      return;
    }
    const data = windowOf(view, at, n);
    const bytes = n * size;
    const padded = bytes % 4 === 0 ? bytes : bytes + 2;
    if (data === null) {
      refuse("a write reads past the module's memory");
      return;
    }
    if (offset % 4 !== 0 || !within(padded, buf.size) || !within(offset, buf.size - padded)) {
      refuse(`a write of ${bytes} bytes at ${offset} reaches past a buffer of ${buf.size}`);
      return;
    }
    let source = data;
    if (padded !== bytes) {
      source = new data.constructor(n + 1);
      source.set(data);
    }
    attempt(() => dev.queue.writeBuffer(buf.buffer, offset, source.buffer, source.byteOffset, padded));
  };

  /**
   * The GPUBindGroup for `group`, made again only when its entries changed
   * since the last set; null when the browser refused it.
   */
  const bindGroupOf = (group) => {
    if (group.made === null) {
      const entries = [];
      for (const [binding, resource] of group.entries) {
        entries.push({ binding, resource });
      }
      group.made = attempt(() =>
        group.device.createBindGroup({ layout: group.pipeline.getBindGroupLayout(group.index), entries })
      );
    }
    return group.made;
  };

  /** Binds `resource` to `binding` of the group `g`: 0, or -1 for a binding past `MAX_BINDINGS`. */
  const bind = (g, binding, resource) => {
    const group = opt(tables.groups, g);
    if (group === null || resource === null) {
      return 0;
    }
    if (!group.entries.has(binding) && group.entries.size >= MAX_BINDINGS) {
      return -1;
    }
    group.entries.set(binding, resource);
    group.made = null;
    return 0;
  };

  const host = {
    gpuInstance: () => handleOf(tables.instances, gpu),
    gpuAdapter: (i) => (opt(tables.instances, i) === null ? 0 : handleOf(tables.adapters, adapter)),
    gpuDevice: (a) => (opt(tables.adapters, a) === null ? 0 : handleOf(tables.devices, device)),
    // The page requested the device and owns it: a release drops the
    // program's hold and leaves the device to the page, which may read the
    // canvas back after the program returns, then destroy it.
    gpuDeviceRelease: (d) => {
      if (d !== 0) tables.devices.take(d);
    },
    gpuAdapterRelease: (a) => {
      if (a !== 0) tables.adapters.take(a);
    },
    gpuInstanceRelease: (i) => {
      if (i !== 0) tables.instances.take(i);
    },
    gpuDeviceLost: (d) => (opt(tables.devices, d) !== null && lost ? 1 : 0),
    gpuErrorNext: (d, view, at, n) => {
      if (opt(tables.devices, d) === null || errors.entries.length === 0) {
        return 0;
      }
      const { kind, message } = errors.entries.shift();
      const out = windowOf(view, at, n);
      if (out !== null && n > 0) {
        const cut = out.subarray(0, Math.min(n - 1, ERROR_MESSAGE_MAX));
        const { written } = encoder.encodeInto(message, cut);
        out[written] = 0;
      }
      return kind;
    },
    gpuWindowOpen: (title, width, height) => {
      if (width === 0 || canvas === null || canvasTaken) {
        return 0;
      }
      canvasTaken = true;
      canvas.width = width;
      canvas.height = height;
      if (typeof canvas.setAttribute === "function") {
        canvas.setAttribute("aria-label", title);
      }
      return tables.canvases.add(canvas);
    },
    gpuWindowClose: (c) => {
      if (c !== 0) {
        tables.canvases.take(c);
        canvasTaken = false;
      }
    },
    gpuSurfaceCreate: (c) => {
      const target = opt(tables.canvases, c);
      if (target === null) {
        return 0;
      }
      const context = attempt(() => target.getContext("webgpu"));
      return context === null ? 0 : tables.surfaces.add({ context, canvas: target, format: 0 });
    },
    gpuSurfaceConfigure: (s, d, width, height) => {
      const surface = opt(tables.surfaces, s);
      const dev = opt(tables.devices, d);
      if (surface === null || dev === null || gpu === null) {
        return -1;
      }
      const format = gpu.getPreferredCanvasFormat();
      const code = FORMAT_CODES.get(format);
      if (code === undefined) {
        return -1;
      }
      surface.canvas.width = width;
      surface.canvas.height = height;
      const done = attempt(() => {
        surface.context.configure({ device: dev, format, alphaMode: "opaque" });
        return true;
      });
      if (done === null) {
        return -1;
      }
      surface.format = code;
      return 0;
    },
    gpuSurfaceFormat: (s) => {
      const surface = opt(tables.surfaces, s);
      return surface === null ? 0 : surface.format;
    },
    // The canvas keeps the last frame shown once the program returns, so a
    // release drops the hold without unconfiguring the context.
    gpuSurfaceRelease: (s) => {
      if (s !== 0) tables.surfaces.take(s);
    },
    gpuBufferCreate: (d, size, usage) => {
      const dev = opt(tables.devices, d);
      if (dev === null || size === 0 || size % 4 !== 0) {
        return 0;
      }
      // Every buffer can be copied from, so a read needs no use of its own.
      const usages = (usage & BUFFER_USES) | BUFFER_COPY_DST | BUFFER_COPY_SRC;
      const buffer = attempt(() => dev.createBuffer({ size, usage: usages }));
      return buffer === null ? 0 : tables.buffers.add({ buffer, size });
    },
    gpuBufferWriteF32: (d, b, offset, view, at, n) => writeBuffer(d, b, offset, view, at, n, 4),
    gpuBufferWriteU32: (d, b, offset, view, at, n) => writeBuffer(d, b, offset, view, at, n, 4),
    gpuBufferWriteU16: (d, b, offset, view, at, n) => writeBuffer(d, b, offset, view, at, n, 2),
    gpuBufferRead: (d, b, offset, n) => {
      const dev = opt(tables.devices, d);
      const buf = opt(tables.buffers, b);
      if (dev === null || buf === null) {
        return -1;
      }
      const bytes = n * 4;
      if (n === 0 || !within(n, buf.size / 4) || offset % 4 !== 0 || !within(offset, buf.size - bytes)) {
        refuse(`a read of ${bytes} bytes at ${offset} reaches past a buffer of ${buf.size}`);
        return -1;
      }
      const staging = attempt(() => dev.createBuffer({ size: bytes, usage: BUFFER_MAP_READ | BUFFER_COPY_DST }));
      if (staging === null) {
        return -1;
      }
      const copied = attempt(() => {
        const enc = dev.createCommandEncoder();
        enc.copyBufferToBuffer(buf.buffer, offset, staging, 0, bytes);
        dev.queue.submit([enc.finish()]);
        return true;
      });
      if (copied === null) {
        staging.destroy();
        return -1;
      }
      // The floats are copied out once the map resolves: after the call that
      // started the read has returned, so the program takes them in a later
      // call (`runGpu`'s `after`).
      const read = { floats: null, failed: false };
      reads.push(read);
      const done = Promise.resolve(staging.mapAsync(MAP_MODE_READ))
        .then(() => {
          read.floats = new Float32Array(staging.getMappedRange(0, bytes).slice(0));
          staging.unmap();
        })
        .catch((error) => {
          read.failed = true;
          errors.push(VALIDATION, messageOf(error));
        })
        .finally(() => {
          staging.destroy();
          pending.delete(done);
        });
      pending.add(done);
      return 0;
    },
    gpuReadTake: (view, at, n) => {
      const window = windowOf(view, at, n);
      if (n === 0 || window === null) {
        refuse("a read's take fills past the module's memory");
        return -1;
      }
      if (reads.length === 0 || (reads[0].floats === null && !reads[0].failed)) {
        return 0;
      }
      const read = reads.shift();
      if (read.failed) {
        return -1;
      }
      if (read.floats.length !== n) {
        refuse(`a take of ${n} floats is not the oldest read's ${read.floats.length}`);
        return -1;
      }
      window.set(read.floats);
      return 1;
    },
    gpuBufferDestroy: (b) => {
      if (b !== 0) tables.buffers.take(b).buffer.destroy();
    },
    gpuShaderCreate: (d, code) => {
      const dev = opt(tables.devices, d);
      return dev === null ? 0 : handleOf(tables.shaders, attempt(() => dev.createShaderModule({ code })));
    },
    gpuShaderRelease: (s) => {
      if (s !== 0) tables.shaders.take(s);
    },
    gpuPipelineCreate: (d, s, vertexEntry, fragmentEntry, format, stride, topology, blend, step, view, at, n) => {
      const dev = opt(tables.devices, d);
      const module = opt(tables.shaders, s);
      if (dev === null || module === null) {
        return 0;
      }
      const words = windowOf(view, at, n);
      if (words === null) {
        refuse("a pipeline's attribute window reads past the module's memory");
        return 0;
      }
      const target = FORMATS.get(format);
      const shape = TOPOLOGIES.get(topology);
      if (
        n % 3 !== 0 ||
        n / 3 > MAX_ATTRIBUTES ||
        target === undefined ||
        shape === undefined ||
        (blend !== 0 && blend !== 1) ||
        (step !== STEP_VERTEX && step !== STEP_INSTANCE) ||
        stride % 4 !== 0 ||
        stride > MAX_STRIDE ||
        vertexEntry.length === 0 ||
        fragmentEntry.length === 0
      ) {
        refuse("a pipeline's format, stride, topology, blend, step, entry or attributes are out of range");
        return 0;
      }
      const attributes = [];
      for (let k = 0; k < n; k += 3) {
        const vertexFormat = VERTEX_FORMATS.get(words[k]);
        const offset = words[k + 1];
        const location = words[k + 2];
        if (
          vertexFormat === undefined ||
          !within(offset, stride - VERTEX_SIZES.get(words[k])) ||
          !within(location, MAX_ATTRIBUTES - 1)
        ) {
          refuse(`attribute ${k / 3} has a format, offset or location out of range`);
          return 0;
        }
        attributes.push({ format: vertexFormat, offset, shaderLocation: location });
      }
      const pipeline = attempt(() =>
        dev.createRenderPipeline({
          layout: "auto",
          vertex: {
            module,
            entryPoint: vertexEntry,
            buffers:
              stride > 0
                ? [{ arrayStride: stride, stepMode: step === STEP_INSTANCE ? "instance" : "vertex", attributes }]
                : [],
          },
          fragment: {
            module,
            entryPoint: fragmentEntry,
            targets: [blend === 1 ? { format: target, blend: ALPHA_BLEND } : { format: target }],
          },
          primitive: { topology: shape },
        })
      );
      return handleOf(tables.pipelines, pipeline);
    },
    gpuPipelineRelease: (p) => {
      if (p !== 0) tables.pipelines.take(p);
    },
    gpuComputePipelineCreate: (d, s, entry) => {
      const dev = opt(tables.devices, d);
      const module = opt(tables.shaders, s);
      if (dev === null || module === null) {
        return 0;
      }
      if (entry.length === 0) {
        refuse("a compute pipeline's entry point is empty");
        return 0;
      }
      const pipeline = attempt(() =>
        dev.createComputePipeline({ layout: "auto", compute: { module, entryPoint: entry } })
      );
      return handleOf(tables.computePipelines, pipeline);
    },
    gpuComputePipelineRelease: (p) => {
      if (p !== 0) tables.computePipelines.take(p);
    },
    gpuTextureCreate: (d, width, height, format) => {
      const dev = opt(tables.devices, d);
      const named = format === 0x01 ? "r8unorm" : format === 0x16 ? "rgba8unorm" : undefined;
      if (dev === null || width === 0 || height === 0 || named === undefined) {
        return 0;
      }
      const texture = attempt(() =>
        dev.createTexture({
          size: [width, height],
          format: named,
          usage: TEXTURE_BINDING | TEXTURE_COPY_DST,
        })
      );
      return texture === null ? 0 : tables.textures.add({ texture, width, height, texel: TEXELS[named] });
    },
    gpuOffscreenCreate: (d, width, height, format) => {
      const dev = opt(tables.devices, d);
      // Only the two formats a render texture takes: the surface's bgra8unorm
      // is the canvas's, never a texture the module draws into.
      const named = format === 0x16 || format === 0x17 ? FORMATS.get(format) : undefined;
      if (dev === null || width === 0 || height === 0 || named === undefined) {
        return 0;
      }
      const texture = attempt(() =>
        dev.createTexture({
          size: [width, height],
          format: named,
          usage: RENDER_ATTACHMENT | TEXTURE_COPY_SRC | TEXTURE_BINDING,
        })
      );
      return texture === null ? 0 : tables.textures.add({ texture, width, height, texel: 4 });
    },
    gpuTextureWrite: (d, t, view, at, n, start, x, y, width, height, row) => {
      const dev = opt(tables.devices, d);
      const texture = opt(tables.textures, t);
      if (dev === null || texture === null) {
        return 0;
      }
      const pixels = windowOf(view, at, n);
      const used = width * texture.texel;
      // Every one is a 32-bit count, so the products below are exact.
      const inside =
        within(width, texture.width) &&
        within(height, texture.height) &&
        within(x, texture.width - width) &&
        within(y, texture.height - height);
      const fits = pixels !== null && within(start, n) && row * (height - 1) + used <= n - start;
      if (!fits || !inside || used === 0 || height === 0 || row < used) {
        return -1;
      }
      attempt(() =>
        dev.queue.writeTexture(
          { texture: texture.texture, origin: [x, y] },
          pixels,
          { offset: start, bytesPerRow: row, rowsPerImage: height },
          [width, height]
        )
      );
      return 0;
    },
    gpuTextureDestroy: (t) => {
      if (t !== 0) tables.textures.take(t).texture.destroy();
    },
    gpuSamplerCreate: (d, filter) => {
      const dev = opt(tables.devices, d);
      const mode = FILTERS.get(filter);
      if (dev === null || mode === undefined) {
        return 0;
      }
      return handleOf(tables.samplers, attempt(() => dev.createSampler({ magFilter: mode, minFilter: mode })));
    },
    gpuSamplerRelease: (s) => {
      if (s !== 0) tables.samplers.take(s);
    },
    gpuBindGroupCreate: (d, p, index) => {
      const dev = opt(tables.devices, d);
      const pipeline = opt(tables.pipelines, p);
      if (dev === null || pipeline === null || index > 3) {
        return 0;
      }
      return tables.groups.add({ device: dev, pipeline, index, entries: new Map(), made: null });
    },
    gpuComputeBindGroupCreate: (d, p, index) => {
      const dev = opt(tables.devices, d);
      const pipeline = opt(tables.computePipelines, p);
      if (dev === null || pipeline === null || index > 3) {
        return 0;
      }
      return tables.groups.add({ device: dev, pipeline, index, entries: new Map(), made: null });
    },
    gpuBindGroupBuffer: (g, binding, b) => {
      const buf = opt(tables.buffers, b);
      return bind(g, binding, buf === null ? null : { buffer: buf.buffer });
    },
    gpuBindGroupTexture: (g, binding, t) => {
      const texture = opt(tables.textures, t);
      return bind(g, binding, texture === null ? null : attempt(() => texture.texture.createView()));
    },
    gpuBindGroupSampler: (g, binding, s) => bind(g, binding, opt(tables.samplers, s)),
    gpuBindGroupRelease: (g) => {
      if (g !== 0) tables.groups.take(g);
    },
    gpuEncoderCreate: (d) => {
      const dev = opt(tables.devices, d);
      if (dev === null) {
        return 0;
      }
      const made = attempt(() => dev.createCommandEncoder());
      return made === null ? 0 : tables.encoders.add({ encoder: made, device: dev });
    },
    gpuPassBegin: (e, s, o, load, r, g, b, a) => {
      const enc = opt(tables.encoders, e);
      if (enc === null) {
        return 0;
      }
      const surface = opt(tables.surfaces, s);
      const offscreen = surface === null ? opt(tables.textures, o) : null;
      const view =
        surface !== null
          ? attempt(() => surface.context.getCurrentTexture().createView())
          : offscreen !== null
            ? attempt(() => offscreen.texture.createView())
            : null;
      if (view === null) {
        return 0;
      }
      const pass = attempt(() =>
        enc.encoder.beginRenderPass({
          colorAttachments: [
            { view, clearValue: { r, g, b, a }, loadOp: load === 1 ? "load" : "clear", storeOp: "store" },
          ],
        })
      );
      return handleOf(tables.passes, pass);
    },
    gpuPassSetPipeline: (p, q) => {
      const pass = opt(tables.passes, p);
      const pipeline = opt(tables.pipelines, q);
      if (pass !== null && pipeline !== null) pass.setPipeline(pipeline);
    },
    gpuPassSetVertexBuffer: (p, b, size) => {
      const pass = opt(tables.passes, p);
      const buf = opt(tables.buffers, b);
      if (pass === null || buf === null) {
        return;
      }
      if (!within(size, buf.size)) {
        refuse(`a vertex range of ${size} bytes reaches past a buffer of ${buf.size}`);
        return;
      }
      pass.setVertexBuffer(0, buf.buffer, 0, size);
    },
    gpuPassSetIndexBuffer: (p, b, format, size) => {
      const pass = opt(tables.passes, p);
      const buf = opt(tables.buffers, b);
      const indexFormat = INDEX_FORMATS.get(format);
      if (pass === null || buf === null) {
        return;
      }
      if (indexFormat === undefined || !within(size, buf.size)) {
        refuse(`an index range of ${size} bytes reaches past a buffer of ${buf.size}, or its format is unknown`);
        return;
      }
      pass.setIndexBuffer(buf.buffer, indexFormat, 0, size);
    },
    gpuPassSetBindGroup: (p, index, g) => {
      const pass = opt(tables.passes, p);
      const group = opt(tables.groups, g);
      if (pass === null || group === null) {
        return;
      }
      if (index > 3) {
        refuse(`bind group index ${index} is past 3`);
        return;
      }
      const made = bindGroupOf(group);
      if (made !== null) pass.setBindGroup(index, made);
    },
    gpuPassDraw: (p, vertices, instances, firstVertex, firstInstance) => {
      if (!within(firstVertex, U32_MAX) || !within(firstInstance, U32_MAX)) {
        refuse("a draw's first vertex and first instance are u32s");
        return;
      }
      const pass = opt(tables.passes, p);
      if (pass !== null) pass.draw(vertices, instances, firstVertex, firstInstance);
    },
    gpuPassDrawIndexed: (p, indices, instances) => {
      const pass = opt(tables.passes, p);
      if (pass !== null) pass.drawIndexed(indices, instances);
    },
    gpuPassEnd: (p) => {
      if (p !== 0) tables.passes.take(p).end();
    },
    gpuComputePassBegin: (e) => {
      const enc = opt(tables.encoders, e);
      return enc === null ? 0 : handleOf(tables.computePasses, attempt(() => enc.encoder.beginComputePass()));
    },
    gpuComputePassSetPipeline: (p, q) => {
      const pass = opt(tables.computePasses, p);
      const pipeline = opt(tables.computePipelines, q);
      if (pass !== null && pipeline !== null) pass.setPipeline(pipeline);
    },
    gpuComputePassSetBindGroup: (p, index, g) => {
      const pass = opt(tables.computePasses, p);
      const group = opt(tables.groups, g);
      if (pass === null || group === null) {
        return;
      }
      if (index > 3) {
        refuse(`bind group index ${index} is past 3`);
        return;
      }
      const made = bindGroupOf(group);
      if (made !== null) pass.setBindGroup(index, made);
    },
    gpuComputePassDispatch: (p, x, y, z) => {
      if (!within(x, MAX_WORKGROUPS) || !within(y, MAX_WORKGROUPS) || !within(z, MAX_WORKGROUPS)) {
        refuse(`a dispatch of ${x} x ${y} x ${z} workgroups is past ${MAX_WORKGROUPS} on an axis`);
        return;
      }
      const pass = opt(tables.computePasses, p);
      if (pass !== null) pass.dispatchWorkgroups(x, y, z);
    },
    gpuComputePassEnd: (p) => {
      if (p !== 0) tables.computePasses.take(p).end();
    },
    gpuEncoderFinish: (e) => {
      if (e === 0) {
        return;
      }
      const enc = tables.encoders.take(e);
      attempt(() => enc.device.queue.submit([enc.encoder.finish()]));
    },
  };
  return {
    host,
    tables,
    errors,
    pending,
  };
};

/**
 * Requests an adapter and a device from `gpu` (the page's `navigator.gpu` by
 * default), the two WebGPU objects a program cannot wait for. Answers
 * `{ gpu, adapter, device }`, each null where the browser gave none: a
 * program then opens no device and reports it, as natively.
 */
export const openGpuHost = async ({ gpu } = {}) => {
  const nav = globalThis.navigator;
  const found = gpu !== undefined ? gpu : nav === undefined || nav === null ? null : (nav.gpu ?? null);
  if (found === null) {
    return { gpu: null, adapter: null, device: null };
  }
  const adapter = await found.requestAdapter().catch(() => null);
  const device = adapter === null ? null : await adapter.requestDevice().catch(() => null);
  return { gpu: found, adapter, device };
};

/**
 * Opens the GPU, loads the module with its host functions, calls `entry`
 * (a `(): i32` export, `run` by default) and waits for the device to finish
 * what the call submitted. A read the entry started (`Buffer.readInto`)
 * lands only once its map resolves, after the entry returned, so when `after`
 * names a second `(): i32` export, `runGpu` waits for every read and calls
 * it, which takes them (`takeRead`), and answers what it answered as `answered`. `load` is the
 * loader `nish --emit-dts` wrote (`main.mjs`'s `load`), `bytes` the module.
 * Answers what the entry answered, the host (its tables and errors), and the
 * device, which the page owns and destroys with `close()` once it has read
 * the canvas back or no longer needs it. When the load, the entry, the wait
 * or `after` throws, the device is destroyed before the throw reaches the
 * caller.
 */
export const runGpu = async (load, bytes, { canvas = null, entry = "run", after, gpu, onPanic, sites } = {}) => {
  const opened = await openGpuHost({ gpu });
  const made = createGpuHost({ ...opened, canvas });
  const options = { host: made.host };
  if (onPanic !== undefined) options.onPanic = onPanic;
  if (sites !== undefined) options.sites = sites;
  let module;
  let result;
  let answered = null;
  try {
    module = await load(bytes, options);
    result = module[entry]();
    if (opened.device !== null) {
      await opened.device.queue.onSubmittedWorkDone();
    }
    await Promise.all([...made.pending]);
    if (after !== undefined) {
      answered = module[after]();
    }
  } catch (error) {
    // No caller holds the device yet, so a throw here would leak it.
    if (opened.device !== null) opened.device.destroy();
    throw error;
  }
  return {
    result,
    answered,
    module,
    host: made,
    device: opened.device,
    close() {
      if (opened.device !== null) opened.device.destroy();
    },
  };
};
