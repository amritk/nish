/**
 * `nish/gfx/sprite` — 2D sprites for a `nish/gfx` game: a `SpriteBatch` a
 * `draw` hook fills each frame, the `Camera2D` it sees the world through, and
 * the `TextureAtlas` that names rectangles of one texture.
 *
 *     const draw = (alpha: f64): void => {
 *       const batch = new SpriteBatch(new Camera2D(toF64(320), toF64(180)))
 *       batch.clear(0.1, 0.1, 0.2)
 *       batch.rect(toF64(10), toF64(10), toF64(32), toF64(32), 1.0, 0.5, 0.0, 1.0)
 *       batch.end()
 *     }
 *
 * A module constant cannot hold an object, so the batch does not outlive its
 * frame: `end` writes what it drew to module storage, `GFX_VERTICES` and
 * `GFX_RUNS`, and the runner draws that. Each sprite is two triangles, six
 * vertices of `GFX_VERTEX_FLOATS` floats: the clip-space position, the
 * texture coordinate and the RGBA tint. A run is one draw: its texture, its
 * first vertex and its vertex count. With `sortByTexture` (the default) the
 * sprites are grouped by texture, keeping their order within a texture, so a
 * frame makes one draw per texture; without it they draw in the order given,
 * one draw per change of texture.
 *
 * Texture 0 is `GFX_TEXTURE_WHITE`, one white pixel, so a tinted sprite on
 * it is a filled rectangle; `gfxAddTexture` (`nish/gfx/texture`) answers the
 * others. The module is pure: no capability, no I/O.
 */

/** The floats of one vertex: x, y in clip space, u, v, then red, green, blue, alpha. */
export const GFX_VERTEX_FLOATS: i32 = 8

/** The sprites one frame draws at most; a further one is dropped and counted. */
export const GFX_MAX_SPRITES: i32 = 4096

/** The textures a game has at most, `GFX_TEXTURE_WHITE` among them. */
export const GFX_MAX_TEXTURES: i32 = 256

/** The texture of one white pixel, which every runner opens first. */
export const GFX_TEXTURE_WHITE: i32 = 0

/** The frame's vertices, `GFX_VERTEX_FLOATS` floats each, six a sprite. */
export const GFX_VERTICES = new Float32Array(4096 * 6 * 8)

/** The frame's draws: slot 0 the count, then each run's texture, first vertex and vertex count. */
export const GFX_RUNS = new Int32Array(1 + 3 * 4096)

/**
 * The frame's settings the runner reads: slots 0 to 3 the clear colour's red,
 * green, blue and alpha, 0 to 1, and slots 4 and 5 the width and height of
 * the framebuffer `nish/gfx/framebuffer` presented this frame, 0 for none.
 */
export const GFX_FRAME = new Float64Array(8)

// The floats of `GFX_VERTICES` and of the stage: six vertices a sprite.
const GFX_SPRITE_FLOATS: i32 = 48
const GFX_STAGE_FLOATS: i32 = 196608

// The vertices one frame draws at most: six a sprite.
const GFX_MAX_VERTICES: i32 = 24576

// The dropped sprites a batch counts at most; it stops counting there.
const GFX_MAX_DROPPED: i32 = 2147483647

// The rectangles an atlas names at most.
const GFX_MAX_ATLAS_RECTS: i32 = 16777216

// What a batch drew, in the order given, before `end` groups it: the
// vertices, and each sprite's texture.
const GFX_STAGE = new Float32Array(4096 * 6 * 8)
const GFX_STAGE_TEXTURES = new Int32Array(4096)

/**
 * Starts a frame: no sprites, no framebuffer. The runner calls it before the
 * `draw` hook; the clear colour stays as the last frame left it.
 */
export const gfxBeginFrame = (): void => {
  GFX_RUNS[0] = 0
  GFX_FRAME[4] = 0.0
  GFX_FRAME[5] = 0.0
}

/**
 * How the world maps to the window: `x`, `y` is the world point at the
 * view's centre, `zoom` the window pixels a world unit spans, and `rotation`
 * turns the view, in radians. A world `y` grows down the window, as a
 * pixel's does.
 */
