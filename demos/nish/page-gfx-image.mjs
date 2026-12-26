// nish/gfx/image's page half: the textures its images are, and the two calls
// the module makes to create and write them. page-gfx.mjs imports this file,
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
/** Each GFX_FORMAT_* an image has: WebGPU's name for it and a pixel's bytes. */
const FORMATS = {
  0x01: { name: "r8unorm", bytes: 1 },
  0x16: { name: "rgba8unorm", bytes: 4 },
  0x17: { name: "rgba8unorm-srgb", bytes: 4 },
};

/** Whether `n` is a whole number from `low` to `high`. */
const within = (n, low, high) => Number.isInteger(n) && n >= low && n <= high;

/**
 * The images of one game, on `device`, their pixels read from `memory`.
 *
 * `make` and `write` are `nishPageGfxImageNew` and `nishPageGfxImageWrite`:
 * each answers 1 when it did what was asked, and 0, having done nothing, when
 * it refused.
 */
export const createGfxImages = ({ device, memory }) => {
  const tex = globalThis.GPUTextureUsage ?? { TEXTURE_BINDING: 4, COPY_DST: 2 };
  const images = [];
  let held = 0;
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
        flags !== 0
      ) {
        return 0;
      }
      const bytes = width * height * layers * kind.bytes;
      if (held + bytes > MAX_BYTES) {
        return 0;
      }
      const texture = device.createTexture({
        size: [width, height, layers],
        format: kind.name,
        usage: tex.TEXTURE_BINDING | tex.COPY_DST,
      });
      held += bytes;
      images.push({ texture, view: texture.createView({ dimension: "2d-array" }), width, height, layers, bytes: kind.bytes });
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
      return 1;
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
      held = 0;
    },
  };
};
