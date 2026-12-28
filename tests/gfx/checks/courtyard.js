// WP113 S7: examples/gfx/demos/courtyard.ts, the courtyard at dusk. The demo
// is linked natively (kit.link builds under --profile debug) and draws one
// fixed 320x180 frame, which is matched to its golden grid and held to the
// frame Chromium draws of courtyard-page.ts, the same scene in a page.
//
// Then each part of the picture is shown to be in use. PROBES is one
// measurement a part, each with a bound the demo's frame keeps. Every copy in
// COPIES has only that part taken out, and it must break that part's bound
// and keep every other one, so a copy fails for its own part and not for
// being different. The sign is the one part no copy takes out: the demo is run
// where courtyard-sign.png is not, natively and in a page, and must lose its
// sign, keep the rest and go on. Culling is held four ways: fewer objects
// drawn than there are, a picture within CULLED_MOST of the one with culling
// off, the same picture to the last bit with the culled objects moved out of
// sight, and a copy that culls too much drawing another picture. Easing is
// held by the camera's pose against the pose it is going to, and by two frame
// rates agreeing.
//
// Last, the input: --play pushes mouse and finger events, and the --held line
// says where the camera is going and which spheres were chosen.
//
// The kit's budget: one link, one for QUICK, one for FAR_AWAY and one for each
// of COPIES, two browser pages, and every run within its frame limit.
import * as fs from "node:fs"
import * as path from "node:path"
import { spawnSync } from "node:child_process"
import { inflateSync } from "node:zlib"
import { demoKit } from "../demo-kit.js"
import { SIGN_HEIGHT, SIGN_WIDTH, signPixels } from "../../gfx-demos/sign.mjs"
import { pngOf } from "../picture-make.mjs"
import { gfxPrefix } from "./game.js"

const DEMOS = path.join("examples", "gfx", "demos")
const DEMO = path.join(DEMOS, "courtyard.ts")
const PAGE = path.join(DEMOS, "courtyard-page.ts")
const SIGN = path.join(DEMOS, "web", "courtyard-sign.png")

// Each refused before a window opens, with the flag named: out of range, not
// a number, no value; and for --play not whole events, a gap, a kind past the
// last, a kind between two, and one event past the 80 there is room for.
const BAD_FLAGS = [
  ["--frame-ms", "0"],
  ["--frame-ms", "-5"],
  ["--frame-ms", "1001"],
  ["--frame-ms", "x"],
  ["--frame-ms"],
  ["--scale", "0.4"],
  ["--scale", "1.1"],
  ["--scale", "x"],
  ["--scale"],
  ["--play", "1,2"],
  ["--play", "1,0,0,,5"],
  ["--play", "1,0,0,x,5"],
  ["--play", "1,0,0, ,5"],
  ["--play", "1,0,0,100001,5"],
  ["--play", "1,0,0,-100001,5"],
  ["--play", "1,-1,0,1,1"],
  ["--play", "1,8,0,1,1"],
  ["--play", "1,0.5,0,1,1"],
  ["--play", Array(81).fill("1,1,0,1,1").join()],
  ["--play"],
]

// The frame read back: the camera's first pose, one fixed step in. Its 64x36
// grid of 5 by 5 pixel cells is the mean of 25 pixels, so a device's rounding
// moves a cell by a few; the bound leaves the nave's room for Metal and WARP.
const SIZE = ["--offscreen", "--size", "320x180", "--time", "0"]
const SMALL = ["--offscreen", "--size", "32x18", "--time", "0"]
const FRAME = [...SIZE, "--frames", "1", "--held", "--grid", "--rgba"]
const GRID_TOLERANCE = 8
// How far the browser's frame may sit from the native one's. An edge between
// two shapes, a joint between two tiles or a point of the reflection in a
// sphere falls to one side on one device and to the other on the next: the
// worst of them is 105 apart between SwiftShader and lavapipe. So the bound on
// one pixel only catches a frame drawn wrong as a whole. The mean distance and
// the share of pixels more than NEAR apart hold the frame close: 0.98 and 0.003
// between SwiftShader and Mesa 25.2.8's lavapipe, 0.74 and 0.004 with 26.2.4's.
// A copy without one part of the picture is past both; the nearest, without its
// bumps, is at 1.75 and 0.039 on the older Mesa, 1.57 and 0.038 on the newer.
const COMPARE_TOLERANCE = 160
const MEAN_MOST = 1.3
const NEAR = 12
const FAR_SHARE = 0.02

/** How bright a pixel is. */
const brightness = ([r, g, b]) => 0.2126 * r + 0.7152 * g + 0.0722 * b

/** Red's share of a pixel, in hundredths: the picture's colour with its shading divided out. */
const redness = ([r, g, b]) => (100 * r) / Math.max(1, r + g + b)

/** How much more red than blue a pixel has. */
const warmth = ([r, , b]) => r - b

/** A 320x180 RGBA frame's pixels in a box, a row an array; x1 and y1 are one past the last. */
const boxOf = (frame, [x0, y0, x1, y1]) =>
  Array.from({ length: y1 - y0 }, (_, row) =>
    Array.from({ length: x1 - x0 }, (_unused, column) => {
      const at = ((y0 + row) * 320 + x0 + column) * 4
      return frame.slice(at, at + 3)
    })
  )

const meanOf = (values) => values.reduce((sum, v) => sum + v, 0) / values.length

/** The mean brightness of a box. */
const meanIn = (frame, box) => meanOf(boxOf(frame, box).flat().map(brightness))

/** The brightest pixel of a box. */
const mostIn = (frame, box) => Math.max(...boxOf(frame, box).flat().map(brightness))

/** How much `of` changes from a pixel to the next across and down a box, on average. */
const roughIn = (frame, box, of) => {
  const rows = boxOf(frame, box).map((row) => row.map(of))
  const steps = rows.flatMap((row, y) =>
    row.flatMap((v, x) => [
      ...(x > 0 ? [Math.abs(v - row[x - 1])] : []),
      ...(y > 0 ? [Math.abs(v - rows[y - 1][x])] : []),
    ])
  )
  return meanOf(steps)
}

// One measurement for each part of the picture, on the 320x180 frame. `keeps`
// is the demo's bound; beside each is what lavapipe measured for the demo,
// the nearest any other copy came, and the copy without that part. A bound
// sits about half way, so a device's rounding does not reach it.
const PROBES = {
  // The bricks' colours on the lit left wall: 1.07, 1.06, 0.16.
  images: { of: (f) => roughIn(f, [22, 42, 50, 53], redness), keeps: (v) => v > 0.5 },
  // The tiles' joints at the front of the floor: 12.2, 10.6, 8.4.
  bumps: { of: (f) => roughIn(f, [78, 136, 102, 152], brightness), keeps: (v) => v > 9.5 },
  // The sun's shine on the middle sphere over its shaded side: 139, 137, 49.
  light: {
    of: (f) => mostIn(f, [164, 80, 180, 96]) - meanIn(f, [144, 72, 158, 84]),
    keeps: (v) => v > 90,
  },
  // The left wall in a shadow over the same wall lit: 0.56, 0.57, 1.05.
  shadow: {
    of: (f) => meanIn(f, [28, 57, 50, 59]) / meanIn(f, [28, 46, 50, 52]),
    keeps: (v) => v < 0.75,
  },
  // The wall by a lamp's globe over the wall farther from it: 23.1, 22.1, 4.0.
  bloom: {
    of: (f) => meanIn(f, [287, 60, 291, 65]) - meanIn(f, [299, 60, 304, 65]),
    keeps: (v) => v > 13,
  },
  // The orange sun low on the sign over the board above it: 76.9, 76.9, 1.9.
  sign: {
    of: (f) =>
      meanOf(boxOf(f, [78, 45, 86, 48]).flat().map(warmth)) -
      meanOf(boxOf(f, [78, 41, 86, 43]).flat().map(warmth)),
    keeps: (v) => v > 40,
  },
}

