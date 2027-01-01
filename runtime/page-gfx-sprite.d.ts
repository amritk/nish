/**
 * The sprite half of `nish/page/gfx`'s renderer: the shader, the pipelines,
 * the texture atlas and the instance buffer. `createGfxRenderer` imports it
 * once a game makes a `SpriteBatch`; a page never calls it itself.
 */

/** What `createGfxSprites` takes. */
export interface GfxSpritesOptions {
  /** The `GPUDevice` to draw with. */
  readonly device: unknown;
  /** The module's memory. */
  readonly memory: WebAssembly.Memory;
  /** The module's storage layout by name, as its loader returns it. */
  readonly layout: Record<string, unknown>;
  /** The frames in flight: the instance buffer holds this many frames, 1 to 3. */
  readonly framesInFlight: number;
  /** The window's texture format. */
  readonly format: string;
  /** The scene's texture format: `format` for a game that draws no pass. */
  readonly sceneFormat: string;
  /** The `GPUBuffer` of the camera the window's sprites are seen through. */
  readonly windowCamera: unknown;
  /** The `GPUBuffer` of the camera the scene's sprites are seen through. */
  readonly sceneCamera: unknown;
}

/** What draws a frame's sprites. */
export interface GfxSprites {
  /**
   * Uploads the textures changed since the last call and the frame's instances.
   *
   * @param storage - the storage views after `draw`
   * @param part - which of the frames in flight this frame writes
   * @param instances - the frame's instance count
   */
  upload(storage: Record<string, ArrayLike<number>>, part: number, instances: number): void;
  /**
   * Draws `runs` into `pass`.
   *
   * @param pass - the `GPURenderPassEncoder`
   * @param runs - the draws, a texture and a range of instances each
   * @param scene - true for the scene's format and camera, false for the window's
   */
  draw(pass: unknown, runs: readonly unknown[], scene: boolean): void;
  /** Destroys the buffers and textures it made. */
  destroy(): void;
}

/**
 * Makes what draws a game's sprites on `device`.
 *
 * @param options - the device, memory, layout, frames in flight, formats and cameras
 * @returns the sprite half
 */
export declare function createGfxSprites(options: GfxSpritesOptions): GfxSprites;
