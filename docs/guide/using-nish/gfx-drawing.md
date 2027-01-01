# Pictures painted in code

`GfxDrawing`, from `nish/gfx/drawing`, paints a picture out of shapes, curves,
lines and gradients, with soft edges and transparency: a sign, a planet, a
patch of grass. Paint one once, or again when something in it changes, and
[hand it to an image](gfx-images.md#write-its-pixels). To redraw a whole screen
60 times a second, take [`nish/raster`](standard-library.md#nishraster)
instead. It draws rectangles, discs and a pixel font straight into a frame, and
has no transparency to keep.

| You need | Reach for |
| --- | --- |
| a picture to paint on | [`GfxDrawing`, `clear`](#the-picture) |
| a shape | [`begin`, `lineTo`, `arc`, `fill`](#fill-a-shape) |
| a rectangle | [`fillRect`](#fill-a-shape) |
| a line | [`stroke`](#draw-a-line) |
| the same shape in several places | [`at`](#place-and-turn-a-shape) |
| a gradient | [`linear`, `radial`, `stop`](#paint-with-a-gradient) |
| to rub something out | [`mode(DRAWING_ERASE)`](#rub-out-or-stay-inside) |
| to paint only inside a shape | [`clip`](#rub-out-or-stay-inside) |

Every function is listed, with its parameters, in the
[`nish/gfx/drawing` reference](../../reference/gfx/drawing.md).

This program paints a sign with a sun on it, and covers the window with it. The
same source gives the same bytes in `sign.pixels` in a native program and in a
browser page:

<!-- nish:ok -->
```ts
import { App, runApp } from "nish/gfx"
import { DRAWING_ROUND, GfxDrawing } from "nish/gfx/drawing"
import { GfxImageDesc, gfxBindImage, gfxImage, gfxImageWrite } from "nish/gfx/image"
import { GFX_FORMAT_SCENE, GFX_LOAD_CLEAR, GFX_TARGET_SCENE, gfxDraw, gfxPass, gfxSceneEncodes, gfxShader } from "nish/gfx/pass"

const SIGN: string = `
@group(0) @binding(0) var clamped: sampler;
@group(0) @binding(10) var sign: texture_2d_array<f32>;
struct Out { @builtin(position) at: vec4<f32>, @location(0) uv: vec2<f32> };
@vertex fn vs(@builtin(vertex_index) i: u32) -> Out {
  let p = vec2<f32>(f32((i << 1u) & 2u), f32(i & 2u));
  return Out(vec4<f32>(p.x * 2.0 - 1.0, 1.0 - p.y * 2.0, 0.0, 1.0), p);
}
@fragment fn fs(in: Out) -> @location(0) vec4<f32> {
  return vec4<f32>(encode(textureSample(sign, clamped, in.uv, 0).rgb), 1.0);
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
const IDS = new Int32Array(2)
const BLACK: f64 = 0.0
const OPAQUE: f64 = 1.0
// Once round, in radians.
const ROUND: f64 = 6.2832

const paint = (): GfxDrawing => {
  const sign = new GfxDrawing(256, 128)
  sign.clear(0xff1c3a5e)
  // The sun, from yellow at its top to orange at its bottom.
  sign.linear(0, 24, 0, 104)
  sign.stop(0, 0xffffd27a)
  sign.stop(1, 0xffe0762f)
  sign.begin()
  sign.arc(128, 64, 40, 40, 0, ROUND)
  sign.fill()
  // A wave across it.
  sign.color(0xffffffff)
  sign.begin()
  sign.moveTo(40, 80)
  sign.cubicTo(100, 40, 156, 120, 216, 80)
  sign.stroke(6, DRAWING_ROUND)
  return sign
}

const setup = (): void => {
  const encode: string = gfxSceneEncodes() ? TARGET_ENCODES : SHADER_ENCODES
  IDS[0] = gfxShader(`${SIGN}${encode}`, GFX_FORMAT_SCENE)
  IDS[1] = gfxImage(new GfxImageDesc(256, 128))
  if (!gfxImageWrite(IDS[1], 0, paint().pixels)) {
    console.log("the sign was not written")
  }
}

const draw = (alpha: f64): void => {}

const scene = (alpha: f64): void => {
  gfxPass(GFX_TARGET_SCENE, GFX_LOAD_CLEAR, BLACK, BLACK, BLACK, OPAQUE)
  gfxBindImage(0, IDS[1])
  gfxDraw(IDS[0], 3)
}

export const main = (): i32 => {
  const app = new App(draw)
  app.setup = setup
  app.scene = scene
  return runApp(app)
}
```

## The picture

`new GfxDrawing(width, height)` makes a picture of 1 to 2,048 pixels a side.
Another size makes a picture with no pixels: painting on it does nothing, and
`gfxImageWrite` refuses it.

`pixels` holds 4 bytes a pixel: red, green, blue and alpha, in rows from the
top. That is what an image of `GFX_FORMAT_RGBA8_SRGB`, the default format,
takes. Alpha is straight: the colour is not multiplied by it.

A colour is one number, `0xAARRGGBB`. `0xffff0000` is solid red, and
`0x80ff0000` is red you can half see through.

x goes right and y goes down, in pixels. A whole number is an edge between two
pixels, and not the middle of one. So a rectangle at whole numbers has sharp
sides, and so does an upright line 1 pixel wide at x 10.5.

A new picture is transparent black. `clear(argb)` sets every pixel, whatever
else is set. When you will draw the picture small, clear it first to the colour
of the shape with an alpha of 0, such as `0x00ffd27a`, so that
[the smaller copies](gfx-images.md#smooth-at-a-distance) of the image get no
dark rim.

## Fill a shape

A shape is a path. `begin()` starts a new one, these calls add to it, and
`fill()` paints its inside:

| Call | What it adds |
| --- | --- |
| `moveTo(x, y)` | nothing yet: the next part starts here |
| `lineTo(x, y)` | a straight line |
| `quadTo(cx, cy, x, y)` | a curve, pulled toward one point |
| `cubicTo(cx, cy, dx, dy, x, y)` | a curve, pulled toward two points |
| `arc(x, y, across, down, from, to)` | part of an ellipse round x, y, or all of it |
| `rect(x, y, width, height)` | a closed rectangle |
| `close()` | a line back to the start of the part |

The angles of `arc` are in radians: 0 points right, and they grow clockwise.
With two equal radii it is a circle.

A path may have several parts. Where two overlap and go round the same way,
both are filled. Where they go round opposite ways, the inner one is a hole. An
`arc` from a larger angle to a smaller one goes round the other way, which makes
a ring:

<!-- nish:ok -->
```ts
import { GfxDrawing } from "nish/gfx/drawing"

export const ring = (to: GfxDrawing): boolean => {
  to.color(0xffffd27a)
  to.begin()
  to.arc(32, 32, 24, 24, 0, 6.2832)
  to.close()
  to.moveTo(46, 32)
  to.arc(32, 32, 14, 14, 0, -6.2832)
  to.close()
  return to.fill()
}
```

The `moveTo` starts the hole as a part of its own. Without it, the `arc` would
begin with a line from the part before.

The path stays after `fill()`, so you can also draw a line round it. Call
`begin()` before the next shape.

`fillRect(x, y, width, height)` paints a rectangle and leaves the path alone. It
is the cheapest way to paint one.

## Draw a line

`stroke(width, ends)` paints a line along the path, `width` pixels wide, half of
it on each side:

- `DRAWING_FLAT` stops the line at its last point, and gives it pointed corners.
  A very sharp corner would reach far out, so one that passes four times half
  the width is cut straight across.
- `DRAWING_ROUND` rounds its ends and its corners.

A line that crosses itself is painted once: a pixel that is all inside it gets
the color once, so a half transparent line is not darker at the crossing. A pixel
it covers only in part, as along an edge or under a line thinner than a pixel,
adds up what each pass covers.

## Place and turn a shape

`at(x, y, turn, across, down)` places what you add next. It scales by `across`
and `down`, then turns clockwise by `turn` radians, then moves 0, 0 to x, y.
Each call replaces the one before, and `at(0, 0, 0, 1, 1)` undoes it.

<!-- nish:ok -->
```ts
import { GfxDrawing } from "nish/gfx/drawing"

// Eight petals round the middle of a 64 by 64 picture.
export const flower = (to: GfxDrawing): boolean => {
  to.color(0xffe06a9f)
  to.begin()
  for (let petal: i32 = 0; petal < 8; petal++) {
    to.at(32, 32, toF64(petal) * 0.7854, 1, 1)
    to.moveTo(0, 0)
    to.quadTo(12, -9, 26, 0)
    to.quadTo(12, 9, 0, 0)
  }
  to.at(0, 0, 0, 1, 1)
  return to.fill()
}
```

It moves the points of a path, and the corners of `fillRect`. It does not change
the width of a line, or move a gradient.

## Paint with a gradient

`color(argb)` paints one colour. A gradient takes its place until the next
`color`, `linear` or `radial`:

- `linear(x0, y0, x1, y1)` runs from one point to another.
- `radial(x0, y0, radius0, x1, y1, radius1)` runs from one circle out to a
  larger one around it. A first radius of 0 is a point.

Then `stop(at, argb)` adds up to 8 colours, in rising order of `at`: 0 is the
start and 1 the end. Before the first colour and after the last one the colour
stays. With no `stop` at all, a gradient paints nothing.

The two circles may have different middles. That puts the light of a planet off
to one side:

<!-- nish:ok -->
```ts
import { GfxDrawing } from "nish/gfx/drawing"

export const planet = (to: GfxDrawing): boolean => {
  if (!to.radial(50, 46, 0, 64, 64, 48)) {
    return false
  }
  to.stop(0, 0xffd8f0ff)
  to.stop(0.4, 0xff4f8fc8)
  to.stop(1, 0xff0c1830)
  to.begin()
  to.arc(64, 64, 48, 48, 0, 6.2832)
  return to.fill()
}
```

`radial` answers `false` when the first circle reaches outside the second, and
`linear` when its two points are one. The colour then stays as it was.

Colours are mixed as the numbers you wrote, as a browser's canvas does, and not
as light. Halfway from black to white is 128.

## Rub out, or stay inside

`mode(what)` picks what painting does to what is there:

| Mode | What it does |
| --- | --- |
| `DRAWING_OVER` | paints on top, as a new drawing does |
| `DRAWING_ERASE` | takes away by the alpha you paint with. The colour of the paint does not matter |
| `DRAWING_INSIDE` | paints only where there is something already, and leaves its alpha |

Use `DRAWING_INSIDE` for a shadow or a pattern on a shape you have painted.

`clip()` limits all later painting, but not `clear`, to the inside of the path.
A second `clip()` narrows the first, and `unclip()` ends it. `clip()` keeps the
path, so call `begin()` before you draw inside it.

## When a call answers false

`fill`, `stroke`, `fillRect` and `clip` answer `true` when they painted, or when
there was nothing to paint. They answer `false`, and change nothing, when they
refuse:

- **The path has more than 65,536 points.** A curve counts one for each of the
  short lines it is made of.
- **There is too much to paint at once.** The outline may cross about a million
  pixels. Paint it in parts, with a `begin()` and a `fill()` for each.
- **A place is not a number, or is more than 1,000,000,000 from 0.**
- **The line has no width**, or one above 1,000,000,000, or `ends` is neither of
  the two.
- **The outline of a line has more than about sixteen million pieces.** A very wide
  line with `DRAWING_ROUND` and many points can need that many.

A path with too many points, or with a bad place in it, refuses until the next
`begin()`.

## What it costs

A `fill`, a `stroke` and a `clip` take time for the box round the shape, cut to
the picture, and not for the whole picture. So many small shapes are cheap, and
one long thin line from corner to corner is not.

They also need room for that box, which the drawing keeps and uses again. The
room doubles when it is too small, so it is often larger than the box needs. A
first `fill` of a whole 1,024 by 1,024 picture takes about 17 MiB in a native
program, and makes the memory of a page about 34 MiB larger.

`clear` needs none, and `fillRect` needs none unless `at` has turned it. The
first `clip()` adds a byte for each pixel of the picture.