/**
 * How many times rougher a frame whose edges are left as steps is, from pixel to
 * pixel, than the smoothed one: 9.94 against 8.64 on lavapipe, 1.15 times.
 */
const ROUGHER = 1.07

// Each copy: the part it loses, what is done to it, the file and the edits.
// The first five lose the part PROBES names. `also` is what else must be seen
// of a copy: what it does, whether it does, and what was measured.
const SCENE = "courtyard-scene.ts"
const CAMERA = "courtyard-camera.ts"
const POSES = [
  ["YAW", "yaw"],
  ["PITCH", "pitch"],
  ["DIST", "dist"],
]

/**
 * How far the culled picture may be from the one of every object: a color
 * channel of one pixel, and how many pixels differ. On lavapipe and WARP not
 * one does. On CI's Metal device 54 pixels do at the first pose, by 5 at most,
 * and 35 when turned, by 2. That is not the culling: each picture repeats
 * itself there to the last bit, no part of the picture taken out stops it, and
 * with the culled objects submitted out of sight (FAR_AWAY) it is the whole
 * picture to the last bit. So it follows how many instances a draw has; why
 * that device does so is not known. On lavapipe, each of the 184 objects that
 * show at the first pose moves a pixel by 13 or more when it alone is dropped,
 * so none of them can go missing within CULLED_MOST. The turned pose was not
 * measured so; there the exact comparison with FAR_AWAY is what tells.
 */
const CULLED_MOST = 8
const CULLED_PIXELS = 110

/**
 * The object the `culling-too-much` copy never draws. Of those in view at the
 * first pose it shows in the fewest pixels: 8 on lavapipe, moved by up to 45.
 */
const HIDDEN = 425

/**
 * Edits of gather() that make --cull-off send every object, with those the
 * culling drops a kilometer down, past the far plane: as many instances as
 * the whole picture, and only what the culling keeps near the view. `dropped`
 * is one more condition under which an object counts as dropped. Without
 * --cull-off the same objects are dropped as ever.
 */
const farAway = (dropped = "false") => [
  ["bits = all ? 15 : frustumSpheres4(", "bits = frustumSpheres4("],
  [
    "    if (((bits >>> (i & 3)) & 1) !== 0 && kept < COURTYARD_ROOM) {\n",
    `    const gone: boolean = ((bits >>> (i & 3)) & 1) === 0 || ${dropped}
    if ((all || !gone) && kept < COURTYARD_ROOM) {
`,
  ],
  [
    "GFX_MESH_INSTANCES[to + j] = COURTYARD_RECORDS[first + j]\n",
    "GFX_MESH_INSTANCES[to + j] = COURTYARD_RECORDS[first + j] - toF32(gone && j === 1 ? 1000.0 : 0.0)\n",
  ],
]

/** The demo itself, but for what farAway() does to --cull-off. */
const FAR_AWAY = { from: DEMOS, program: "courtyard.ts", target: SCENE, edits: farAway() }

const COPIES = [
  {
    name: "images",
    what: "its pictures read at their smallest level, one colour each",
    target: SCENE,
    edits: [
      [
        "picture += textureSampleLevel(colours, repeating, uv, layer, level) * part;",
        "picture += textureSampleLevel(colours, repeating, uv, layer, 9.0) * part;",
      ],
    ],
  },
  {
    name: "bumps",
    what: "its bumps left out",
    target: SCENE,
    edits: [
      ["let normal = normalize(alongU * tilt.x + alongV * tilt.y + flat * tilt.z);", "let normal = flat;"],
    ],
  },
  {
    name: "light",
    what: "a flat share of the colour for the sun's light",
    target: SCENE,
    edits: [
      [
        "light = gfxLight(normal, toEye, sun.xyz, colour, blunt, metal) * warm",
        "light = 0.3 * colour * warm",
      ],
    ],
  },
  {
    name: "shadow",
    what: "every point lit by the sun",
    target: SCENE,
    edits: [
      [
        "let shade = gfxShadowSoft(map, nearer, inMap(in.place + flat * 0.05), frame[8].w);",
        "let shade = max(1.0, gfxShadowSoft(map, nearer, inMap(in.place + flat * 0.05), frame[8].w));",
      ],
    ],
  },
  {
    name: "bloom",
    what: "none of the bloom added",
    target: SCENE,
    edits: [["glow >= 0 ? BLOOM_SHARE : 0.0", "0.0"]],
  },
  {
    name: "every-lamp",
    what: "every lamp looked at for each object",
    target: SCENE,
    edits: [["for (var left = in.lamps; left != 0;", "for (var left = 1023; left != 0;"]],
    // The lamps left off an object are those too far to light any of it, so
    // looking at them all changes no pixel. A device may round one by a step.
    also: ({ mean }) => ["draws the picture of those within reach", mean < LAMPS_APART, `mean ${mean}`],
  },
  {
    name: "smoothing",
    what: "its edges left as steps",
    target: SCENE,
    edits: [["if (step > 0.06) {", "if (step > 9.0) {"]],
    also: ({ frame, own }) => {
      const [steps, smoothed] = [frame, own.frame].map((f) => roughIn(f, [0, 0, 320, 180], brightness))
      return ["changes more from pixel to pixel", steps > smoothed * ROUGHER, `${steps} against ${smoothed}`]
    },
  },
  {
    name: "culling",
    what: "every object drawn",
    target: SCENE,
    edits: [["STATE[WHOLE] !== 0.0", "STATE[WHOLE] !== 2.0"]],
    also: ({ h, own }) => [
      "is told by its count",
      h.drawn === h.total && h.total === own.total,
      JSON.stringify(h),
    ],
  },
  {
    name: "culling-too-much",
    what: "one small object in view never drawn",
    target: SCENE,
    edits: farAway(`i === ${HIDDEN}`),
    also: ({ h, own }) => ["draws one object less", h.drawn === own.drawn - 1, `${h.drawn} of ${own.drawn}`],
  },
  {
    name: "whole-target",
    what: "a last pass that reads past the part a smaller scale draws",
    target: SCENE,
    edits: [["return floor(u[1].xy + 0.001);", "return u[0].xy;"]],
    also: ({ exe, kit }) => {
      const { edge } = halfApart(exe, kit)
      return ["has another right and bottom edge at half the scale", edge > HALF_EDGE, `edge ${edge}`]
    },
  },
  {
    name: "easing",
    what: "its camera put at its goal at once",
    target: CAMERA,
    edits: POSES.map(([at, goal]) => [
      `dampTo(COURTYARD_CAMERA[COURTYARD_${at}], ${goal}, FOLLOW, dt)`,
      goal,
    ]),
    also: ({ exe, kit }) => {
      const { behind, there, shown } = easesIn(exe, kit)
      return ["is never behind it", !behind && there, shown]
    },
  },
  {
    name: "easing-by-the-frame",
    what: "its camera eased by a fifth a frame, not by the second",
    target: CAMERA,
    edits: POSES.map(([at, goal]) => [
      `dampTo(COURTYARD_CAMERA[COURTYARD_${at}], ${goal}, FOLLOW, dt)`,
      `COURTYARD_CAMERA[COURTYARD_${at}] + (${goal} - COURTYARD_CAMERA[COURTYARD_${at}]) * 0.2`,
    ]),
    also: ({ exe, kit }) => {
      const far = ratesApart(exe, kit)
      return ["is elsewhere at another frame rate", Number.isFinite(far) && far > RATES_APART, `${far} apart`]
    },
  },
]

