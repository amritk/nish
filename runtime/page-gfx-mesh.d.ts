/**
 * The mesh half of `nish/page/gfx`'s passes: the module's mesh calls, the
 * vertex, index and instance buffers, the vertex layouts and the checks of a mesh draw.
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
   * `nishPageGfxMeshNew`: declares a mesh and finds its place in the buffers.
   *
   * @param floats - the floats of its vertices
   * @param count - its indices
   * @param flags - 1 for a mesh whose vertices change, or 0
   * @returns the mesh's id plus 1, or 0 for one past a limit
   */
  make(floats: number, count: number, flags: number): number;
  /**
   * `nishPageGfxMeshVertices`: sends the next `n` floats of a mesh, or
   * any `n` of one whose vertices change.
   *
   * @param id - the mesh
   * @param to - the first of them, which is how many a mesh that does not
   *   change already has
   * @param ptr - the array's first byte in memory
   * @param at - the window's first element
   * @param n - the window's elements, at most 65,536
   * @returns 1 when sent, or 0 for a window outside the mesh or memory
   */
  vertices(id: number, to: number, ptr: number, at: number, n: number): number;
  /**
   * `nishPageGfxMeshIndices`: sends the next `n` indices of a mesh, which are
   * an even number but for its last.
   *
   * @param id - the mesh
   * @param to - how many it already has
   * @param ptr - the array's first byte in memory
   * @param at - the window's first element
   * @param n - the window's elements, at most 65,536
   * @returns 1 when sent, or 0 for a window outside the mesh or memory, or an
   *   index that is not from 0 to 65,535
   */
  indices(id: number, to: number, ptr: number, at: number, n: number): number;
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
   * Whether a mesh draw can be made: a mesh that has all it declared, whose
   * every index is a vertex at the shader's stride, and instances inside what the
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
 * Makes the mesh half on `device`, before the game's `setup` declares a mesh.
 *
 * @param options - the device, memory and layout
 * @returns the mesh half
 */
export declare function createGfxMeshes(options: GfxMeshesOptions): GfxMeshes;
