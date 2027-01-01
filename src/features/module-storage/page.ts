/**
 * The page's own modules (WP101 S1b): host modules the standard library
 * imports and the runtime's page supplies, so no `--host` names them and no
 * file holds them. `nish/gfx/page` is the gfx page's: `std/gfx/framebuffer.ts`
 * lends it the caller's pixels for the frame, and `runtime/page-gfx.mjs`
 * writes the texture straight from memory at that window. `std/gfx/image.ts`
 * makes its images and lends their pixels through it (WP113 S1), and
 * `runtime/page-gfx-image.mjs` answers those two. `std/gfx/mesh.ts` sends its
 * meshes the same way (WP114 S1), and `runtime/page-gfx-mesh.mjs` keeps them.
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
 *
 * `nishPageGfxImageNew` makes image number `image` and answers 1, or 0 when it
 * has no device to make it on; `flags` is 0 today. `nishPageGfxImageWrite`
 * takes the window's bytes as a rectangle of one of its layers, rows from the
 * top, and answers 1 when it wrote them.
 *
 * `nishPageGfxMeshNew` declares a mesh of `floats` floats and `indices`
 * indices and answers its number plus 1, so the weak 0 is a refusal; `flags`
 * is 1 for a mesh whose floats change and 0 for another.
 * `nishPageGfxMeshVertices` and `nishPageGfxMeshIndices` take the next window
 * of its floats and of its indices, `to` being how many it has already, and
 * answer 1 when they wrote it. A mesh that changes takes any window of its
 * floats in any frame. An index outside 0 to 65,535 refuses its window.
 */
export const PAGE_GFX_TEXT: string =
  "export function nishPageGfxPresent(pixels: i32[], at: u32, n: u32, width: i32, height: i32): i32 { return 0 }\n" +
  "export function nishPageGfxImageNew(image: i32, width: i32, height: i32, layers: i32, format: i32, flags: i32): i32 { return 0 }\n" +
  "export function nishPageGfxImageWrite(pixels: u8[], at: u32, n: u32, image: i32, layer: i32, x: i32, y: i32, width: i32, height: i32): i32 { return 0 }\n" +
  "export function nishPageGfxMeshNew(floats: u32, indices: u32, flags: u32): i32 { return 0 }\n" +
  "export function nishPageGfxMeshVertices(mesh: i32, to: u32, data: f32[], at: u32, n: u32): i32 { return 0 }\n" +
  "export function nishPageGfxMeshIndices(mesh: i32, to: u32, data: i32[], at: u32, n: u32): i32 { return 0 }\n"

/** What a program outside `std/` is told when it imports the page's module (NL3064). */
export const PAGE_MODULE_REFUSAL: string =
  "`nish/gfx/page` is the gfx page's own module, which only the standard library imports: a program presents its pixels through `nish/gfx`"