// The camera's first pose: its yaw, pitch and distance.
const POSE = [-0.62, 0.17, 10.5]

// A drag 40 pixels across and 10 down with the wheel turned after it. The
// goal is then about 0.7 round, 0.18 up and 2.7 nearer.
const DRAG = [
  [1, 0, 0, 160, 20],
  [2, 1, 0, 200, 30],
  [3, 2, 0, 200, 30],
  [4, 3, 0, 0, -120],
]
/** Where the camera is at each frame of DRAG and after it: an event a frame, or all of it in the frame `every`. */
const easedEach = (exe, kit, every, frames, ms) =>
  smallEach(
    exe,
    kit,
    frames,
    ms,
    DRAG.map(([frame, ...rest]) => [every ?? frame, ...rest])
  )

/** The last of `easedEach`'s lines, or null. */
const eased = (...args) => easedEach(...args).at(-1) ?? null

// What sits where at the first pose, in pixels of the 320x180 frame: the
// middle sphere, the wall well above every sphere, and a floor's stretch.
const BALL = [159, 91]
const WALL = [140, 20]

// Each input case: its name, its events, and what the camera's goal and the
// chosen spheres come to. MOVED is a goal that turned, and STILL is one no
// further from where it began than the camera's own slow orbit takes it. A tap
// may slip by 0.03 of the window's shorter side, 5.4 pixels here.
const MOVED = "turned"
const STILL = "at rest"
const INPUTS = [
  [
    "a click on a sphere chooses it",
    [
      [1, 0, 0, ...BALL],
      [2, 2, 0, ...BALL],
    ],
    STILL,
    1,
  ],
  [
    "a click beside every sphere chooses none",
    [
      [1, 0, 0, ...WALL],
      [2, 2, 0, ...WALL],
    ],
    STILL,
    0,
  ],
  [
    "a mouse drag that ends on a sphere turns the view and chooses none",
    [
      [1, 0, 0, 60, 91],
      [2, 1, 0, 110, 91],
      [3, 1, 0, ...BALL],
      [4, 2, 0, ...BALL],
    ],
    MOVED,
    0,
  ],
  [
    "a mouse drag from a sphere and back to it chooses none",
    [
      [1, 0, 0, ...BALL],
      [2, 1, 0, 60, 91],
      [3, 1, 0, ...BALL],
      [4, 2, 0, ...BALL],
    ],
    STILL,
    0,
  ],
  [
    "a mouse that moves with no button down turns nothing",
    [
      [1, 1, 0, 60, 91],
      [2, 1, 0, 200, 30],
    ],
    STILL,
    0,
  ],
  [
    "a finger's tap on a sphere chooses it",
    [
      [1, 4, 7, ...BALL],
      [2, 6, 7, ...BALL],
    ],
    STILL,
    1,
  ],
  // A click may slip by 0.012 of the shorter side, 2.2 pixels here.
  [
    "a click that slips 2 pixels still chooses",
    [
      [1, 0, 0, ...BALL],
      [2, 1, 0, 161, 91],
      [3, 2, 0, 161, 91],
    ],
    null,
    1,
  ],
  [
    "a mouse that moves 4 pixels on a sphere drags, and chooses none",
    [
      [1, 0, 0, ...BALL],
      [2, 1, 0, 163, 91],
      [3, 2, 0, 163, 91],
    ],
    null,
    0,
  ],
  [
    "a finger that moves 8 pixels on a sphere drags, and chooses none",
    [
      [1, 4, 7, ...BALL],
      [2, 5, 7, 167, 91],
      [3, 6, 7, 167, 91],
    ],
    null,
    0,
  ],
  [
    "a finger's tap that slips 3 pixels still chooses",
    [
      [1, 4, 7, ...BALL],
      [2, 5, 7, 162, 91],
      [3, 6, 7, 162, 91],
    ],
    null,
    1,
  ],
  [
    "a finger's tap shorter than a frame chooses",
    [
      [1, 4, 7, ...BALL],
      [1, 6, 7, ...BALL],
    ],
    STILL,
    1,
  ],
  [
    "two fingers' taps on one pixel of a sphere, each shorter than a frame, choose it twice",
    [
      [1, 4, 0, ...BALL],
      [1, 6, 0, ...BALL],
      [4, 4, 0, ...BALL],
      [4, 6, 0, ...BALL],
    ],
    STILL,
    2,
  ],
  [
    // A page gives the new finger the id the old one had.
    "a tap still counts when another finger goes down before the frame ends",
    [
      [1, 4, 0, ...BALL],
      [2, 6, 0, ...BALL],
      [2, 4, 0, ...WALL],
      [3, 6, 0, ...WALL],
    ],
    STILL,
    1,
  ],
  [
    "a finger lifted and another put down across the picture in one frame turn nothing",
    [
      [1, 4, 0, 20, 91],
      [3, 6, 0, 20, 91],
      [3, 4, 0, 300, 91],
      [5, 6, 0, 300, 91],
    ],
    STILL,
    0,
  ],
  [
    "a finger's tap beside every sphere chooses none",
    [
      [1, 4, 7, ...WALL],
      [2, 6, 7, ...WALL],
    ],
    STILL,
    0,
  ],
  [
    "a finger's drag turns the view",
    [
      [1, 4, 1, 160, 20],
      [2, 5, 1, 200, 30],
      [3, 6, 1, 200, 30],
    ],
    MOVED,
    0,
  ],
  [
    "a finger's drag that ends on a sphere turns the view and chooses none",
    [
      [1, 4, 7, 60, 91],
      [2, 5, 7, 110, 91],
      [3, 5, 7, ...BALL],
      [4, 6, 7, ...BALL],
    ],
    MOVED,
    0,
  ],
  [
    // Closer together than a tap may slip, so only their number tells.
    "two fingers side by side on a sphere choose none",
    [
      [1, 4, 1, ...BALL],
      [1, 4, 2, 162, 91],
      [2, 6, 2, 162, 91],
      [3, 6, 1, ...BALL],
    ],
    null,
    0,
  ],
  [
    // A window losing focus lets the button and the fingers go where they
    // are, and only then says so: the release comes first, in the same frame.
    "a button held on a sphere while the window loses focus turns nothing after, and chooses none",
    [
      [1, 0, 0, ...BALL],
      [2, 2, 0, ...BALL],
      [2, 7, 0, 0, 0],
      [3, 7, 1, 0, 0],
      [4, 1, 0, 60, 91],
    ],
    STILL,
    0,
  ],
  [
    "a button held on a sphere while the window loses focus and has it back in one frame chooses none",
    [
      [1, 0, 0, ...BALL],
      [2, 2, 0, ...BALL],
      [2, 7, 0, 0, 0],
      [2, 7, 1, 0, 0],
    ],
    STILL,
    0,
  ],
  [
    "a button pressed on a sphere in the frame the window loses focus and has it back chooses none",
    [
      [2, 0, 0, ...BALL],
      [2, 2, 0, ...BALL],
      [2, 7, 0, 0, 0],
      [2, 7, 1, 0, 0],
    ],
    STILL,
    0,
  ],
  [
    "a finger held on a sphere while the window loses focus chooses none",
    [
      [1, 4, 7, ...BALL],
      [2, 6, 7, ...BALL],
      [2, 7, 0, 0, 0],
      [3, 7, 1, 0, 0],
    ],
    STILL,
    0,
  ],
  [
    "a finger held on a sphere while the window loses focus and has it back in one frame chooses none",
    [
      [1, 4, 7, ...BALL],
      [2, 6, 7, ...BALL],
      [2, 7, 0, 0, 0],
      [2, 7, 1, 0, 0],
    ],
    STILL,
    0,
  ],
  [
    "a finger still down after the window loses focus, its release never read, turns nothing after, and chooses none",
    [
      [1, 4, 7, ...BALL],
      [2, 7, 0, 0, 0],
      [3, 7, 1, 0, 0],
      [4, 5, 7, 60, 91],
      [5, 6, 7, 60, 91],
    ],
    STILL,
    0,
  ],
  [
    "a button pressed on a sphere while the window is not in front chooses none",
    [
      [1, 7, 0, 0, 0],
      [3, 0, 0, ...BALL],
      [4, 2, 0, ...BALL],
    ],
    STILL,
    0,
  ],
  [
    "a finger pressed on a sphere while the window is not in front chooses none",
    [
      [1, 7, 0, 0, 0],
      [3, 4, 7, ...BALL],
      [4, 6, 7, ...BALL],
    ],
    STILL,
    0,
  ],
  [
    // The loss is of one frame: the mouse works again once focus is back.
    "a button pressed after the window has focus back chooses once",
    [
      [1, 7, 0, 0, 0],
      [2, 7, 1, 0, 0],
      [4, 0, 0, ...BALL],
      [5, 2, 0, ...BALL],
    ],
    STILL,
    1,
  ],
  [
    "a tap the system also sends as a mouse click chooses once",
    [
      [1, 4, 7, ...BALL],
      [1, 0, 0, ...BALL],
      [2, 6, 7, ...BALL],
      [2, 2, 0, ...BALL],
    ],
    STILL,
    1,
  ],
]

