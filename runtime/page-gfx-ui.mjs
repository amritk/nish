// nish/ui/app's page half: draws the quads that std/ui/paint-gpu.ts leaves in
// module storage. std/gpu/ui-pass.ts does the same for a native program, and a
// change to the order or to a check there is made here too. nish/page/gfx
// imports this file for a module whose layout has UI_GPU and whose frames it
// may draw, and no other game requests it. Plain ECMAScript importing nothing.

// std/ui/ui-shader.ts's UI_GPU.
const READY = 0;
const SHOW = 1;
const BACKDROP = 4;
const QUAD_COUNT = 5;
const CLIP_COUNT = 6;
const BATCH_COUNT = 7;
const UPLOAD_COUNT = 8;
const EDITION = 9;
const SHADER = 10;
// Its sizes: the floats of a quad and of a clip.
const QUAD = 32;
const CLIP = 12;
/** The formats that blend as the CPU painter does: an sRGB one mixes light, not numbers. */
const FORMATS = ["bgra8unorm", "rgba8unorm"];

const within = (value, most) => (value < 0 || value > most ? 0 : value);

/**
 * Takes the shader that the painter wrote as the game started, and says in
 * `UI_GPU` that it may leave quads from now on. For a canvas in another
 * format, or a game that wrote no shader, it says nothing, and the game's CPU
 * painter goes on drawing.
 *
 * `draw(encoder, view, s)` draws the frame the painter left, over the whole of
 * `view`, and answers whether there was one. Where there was none it writes
 * the textures that wait, because a large picture takes several frames.
 *
 * @param storage - the module's storage, as its glue's `views().storage` gives it.
 */
