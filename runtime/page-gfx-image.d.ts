/**
 * The image half of `nish/page/gfx`'s passes: the textures `nish/gfx/image`
 * makes and the bytes written to them. `createGfxPasses` imports it once a
 * game imports `nish/gfx/image`; a page never calls it itself.
 */

/** What `createGfxImages` takes. */
export interface GfxImagesOptions {
  /** The `GPUDevice` to make the textures on. */
  readonly device: unknown;
  /** The module's memory, which the pixels are read from. */
  readonly memory: WebAssembly.Memory;
}

/** The images one game made. */
export interface GfxImages {
  /**
   * Makes the next image, its pixels 0: the module's `nishPageGfxImageNew`.
   *
   * @param image - the id it will have, the count made so far
   * @param width - its width in pixels
   * @param height - its height in pixels
   * @param layers - its layers
   * @param format - a `GFX_FORMAT_*` value
   * @param flags - 1 for every smaller level down to 1 by 1, or 0 for the full size alone
   * @returns 1, or 0 when it made nothing
   */
  make(image: number, width: number, height: number, layers: number, format: number, flags: number): number;
  /**
   * Writes one rectangle of one layer: the module's `nishPageGfxImageWrite`.
   *
   * @param ptr - where the array's bytes start in memory
   * @param at - the first byte to read
   * @param n - how many bytes there are, exactly what the rectangle takes
   * @param image - the image
   * @param layer - its layer
   * @param x - the rectangle's left edge
   * @param y - its top edge
   * @param width - its width
   * @param height - its height
   * @returns 1, or 0 when it wrote nothing
   */
  write(
    ptr: number,
    at: number,
    n: number,
    image: number,
    layer: number,
    x: number,
    y: number,
    width: number,
    height: number,
  ): number;
  /**
   * Makes the smaller levels of every layer written since the last call, and
   * does nothing when none was.
   *
   * @param encoder - the frame's `GPUCommandEncoder`, before its first pass
   */
  levels(encoder: unknown): void;
  /**
   * Whether an image was made.
   *
   * @param image - the image
   * @returns true when a draw may bind it
   */
  made(image: number): boolean;
  /**
   * The `GPUTextureView` of every layer of an image that was made.
   *
   * @param image - the image
   * @returns the view a draw samples
   */
  view(image: number): unknown;
  /** Destroys the textures. */
  destroy(): void;
}

/**
 * Starts with no images, on one device and one module's memory.
 *
 * @param options - the device and the memory
 * @returns what makes, writes and lends the images
 */
export declare function createGfxImages(options: GfxImagesOptions): GfxImages;