// The sizes a window may be dragged to: as narrow, as short and as small as
// it goes, and wider than any screen is tall for.
const SIZES = ["320x20", "20x320", "1x1", "2000x10"]

/** The JSON line a run printed that opens with the field `first`, or null. */
const lineOf = (ran, first) => {
  const line = (ran?.stdout ?? "").split("\n").find((l) => l.startsWith(`{"${first}"`))
  try {
    return line ? JSON.parse(line) : null
  } catch {
    return null
  }
}

/** The --held line a run printed, or null. */
const held = (ran) => lineOf(ran, "ready")

/** The --held-each lines a run printed: one after each frame, the first at 0. */
const heldEach = (ran) =>
  (ran?.stdout ?? "")
    .split("\n")
    .filter((l) => l.startsWith("each "))
    .map((l) => JSON.parse(l.slice(5)))

/** The harness's line a run printed, or null. */
const benched = (ran) => lineOf(ran, "demo")

/** How far apart two poses are, at most, over yaw, pitch and distance. */
const apart = (a, b) => Math.max(...a.map((v, i) => Math.abs(v - b[i])))

/** The --rgba line a run printed, as bytes, or an empty array. */
const rgbaOf = (ran) => {
  const line = (ran?.stdout ?? "").split("\n").find((l) => l.startsWith("rgba "))
  return line ? [...Buffer.from(line.slice(5), "hex")] : []
}

/** How far two RGBA frames of one size sit apart: the mean distance of their r, g and b bytes (alpha is left out, both frames being opaque), and the share of pixels with a color channel more than NEAR apart. */
const distance = (a, b) => {
  if (a.length !== b.length || a.length === 0) {
    return { mean: Number.POSITIVE_INFINITY, far: 1 }
  }
  let sum = 0
  let far = 0
  for (let i = 0; i < a.length; i += 4) {
    let most = 0
    for (let c = 0; c < 3; c++) {
      const d = Math.abs(a[i + c] - b[i + c])
      sum += d
      most = Math.max(most, d)
    }
    if (most > NEAR) {
      far++
    }
  }
  return { mean: sum / ((a.length / 4) * 3), far: far / (a.length / 4) }
}

/** Which pixels of two RGBA frames of SIZE differ: how many, by how much at most, and where that is. */
const furthest = (a, b) => {
  let [pixels, most, at] = [0, 0, 0]
  for (let i = 0; i < Math.min(a.length, b.length); i += 4) {
    const d = Math.max(...[0, 1, 2].map((c) => Math.abs(a[i + c] - b[i + c])))
    pixels += d > 0 ? 1 : 0
    if (d > most) {
      ;[most, at] = [d, i / 4]
    }
  }
  return { pixels, most, x: at % 320, y: Math.floor(at / 320) }
}

/**
 * How far the frame drawn at half the scale may be from a frame of half the
 * size: over the whole of it, and over its last column and row. Lavapipe
 * measured 0.27 and 0.22. A last pass that reads past the drawn part has 3.6
 * at the edge, and one that darkens the corners by the whole size 3.3 overall.
 */
const HALF_MEAN = 1
const HALF_EDGE = 1

/**
 * The frame at half the scale against one of half the size, which draws the
 * same pixels. Each drawn pixel is spread over about two by two with its
 * neighbors mixed in, so the small frame is mixed alike, 1 to 6 to 1 each way.
 */
const halfApart = (exe, kit) => {
  const [wide, high] = [160, 90]
  const flags = ["--time", "0", "--frames", "1", "--rgba"]
  const spread = rgbaOf(kit.run(exe, ["--offscreen", "--size", "320x180", "--scale", "0.5", ...flags]))
  const small = rgbaOf(kit.run(exe, ["--offscreen", "--size", "160x90", ...flags]))
  if (spread.length !== wide * high * 16 || small.length !== wide * high * 4) {
    return { mean: Number.NaN, edge: Number.NaN }
  }
  const smallAt = (x, y, c) =>
    small[(Math.min(high - 1, Math.max(0, y)) * wide + Math.min(wide - 1, Math.max(0, x))) * 4 + c]
  const across = (x, y, c) => (smallAt(x - 1, y, c) + 6 * smallAt(x, y, c) + smallAt(x + 1, y, c)) / 8
  const all = []
  const last = []
  for (let i = 0; i < wide * high * 3; i++) {
    const c = i % 3
    const x = Math.floor(i / 3) % wide
    const y = Math.floor(i / 3 / wide)
    const at = (y * 2 * 320 + x * 2) * 4 + c
    const mixed = (spread[at] + spread[at + 4] + spread[at + 1280] + spread[at + 1284]) / 4
    const d = Math.abs(mixed - (across(x, y - 1, c) + 6 * across(x, y, c) + across(x, y + 1, c)) / 8)
    all.push(d)
    if (x === wide - 1 || y === high - 1) {
      last.push(d)
    }
  }
  return { mean: meanOf(all), edge: meanOf(last) }
}

/** The grid lines a run printed: every line of `r,g,b` cells. */
const gridOf = (ran) =>
  (ran?.stdout ?? "")
    .split("\n")
    .filter((l) => /^\d+,\d+,\d+( |$)/.test(l))
    .join("\n")

