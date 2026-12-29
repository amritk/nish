# Images on shapes

`nish/gfx/image` puts pictures on the GPU, for your own shaders to
sample: a brick wall, a mask, a page of letters. Their pixels are ones your
program holds, or come from [a picture file](#load-a-picture-file). Any draw of
[`nish/gfx/pass`](gfx-games.md#your-own-shaders) or
[`nish/gfx/mesh`](gfx-games.md#meshes) can sample up to four images at once.
The same source runs in a window and in a browser page.

| You need | Reach for |
| --- | --- |
| an image, or a stack of them | [`GfxImageDesc`, `gfxImage`](#make-an-image) |
| pixels in it | [`gfxImageWrite`, `gfxImageWriteRect`](#write-its-pixels) |
| a picture file in it | [`gfxLoadPicture`](#load-a-picture-file) |
| a draw that samples it | [`gfxBindImage`](#sample-it-in-a-shader) |
| it smooth far away, or less memory | [`mips`](#smooth-at-a-distance) |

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
import { GFX_FORMAT_SCENE, GFX_LOAD_CLEAR, GFX_TARGET_SCENE, gfxDraw, gfxPass, gfxSceneEncodes, gfxShader } from "nish/gfx/pass"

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
  return vec4<f32>(encode(textureSample(tiles, repeating, in.uv, layer).rgb), 1.0);
}
`
// The image is sampled as linear light. Something encodes it back to sRGB
// once: the scene's target, where it can, and this shader where it cannot.
const TARGET_ENCODES: string = `
fn encode(c: vec3<f32>) -> vec3<f32> { return c; }
`
const SHADER_ENCODES: string = `
fn encode(c: vec3<f32>) -> vec3<f32> {
  let high = 1.055 * pow(c, vec3<f32>(1.0 / 2.4)) - 0.055;
  return select(high, c * 12.92, c <= vec3<f32>(0.0031308));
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
  const encode: string = gfxSceneEncodes() ? TARGET_ENCODES : SHADER_ENCODES
  IDS[0] = gfxShader(`${TILES}${encode}`, GFX_FORMAT_SCENE)
  const tiles = new GfxImageDesc(SIDE, SIDE)
  tiles.layers = 2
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
| `GFX_FORMAT_RGBA8` | 4 bytes: red, green, blue, alpha | numbers that are not colour, such as directions |
| `GFX_FORMAT_R8` | 1 byte, which the shader reads as red | a mask, a height or the coverage of a letter |

The formats come from `nish/gfx/pass`. The GPU turns an sRGB colour into linear
light as it samples, which is what lighting needs. The other two formats reach
the shader as they were written, 0 to 255 as 0.0 to 1.0.

Linear light has to be encoded back to sRGB once before it is shown. With no
encode the picture is too dark, and with two it is too pale. Which side does it
depends on what your last shader draws into:

- The scene's target encodes in some windows and not in others, and so does
  every target of `GFX_FORMAT_SCENE`, the format a target has when you name
  none. `gfxSceneEncodes()` says which, from `App.setup` on, and your shader
  encodes when it answers `false`. The program above does this.
- The window encodes when you [ask it to](gfx-games.md#shadows-and-an-antialiased-window)
  and the GPU can. `app.windowSrgb` says whether it does, once `setup` has run,
  and your shader encodes when it is `false`.
- A target of `GFX_FORMAT_RGBA8_SRGB` always encodes. The other formats never do.

`gfxImage` answers -1, and makes nothing, for:

- a side below 1 or over 8,192 pixels
- `layers` below 1 or over 256
- a format that is not in the table
- a 65th image
- images that hold more than 512 MiB together, their [smaller copies](#smooth-at-a-distance)
  counted
- a program that found no GPU
- a page whose game sets neither `App.scene` nor `App.post`

It does not answer -1 when a browser runs out of memory for the image. The
browser logs an error, and does not draw the frames that sample it.

An image lives until `runApp` returns. `gfxImageWidth`, `gfxImageHeight` and
`gfxImageFormat` answer what it was made with.

## Smooth at a distance

A picture drawn much smaller than it is would shimmer as the camera moves: each
pixel on the screen would pick one of the many under it, and a different one
every frame. So an image also keeps smaller copies of itself, called mips. Each
is half as wide and half as high as the one before, down to a single pixel, and
the samplers blend the two nearest in size to what is drawn.

You do nothing for them. Before a frame is drawn, the GPU makes the copies of
each layer written since the last one, so every draw sees them. However many
writes a layer had, its copies are made once, and a frame with nothing newly
written makes none. An sRGB image is averaged as light: black and white in equal
parts give the stored value 188, the grey they look like from afar, and not 128.

They cost memory. A square image takes a third more:

| Image, 4 bytes a pixel | With mips | Without |
| --- | --- | --- |
| 1,024 by 1,024 | 5.3 MiB | 4 MiB |
| 8,192 by 8,192 | 341.3 MiB | 256 MiB |

A long thin image takes more than that, up to twice as much for one a single
pixel high. All your images together may hold 512 MiB, so one image of 8,192 by
8,192 fits with mips and two fit without.

Set `mips` to `false` to keep only the picture you wrote:

<!-- nish:ok -->
```ts
import { GfxImageDesc, gfxImage } from "nish/gfx/image"
import { GFX_FORMAT_R8 } from "nish/gfx/pass"

// A page of letters, side by side in one layer.
export const letters = (): i32 => {
  const page = new GfxImageDesc(1024, 1024)
  page.format = GFX_FORMAT_R8
  page.mips = false
  return gfxImage(page)
}
```

Turn them off for:

- **An atlas**, one layer with many small pictures side by side. In the smaller
  copies neighbours run into each other. Giving each picture a layer of its own
  avoids that and keeps the mips.
- **An image you write often.** Writing one pixel makes every smaller copy of
  its layer again.
- **An image you never draw smaller than it is.**

Two things to know when you paint the pixels:

- Sides that are powers of two, such as 256 or 1,024, give the best copies:
  each pixel is the plain average of those it covers. With other sides some
  pixels count more than others, and some do not count.
- Red, green, blue and alpha are averaged each on its own. The colour you leave
  in fully transparent pixels therefore shows at the edges of a shape drawn
  small: give them the colour of the shape beside them.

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

## Load a picture file

`gfxLoadPicture(image, layer, path)`, from `nish/gfx/picture`, puts a picture
file into one layer. This program covers its window with `crate.png`, a picture
64 pixels wide and 64 high. A page calls `setup`, `draw` and `scene` by name, so
the program exports them:

<!-- nish:ok -->
```ts
import { App, runApp } from "nish/gfx"
import { GfxImageDesc, gfxBindImage, gfxImage } from "nish/gfx/image"
import { GFX_FORMAT_SCENE, GFX_LOAD_CLEAR, GFX_TARGET_SCENE, gfxDraw, gfxPass, gfxSceneEncodes, gfxShader } from "nish/gfx/pass"
import { gfxLoadPicture, gfxPictureError } from "nish/gfx/picture"

const CRATE: string = `
@group(0) @binding(0) var clamped: sampler;
@group(0) @binding(10) var wood: texture_2d_array<f32>;
struct Out { @builtin(position) at: vec4<f32>, @location(0) uv: vec2<f32> };
@vertex fn vs(@builtin(vertex_index) i: u32) -> Out {
  let p = vec2<f32>(f32((i << 1u) & 2u), f32(i & 2u));
  return Out(vec4<f32>(p.x * 2.0 - 1.0, 1.0 - p.y * 2.0, 0.0, 1.0), p);
}
@fragment fn fs(in: Out) -> @location(0) vec4<f32> {
  return vec4<f32>(encode(textureSample(wood, clamped, in.uv, 0).rgb), 1.0);
}
`
const TARGET_ENCODES: string = `
fn encode(c: vec3<f32>) -> vec3<f32> { return c; }
`
const SHADER_ENCODES: string = `
fn encode(c: vec3<f32>) -> vec3<f32> {
  let high = 1.055 * pow(c, vec3<f32>(1.0 / 2.4)) - 0.055;
  return select(high, c * 12.92, c <= vec3<f32>(0.0031308));
}
`
// The shader, the image and the picture.
const IDS = new Int32Array(3)
const BLACK: f64 = 0.0
const OPAQUE: f64 = 1.0

export const setup = (): void => {
  const encode: string = gfxSceneEncodes() ? TARGET_ENCODES : SHADER_ENCODES
  IDS[0] = gfxShader(`${CRATE}${encode}`, GFX_FORMAT_SCENE)
  IDS[1] = gfxImage(new GfxImageDesc(64, 64))
  IDS[2] = gfxLoadPicture(IDS[1], 0, "crate.png")
}

export const draw = (alpha: f64): void => {}

export const scene = (alpha: f64): void => {
  gfxPass(GFX_TARGET_SCENE, GFX_LOAD_CLEAR, BLACK, BLACK, BLACK, OPAQUE)
  gfxBindImage(0, IDS[1])
  gfxDraw(IDS[0], 3)
}

/** Why there is no crate, or "" when nothing has gone wrong. */
export const problem = (): string => gfxPictureError(IDS[2])

export const start = (): i32 => {
  const app = new App(draw)
  app.setup = setup
  app.scene = scene
  return runApp(app)
}

export const main = (): number => start()
```

The path and the kinds of file depend on where the program runs:

| | On the desktop | In a page |
| --- | --- | --- |
| The path is | a file, from the folder the program was started in | an `http:` or `https:` address, relative to the page's own |
| The file is | a PNG | any picture the browser can decode |
| `gfxLoadPicture` returns | when the picture is in the layer, or has failed | at once, and the picture arrives between two later frames |

Use PNG for a program that runs in both. The bytes reach the image as the file
has them: a color profile in the file is ignored, and colors are not multiplied
by their alpha. Save the file with 8 bits a channel and no orientation tag. A
file with 16 bits can come out one step apart in the two, and a page may turn a
picture that has a tag, which the desktop never does.

`gfxPictureState(picture)` says how a load stands: `GFX_PICTURE_LOADING`,
`GFX_PICTURE_READY` or `GFX_PICTURE_FAILED`. Until a picture is ready the layer
keeps what it held, so write a plain color there first if black would look
wrong. A picture that arrives asks for a frame, and its smaller copies are made
again with it.

A load that failed does not stop the program. `gfxPictureError(picture)` says
why in words, such as ``the picture is 32 by 32, and the image is 64 by 64``. A
page reads it from the program above as `game.module.problem()`.

These are the limits:

- The picture must be exactly the size of the image. It is not scaled.
- The image has format `GFX_FORMAT_RGBA8_SRGB`, the default, or
  `GFX_FORMAT_RGBA8`.
- A program makes at most 64 loads, failed ones included, and their paths share
  16 KiB. A load past either answers -1.
- In a page a file is at most 32 MiB, and four load at a time. The rest wait
  their turn.
- In a page the game must export `scene` or `post`, as for
  [any image](#make-an-image).
- In a page a file on another server needs that server's permission (CORS).
- In a page there is no time limit: a server that never answers leaves the
  picture loading.

Every function here is listed in the
[`nish/gfx/picture` reference](../../reference/gfx/picture.md).

## Sample it in a shader

`gfxBindImage(slot, image)` names the image that the next draws sample, for
slot 0 to 3. It goes in an open pass, before the draw. A shader finds the
slots at fixed bindings of group 0:

| Binding | What it is |
| --- | --- |
| 10, 11, 12, 13 | slots 0 to 3, each a `texture_2d_array<f32>` |
| 14 | a `sampler` that blends between pixels and between mips, and repeats both ways |

A picture is 0 to 1 across and down, from its top left corner. Past 1 the
sampler at binding 14 starts it again, which is how the program above tiles.
The sampler at binding 0 stops at the edge instead: use it for a picture that
must not wrap.

Both blend between [mips](#smooth-at-a-distance). The one at binding 14 also
reads up to 8 places along a slope, so a floor that runs away from the camera
keeps its lines where the other sampler blurs them. `textureSample` picks the
mip for you, in a fragment shader. `textureSampleLevel(tiles, repeating, uv,
layer, 0.0)` reads the full-size picture, and works in a vertex shader too.

A slot with no image reads one white pixel, so a shader that multiplies by its
image also works without one. `gfxPass` empties all four slots, and
`gfxBindImage(slot, -1)` empties one. A slot outside 0 to 3, or an id that no
image has, answers `false`, and the
[frame is not drawn](gfx-games.md#your-own-shaders).
