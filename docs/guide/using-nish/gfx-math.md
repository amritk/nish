# Matrices for a 3D camera

`nish/gfx/mat4` builds the 4x4 matrices a 3D scene needs: a projection, a
camera that looks at a point, and the translate, scale and turn that place a
thing in the world. A matrix is a `Float32Array` of 16 that your program owns,
so its bytes go to a shader as they are, and no call allocates: a game makes its
matrices once and fills them again each frame.

Four modules beside it hold the rest of a 3D frame's arithmetic, under the same
rules: `nish/gfx/quat` for turns that blend, `nish/gfx/cull` for what the camera
can see, `nish/gfx/ray` for what a click points at, and `nish/gfx/ease` for
movement that looks the same at any frame rate.

`nish/gfx/shapes` builds the simple things to put in that scene: a box, a plane,
a sphere, a cylinder, a cone and a torus. A shape is made of new arrays, so
these calls do allocate, and belong in `App.setup`.

`nish/gfx/noise` answers the same smooth pattern a shader draws, so your program
knows how high the ground is where it puts a rock. It allocates nothing.

| You need | Reach for |
| --- | --- |
| the projection of a camera's lens | [`mat4Perspective`](#the-camera) |
| a projection with no perspective | [`mat4Orthographic`](#a-camera-with-no-perspective) |
| depth that stays precise far away, in a 32-bit float depth buffer | [near and far swapped](#reversed-depth) |
| the view from an eye toward a point | [`mat4LookAt`](#the-camera) |
| a thing moved, sized or turned | [`mat4Translate`, `mat4Scale`, `mat4RotateY`, `mat4Rotate`](#placing-a-thing) |
| a place, a turn and a size as one matrix | [`mat4Compose`](#turns-that-blend) |
| two matrices as one | [`mat4Multiply`](#one-matrix-from-two) |
| a matrix undone | [`mat4Invert`](#one-matrix-from-two) |
| a matrix that changes nothing | `mat4Identity` |
| a turn part of the way between two | [`quatSlerp`](#turns-that-blend) |
| only the things the camera sees | [`frustumPlanes`, `frustumSpheres4`](#what-the-camera-sees) |
| the thing under the pointer | [`rayFromScreen`, `raySphere`](#what-a-click-points-at) |
| a camera that glides to its target | [`dampTo`, `dampAngle`](#movement-at-any-frame-rate) |
| a box, a ball or a floor to draw | [`boxShape`, `sphereShape`, `planeShape`](#basic-shapes) |
| the height of ground that a shader bends | [`noiseFbm2`, `noise2`](#noise-a-shader-agrees-with) |

Every function is listed, with its parameters, in the reference of its module:
[`mat4`](../../reference/gfx/mat4.md), [`quat`](../../reference/gfx/quat.md),
[`cull`](../../reference/gfx/cull.md), [`ray`](../../reference/gfx/ray.md),
[`ease`](../../reference/gfx/ease.md),
[`shapes`](../../reference/gfx/shapes.md) and
[`noise`](../../reference/gfx/noise.md). A `Float32Array`
is the language's `f32[]`
([Types](../../reference/language/types.md)).

## The layout

A matrix is column-major: element `column * 4 + row`, so `m[12]`, `m[13]`
and `m[14]` are the translation. That is the layout of WGSL's `mat4x4<f32>`,
so a matrix written into a uniform buffer is read by a shader with no
transpose. The space is right-handed with `+Y` up, a camera looks down its
own `-Z`, and a projected depth runs from 0 at the near plane to 1 at the
far one, as WebGPU clips it.

## The camera

`mat4Perspective(out, fovY, aspect, near, far)` takes the vertical field of
view in radians, the width over the height of what is drawn, and the
distances of the near and far planes, both above zero. `mat4LookAt(out,
eyeX, eyeY, eyeZ, atX, atY, atZ)` puts the eye at one point looking at
another, with `+Y` up. The two multiplied, projection first, take a point of
the world to clip space:

<!-- nish:ok -->
```ts
import { mat4LookAt, mat4Multiply, mat4Perspective } from "nish/gfx/mat4"

export function main(): i32 {
  const projection = new Float32Array(16)
  const view = new Float32Array(16)
  const viewProjection = new Float32Array(16)

  // A lens a quarter turn tall, on a frame twice as wide as it is tall.
  mat4Perspective(projection, 1.5707964, 2.0, 1.0, 3.0)
  // An eye five units back on +Z, looking at the origin.
  mat4LookAt(view, 0.0, 0.0, 5.0, 0.0, 0.0, 0.0)
  mat4Multiply(viewProjection, projection, view)

  // The eye's distance, as the view matrix moves the world away from it.
  console.log(view[14])
  // The origin's clip w is its distance in front of the eye.
  console.log(viewProjection[15])
  return 0
}
```

```
-5
5
```

An eye at its own target looks down `-Z`, and an eye straight above or below
its target keeps `+X` on its right, so neither gives a matrix of NaNs. A
`near` equal to `far`, a zero `aspect` or a zero `fovY` is not checked: the
matrix then holds an infinity or a NaN, as the division gives it.

### A camera with no perspective

`mat4Orthographic(out, width, height, near, far)` shows a box of the world at
one size, however far away a thing is: a map, a side view, or the shadow map of
a light like the sun. `width` and `height` are how much of the world it shows.

### Reversed depth

Depth near 0 has many more `f32` values than depth near 1, and a perspective
projection already spends most of its range close to the camera. Swapping the
two planes, `mat4Perspective(out, fovY, aspect, far, near)`, puts the near plane
at depth 1 and the far one at 0, which spreads the precision out and stops
distant surfaces from flickering through each other. That holds for a depth
buffer of 32-bit floats, `GFX_FORMAT_DEPTH32F`; a fixed-point depth format gains
nothing from the swap. `mat4Orthographic` takes the same swap. The rest of the pipeline has to agree: clear the depth buffer to 0
and keep the greater depth. `frustumPlanes` needs no change, and `rayFromScreen`
is told with its last argument.

## Placing a thing

`mat4Translate(out, x, y, z)`, `mat4Scale(out, x, y, z)` and
`mat4RotateY(out, radians)` each write a whole matrix, replacing what `out`
held. A positive angle turns `+Z` toward `+X`: counter-clockwise seen from
above, looking down `-Y`. `mat4Rotate(out, x, y, z, radians)` turns about any
axis, counter-clockwise seen from the axis's tip.

## One matrix from two

`mat4Multiply(out, a, b)` writes `a * b`: the matrix that applies `b` first,
then `a`. A model matrix that scales a thing, turns it and then moves it is
`translate * (rotate * scale)`. `out` must be a third array: it is written
while `a` and `b` are still being read, so passing one of them as `out` can
give a wrong product, and nothing reports it.

`mat4Invert(out, m)` writes the matrix that undoes `m`, and answers `false`,
leaving `out` as it was, when the determinant comes out as exactly 0 or is not
a finite number. A matrix that rounding leaves a hair away from flat is still
inverted, into very large numbers. A number too large for an `f32` is written as
infinity. Here `out` may be `m`.

## Turns that blend

Halfway between two matrices is not a turn: it shrinks and skews what it is
applied to. A quaternion does blend. It is four floats, x, y, z and w, at an
offset you give, so the turns of a whole scene fit in one array, thing `i` at
`i * 4`. `quatFromAxis` and `quatFromAngles` write one, `quatMultiply` joins two
with the second applied first, and `quatSlerp` goes from one to another at a
steady rate and the short way round. `mat4Compose` then makes the model matrix:
scale, then turn, then place.

<!-- nish:ok -->
```ts
import { mat4Compose } from "nish/gfx/mat4"
import { quatFromAxis, quatIdentity, quatRotate, quatSlerp } from "nish/gfx/quat"

export function main(): i32 {
  // Three turns in one array: the start, the end, and the one between.
  const turns = new Float32Array(12)
  quatIdentity(turns, 0)
  // A half turn, less a little, about +Y.
  quatFromAxis(turns, 4, 0.0, 1.0, 0.0, 3.0)
  quatSlerp(turns, 8, turns, 0, turns, 4, 0.5)

  // What looked down -Z now looks half of that angle to the left.
  const nose = new Float32Array(3)
  quatRotate(nose, 0, turns, 8, 0.0, 0.0, -1.0)
  console.log(nose[0] < -0.99)

  const model = new Float32Array(16)
  mat4Compose(model, 10.0, 0.0, 0.0, turns, 8, 2.0, 2.0, 2.0)
  console.log(model[12])
  return 0
}
```

```
true
10
```

Rounding moves a long run of products away from length 1. A turn that is
multiplied every frame goes through `quatNormalize` every frame.

## What the camera sees

`frustumPlanes(planes, viewProjection)` takes the six planes around the view out
of the camera's matrix, once a frame. `frustumSphere` asks whether one sphere
touches the view, and `frustumSpheres4` asks about four at once, answering a bit
for each. Give a thing the sphere that holds it at the size it is drawn.

`frustumSpheres4` answers 0 for a group that runs past the end of an array. So
when the count is not a multiple of four, round the arrays up and fill the spare
places with a sphere that is never seen, a radius of `-1e30` at `0, 0, 0`:

<!-- nish:ok -->
```ts
import { frustumPlanes, frustumSpheres4 } from "nish/gfx/cull"
import { mat4Perspective } from "nish/gfx/mat4"

export function main(): i32 {
  // Five things, in arrays rounded up to eight.
  const count: i32 = 5
  const xs = new Float32Array(8)
  const ys = new Float32Array(8)
  const zs = new Float32Array(8)
  const radii = new Float32Array(8)
  for (let i: i32 = 0; i < radii.length; i++) {
    if (i < count) {
      // A row across the view, each one further to the right.
      xs[i] = toF32(i * 5)
      zs[i] = -10.0
      radii[i] = 1.0
    } else {
      radii[i] = -1e30
    }
  }

  // The camera stands at the origin, so its projection is the whole matrix.
  const viewProjection = new Float32Array(16)
  mat4Perspective(viewProjection, 1.5707964, 1.0, 0.5, 100.0)
  const planes = new Float32Array(24)
  frustumPlanes(planes, viewProjection)

  for (let at: i32 = 0; at <= xs.length - 4; at += 4) {
    const seen = frustumSpheres4(planes, xs, ys, zs, radii, at)
    for (let k: i32 = 0; k < 4; k++) {
      if (((seen >> k) & 1) === 1) {
        console.log(`draw ${at + k}`)
      }
    }
  }
  return 0
}
```

```
draw 0
draw 1
draw 2
```

A sphere just outside a corner of the view can count as seen. That costs a draw
that shows nothing.

[The courtyard demo](gfx-shaders.md#all-of-it-in-one-scene) culls 844 objects this way,
and prints how many it drew.

## What a click points at

`rayFromScreen` turns a point on the screen into a ray: six floats, where it
starts and which way it goes. It takes the inverse of the camera's matrix, and
the point in clip space, which runs from -1 to 1 with `+Y` up. `raySphere`,
`rayBox`, `rayPlane` and `rayTriangle` answer how far along the ray it meets a
thing, or -1 when it does not. The nearest hit is the smallest answer that is
not -1.

<!-- nish:ok -->
```ts
import { mat4Invert, mat4LookAt, mat4Multiply, mat4Perspective } from "nish/gfx/mat4"
import { rayFromScreen, raySphere } from "nish/gfx/ray"

export function main(): i32 {
  const projection = new Float32Array(16)
  const view = new Float32Array(16)
  const matrix = new Float32Array(16)
  mat4Perspective(projection, 1.5707964, 1.0, 1.0, 100.0)
  mat4LookAt(view, 0.0, 0.0, 10.0, 0.0, 0.0, 0.0)
  mat4Multiply(matrix, projection, view)
  if (!mat4Invert(matrix, matrix)) {
    return 1
  }

  // The middle pixel of a frame of 101 by 101, counted from the top left.
  const x: f32 = ((50.0 + 0.5) / 101.0) * 2.0 - 1.0
  const y: f32 = 1.0 - ((50.0 + 0.5) / 101.0) * 2.0
  const ray = new Float32Array(6)
  if (rayFromScreen(ray, matrix, x, y, false)) {
    // From the near plane at z = 9 to the front of a sphere of radius 2.
    console.log(Math.round(toF64(raySphere(ray, 0.0, 0.0, 0.0, 2.0)) * 100.0) / 100.0)
    console.log(raySphere(ray, 5.0, 0.0, 0.0, 2.0))
  }
  return 0
}
```

```
7
-1
```

Distances are measured from the near plane, where the ray starts, and not from
the eye.

In [the courtyard demo](gfx-shaders.md#all-of-it-in-one-scene), a click or a tap on a
sphere lights it. It asks `raySphere` of each and takes the nearest,
unless a stone block is in front of it.

## Movement at any frame rate

Moving a camera a tenth of the way to its target each frame goes faster on a
faster display. `dampTo(from, to, rate, dt)` takes the frame's time in seconds,
and lands in the same place after a second whatever the number of frames.
`dampAngle` does the same for an angle in radians, the short way round, and
`smoothstep` eases a value from 0 to 1. They work in `f64`.

<!-- nish:ok -->
```ts
import { dampTo } from "nish/gfx/ease"

function after(framesPerSecond: i32): f64 {
  let zoom: f64 = 0.0
  for (let frame: i32 = 0; frame < framesPerSecond; frame++) {
    zoom = dampTo(zoom, 10.0, 3.0, 1.0 / toF64(framesPerSecond))
  }
  return Math.round(zoom * 1000.0) / 1000.0
}

export function main(): i32 {
  console.log(after(30))
  console.log(after(144))
  return 0
}
```

```
9.502
9.502
```

This holds for a target that stands still. One that moves is read once a frame,
so there the paths differ a little.

[The courtyard demo](gfx-shaders.md#all-of-it-in-one-scene) eases its camera like this:
a drag or the wheel moves the goal, and the camera follows it.

## Basic shapes

Each function of `nish/gfx/shapes` answers a `GfxShape`: `vertices` and
`indices`, the two arrays `gfxMesh` takes. A shape is centred on the origin, and
a plane faces `+Y`.

| Call | Vertices | Indices |
| --- | --- | --- |
| `boxShape(width, height, depth)` | 24 | 36 |
| `planeShape(width, depth, columns, rows)` | `(columns + 1) * (rows + 1)` | `6 * columns * rows` |
| `sphereShape(radius, around, down)` | `(around + 1) * (down - 1) + 2 * around` | `6 * around * (down - 1)` |
| `cylinderShape(top, bottom, height, around)` | `4 * around + 4` | `12 * around` |
| the same with a `top` of 0, a cone | `3 * around + 2` | `6 * around` |
| `torusShape(radius, tube, around, along)` | `(around + 1) * (along + 1)` | `6 * around * along` |

A vertex is eight floats: its place, its normal, and its picture coordinates
from 0 to 1. `shapeAttributes(desc)` tells a shader so, as locations 0, 1 and 2,
which leaves the attributes of an instance to start at 3. Every triangle is
counter-clockwise from outside, so a closed shape can be drawn with
`GFX_CULL_BACK`. A plane has one side, and is not there from below. With one size
far smaller than another, such as a torus whose tube is a billionth of its ring,
or a size near the smallest an `f32` holds, corners can round together, and a
triangle there may have no area or face any way.

<!-- nish:ok -->
```ts
import { GFX_CULL_BACK, GfxShaderDesc, gfxMesh } from "nish/gfx/mesh"
import { shapeAttributes, sphereShape } from "nish/gfx/shapes"

const WGSL: string = `
struct Out { @builtin(position) at: vec4<f32>, @location(0) normal: vec3<f32> };
@vertex fn vs(@location(0) place: vec3<f32>, @location(1) normal: vec3<f32>,
              @location(2) picture: vec2<f32>) -> Out {
  return Out(vec4<f32>(place.xy, 0.5 - place.z * 0.5, 1.0), normal);
}
@fragment fn fs(in: Out) -> @location(0) vec4<f32> {
  return vec4<f32>(in.normal * 0.5 + 0.5, 1.0);
}
`

export function main(): i32 {
  const ball = sphereShape(0.5, 32, 16)
  console.log(ball.vertices.length / 8)
  console.log(ball.indices.length)

  // In a game, these lines are in `App.setup`. This program opens no window,
  // so there is no GPU to send the ball to, and `gfxMesh` answers -1.
  const desc = new GfxShaderDesc(WGSL)
  shapeAttributes(desc)
  desc.cull = GFX_CULL_BACK
  console.log(desc.vertexStride)
  console.log(gfxMesh(ball.vertices, ball.indices))
  return 0
}
```

```
559
2880
32
-1
```

A mesh has at most 65,536 vertices, because its largest index is 65,535. A
sphere of 256 by 254 has 65,533 and fits; one of 256 by 256 has too many, and
`gfxMesh` answers -1 for it. All the meshes of a program share room for
4,194,304 of these vertices and 33,554,432 indices. Draw one mesh many times,
sized and placed by its instances, instead of declaring a shape again.
[The courtyard demo](gfx-shaders.md#all-of-it-in-one-scene) makes 844 objects from five
meshes that way.

`around` and `along` are held to 3 to 256, `down` to 2 to 256, and `columns` and
`rows` to 1 to 256: a count outside its range is moved to the nearer end. A size
that is not a positive finite number answers a shape with empty arrays, which
`gfxMesh` refuses with -1. So does a torus whose `tube` is not less than its
`radius`, since it would pass through itself. The `top` of a cylinder may be 0,
and its `bottom` may not.

## Noise a shader agrees with

A shader can bend a flat plane into hills with
[`gfxFbm2`](gfx-shaders.md#noise), and the program never sees the result.
`nish/gfx/noise` works out the same pattern on the program's side, so a tree
stands on the hill and not inside it.

| In your program | In a shader | What it is |
| --- | --- | --- |
| `noiseHash2(x, y)`, `noiseHash3(x, y, z)` | `gfxHash2`, `gfxHash3` | one random-looking number for each unit square or cube |
| `noise2(x, y)`, `noise3(x, y, z)` | `gfxNoise2`, `gfxNoise3` | smooth bumps, about one a unit |
| `noiseFbm2(x, y, octaves)` | `gfxFbm2` | bumps with finer bumps on them |

Each answer is from 0 to 1. Ask both sides about the same place, and scale the
answers the same way:

<!-- nish:ok -->
```ts
import { noiseFbm2, noiseHash2 } from "nish/gfx/noise"

// The shader has the same line: `gfxFbm2(place.xz * 0.125, 4) * 6.0`.
const groundAt = (x: f64, z: f64): f64 => noiseFbm2(x * 0.125, z * 0.125, 4) * 6.0

export function main(): i32 {
  // One square in four gets a rock, which stands on the ground there.
  for (let x: i32 = 0; x < 8; x++) {
    if (noiseHash2(toF64(x), 3.0) < 0.25) {
      const height = Math.round(groundAt(toF64(x), 3.0) * 100.0) / 100.0
      console.log(`rock at ${x}, ${height} up`)
    }
  }
  return 0
}
```

```
rock at 2, 3.75 up
rock at 3, 3.82 up
rock at 4, 3.89 up
rock at 7, 4.19 up
```

At a place that an `f32` holds exactly, such as a whole number, a hash is the
same number on both sides, so both choose the same squares for a rock. The
smooth functions are worked out in `f64` here and in `f32` in a shader, so they
come out near each other and not equal. Compare a height with a margin, not with
`===`.

The two sides drift apart as a place gets further from 0, because an `f32` keeps
only about seven digits of it. From 16,777,216 on either side it does not hold
every whole number, and the patterns part. `noiseFbm2` doubles its place for
each finer layer, so it gets there sooner. Keep places in the thousands.

This is for a pattern over a place: the same place answers the same number every
time. For one random number after another, such as a dice roll or a shuffled
deck, use `Rng` from
[`nish/random`](../../reference/random.md).

## An array that is too short

A matrix needs 16 elements, a set of planes 24, a ray 6, a quaternion 4 from its
offset on, and the point `quatRotate` writes 3 from its own. A shorter array is
not an error and not a panic: the call returns with `out` as it was, a cull sees
nothing and a ray meets nothing. A program built with `--deny-panics` can call
all seven modules, since no call can panic.