/** courtyard-page.ts built for wasm32 in a directory of its own, with the sign's picture beside it: the directory, or null. */
const pageDir = ({ has, check, skip, shown, nish, root, buildDir }) => {
  if (!has("clang") || !(has("wasm-ld") || has("wasm-ld-18"))) {
    skip(
      "gfx: clang or wasm-ld not on PATH, so examples/gfx/demos/courtyard-page.ts is not built for the browser"
    )
    return null
  }
  const dir = path.join(buildDir, "gfx-courtyard-web")
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const compiled = spawnSync(
    nish,
    [PAGE, "--target", "wasm32", "--emit-dts", path.join(dir, "main.d.ts"), "-o", `${dir}${path.sep}`],
    { cwd: root, encoding: "utf8" }
  )
  const lls = compiled.status === 0 ? fs.readdirSync(dir).filter((f) => f.endsWith(".ll")) : []
  const linked =
    compiled.status === 0
      ? spawnSync(
          "bash",
          [
            path.join(root, "scripts", "build.sh"),
            ...lls.map((f) => path.join(dir, f)),
            path.join(root, "runtime", "runtime-wasm.c"),
            "-o",
            path.join(dir, "main.wasm"),
            "--profile",
            "wasm-host",
          ],
          { cwd: root, encoding: "utf8" }
        )
      : compiled
  check(
    "gfx: examples/gfx/demos/courtyard-page.ts builds for wasm32 with its loader",
    linked.status === 0 && fs.existsSync(path.join(dir, "main.wasm")),
    shown(linked)
  )
  if (linked.status !== 0) {
    return null
  }
  fs.copyFileSync(path.join(root, SIGN), path.join(dir, path.basename(SIGN)))
  return dir
}

/** The page in `dir` drawn by nish/page/gfx in Chromium: its pixels, or null. `sign` is the state its sign ends in. */
const browserFrame = ({ check, skip, shown, root }, dir, sign) => {
  const read = spawnSync(
    process.execPath,
    [path.join(root, "tests", "gfx", "chromium.js"), dir, "--gfx", "--frames", "3", "--after", "drawn"],
    { cwd: root, encoding: "utf8", timeout: 180000, maxBuffer: 64 * 1024 * 1024 }
  )
  let answer = null
  try {
    answer = JSON.parse(read.stdout)
  } catch {
    answer = { error: shown(read) }
  }
  if (answer.skip !== undefined) {
    skip(`gfx: ${answer.skip}, so examples/gfx/demos/courtyard-page.ts is not drawn in the browser`)
    return null
  }
  if (answer.adapter === false) {
    skip(
      "gfx: no GPU adapter answered (Chromium's WebGPU), so examples/gfx/demos/courtyard-page.ts is not drawn in the browser"
    )
    return null
  }
  const pixels = answer.pixels ?? []
  const scenes = /^ready 1 scenes (\d+) objects (\d+) sign (\d)$/.exec(String(answer.answered ?? ""))
  check(
    `gfx: nish/page/gfx builds examples/gfx/demos/courtyard-page.ts's scene and draws the courtyard ${sign === HUNG ? "with its sign" : "without its sign's file"} and with no device error`,
    answer.error === undefined &&
      answer.running === true &&
      answer.errors?.length === 0 &&
      answer.failures?.length === 0 &&
      scenes !== null &&
      Number(scenes[1]) >= 3 &&
      Number(scenes[3]) === sign,
    JSON.stringify({ ...answer, pixels: pixels.length })
  )
  return pixels
}

// The states of a picture the page's answer can name: GFX_PICTURE_READY and GFX_PICTURE_FAILED.
const HUNG = 2
const NO_FILE = 3

/** The probes `frame` breaks, each with what it measured. */
const broken = (frame) =>
  Object.entries(PROBES)
    .map(([name, probe]) => [name, probe.of(frame)])
    .filter(([name, value]) => !PROBES[name].keeps(value))

/**
 * How red the board is where the sign hangs. Bare, it is the wall's stone, 189;
 * a board that reads a picture not there yet is black, 49.
 */
const boardOf = (frame) =>
  meanOf(
    boxOf(frame, [78, 45, 86, 48])
      .flat()
      .map(([r]) => r)
  )
const BARE_BOARD = 120

/** The names of the probes `frame` breaks. */
const lostIn = (frame) =>
  broken(frame)
    .map(([name]) => name)
    .join()

/**
 * A PNG pngOf packed: its header, then its rows inflated. The packed bytes
 * are zlib's to choose, and another version of it may choose others.
 */
const unpacked = (png) =>
  Buffer.concat([png.subarray(0, 33), inflateSync(png.subarray(41, 41 + png.readUInt32BE(33)))])

/**
 * The sign's file: it is the picture sign.mjs paints, and the demo run from a
 * directory without it draws the same objects and loses only the sign.
 */
const signChecks = ({ check, shown, root, buildDir }, { exe, h }) => {
  const [kept, painted] = [
    fs.readFileSync(path.join(root, SIGN)),
    pngOf(SIGN_WIDTH, SIGN_HEIGHT, signPixels()),
  ].map(unpacked)
  check(
    "gfx: courtyard-sign.png is the picture tests/gfx-demos/sign.mjs paints",
    kept.equals(painted),
    `${kept.length} bytes, not the ${painted.length} painted: run node tests/gfx-demos/sign.mjs`
  )
  const empty = path.join(buildDir, "gfx-courtyard-no-sign")
  fs.rmSync(empty, { recursive: true, force: true })
  fs.mkdirSync(empty, { recursive: true })
  const ran = spawnSync(exe, FRAME, { cwd: empty, encoding: "utf8", timeout: 120000 })
  const [frame, bare] = [rgbaOf(ran), held(ran)]
  check(
    "gfx: the courtyard run where its sign's file is not draws every object, and loses its sign to bare stone and nothing else",
    ran.status === 0 &&
      bare?.ready === 1 &&
      bare.scenes === 1 &&
      bare.drawn === h.drawn &&
      bare.total === h.total &&
      frame.length > 0 &&
      lostIn(frame) === "sign" &&
      boardOf(frame) > BARE_BOARD,
    frame.length > 0 ? `${lostIn(frame)} ${PROBES.sign.of(frame)} ${boardOf(frame)}` : shown(ran)
  )
}

/** Whether the camera is put behind its goal and gets there, what it measured, and the pose after six frames of 50 ms. */
const easesIn = (exe, kit) => {
  const early = eased(exe, kit, null, 6, 16)
  const lates = easedEach(exe, kit, null, 24, 50)
  const late = lates.at(-1) ?? null
  // A sixtieth of a second a frame: two frames after the wheel the camera has
  // most of the way to go. Twenty frames of 50 ms after it, it is there.
  const behind = early !== null && apart(early.pose, early.goal) > 0.5
  const there = late !== null && apart(late.pose, late.goal) < 0.01
  return { behind, there, sixth: lates[5] ?? null, shown: JSON.stringify({ early, late }) }
}

/** How far apart the camera is after the same half second at 60 frames a second and at 30. */
const ratesApart = (exe, kit) => {
  // The first frame is one step long, so the events come at the same time:
  // after one frame of 32 ms, or two of 16.
  const fast = eased(exe, kit, 2, 30, 16)
  const slow = eased(exe, kit, 1, 15, 32)
  return fast === null || slow === null ? Number.POSITIVE_INFINITY : apart(fast.pose, slow.pose)
}
// The pose one half second in: 0.00003 apart eased by the second, 0.2 by the frame.
const RATES_APART = 0.01

/** The held line after each of `frames` frames of `ms` with `events` pushed, in a picture of `size`: an empty array when the run failed, or stopped short. */
const playedEach = (exe, kit, frames, ms, events, size = SIZE) => {
  const lines = heldEach(
    kit.run(exe, [
      ...size,
      "--held-each",
      "--frames",
      String(kit.frames(frames)),
      "--frame-ms",
      String(ms),
      ...(events.length === 0 ? [] : ["--play", events.join()]),
    ])
  )
  return lines.length === frames ? lines : []
}

/**
 * `playedEach` in a picture a tenth as wide and high, with the events' pixels a
 * tenth as well, for a run that reads the camera and no pixel: a drag turns it
 * by its share of the picture, and a small one is drawn in half the time. An
 * event's pixel is whole, so what is given here is a multiple of ten.
 */