export class Camera2D {
  /** The world x at the view's centre. */
  x: f64
  /** The world y at the view's centre. */
  y: f64
  /** Window pixels per world unit; 1 by default. */
  zoom: f64
  /** The view's turn, in radians, clockwise on screen; 0 by default. */
  rotation: f64
  /** The view's width in window pixels. */
  viewWidth: f64
  /** The view's height in window pixels. */
  viewHeight: f64

  /**
   * A camera that shows world units as pixels, the world's (0, 0) at the
   * view's top-left corner.
   *
   * @param viewWidth the view's width in pixels, above 0
   * @param viewHeight the view's height in pixels, above 0
   */
  constructor(viewWidth: f64, viewHeight: f64) {
    const w = viewWidth > 0.0 ? viewWidth : toF64(1)
    const h = viewHeight > 0.0 ? viewHeight : toF64(1)
    this.viewWidth = w
    this.viewHeight = h
    this.x = w / toF64(2)
    this.y = h / toF64(2)
    this.zoom = 1.0
    this.rotation = 0.0
  }

  /**
   * The world x under a window pixel, for a pointer or a touch.
   *
   * @param px the pixel's x, from the view's left edge
   * @param py the pixel's y, from the view's top edge
   * @returns the world x
   */
  worldX(px: f64, py: f64): f64 {
    const z = this.zoom !== 0.0 ? this.zoom : toF64(1)
    const sx = (px - this.viewWidth / 2.0) / z
    const sy = (py - this.viewHeight / 2.0) / z
    return this.x + sx * Math.cos(this.rotation) - sy * Math.sin(this.rotation)
  }

  /**
   * The world y under a window pixel, for a pointer or a touch.
   *
   * @param px the pixel's x, from the view's left edge
   * @param py the pixel's y, from the view's top edge
   * @returns the world y
   */
  worldY(px: f64, py: f64): f64 {
    const z = this.zoom !== 0.0 ? this.zoom : toF64(1)
    const sx = (px - this.viewWidth / 2.0) / z
    const sy = (py - this.viewHeight / 2.0) / z
    return this.y + sx * Math.sin(this.rotation) + sy * Math.cos(this.rotation)
  }
}

/** One sprite to draw: a rectangle of a texture, placed, turned, scaled and tinted. */
export class Sprite {
  /** The texture it shows. */
  texture: i32
  /** The left of its rectangle of the texture, 0 to 1. */
  u0: f64
  /** The top of its rectangle of the texture, 0 to 1. */
  v0: f64
  /** The right of its rectangle of the texture, 0 to 1. */
  u1: f64
  /** The bottom of its rectangle of the texture, 0 to 1. */
  v1: f64
  /** The world x of its origin. */
  x: f64
  /** The world y of its origin. */
  y: f64
  /** Its width in world units, before `scaleX`. */
  width: f64
  /** Its height in world units, before `scaleY`. */
  height: f64
  /** Its origin across it, 0 its left edge to 1 its right; 0.5 by default. */
  originX: f64
  /** Its origin down it, 0 its top edge to 1 its bottom; 0.5 by default. */
  originY: f64
  /** Its turn about its origin, in radians, clockwise on screen. */
  rotation: f64
  /** Its scale across; -1 mirrors it. */
  scaleX: f64
  /** Its scale down; -1 flips it. */
  scaleY: f64
  /** The tint's red, 0 to 1, multiplying the texture's. */
  r: f64
  /** The tint's green. */
  g: f64
  /** The tint's blue. */
  b: f64
  /** The tint's alpha. */
  a: f64

  /**
   * All of a texture, untinted, at the world's origin.
   *
   * @param texture the texture it shows
   * @param width its width in world units
   * @param height its height in world units
   */
  constructor(texture: i32, width: f64, height: f64) {
    this.texture = texture
    this.u0 = 0.0
    this.v0 = 0.0
    this.u1 = 1.0
    this.v1 = 1.0
    this.x = 0.0
    this.y = 0.0
    this.width = width
    this.height = height
    this.originX = 0.5
    this.originY = 0.5
    this.rotation = 0.0
    this.scaleX = 1.0
    this.scaleY = 1.0
    this.r = 1.0
    this.g = 1.0
    this.b = 1.0
    this.a = 1.0
  }
}

/**
 * Named rectangles of one texture, each a sprite's source. Add each with
 * `add`, then take sprites of it with `sprite`.
 */
