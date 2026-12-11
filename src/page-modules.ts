/**
 * The page's own modules (WP101 S1b): host modules the standard library
 * imports and the runtime's page supplies, so no `--host` names them and no
 * file holds them. `nish/gfx/page` is the gfx page's: `std/gfx/framebuffer.ts`
 * lends it the caller's pixels for the frame, and `runtime/page-gfx.mjs`
 * writes the texture straight from memory at that window.
 */

/** The wasm import module a `--host` file's functions come from: the page's `imports.host`. */
export const HOST_IMPORT_MODULE: string = "host"

/**
 * The specifier `std/` writes for the gfx page's module. It names no file, so
 * tsc finds nothing there and `std/gfx/framebuffer.ts` marks the import: the
 * page's JavaScript module `nish/page/gfx` is a different thing to tsc.
 */
export const PAGE_GFX_SPECIFIER: string = "nish/gfx/page"

/** The wasm import module its functions come from: `runtime/page-gfx.mjs`, `nish/page/gfx`, supplies it. */
export const PAGE_GFX_IMPORT_MODULE: string = "nish/page/gfx"

/**
 * The module's text, read as a `--host` file is (`hostModuleText`): each
 * function a wasm import from module `nish/page/gfx` by its own name. The
 * window is the caller's pixels, `0xRRGGBB` per element, `width` by `height`
 * of them from `at`, which the module holds to the array's length before the
 * call (`emitHostWindow`), so the page reads only the caller's elements. It
 * answers 1 when it took the frame and 0 when the caller keeps its own path.
 * A build no page instantiates defines it as a weak 0 (`pageDefaultFor`), and
 * `runtime/gfx/nish-gfx.c`'s definition replaces that one natively.
 */
export const PAGE_GFX_TEXT: string =
  "export function nishPageGfxPresent(pixels: i32[], at: u32, n: u32, width: i32, height: i32): i32 { return 0 }\n"

/** What a program outside `std/` is told when it imports the page's module (NL3064). */
export const PAGE_MODULE_REFUSAL: string =
  "`nish/gfx/page` is the gfx page's own module, which only the standard library imports: a program presents its pixels through `nish/gfx`"
