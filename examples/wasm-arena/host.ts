// The host module of examples/wasm-arena: the function client.ts imports and
// the page supplies. The build reads only the exported signature; the body is
// the page's own TypeScript (docs/guide/using-nish/interop.md). The import
// is an `export function` declaration, not an arrow, because `--host` reads an
// import's signature only from one (docs/wp50-wasm-host.md §3): biome.json
// exempts this file from the no-function-declaration rule for that reason.

/** What the page renders with, set by page.ts before `init` runs. */
export interface Gpu {
  /** Compiles a WGSL module. */
  shader(src: string): void
}

const none: Gpu = {
  shader: () => undefined,
}

/** The renderer the call below goes to; page.ts sets it, a test leaves the stub. */
export const gpu: { current: Gpu } = { current: none }

/**
 * Hands the page the WGSL text the client generated at start-up.
 *
 * @param src - the shader module's source
 */
export function gpuCreateShader(src: string): void {
  gpu.current.shader(src)
}