export class TextureAtlas {
  /** The texture the rectangles are of. */
  readonly texture: i32
  /** The texture's width in pixels. */
  readonly width: i32
  /** The texture's height in pixels. */
  readonly height: i32
  /** Each rectangle's x, y, width and height in pixels, four slots a rectangle. */
  private rects: i32[]

  /**
   * An atlas of no rectangles.
   *
   * @param texture the texture, as `App.addTexture` answered it
   * @param width its width in pixels, above 0
   * @param height its height in pixels, above 0
   */
  constructor(texture: i32, width: i32, height: i32) {
    this.texture = texture
    this.width = width > 0 ? width : 1
    this.height = height > 0 ? height : 1
    this.rects = []
  }

  /**
   * Names a rectangle of the texture.
   *
   * @param x its left edge in pixels
   * @param y its top edge in pixels
   * @param width its width in pixels
   * @param height its height in pixels
   * @returns its index, for `sprite`
   */
  add(x: i32, y: i32, width: i32, height: i32): i32 {
    const index = toI32(this.rects.length) / 4
    this.rects.push(x)
    this.rects.push(y)
    this.rects.push(width)
    this.rects.push(height)
    return index
  }

  /**
   * How many rectangles it names.
   *
   * @returns the count
   */
  count(): i32 {
    return toI32(this.rects.length) / 4
  }

  /**
   * A sprite of one rectangle, a world unit a pixel.
   *
   * @param index the rectangle, as `add` answered it
   * @returns the sprite, or null for an index out of range
   */
  sprite(index: i32): Sprite | null {
    const rects = this.rects
    if (index < 0 || index > GFX_MAX_ATLAS_RECTS) {
      return null
    }
    const at: i32 = index * 4
    const last: i32 = at + 3
    if (last >= toI32(rects.length)) {
      return null
    }
    const x = toF64(rects[last - 3])
    const y = toF64(rects[last - 2])
    const w = toF64(rects[last - 1])
    const h = toF64(rects[last])
    const s = new Sprite(this.texture, w, h)
    s.u0 = x / toF64(this.width)
    s.v0 = y / toF64(this.height)
    s.u1 = (x + w) / toF64(this.width)
    s.v1 = (y + h) / toF64(this.height)
    return s
  }
}

/** Writes one vertex at float `at` of the stage, through `camera`. */
const gfxVertex = (at: i32, camera: Camera2D, wx: f64, wy: f64, u: f64, v: f64, s: Sprite): void => {
  if (at < 0 || at > GFX_STAGE_FLOATS - GFX_VERTEX_FLOATS) {
    return
  }
  const cx = wx - camera.x
  const cy = wy - camera.y
  const c = Math.cos(camera.rotation)
  const n = Math.sin(camera.rotation)
  const rx = cx * c + cy * n
  const ry = cy * c - cx * n
  GFX_STAGE[at] = toF32((rx * camera.zoom * 2.0) / camera.viewWidth)
  GFX_STAGE[at + 1] = toF32((-ry * camera.zoom * 2.0) / camera.viewHeight)
  GFX_STAGE[at + 2] = toF32(u)
  GFX_STAGE[at + 3] = toF32(v)
  GFX_STAGE[at + 4] = toF32(s.r)
  GFX_STAGE[at + 5] = toF32(s.g)
  GFX_STAGE[at + 6] = toF32(s.b)
  GFX_STAGE[at + 7] = toF32(s.a)
}

/** Stages sprite `s` as sprite `index`'s six vertices. */
const gfxStage = (index: i32, camera: Camera2D, s: Sprite): void => {
  if (index < 0 || index >= GFX_MAX_SPRITES) {
    return
  }
  const w = s.width * s.scaleX
  const h = s.height * s.scaleY
  const left = -s.originX * w
  const top = -s.originY * h
  const right = left + w
  const bottom = top + h
  const c = Math.cos(s.rotation)
  const n = Math.sin(s.rotation)
  // The corners, turned about the origin and placed: top-left, top-right,
  // bottom-left, bottom-right.
  const tlx = s.x + left * c - top * n
  const tly = s.y + left * n + top * c
  const trx = s.x + right * c - top * n
  const try = s.y + right * n + top * c
  const blx = s.x + left * c - bottom * n
  const bly = s.y + left * n + bottom * c
  const brx = s.x + right * c - bottom * n
  const bry = s.y + right * n + bottom * c
  const at: i32 = index * GFX_SPRITE_FLOATS
  gfxVertex(at, camera, tlx, tly, s.u0, s.v0, s)
  gfxVertex(at + 8, camera, trx, try, s.u1, s.v0, s)
  gfxVertex(at + 16, camera, blx, bly, s.u0, s.v1, s)
  gfxVertex(at + 24, camera, trx, try, s.u1, s.v0, s)
  gfxVertex(at + 32, camera, brx, bry, s.u1, s.v1, s)
  gfxVertex(at + 40, camera, blx, bly, s.u0, s.v1, s)
}

