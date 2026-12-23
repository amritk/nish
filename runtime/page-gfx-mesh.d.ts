/**
 * The mesh half of `nish/page/gfx`'s passes: the vertex, index and instance
 * buffers, the vertex layouts and the checks of a mesh draw.
 * `createGfxPasses` imports it once a game imports `nish/gfx/mesh`; a page
 * never calls it itself.
 */

/** What `createGfxMeshes` takes. */
export interface GfxMeshesOptions {
  /** The `GPUDevice` to draw with. */
  readonly device: unknown;
  /** The module's memory. */
  readonly memory: WebAssembly.Memory;
  /** The module's storage layout by name, as its loader returns it. */
  readonly layout: Record<string, unknown>;
  /** Reads the module's storage views, after `setup` declared the meshes. */
  readonly storage: () => Record<string, ArrayLike<number>>;
}

/** What `createRenderPipeline` takes from a `GfxShaderDesc`. */
export interface GfxMeshShader {
  /** The vertex entry point. */
  readonly vertex: string;
  /** The fragment entry point, or null for a shader that draws depth only. */
  readonly fragment: string | null;
  /** The `GPUCullMode`. */
  readonly cullMode: string;
  /** The `GPUVertexBufferLayout`s: the mesh's vertices, then the instances. */
  readonly buffers: readonly unknown[];
  /** The bytes a vertex and an instance take; 0 for a layout the shader has not. */
  readonly strides: readonly number[];
}

/** What draws a frame's meshes. */
export interface GfxMeshes {
  /**
   * Reads a shader's row, checking every offset and count in it.
   *
   * @param storage - the storage views
   * @param id - the shader
   * @returns its entry points, vertex buffers and cull mode
   * @throws an `Error` saying what is out of bounds
   */
  shader(storage: Record<string, ArrayLike<number>>, id: number): GfxMeshShader;
  /**
   * Whether a shader takes a mesh's vertices, by the stride its pipeline was
   * built with. A plain draw of one is refused.
   *
   * @param id - the shader
   * @returns true when only a mesh draw may name the shader
   */
  strided(id: number): boolean;
  /**
   * Whether a mesh draw can be made: a mesh the page uploaded, whose every
   * index is a vertex at the shader's stride, and instances inside what the
   * frame uploads.
   *
   * @param commands - `GFX_PASS_COMMANDS`
   * @param at - the draw's first float in it
   * @param state - `GFX_PASS_STATE`
   * @returns true when the draw can be made
   */
  drawable(commands: ArrayLike<number>, at: number, state: ArrayLike<number>): boolean;
  /**
   * Writes the frame's uniform block and the instance floats its draws use,
   * one queue write each.
   *
   * @param state - `GFX_PASS_STATE`
   * @param frame - the `GPUBuffer` of binding 7
   */
  write(state: ArrayLike<number>, frame: unknown): void;
  /** Starts a pass, which has no mesh's buffers set. */
  begin(): void;
  /**
   * Makes a draw `drawable` answered true for.
   *
   * @param pass - the `GPURenderPassEncoder`, with the draw's pipeline and group set
   * @param commands - `GFX_PASS_COMMANDS`
   * @param at - the draw's first float in it
   */
  draw(pass: unknown, commands: ArrayLike<number>, at: number): void;
  /** Destroys the buffers it made. */
  destroy(): void;
}

/**
 * Uploads the meshes a game's `setup` declared to `device`.
 *
 * @param options - the device, memory, layout and storage views
 * @returns the mesh half
 */
export declare function createGfxMeshes(options: GfxMeshesOptions): GfxMeshes;