const smallEach = (exe, kit, frames, ms, events) =>
  playedEach(
    exe,
    kit,
    frames,
    ms,
    events.map(([frame, kind, which, x, y]) =>
      kind === 3 ? [frame, kind, which, x, y] : [frame, kind, which, x / 10, y / 10]
    ),
    SMALL
  )

/** The last of `smallEach`'s lines, or null. */
const smallFor = (...args) => smallEach(...args).at(-1) ?? null

/** A drag of `down` pixels, then the wheel by `wheel`, which is positive towards the person and backs away. */
const pulled = (down, wheel) => [
  [1, 0, 0, 100, 0],
  [2, 1, 0, 100, down],
  [3, 2, 0, 100, down],
  [4, 3, 0, 0, wheel],
]

/** What the camera may not do, whatever the input and however long a frame takes. */
const cameraChecks = (helpers, kit, exe, longest) => {
  const { check } = helpers
  const long = eased(exe, kit, null, 6, 1000)
  check(
    "gfx: a frame of a second moves the courtyard's camera as one of 50 ms does",
    long !== null && longest !== null && apart(long.pose, longest.pose) === 0,
    JSON.stringify({ long, longest })
  )

  // The goal's second number is the pitch and its third the distance.
  for (const [name, events, pitch, dist] of [
    ["down and the wheel up stop at the highest, nearest", pulled(9000, -90000), 0.95, 6],
    ["up and the wheel down stop at the lowest, farthest", pulled(-9000, 90000), 0.1, 12],
  ]) {
    const h = smallFor(exe, kit, 6, 16, events)
    check(
      `gfx: in the courtyard a long drag ${name} view`,
      h !== null && apart(h.goal.slice(1), [pitch, dist]) < 1e-6,
      JSON.stringify(h)
    )
  }

  // It turns 0.09 of a radian a second, which fades in over the first one. A
  // drag that has just ended is left alone for three.
  const left = smallEach(exe, kit, 100, 50, [])
  const alone = left.at(-1) ?? null
  const dragged = smallEach(exe, kit, 105, 50, pulled(0, 0))
  const [soon, before, after] = [10, 55, 105].map((frames) => dragged[frames - 1] ?? null)
  const turned = (from, to) => (from === null || to === null ? Number.NaN : to.goal[0] - from.goal[0])
  check(
    "gfx: the courtyard's camera turns by itself from the start, and again three seconds after a drag",
    alone !== null &&
      alone.goal[0] + 0.62 > 0.3 &&
      Math.abs(turned(soon, before)) < 1e-6 &&
      turned(before, after) > 0.1,
    JSON.stringify({ alone, soon, before, after })
  )
  // Each is over within frame 60, on the wall: no frame ends with one going on.
  const quiet = left[60] ?? null
  for (const [name, ...events] of [
    ["click", [60, 0, 0, ...WALL], [60, 2, 0, ...WALL]],
    ["tap", [60, 4, 0, ...WALL], [60, 6, 0, ...WALL]],
    ["turn of the wheel", [60, 3, 0, 0, -120]],
  ]) {
    const h = smallFor(exe, kit, 100, 50, events)
    check(
      `gfx: a ${name} shorter than a frame stops the courtyard's camera turning by itself for three seconds`,
      Math.abs(turned(quiet, h)) < 0.02 && turned(h, alone) > 0.1,
      JSON.stringify({ quiet, h, alone })
    )
  }
}

/** The mean distance allowed between the demo's picture and one that looks at every lamp for each object. It is 0 on lavapipe, in both of those versions of Mesa. Leaving an object's reach out of the distance a lamp is judged by gives 0.0013, and lamps that reach 12 meters 0.026. */
const LAMPS_APART = 0.0003

/**
 * The copies: each breaks what it lost, and keeps every other part.
 *
 * @returns the copy with an object in view never drawn: its program and frame
 */
const copyChecks = (helpers, kit, env, own) => {
  const { check, shown } = helpers
  let hides = { exe: null, frame: [] }
  for (const { name, what, target, edits, also } of COPIES) {
    const { exe, why } = kit.mutant(name, { from: DEMOS, program: "courtyard.ts", target, edits }, env)
    const ran = exe === null ? null : kit.run(exe, FRAME)
    const frame = rgbaOf(ran)
    const h = held(ran)
    const said = `gfx: a courtyard with ${what}`
    if (frame.length === 0 || h === null) {
      check(`${said} links and draws`, false, ran === null ? why : shown(ran))
      continue
    }
    const part = PROBES[name] === undefined ? "" : name
    const apartFromOwn = distance(frame, own.frame)
    check(
      part === ""
        ? `${said} keeps every part of the picture`
        : `${said} fails for its ${name} and nothing else`,
      lostIn(frame) === part,
      JSON.stringify(
        Object.fromEntries(Object.entries(PROBES).map(([each, probe]) => [each, probe.of(frame)]))
      )
    )
    if (name === "culling-too-much") {
      hides = { exe, frame }
    }
    if (part !== "") {
      const { mean, far } = apartFromOwn
      check(
        `${said} is further from the demo's frame than the browser's may be`,
        mean > MEAN_MOST && far > FAR_SHARE,
        `mean ${mean}, share ${far}`
      )
    }
    if (also !== undefined) {
      const [does, holds, detail] = also({ h, frame, own, exe, kit, ...apartFromOwn })
      check(`${said} ${does}`, holds, detail)
    }
  }
  return hides
}

/** Whether two frames are of one size and no color channel of them differs. */
const alike = (a, b) => distance(a, b).mean === 0

/** Whether a culled picture is within CULLED_MOST and CULLED_PIXELS of the whole one. */
const nearlyAlike = (a, b) => {
  const { pixels, most } = furthest(a, b)
  return a.length > 0 && a.length === b.length && most <= CULLED_MOST && pixels <= CULLED_PIXELS
}

/**
 * The culled picture against the one of every object, from two poses. What
 * the culling drops is asked for exactly, with every object still submitted
 * (FAR_AWAY); the demo's own culled picture has a bound (CULLED_MOST). `ran`
 * is the first pose's run, and `hides` the copy that never draws HIDDEN.
 */
const cullingChecks = ({ check }, kit, env, { exe, ran, hides }) => {
  const { exe: farExe, why } = kit.mutant("far-away", FAR_AWAY, env)
  // Culling: from the first pose, inside the court with half of it behind,
  // and from the pose a drag leaves, which sees other objects.
  const first = ["--frames", "1"]
  const turned = ["--frames", "20", "--frame-ms", "32", "--play", "1,0,0,60,91,2,1,0,150,111,3,2,0,150,111"]
  const draw = (from, args) => (from === null ? null : kit.run(from, [...SIZE, "--held", "--rgba", ...args]))
  const whole = []
  for (const [name, args, some] of [
    ["at its first pose", first, ran],
    ["turned by a drag", turned, draw(exe, turned)],
  ]) {
    const every = draw(exe, [...args, "--cull-off"])
    const far = draw(farExe, [...args, "--cull-off"])
    const [a, b, c] = [some, every, far].map(held)
    const [seen, pixels, moved] = [some, every, far].map(rgbaOf)
    whole.push({ pixels, drawn: a?.drawn })
    check(
      `gfx: the courtyard ${name} draws under half of its more than 500 objects, and the picture all of them make`,
      a !== null &&
        b !== null &&
        a.total >= 500 &&
        a.drawn > 0 &&
        a.drawn < a.total / 2 &&
        b.drawn === b.total &&
        nearlyAlike(seen, pixels),
      JSON.stringify({ where: furthest(seen, pixels), some: a, every: b })
    )
    check(
      `gfx: the courtyard ${name} is the same picture to the last bit with the objects it culls moved out of sight`,
      c !== null && c.drawn === c.total && alike(moved, pixels),
      why || JSON.stringify({ where: furthest(moved, pixels), far: c })
    )
  }
  const culled = hides.frame
  const moved = rgbaOf(draw(hides.exe, [...first, "--cull-off"]))
  const { pixels } = whole[0]
  check(
    "gfx: a courtyard with one small object in view never drawn is neither picture of the whole",
    culled.length === pixels.length &&
      moved.length === pixels.length &&
      furthest(culled, pixels).most > CULLED_MOST &&
      !alike(moved, pixels),
    JSON.stringify({ culled: furthest(culled, pixels), moved: furthest(moved, pixels) })
  )
  check(
    "gfx: the courtyard's two poses are of different pictures, with different counts",
    whole[0].drawn !== whole[1].drawn && distance(whole[0].pixels, whole[1].pixels).far > 0.1,
    `${whole[0].drawn} and ${whole[1].drawn} drawn`
  )
}