/** Copies staged sprite `from`'s vertices to sprite slot `to` of `GFX_VERTICES`. */
const gfxCopySprite = (from: i32, to: i32): void => {
  if (from < 0 || from >= GFX_MAX_SPRITES || to < 0 || to >= GFX_MAX_SPRITES) {
    return
  }
  const src: i32 = from * GFX_SPRITE_FLOATS
  const dst: i32 = to * GFX_SPRITE_FLOATS
  for (let k: i32 = 0; k < GFX_SPRITE_FLOATS; k++) {
    GFX_VERTICES[dst + k] = GFX_STAGE[src + k]
  }
}

/** Appends a run of `vertices` vertices of `texture` from vertex `first` to `GFX_RUNS`. */
const gfxPutRun = (texture: i32, first: i32, vertices: i32): void => {
  const n: i32 = GFX_RUNS[0]
  if (n < 0 || n >= GFX_MAX_SPRITES) {
    return
  }
  const at: i32 = toI32(1) + toI32(3) * n
  GFX_RUNS[at] = texture
  GFX_RUNS[at + 1] = first
  GFX_RUNS[at + 2] = vertices
  GFX_RUNS[0] = n + 1
}

/** Appends sprite slot `slot`, of texture `texture`, to the runs, growing the last run when it is of the same texture. */
const gfxAddRun = (texture: i32, slot: i32): void => {
  if (slot < 0 || slot >= GFX_MAX_SPRITES) {
    return
  }
  const first: i32 = slot * 6
  const n: i32 = GFX_RUNS[0]
  if (n >= 1 && n <= GFX_MAX_SPRITES) {
    const last: i32 = toI32(3) * n - toI32(2)
    const vertices: i32 = GFX_RUNS[last + 2]
    if (GFX_RUNS[last] === texture && vertices >= 0 && vertices < GFX_MAX_VERTICES) {
      GFX_RUNS[last + 2] = vertices + 6
      return
    }
  }
  gfxPutRun(texture, first, 6)
}

/** Groups the first `count` staged sprites by texture, in order within each, into `GFX_VERTICES` and `GFX_RUNS`. */
const gfxWriteSorted = (count: i32): void => {
  if (count < 0 || count > GFX_MAX_SPRITES) {
    return
  }
  // A counting sort: each texture's sprite count, then where each texture's
  // sprites start, then each sprite in turn to its texture's next slot. No
  // count passes `count`, so the guards below never refuse.
  const starts = new Int32Array(257) // GFX_MAX_TEXTURES + 1
  for (let i: i32 = 0; i < count; i++) {
    const t: i32 = GFX_STAGE_TEXTURES[i]
    if (t >= 0 && t < GFX_MAX_TEXTURES) {
      const c: i32 = starts[t + 1]
      if (c >= 0 && c < GFX_MAX_SPRITES) {
        starts[t + 1] = c + 1
      }
    }
  }
  for (let t: i32 = 0; t < GFX_MAX_TEXTURES; t++) {
    const before: i32 = starts[t]
    const here: i32 = starts[t + 1]
    if (before >= 0 && before <= GFX_MAX_SPRITES && here >= 0 && here <= GFX_MAX_SPRITES) {
      starts[t + 1] = before + here
    }
  }
  // One run a texture that has sprites.
  for (let t: i32 = 0; t < GFX_MAX_TEXTURES; t++) {
    const from: i32 = starts[t]
    const to: i32 = starts[t + 1]
    if (from >= 0 && from < GFX_MAX_SPRITES && to > from && to >= 1 && to <= GFX_MAX_SPRITES) {
      gfxPutRun(t, from * 6, (to - from) * 6)
    }
  }
  for (let i: i32 = 0; i < count; i++) {
    const t: i32 = GFX_STAGE_TEXTURES[i]
    if (t >= 0 && t < GFX_MAX_TEXTURES) {
      const slot: i32 = starts[t]
      if (slot >= 0 && slot < GFX_MAX_SPRITES) {
        starts[t] = slot + 1
        gfxCopySprite(i, slot)
      }
    }
  }
}

