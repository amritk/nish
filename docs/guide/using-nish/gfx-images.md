# Images on shapes

`nish/gfx/image` puts pixels your program holds on the GPU, for your own
shaders to sample: a brick wall, a mask, a page of letters. Any draw of
[`nish/gfx/pass`](gfx-games.md#your-own-shaders) or
[`nish/gfx/mesh`](gfx-games.md#meshes) can sample up to four images at once.
The same source runs in a window and in a browser page.

| You need | Reach for |
| --- | --- |
| an image, or a stack of them | [`GfxImageDesc`, `gfxImage`](#make-an-image) |
| pixels in it | [`gfxImageWrite`, `gfxImageWriteRect`](#write-its-pixels) |
| a draw that samples it | [`gfxBindImage`](#sample-it-in-a-shader) |

Sprites do not need this module: they have
[textures of their own](gfx-games.md#textures). Every function is listed, with
its parameters, in the
[`nish/gfx/image` reference](../../reference/gfx/image.md).

This program tiles a square with two small pictures side by side. It paints
them in code, makes one image that holds both, and samples each through its
layer:

<!-- nish:ok -->
```ts
import { App, runApp } from "nish/gfx"
import { GfxImageDesc, gfxBindImage, gfxImage, gfxImageWrite } from "nish/gfx/image"
import { GFX_FORMAT_RGBA8, GFX_FORMAT_SCENE, GFX_LOAD_CLEAR, GFX_TARGET_SCENE, gfxDraw, gfxPass, gfxShader } from "nish/gfx/pass"

const TILES: string = `
@group(0) @binding(10) var tiles: texture_2d_array<f32>;
@group(0) @binding(14) var repeating: sampler;
struct Out { @builtin(position) at: vec4<f32>, @location(0) uv: vec2<f32> };
@vertex fn vs(@builtin(vertex_index) i: u32) -> Out {
  let p = vec2<f32>(f32((i << 1u) & 2u), f32(i & 2u));
  return Out(vec4<f32>(p.x * 2.0 - 1.0, 1.0 - p.y * 2.0, 0.0, 1.0), p * 6.0);
}
@fragment fn fs(in: Out) -> @location(0) vec4<f32> {
  let layer = select(0, 1, in.uv.x > 3.0);
  return textureSample(tiles, repeating, in.uv, layer);
}
`
const SIDE: i32 = 16
const IDS = new Int32Array(2)
const BLACK: f64 = 0.0
const OPAQUE: f64 = 1.0

// A tile with a dark line along its top and left edges, 4 bytes a pixel.
const tile = (red: u8, green: u8, blue: u8): u8[] => {
  const pixels: u8[] = []
  for (let y: i32 = 0; y < SIDE; y++) {
    for (let x: i32 = 0; x < SIDE; x++) {
      const line: boolean = x === 0 || y === 0
      pixels.push(line ? 40 : red)
      pixels.push(line ? 40 : green)
      pixels.push(line ? 40 : blue)
      pixels.push(255)
    }
  }
  return pixels
}

const setup = (): void => {
  IDS[0] = gfxShader(TILES, GFX_FORMAT_SCENE)
  const tiles = new GfxImageDesc(SIDE, SIDE)
  tiles.layers = 2
  tiles.format = GFX_FORMAT_RGBA8 // unlit, so the colours pass through as painted
  IDS[1] = gfxImage(tiles)
  const brick: boolean = gfxImageWrite(IDS[1], 0, tile(178, 74, 52))
  const slate: boolean = gfxImageWrite(IDS[1], 1, tile(92, 108, 128))
  if (!brick || !slate) {
    console.log("the tiles were not written")
  }
}

const draw = (alpha: f64): void => {}

const scene = (alpha: f64): void => {
  gfxPass(GFX_TARGET_SCENE, GFX_LOAD_CLEAR, BLACK, BLACK, BLACK, OPAQUE)
  gfxBindImage(0, IDS[1])
  gfxDraw(IDS[0], 3)
}

export const main = (): number => {
  const app = new App(draw)
  app.setup = setup
  app.scene = scene
  return runApp(app)
}
```

## Make an image

`new GfxImageDesc(width, height)` describes an image, and `gfxImage(desc)`
makes it and answers its id. Call `gfxImage` in `App.setup`. Its pixels are 0
until you write them.

An image is a stack of `layers` pictures of one size. There is one unless you
set `layers`. Give things that are drawn together one image with a layer each:
a draw then picks the layer in its shader, and needs no second draw or bind.
It also keeps a frame cheap: one whose draws bind more than
[16 different sets](gfx-games.md#your-own-shaders) of images and targets makes
some of them again every frame.

`format` says what a pixel is:

| Format | A pixel | Use it for |
| --- | --- | --- |
| `GFX_FORMAT_RGBA8_SRGB` | 4 bytes: red, green, blue, alpha | colour, as image files hold it. The default |
| `GFX_FORMAT_RGBA8` | 4 bytes: red, green, blue, alpha | numbers that are not colour, such as directions, or colour drawn with no lighting |
| `GFX_FORMAT_R8` | 1 byte, which the shader reads as red | a mask, a height or the coverage of a letter |

The formats come from `nish/gfx/pass`. The GPU turns an sRGB colour into linear
light as it samples, which is what lighting needs. That light has to be encoded
back to sRGB before it is shown, or the picture is too dark: by your last
shader, or by a [window that encodes](gfx-games.md#shadows-and-an-antialiased-window).
The other two formats reach the shader as they were written, 0 to 255 as 0.0 to
1.0.

`gfxImage` answers -1, and makes nothing, for:

- a side below 1 or over 8,192 pixels
- `layers` below 1 or over 256
- a format that is not in the table
- a 65th image
- images that hold more than 512 MiB together
- a program that found no GPU

An image lives until `runApp` returns. `gfxImageWidth`, `gfxImageHeight` and
`gfxImageFormat` answer what it was made with.

## Write its pixels

`gfxImageWrite(image, layer, pixels)` writes a whole layer from a `u8[]`: rows
from the top, with nothing between them. `gfxImageWriteRect(image, layer, x, y,
width, height, pixels)` writes a rectangle of one, such as the one letter that
is new.

Both go straight to the GPU. The array is yours again when the call returns,
and the module keeps no copy. Both answer `false`, and write nothing, for an
image that was not made, a layer or a rectangle outside it, or an array that
holds more or fewer bytes than the rectangle takes.

You can write in `setup` and in any later hook. A write made in a frame is seen
by every draw of that frame, the draws you recorded before it among them. To
draw an image as it was and as it is in one frame, use two layers.

## Sample it in a shader

`gfxBindImage(slot, image)` names the image that the next draws sample, for
slot 0 to 3. It goes in an open pass, before the draw. A shader finds the
slots at fixed bindings of group 0:

| Binding | What it is |
| --- | --- |
| 10, 11, 12, 13 | slots 0 to 3, each a `texture_2d_array<f32>` |
| 14 | a `sampler` that blends between pixels and repeats both ways |

A picture is 0 to 1 across and down, from its top left corner. Past 1 the
sampler at binding 14 starts it again, which is how the program above tiles.
The sampler at binding 0 stops at the edge instead: use it for a picture that
must not wrap.

A slot with no image reads one white pixel, so a shader that multiplies by its
image also works without one. `gfxPass` empties all four slots, and
`gfxBindImage(slot, -1)` empties one. A slot outside 0 to 3, or an id that no
image has, answers `false`, and the
[frame is not drawn](gfx-games.md#your-own-shaders).