export const createGfxUi = ({ device, format, storage }) => {
  const used = storage.UI_GPU[SHADER];
  if (!FORMATS.includes(format) || used <= 0 || used > storage.UI_GPU_BYTES.length) {
    return { draw: () => false, destroy() {} };
  }
  // The most of each thing is what its table holds. The clips follow 4 floats of the frame's own.
  const QUADS = storage.UI_GPU_QUADS.length / QUAD;
  const CLIPS = (storage.UI_GPU_CLIPS.length - 4) / CLIP;
  const BATCHES = storage.UI_GPU_BATCHES.length / 3;
  const UPLOADS = storage.UI_GPU_UPLOADS.length / 6;
  const TEXTURES = storage.UI_GPU_TEXTURES.length / 3;
  // A copy: TextDecoder refuses memory that threads share.
  const code = new TextDecoder().decode(storage.UI_GPU_BYTES.slice(0, used));
  const module = device.createShaderModule({ code });
  const over = (srcFactor) => ({ srcFactor, dstFactor: "one-minus-src-alpha", operation: "add" });
  const pipeline = device.createRenderPipeline({
    layout: "auto",
    vertex: {
      module,
      entryPoint: "vs",
      buffers: [
        {
          arrayStride: QUAD * 4,
          stepMode: "instance",
          attributes: Array.from({ length: QUAD / 4 }, (_, i) => ({
            shaderLocation: i,
            offset: i * 16,
            format: "float32x4",
          })),
        },
      ],
    },
    fragment: {
      module,
      entryPoint: "fs",
      targets: [{ format, blend: { color: over("src-alpha"), alpha: over("one") } }],
    },
    primitive: { topology: "triangle-list" },
  });
  const usage = globalThis.GPUBufferUsage ?? { COPY_DST: 0x8, VERTEX: 0x20, UNIFORM: 0x40 };
  const tex = globalThis.GPUTextureUsage ?? { COPY_DST: 0x2, TEXTURE_BINDING: 0x4 };
  const quads = device.createBuffer({ size: QUADS * QUAD * 4, usage: usage.VERTEX | usage.COPY_DST });
  const frame = device.createBuffer({ size: (CLIPS * CLIP + 4) * 4, usage: usage.UNIFORM | usage.COPY_DST });
  // The first holds the glyphs, at a byte a pixel, and the others pictures.
  const texture = (slot, width, height) =>
    device.createTexture({
      size: [width, height],
      format: slot === 0 ? "r8unorm" : "rgba8unorm",
      usage: tex.TEXTURE_BINDING | tex.COPY_DST,
    });
  const textures = [texture(0, 1, 1), texture(1, 1, 1)];
  // For each texture the generation that the device holds.
  const made = new Array(TEXTURES).fill(0);
  let edition = 0;
  let held = 0;
  // The bind group, and the picture texture it was made with.
  let group = null;
  let bound = 0;

  const bind = (picture) => {
    if (bound !== picture) {
      group = device.createBindGroup({
        layout: pipeline.getBindGroupLayout(0),
        entries: [
          { binding: 0, resource: { buffer: frame } },
          { binding: 1, resource: textures[0].createView() },
          { binding: 2, resource: textures[picture].createView() },
        ],
      });
      bound = picture;
    }
    return group;
  };

  // Writes one waiting part, unless it is outside its texture or the bytes.
  const writePart = (bytes, [slot, x, y, width, height, at]) => {
    const t = slot >= 0 && slot < TEXTURES ? textures[slot] : undefined;
    const row = width * (slot === 0 ? 1 : 4);
    if (
      t === undefined ||
      Math.min(x, y, width - 1, height - 1, at) < 0 ||
      x + width > t.width ||
      y + height > t.height ||
      at + row * height > bytes.length
    ) {
      return;
    }
    device.queue.writeTexture(
      { texture: t, origin: [x, y] },
      bytes,
      { offset: at, bytesPerRow: row, rowsPerImage: height },
      [width, height],
    );
  };

  // Makes the textures that are to be made again, then writes the parts that wait.
  const write = (s) => {
    const most = device.limits.maxTextureDimension2D;
    for (let i = 0; i < TEXTURES; i++) {
      // Read by index, because this runs each frame and a texture is seldom made again.
      const generation = s.UI_GPU_TEXTURES[i * 3 + 2];
      if (generation === 0 || generation === made[i]) {
        continue;
      }
      const [width, height] = s.UI_GPU_TEXTURES.subarray(i * 3, i * 3 + 2);
      if (Math.min(width, height) > 0 && Math.max(width, height) <= most) {
        textures[i]?.destroy();
        textures[i] = texture(i, width, height);
        made[i] = generation;
        bound = 0;
      }
    }
    const count = within(s.UI_GPU[UPLOAD_COUNT], UPLOADS);
    for (let i = 0; i < count; i++) {
      writePart(s.UI_GPU_BYTES, s.UI_GPU_UPLOADS.subarray(i * 6, i * 6 + 6));
    }
    s.UI_GPU[UPLOAD_COUNT] = 0;
  };

  const draw = (encoder, view, s) => {
    const head = s.UI_GPU;
    if (head[SHOW] !== 1) {
      if (head[UPLOAD_COUNT] !== 0) {
        write(s);
      }
      return false;
    }
    write(s);
    head[SHOW] = 0;
    if (edition !== head[EDITION]) {
      held = within(head[QUAD_COUNT], QUADS);
      const clips = head[CLIP_COUNT];
      device.queue.writeBuffer(quads, 0, s.UI_GPU_QUADS, 0, held * QUAD);
      device.queue.writeBuffer(frame, 0, s.UI_GPU_CLIPS, 0, clips > 0 && clips <= CLIPS ? clips * CLIP + 4 : 4);
      edition = head[EDITION];
    }
    const backdrop = head[BACKDROP];
    const level = (shift) => ((backdrop >> shift) & 255) / 255;
    const pass = encoder.beginRenderPass({
      colorAttachments: [
        { view, clearValue: [level(16), level(8), level(0), 1], loadOp: "clear", storeOp: "store" },
      ],
    });
    pass.setPipeline(pipeline);
    pass.setVertexBuffer(0, quads);
    const count = within(head[BATCH_COUNT], BATCHES);
    for (let i = 0; i < count; i++) {
      const [first, many, picture] = s.UI_GPU_BATCHES.subarray(i * 3, i * 3 + 3);
      if (first >= 0 && many > 0 && first + many <= held && picture > 0 && textures[picture] !== undefined) {
        pass.setBindGroup(0, bind(picture));
        pass.draw(6, many, 0, first);
      }
    }
    pass.end();
    return true;
  };

  const destroy = () => {
    quads.destroy();
    frame.destroy();
    for (const t of textures) {
      t?.destroy();
    }
  };

  storage.UI_GPU[SHADER] = 0;
  storage.UI_GPU[READY] = 1;
  return { draw, destroy };
};