/** Writes the first `count` staged sprites in the order given into `GFX_VERTICES` and `GFX_RUNS`. */
const gfxWriteInOrder = (count: i32): void => {
  if (count < 0 || count > GFX_MAX_SPRITES) {
    return
  }
  for (let i: i32 = 0; i < count; i++) {
    gfxCopySprite(i, i)
    gfxAddRun(GFX_STAGE_TEXTURES[i], i)
  }
}

/**
 * One frame's sprites. Make one in the `draw` hook, draw into it, and call
 * `end` once: `end` hands the frame's sprites to the runner, replacing any
 * an earlier batch of the frame handed over.
 */
export class SpriteBatch {
  /** The camera every sprite is seen through. */
  camera: Camera2D
  /** Whether `end` groups the sprites by texture, one draw each; true by default. */
  sortByTexture: boolean
  /** The sprites staged so far. */
  count: i32
  /** The sprites dropped: past `GFX_MAX_SPRITES`, or of a texture out of range. */
  dropped: i32

  /**
   * An empty batch.
   *
   * @param camera the camera its sprites are seen through
   */
  constructor(camera: Camera2D) {
    this.camera = camera
    this.sortByTexture = true
    this.count = 0
    this.dropped = 0
  }

  /**
   * Sets the colour the frame is cleared to before anything is drawn; it
   * stays for later frames until set again.
   *
   * @param r red, 0 to 1
   * @param g green, 0 to 1
   * @param b blue, 0 to 1
   */
  clear(r: f64, g: f64, b: f64): void {
    GFX_FRAME[0] = r
    GFX_FRAME[1] = g
    GFX_FRAME[2] = b
    GFX_FRAME[3] = 1.0
  }

  /**
   * Stages a sprite.
   *
   * @param s the sprite; the batch reads it now and keeps nothing of it
   * @returns false when it was dropped: past `GFX_MAX_SPRITES`, or of a
   * texture out of range
   */
  draw(s: Sprite): boolean {
    const count: i32 = this.count
    if (count < 0 || count >= GFX_MAX_SPRITES || s.texture < 0 || s.texture >= GFX_MAX_TEXTURES) {
      const dropped: i32 = this.dropped
      if (dropped >= 0 && dropped < GFX_MAX_DROPPED) {
        this.dropped = dropped + 1
      }
      return false
    }
    gfxStage(count, this.camera, s)
    GFX_STAGE_TEXTURES[count] = s.texture
    this.count = count + 1
    return true
  }

  /**
   * Stages a filled rectangle: a sprite of `GFX_TEXTURE_WHITE`, its origin
   * its top-left corner.
   *
   * @param x its left edge in world units
   * @param y its top edge in world units
   * @param width its width in world units
   * @param height its height in world units
   * @param r red, 0 to 1
   * @param g green, 0 to 1
   * @param b blue, 0 to 1
   * @param a alpha, 0 to 1
   * @returns false when it was dropped, past `GFX_MAX_SPRITES`
   */
  rect(x: f64, y: f64, width: f64, height: f64, r: f64, g: f64, b: f64, a: f64): boolean {
    const s = new Sprite(GFX_TEXTURE_WHITE, width, height)
    s.x = x
    s.y = y
    s.originX = 0.0
    s.originY = 0.0
    s.r = r
    s.g = g
    s.b = b
    s.a = a
    return this.draw(s)
  }

  /**
   * Hands the frame's sprites to the runner, grouped by texture when
   * `sortByTexture` is set. The batch may be drawn into again and ended
   * again; each `end` replaces what the last one handed over.
   */
  end(): void {
    GFX_RUNS[0] = 0
    if (this.sortByTexture) {
      gfxWriteSorted(this.count)
    } else {
      gfxWriteInOrder(this.count)
    }
  }
}
