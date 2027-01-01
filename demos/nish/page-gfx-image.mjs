// nish/gfx/image's page half: the textures its images are, the two calls the
// module makes to create and write them, and the passes that make their
// smaller levels. page-gfx.mjs imports this file,
// before the game's `setup`, for a game that imports nish/gfx/image, so a page
// that makes no image never requests it. Plain ECMAScript importing nothing.
//
// The module's own numbers are not trusted: every size, id and range is
// checked again here, against what this file made and memory's end.

// std/gfx/image.ts's limits.
const MAX_IMAGES = 64;
const MAX_SIDE = 8192;
const MAX_LAYERS = 256;
const MAX_BYTES = 536870912;
/** The flag std/gfx/image.ts sets for an image with every smaller level. */
const IMAGE_LEVELS = 1;
/** Each GFX_FORMAT_* an image has: WebGPU's name for it and a pixel's bytes. */
const FORMATS = {
  0x01: { name: "r8unorm", bytes: 1 },
  0x16: { name: "rgba8unorm", bytes: 4 },
  0x17: { name: "rgba8unorm-srgb", bytes: 4 },
};

/**
 * Draws a level from the one above it, runtime/gfx/nish-gfx.c's
 * `image_shrink_wgsl`: one linear sample a pixel, which on an even side falls
 * between two pixels of the level above.
 */
const SHRINK_WGSL = `@group(0) @binding(0) var above: texture_2d<f32>;
@group(0) @binding(1) var smoothed: sampler;
@vertex fn cover(@builtin(vertex_index) i: u32) -> @builtin(position) vec4f {
  return vec4f(f32(i & 1u) * 4.0 - 1.0, f32(i & 2u) * 2.0 - 1.0, 0.0, 1.0);
}
@fragment fn shrink(@builtin(position) at: vec4f) -> @location(0) vec4f {
  let size = max(textureDimensions(above) / 2u, vec2u(1u));
  return textureSampleLevel(above, smoothed, at.xy / vec2f(size), 0.0);
}
`;

/** Whether `n` is a whole number from `low` to `high`. */
const within = (n, low, high) => Number.isInteger(n) && n >= low && n <= high;

/**
 * The images of one game, on `device`, their pixels read from `memory`.
 *
 * `make` and `write` are `nishPageGfxImageNew` and `nishPageGfxImageWrite`:
 * each answers 1 when it did what was asked, and 0, having done nothing, when
 * it refused.
 */
