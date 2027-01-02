# Models made in code

A game can make its models with a few calls instead of loading files.
`nish/gfx/solids` makes the shapes that [`nish/gfx/shapes`](gfx-math.md#basic-shapes)
does not: a capsule, an open pipe, part of a ring, an outline spun round like a
vase, an outline cut out of a sheet, and a lumpy ball for rocks and leaves.
`nish/gfx/merge` puts many shapes, each with its own place and colours, into one
mesh that one draw shows.

| You need | Reach for |
| --- | --- |
| a tree trunk, a pipe or a chimney with no ends | [`openCylinderShape`](#the-shapes) |
| an arch, a hook or a handle | [`torusPartShape`](#the-shapes) |
| an arm, a leg or a pill | [`capsuleShape`](#the-shapes) |
| a vase, a wheel, a lamp or a bell | [`latheShape`](#an-outline-spun-round) |
| a rock, a bush or the top of a tree | [`ballShape`](#a-lumpy-ball) |
| a star, a letter or a sign with thickness | [`extrudeShape`](#an-outline-with-thickness) |
| a leaf or a flag with none | [`flatShape`](#an-outline-with-thickness) |
| a target, or a halo on the floor | [`ringShape`](#the-shapes) |
| one mesh made of many coloured parts | [`GfxMerge`, `mergeShape`](#many-shapes-in-one-mesh) |

Every function is listed, with its parameters, in the reference of its module:
[`solids`](../../reference/gfx/solids.md), [`merge`](../../reference/gfx/merge.md) and
[`shapes`](../../reference/gfx/shapes.md).

All of these calls make new arrays. Make your models in `App.setup`, and draw
the meshes each frame.

## The shapes

Each function answers a `GfxShape`, the same class the
[basic shapes](gfx-math.md#basic-shapes) use: `vertices` and `indices`, the two
arrays `gfxMesh` takes. `shapeAttributes(desc)` of `nish/gfx/shapes` tells a
shader how a vertex is laid out.

| Call | What it makes |
| --- | --- |
| `openCylinderShape(top, bottom, height, around)` | the side of a cylinder or a cone, with no ends |
| `torusPartShape(radius, tube, around, along, angle)` | `angle` radians of a torus, with its two ends closed |
| `capsuleShape(radius, height, around, down)` | a cylinder with half a ball on each end, `height + 2 * radius` high in all |
| `latheShape(profile, around)` | an outline spun about the y axis |
| `ballShape(radius, detail, lumps, seed)` | a ball of triangles, as lumpy as you ask |
| `extrudeShape(outline, depth)` | a flat outline given thickness along z |
| `flatShape(outline)` | the outline alone, facing `+Z` |
| `ringShape(inner, outer, around)` | a flat ring, facing `+Y` |

The middle of a shape is at 0, 0, 0. For part of a torus, that is the middle of
the ring. An outline and a profile stay at the
coordinates you give them. An open cylinder, a flat outline and a ring have one
side, so they are not there from behind when you draw with `GFX_CULL_BACK`.

<!-- nish:ok -->
```ts
import { GFX_CULL_BACK, GfxShaderDesc, gfxMesh } from "nish/gfx/mesh"
import { GfxShape, shapeAttributes } from "nish/gfx/shapes"
import { capsuleShape, openCylinderShape, ringShape, torusPartShape } from "nish/gfx/solids"

const WGSL: string = `
struct Out { @builtin(position) at: vec4<f32>, @location(0) normal: vec3<f32> };
@vertex fn vs(@location(0) place: vec3<f32>, @location(1) normal: vec3<f32>,
              @location(2) picture: vec2<f32>) -> Out {
  return Out(vec4<f32>(place.xy, 0.5 - place.z * 0.25, 1.0), normal);
}
@fragment fn fs(in: Out) -> @location(0) vec4<f32> {
  return vec4<f32>(in.normal * 0.5 + 0.5, 1.0);
}
`

const report = (name: string, shape: GfxShape): void => {
  console.log(`${name}: ${shape.vertices.length / 8} vertices, ${shape.indices.length / 3} triangles`)
}

export function main(): i32 {
  const arm = capsuleShape(0.2, 0.6, 16, 6)
  report("arm", arm)
  report("trunk", openCylinderShape(0.2, 0.35, 3.0, 12))
  report("arch", torusPartShape(1.0, 0.2, 24, 12, toF32(Math.PI)))
  report("halo", ringShape(0.6, 0.8, 48))

  // In a game, these lines are in `App.setup`. This program opens no window,
  // so there is no GPU to send the arm to, and `gfxMesh` answers -1.
  const desc = new GfxShaderDesc(WGSL)
  shapeAttributes(desc)
  desc.cull = GFX_CULL_BACK
  console.log(gfxMesh(arm.vertices, arm.indices))
  return 0
}
```

```
arm: 236 vertices, 384 triangles
trunk: 26 vertices, 24 triangles
arch: 351 vertices, 600 triangles
halo: 96 vertices, 96 triangles
-1
```

`torusPartShape` starts on the `+X` axis and turns the way `mat4RotateY` does,
toward `-Z`. An `angle` above a full turn is held to one. The `top` of an open
cylinder may be 0, which makes the side of a cone, and its `bottom` may not.

## An outline spun round

`latheShape` takes a profile: x, y pairs, from the bottom up, where x is the
distance from the y axis and may not be below 0. The surface is smooth from
point to point. Give a point twice to make a sharp edge there. Start and finish
at an x of 0 to close the two ends.

<!-- nish:ok -->
```ts
import { latheShape } from "nish/gfx/solids"

export function main(): i32 {
  // A cup: a flat foot with a sharp edge, a round side, and an open top.
  const profile: f64[] = [0, 0, 0.4, 0, 0.4, 0, 0.6, 0.4, 0.65, 0.9]
  const cup = latheShape(profile, 24)
  console.log(cup.vertices.length / 8)
  console.log(cup.indices.length / 3)
  return 0
}
```

```
124
120
```

The outside is to the right of the way the profile goes, so one that goes
from the top down is seen from inside. The cup above has no inside. To give it one,
go on over the rim and back down, a little nearer the axis.

## A lumpy ball

`ballShape` has 20 × 4<sup>detail</sup> triangles, with
`detail` from 0 to 5. `lumps`, from 0 to 1, moves each corner in or out by up to
that share of the radius. The same `seed` always gives the same ball, so a few
seeds make a few different rocks.

The normals of a lumpy ball still point straight out from its middle, so it is
lit softly, as a round ball is. That suits leaves and bushes. For a rock with
hard faces, work out the normal in the fragment shader, from `dpdx` and `dpdy` of
the place.
Its picture coordinates go a little past 1, to close the seam, so give it a
picture that repeats, as every picture of [`nish/gfx/image`](../../reference/gfx/image.md)
does.

## An outline with thickness

`extrudeShape` and `flatShape` take an outline: 3 to 256 points as x, y pairs,
either way round. The last point joins the first by itself, so do not repeat it.

<!-- nish:ok -->
```ts
import { extrudeShape, flatShape } from "nish/gfx/solids"

// A star of five points, one unit from its middle to a tip.
const star = (): f64[] => {
  const outline: f64[] = []
  for (let i: i32 = 0; i < 10; i++) {
    const turn = (toF64(i) * Math.PI) / 5.0
    const out: f64 = i % 2 === 0 ? 1.0 : 0.4
    outline.push(out * Math.sin(turn))
    outline.push(out * Math.cos(turn))
  }
  return outline
}

export function main(): i32 {
  const badge = extrudeShape(star(), 0.2)
  console.log(badge.vertices.length / 8)
  console.log(badge.indices.length / 3)
  console.log(flatShape(star()).indices.length / 3)

  // An odd length is not a list of pairs.
  const odd: f64[] = [0, 0, 1, 0, 1]
  console.log(flatShape(odd).vertices.length)
  return 0
}
```

```
60
36
8
0
```

An outline may bend inward, as the star does, but its edges must not
cross or touch. Some outlines that cross give an empty shape, and others give one with parts
missing or drawn twice. There are no holes and no rounded edges.

## Many shapes in one mesh

A tree is a trunk and some leaves, and a house is a few dozen boxes. Drawing
each as its own mesh costs a draw call for each. A `GfxMerge` copies them all
into one mesh, and each keeps its own colour:

<!-- nish:ok -->
```ts
import { mat4Translate } from "nish/gfx/mat4"
import { GfxMerge, mergeAttributes, mergeShape } from "nish/gfx/merge"
import { GFX_CULL_BACK, GfxShaderDesc, gfxMesh } from "nish/gfx/mesh"
import { ballShape, openCylinderShape } from "nish/gfx/solids"
import { WGSL_SRGB } from "nish/gfx/wgsl"

const WGSL: string = `
struct Out { @builtin(position) at: vec4<f32>, @location(0) colour: vec3<f32> };
@vertex fn vs(@location(0) place: vec3<f32>, @location(1) normal: vec3<f32>,
              @location(2) picture: vec2<f32>, @location(3) colour: vec3<f32>) -> Out {
  let light = 0.4 + 0.6 * max(normal.y, 0.0);
  return Out(vec4<f32>(place.xy * 0.25, 0.5 - place.z * 0.1, 1.0), colour * light);
}
@fragment fn fs(in: Out) -> @location(0) vec4<f32> {
  return vec4<f32>(gfxToSrgb(in.colour), 1.0);
}
`

const PLACE: Float32Array = new Float32Array(16)

export function main(): i32 {
  const tree = new GfxMerge()

  // The bark repeats 3 times round the trunk and 2 times up it.
  mat4Translate(PLACE, 0.0, 1.0, 0.0)
  mergeShape(tree, openCylinderShape(0.15, 0.25, 2.0, 10), PLACE, 0x4a3420, 0x6b4c30, 3.0, 2.0)

  // The leaves are darker at the bottom than at the top.
  mat4Translate(PLACE, 0.0, 2.6, 0.0)
  mergeShape(tree, ballShape(1.0, 2, 0.25, 7), PLACE, 0x1f4a26, 0x4f9a4a, 1.0, 1.0)
  console.log(tree.vertexCount())

  const desc = new GfxShaderDesc(WGSL_SRGB + WGSL)
  mergeAttributes(desc)
  desc.cull = GFX_CULL_BACK
  console.log(desc.vertexStride)
  // -1, because this program opens no window.
  console.log(gfxMesh(tree.vertices(), tree.indices()))
  return 0
}
```

```
322
44
-1
```

`mergeShape(mesh, shape, place, low, high, across, down)` takes:

- `place`: a matrix from [`nish/gfx/mat4`](gfx-math.md#placing-a-thing) that
  moves, turns and sizes the shape. The normals follow it, also when a shape is
  stretched or mirrored.
- `low` and `high`: two colours as `0xRRGGBB`, for the lowest and the highest
  point of the shape before it is placed. The colour between them is blended by
  height. Give the same colour twice for a plain one.
- `across` and `down`: how many times a picture repeats over the shape. The
  picture has to be one that repeats.

`mergeAttributes(desc)` gives a shader the place, the normal, the picture
coordinates and the colour, as locations 0 to 3. The attributes of an
[instance](gfx-games.md#meshes) start at 4, so a wood of these trees is still one mesh.
The colour is in linear light, which is what a shader adds and multiplies. If
your shader writes straight to the screen, turn the result back with `gfxToSrgb`, as
this one does. It is in `WGSL_SRGB` of
[`nish/gfx/wgsl`](../../reference/gfx/wgsl.md).

### When the mesh is full

A mesh has room for 65,536 vertices. `mergeShape` answers `false`, and leaves the
mesh as it was, when the shape does not fit. Send what you have, clear the
mesh, and go on:

<!-- nish:ok -->
```ts
import { mat4Translate } from "nish/gfx/mat4"
import { GfxMerge, mergeShape } from "nish/gfx/merge"
import { gfxMesh } from "nish/gfx/mesh"
import { capsuleShape } from "nish/gfx/solids"

const PLACE: Float32Array = new Float32Array(16)

export function main(): i32 {
  const post = capsuleShape(0.1, 1.0, 32, 16)
  const mesh = new GfxMerge()
  const sent: i32[] = []
  for (let i: i32 = 0; i < 100; i++) {
    mat4Translate(PLACE, toF32(i), 0.0, 0.0)
    if (!mergeShape(mesh, post, PLACE, 0x808080, 0xffffff, 1.0, 1.0)) {
      console.log(`full with ${mesh.vertexCount()} vertices`)
      sent.push(gfxMesh(mesh.vertices(), mesh.indices()))
      mesh.clear()
      mergeShape(mesh, post, PLACE, 0x808080, 0xffffff, 1.0, 1.0)
    }
  }
  sent.push(gfxMesh(mesh.vertices(), mesh.indices()))
  console.log(`${sent.length} meshes, the last of ${mesh.vertexCount()} vertices`)
  return 0
}
```

```
full with 64960 vertices
2 meshes, the last of 47040 vertices
```

`clear` keeps the room the mesh has grown to, so filling it again does not grow
it again. All the meshes of a program share one amount of room on the GPU, which
[Meshes](gfx-games.md#meshes) states.

`mergeShape` also answers `false` for an empty shape, and for a `place` that
has fewer than 16 numbers, has one that is not finite, or is a projection such
as `mat4Perspective` writes. A `place` that squashes the shape flat is refused too.
One that only makes it thin is accepted, but one that stretches it thousands of
times longer one way than another may be refused as flat.

## A shape that cannot be made

A call never stops your program. A size that is not a finite number above 0 and a
list of odd length each give a shape with empty arrays, which `gfxMesh` refuses
with -1 and `mergeShape` with `false`.

A count outside its range also gives a shape with empty arrays. This differs from
`nish/gfx/shapes`, which moves a count to the nearer end of its range. `around` and
`along` go from 3 to 256, and the `down` of a capsule from 1 to 128.

A shape can have its arrays and still be too big: `capsuleShape(0.5, 1.0, 256, 128)`
has 66,304 vertices. `mergeShape` refuses a shape of more than 65,536 vertices, and
`gfxMesh` an index above 65,535.