/** How many frames of 16 ms a case of input has to itself. Its events are in the first five. */
const TURN = 6

/**
 * Cases of input played one after another in one run, TURN frames each.
 *
 * @returns every frame's line, and for each case by name the `line` after its
 *   last frame (null when the run failed) and the one it began `from`
 */
const playedInTurn = (exe, kit, cases) => {
  const events = cases.flatMap(([, own], turn) =>
    own.map(([frame, ...rest]) => [turn * TURN + frame, ...rest])
  )
  const lines = playedEach(exe, kit, cases.length * TURN, 16, events)
  const first = { goal: POSE, chosen: 0 }
  const after = new Map(
    cases.map(([name], turn) => [
      name,
      { line: lines[turn * TURN + TURN - 1] ?? null, from: lines[turn * TURN - 1] ?? first },
    ])
  )
  return { lines, after }
}

/**
 * The demo with pictures of 16 by 16 in place of 512 by 512, for the checks
 * that read only where the camera is and what is chosen. Making the pictures
 * is most of what a run costs before its first frame. The kit counts it among
 * the mutants, for it is linked from a changed copy.
 */
const QUICK = {
  from: DEMOS,
  program: "courtyard.ts",
  target: "courtyard-images.ts",
  edits: [
    ["const SIDE: i32 = 512", "const SIDE: i32 = 16"],
    ["const SIDE_F: f64 = 512.0", "const SIDE_F: f64 = 16.0"],
    ["new Array<u8>(1048576)", "new Array<u8>(1024)"],
  ],
}

/** What the mouse and the fingers do, by the lines of --held-each. */
const inputChecks = ({ check }, kit, exe) => {
  // Many cases share a run, for a run costs far more than its frames. A case
  // that may turn the view comes after those that may not, and one that leaves
  // the window without focus ends its run.
  const order = ([, events, goal]) => {
    if (events.findLast(([, kind]) => kind === 7)?.[2] === 0) {
      return 3
    }
    if (goal === STILL) {
      return 0
    }
    return goal === null ? 1 : 2
  }
  const cases = INPUTS.toSorted((one, other) => order(one) - order(other))
  const halves = [0, 1].map((half) => cases.filter((_, i) => i % 2 === half))
  const runs = halves.map((half) => playedInTurn(exe, kit, half))
  for (const [name, { line, from }] of runs.flatMap((run) => [...run.after])) {
    const [, , goal, chosen] = INPUTS.find(([one]) => one === name)
    check(
      `gfx: in the courtyard ${name}`,
      line !== null &&
        line.chosen - from.chosen === chosen &&
        (goal !== MOVED || Math.abs(line.goal[0] - from.goal[0]) > 0.3) &&
        (goal !== STILL || apart(line.goal, from.goal) < 0.01),
      JSON.stringify({ line, from })
    )
  }
  // Turned, lowered to the ground and drawn back, the camera sees spheres 2
  // and 3 over the edge of a stone block: the first pixel is on sphere 2, the
  // second on the block, with the foot of sphere 3 behind it.
  const past = playedEach(exe, kit, 31, 50, [
    [1, 0, 0, 20, 60],
    [2, 1, 0, 282, 0],
    [3, 2, 0, 282, 0],
    [4, 3, 0, 0, 480],
    [22, 0, 0, 221, 95],
    [22, 2, 0, 221, 95],
    [27, 0, 0, 219, 109],
    [27, 2, 0, 219, 109],
  ])
  const [before, seen, behind] = [21, 25, 30].map((frame) => past[frame] ?? null)
  check(
    "gfx: a click on a courtyard sphere past a block chooses it, and one on the block before it does not",
    behind !== null && before.chosen === 0 && seen.chosen === 1 && seen.glows[2] > 0.1 && behind.chosen === 1,
    JSON.stringify({ before, seen, behind })
  )
  // At half the scale the pointer is still in pixels of the whole window.
  const click = [1, 2].map((frame) => [frame, frame === 1 ? 0 : 2, 0, ...BALL])
  const small = playedEach(exe, kit, 4, 16, click, [...SIZE, "--scale", "0.5"]).at(-1) ?? null
  const large = playedEach(exe, kit, 4, 16, click).at(-1) ?? null
  check(
    "gfx: a click chooses the same courtyard sphere at half the scale as at the whole",
    small !== null && small.chosen === 1 && JSON.stringify(small) === JSON.stringify(large),
    JSON.stringify({ small, large })
  )
  const nearer = playedInTurn(exe, kit, [
    [
      "pinch",
      [
        [1, 4, 1, 100, 91],
        [1, 4, 2, 220, 91],
        [2, 5, 2, 260, 91],
        [3, 6, 2, 260, 91],
        [3, 6, 1, 100, 91],
      ],
    ],
    ["wheel", [[1, 3, 0, 0, -120]]],
  ]).after
  const wheel = nearer.get("wheel")
  check(
    "gfx: a wheel turned up brings the courtyard's camera nearer, and turns nothing",
    wheel.line !== null &&
      wheel.line.goal[2] < wheel.from.goal[2] - 1 &&
      Math.abs(wheel.line.goal[0] - wheel.from.goal[0]) < 0.01 &&
      wheel.line.goal[1] === wheel.from.goal[1] &&
      wheel.line.chosen === 0,
    JSON.stringify(wheel)
  )
  const pinch = nearer.get("pinch").line
  check(
    "gfx: two fingers moved apart bring the courtyard's camera nearer by as much, and turn nothing",
    pinch !== null &&
      apart(pinch.goal, [POSE[0], POSE[1], (POSE[2] * 120) / 160]) < 0.001 &&
      pinch.chosen === 0,
    JSON.stringify(pinch)
  )
  // The glow eases toward 2 by 6 a second: 0.18 after one step of 16 ms, where
  // a glow set at once would be 2 and one not begun 0.
  const early = runs[0].lines.find((line) => line.chosen === 1) ?? null
  check(
    "gfx: a sphere chosen in the courtyard brightens over some frames, not at once",
    early !== null && early.chosen === 1 && early.glows[0] > 0.1 && early.glows[0] < 0.6,
    JSON.stringify(early)
  )
  // After 14 frames it is 0.6 s from the first click, and after 35 a second
  // from the second.
  const glowing = playedEach(exe, kit, 35, 50, [
    [1, 0, 0, ...BALL],
    [2, 2, 0, ...BALL],
    [14, 0, 0, ...BALL],
    [15, 2, 0, ...BALL],
  ])
  const [lit, out] = [13, 34].map((frame) => glowing[frame] ?? null)
  check(
    "gfx: a sphere chosen in the courtyard glows, no other does, and chosen again it stops",
    lit !== null &&
      out !== null &&
      lit.glows[0] > 1 &&
      lit.glows.slice(1).every((glow) => glow === 0) &&
      out.chosen === 2 &&
      out.glows[0] < 0.1,
    JSON.stringify({ lit, out })
  )
}