export const createGfxImages = ({ device, memory, pictures = false }) => {
  const tex = globalThis.GPUTextureUsage ?? { TEXTURE_BINDING: 4, COPY_DST: 2, RENDER_ATTACHMENT: 16 };
  const images = [];
  let held = 0;
  // The layers written since their levels were last made, each its image
  // times MAX_LAYERS plus its layer.
  const stale = new Set();
  // What draws a level, by format, each made with the first image it is for.
  const shrinkers = {};
  let smoothed = null;
  const shrinker = (format) => {
    smoothed ??= device.createSampler({ magFilter: "linear", minFilter: "linear" });
    if (shrinkers[format] === undefined) {
      const module = device.createShaderModule({ code: SHRINK_WGSL });
      shrinkers[format] = device.createRenderPipeline({
        layout: "auto",
        vertex: { module },
        fragment: { module, targets: [{ format }] },
      });
    }
    return shrinkers[format];
  };
  return {
    /** Makes image `image`, the next in order, its pixels 0. */
    make(image, width, height, layers, format, flags) {
      const kind = FORMATS[format];
      if (
        image !== images.length ||
        image >= MAX_IMAGES ||
        !within(width, 1, MAX_SIDE) ||
        !within(height, 1, MAX_SIDE) ||
        !within(layers, 1, MAX_LAYERS) ||
        kind === undefined ||
        (flags !== 0 && flags !== IMAGE_LEVELS)
      ) {
        return 0;
      }
      const levels = flags === IMAGE_LEVELS ? 32 - Math.clz32(Math.max(width, height)) : 1;
      let texels = 0;
      for (let k = 0; k < levels; k++) {
        texels += Math.max(1, width >> k) * Math.max(1, height >> k);
      }
      const bytes = texels * layers * kind.bytes;
      if (held + bytes > MAX_BYTES) {
        return 0;
      }
      const texture = device.createTexture({
        size: [width, height, layers],
        format: kind.name,
        mipLevelCount: levels,
        usage:
          tex.TEXTURE_BINDING |
          tex.COPY_DST |
          (levels > 1 ? tex.RENDER_ATTACHMENT : 0) |
          (pictures ? tex.RENDER_ATTACHMENT : 0),
      });
      held += bytes;
      images.push({
        texture,
        view: texture.createView({ dimension: "2d-array" }),
        width,
        height,
        layers,
        bytes: kind.bytes,
        levels,
        shrink: levels > 1 ? shrinker(kind.name) : null,
      });
      return 1;
    },
    /**
     * Writes one rectangle of one layer straight from memory: the bytes at
     * element `at` of the u8 array at `ptr`, which holds `n`.
     */
    write(ptr, at, n, image, layer, x, y, width, height) {
      const made = images[image];
      if (
        made === undefined ||
        !within(layer, 0, made.layers - 1) ||
        !within(x, 0, made.width - 1) ||
        !within(y, 0, made.height - 1) ||
        !within(width, 1, made.width - x) ||
        !within(height, 1, made.height - y)
      ) {
        return 0;
      }
      const bytesPerRow = width * made.bytes;
      const bytes = bytesPerRow * height;
      const offset = (ptr >>> 0) + (at >>> 0);
      if (bytes !== n >>> 0 || offset + bytes > memory.buffer.byteLength) {
        return 0;
      }
      device.queue.writeTexture(
        { texture: made.texture, origin: [x, y, layer] },
        memory.buffer,
        { offset, bytesPerRow, rowsPerImage: height },
        [width, height, 1],
      );
      if (made.levels > 1) {
        stale.add(image * MAX_LAYERS + layer);
      }
      return 1;
    },
    /** Whether image `image` is `width` by `height`. */
    fits: (image, width, height) => images[image]?.width === width && images[image].height === height,
    /** Writes a decoded picture over one layer of an RGBA image of its size, its bytes as they are. */
    picture(image, layer, bitmap) {
      const made = images[image];
      if (
        !pictures ||
        made?.bytes !== 4 ||
        bitmap.width !== made.width ||
        bitmap.height !== made.height ||
        !within(layer, 0, made.layers - 1)
      ) {
        return 0;
      }
      device.queue.copyExternalImageToTexture(
        { source: bitmap },
        { texture: made.texture, origin: [0, 0, layer], premultipliedAlpha: false },
        [made.width, made.height],
      );
      if (made.levels !== 1) {
        stale.add(layer + image * MAX_LAYERS);
      }
      return 1;
    },
    /**
     * Makes the smaller levels of every layer written since the last call:
     * once a frame, before the frame is submitted, so any number of writes to
     * a layer makes its levels once. A browser drops every pass of an encoder
     * that uses a texture it had no memory for, so each layer has an encoder
     * of its own and only that image goes without.
     */
    levels() {
      if (stale.size === 0) {
        return;
      }
      for (const key of stale) {
        const { texture, levels, shrink } = images[Math.floor(key / MAX_LAYERS)];
        const level = (baseMipLevel) =>
          texture.createView({ dimension: "2d", baseMipLevel, mipLevelCount: 1, baseArrayLayer: key % MAX_LAYERS, arrayLayerCount: 1 });
        const layout = shrink.getBindGroupLayout(0);
        const encoder = device.createCommandEncoder();
        let above = level(0);
        for (let k = 1; k < levels; k++) {
          const below = level(k);
          const pass = encoder.beginRenderPass({
            colorAttachments: [{ view: below, loadOp: "clear", storeOp: "store" }],
          });
          pass.setPipeline(shrink);
          pass.setBindGroup(
            0,
            device.createBindGroup({
              layout,
              entries: [
                { binding: 0, resource: above },
                { binding: 1, resource: smoothed },
              ],
            }),
          );
          pass.draw(3);
          pass.end();
          above = below;
        }
        device.queue.submit([encoder.finish()]);
      }
      stale.clear();
    },
    /** Whether image `image` was made. */
    made: (image) => images[image] !== undefined,
    /** The view a draw samples image `image` through, every layer of it. */
    view: (image) => images[image].view,
    destroy() {
      for (const { texture } of images) {
        texture.destroy();
      }
      images.length = 0;
      stale.clear();
      held = 0;
    },
  };
};