/** The demo's flags, its frame, its parts, its input, and the browser's frame. */
const demoChecks = (helpers, kit, env) => {
  const { check, skip, shown } = helpers
  const { exe, result } = kit.link(DEMO, env)
  check("gfx: examples/gfx/demos/courtyard.ts links natively", exe !== null, shown(result))
  if (exe === null) {
    return
  }
  for (const flags of BAD_FLAGS) {
    const refused = kit.run(exe, ["--offscreen", ...flags])
    const line = flags.join(" ")
    check(
      `gfx: courtyard ${line.length > 40 ? `${flags[0]} with 81 events` : line} is refused with its reason`,
      refused.status === 2 && refused.stdout === "" && refused.stderr.includes(flags[0]),
      shown(refused)
    )
  }
  const ran = kit.run(exe, FRAME)
  if (ran.status === 77) {
    skip("gfx: no GPU adapter answered, so examples/gfx/demos/courtyard.ts is not drawn")
    return
  }
  const frame = rgbaOf(ran)
  const h = held(ran)
  check(
    "gfx: the courtyard is made and draws its first frame",
    ran.status === 0 &&
      h !== null &&
      h.ready === 1 &&
      h.scenes === 1 &&
      frame.length > 0 &&
      apart(h.pose, POSE) < 0.001,
    shown({ ...ran, stdout: JSON.stringify(h) })
  )
  if (frame.length === 0 || h === null) {
    return
  }
  const grid = kit.grid("courtyard", gridOf(ran), GRID_TOLERANCE)
  check("gfx: the courtyard's first frame matches tests/gfx/grids/courtyard.txt", grid === null, grid)
  const lost = broken(frame)
  check(
    "gfx: the courtyard's frame shows its images, bumps, light, shadow, bloom and sign",
    lost.length === 0,
    JSON.stringify(lost)
  )
  signChecks(helpers, { exe, h })

  const half = halfApart(exe, kit)
  check(
    "gfx: the courtyard at half the scale is the picture of half the size, to its last column and row",
    half.mean < HALF_MEAN && half.edge < HALF_EDGE,
    JSON.stringify(half)
  )

  const quick = kit.mutant("quick", QUICK, env)
  const made = quick.exe === null ? null : held(kit.run(quick.exe, [...SMALL, "--frames", "1", "--held"]))
  check(
    "gfx: the courtyard with small pictures, for the checks of its camera and input, links and draws",
    made !== null && made.ready === 1 && made.scenes === 1 && made.drawn === h.drawn,
    quick.why || JSON.stringify(made)
  )
  if (quick.exe === null) {
    return
  }
  const { behind, there, sixth, shown: line } = easesIn(quick.exe, kit)
  check(
    "gfx: the courtyard's camera follows a drag and the wheel behind its goal, and gets there",
    behind && there,
    line
  )
  const far = ratesApart(quick.exe, kit)
  check(
    "gfx: the courtyard's camera is in one place at 60 and at 30 frames a second",
    far < RATES_APART,
    `${far} apart`
  )

  cameraChecks(helpers, kit, quick.exe, sixth)
  const hides = copyChecks(helpers, kit, env, { total: h.total, drawn: h.drawn, frame })
  cullingChecks(helpers, kit, env, { exe, ran, hides })
  inputChecks(helpers, kit, quick.exe)

  // A click and a finger's tap are in it, so the input's path is counted too.
  const bench = benched(
    kit.run(exe, [
      "--offscreen",
      "--size",
      kit.sizes.behaviour.join("x"),
      "--bench",
      "0",
      "--frames",
      String(kit.frames(60)),
      "--play",
      "5,0,0,8,4,6,2,0,8,4,9,4,1,8,4,10,5,1,12,4,11,6,1,12,4",
    ])
  )
  check(
    "gfx: a frame of the courtyard after the first leaves no arena bytes behind (allocsPerFrame 0)",
    bench !== null && bench.allocsPerFrame === 0,
    JSON.stringify(bench)
  )
  for (const size of SIZES) {
    const odd = kit.run(exe, [
      "--offscreen",
      "--size",
      size,
      "--time",
      "0",
      "--frames",
      "2",
      "--held",
      "--rgba",
    ])
    const o = held(odd)
    // The sky and the ground differ by more than this from the top to the
    // bottom of any picture with room for both. One pixel has only to be lit.
    const colors = rgbaOf(odd).filter((_, i) => i % 4 !== 3)
    const least = colors.reduce((low, c) => Math.min(low, c), 255)
    const most = colors.reduce((high, c) => Math.max(high, c), 0)
    check(
      `gfx: the courtyard draws at ${size}`,
      odd.status === 0 &&
        o !== null &&
        o.ready === 1 &&
        o.scenes === 2 &&
        o.pose.every(Number.isFinite) &&
        most - (size === "1x1" ? 0 : least) > 20,
      `${JSON.stringify(o)} colors from ${least} to ${most}`
    )
  }
  // A window taller than it is wide sees more above and below, and as much
  // from side to side as a square one: each sphere is as far across it.
  const [square, tall] = ["120x120", "120x200"].map((size) =>
    held(kit.run(quick.exe, ["--offscreen", "--size", size, "--time", "0", "--frames", "1", "--held"]))
  )
  check(
    "gfx: a tall window sees as much of the courtyard from side to side as a square one",
    square !== null &&
      tall !== null &&
      square.spheres.every(([x], i) => Math.abs(x - tall.spheres[i][0]) <= 1) &&
      square.spheres.some(([x]) => x > 0 && x < 40),
    JSON.stringify([square?.spheres, tall?.spheres])
  )

  const dir = pageDir(helpers)
  const pixels = dir === null ? null : browserFrame(helpers, dir, HUNG)
  if (pixels === null) {
    return
  }
  const wrong = kit.compare(pixels, frame, COMPARE_TOLERANCE)
  const { mean, far: share } = distance(pixels, frame)
  check(
    "gfx: the browser's courtyard is the native one within its device's rounding",
    wrong === null && mean <= MEAN_MOST && share <= FAR_SHARE,
    `${wrong ?? "no pixel past the bound"}; mean ${mean}, share ${share}`
  )
  check(
    "gfx: the browser's courtyard shows each part of the picture, its sign with them",
    broken(pixels).length === 0,
    JSON.stringify(broken(pixels))
  )
  fs.rmSync(path.join(dir, path.basename(SIGN)))
  const bare = browserFrame(helpers, dir, NO_FILE)
  check(
    "gfx: the browser's courtyard whose sign's file is missing loses its sign to bare stone and nothing else",
    bare !== null && bare.length > 0 && lostIn(bare) === "sign" && boardOf(bare) > BARE_BOARD,
    bare === null ? "no frame" : `${lostIn(bare)} ${boardOf(bare)}`
  )
}

/** WP113 S7: `runGfxChecks` calls this with tests/run.js's helpers. */
// biome-ignore lint/style/noDefaultExport: tests/gfx.js calls each checks module's default export.
export default (helpers) => {
  const prefix = gfxPrefix(helpers.root)
  if (!prefix) {
    helpers.skip(
      "gfx: SDL3 and wgpu-native are not installed, so examples/gfx/demos/courtyard.ts is not run: run scripts/fetch-gfx.sh"
    )
    return
  }
  const kit = demoKit(helpers, "courtyard.js")
  demoChecks(helpers, kit, { NISH_GFX_PREFIX: prefix })
  kit.done()
}
