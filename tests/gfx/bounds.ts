// nish/gfx's staging bounds, one line a rule, which tests/gfx/checks/game.js
// checks line for line and docs/security/gfx.md cites. It opens no GPU and
// no window: the input ring, the touch and pad slots, the texture table and
// the framebuffer are module arrays this file fills by hand.
import { GFX_FRAMEBUFFER_WINDOW, gfxPresent, gfxPresentPixels } from "nish/gfx/framebuffer"
import {
  GFX_EVENT_PAD,
  GFX_EVENT_PAD_AXIS,
  GFX_EVENT_PAD_CONNECTED,
  GFX_EVENT_TOUCH,
  GFX_INPUT_EVENTS,
  GFX_PADS,
  GFX_TOUCHES,
  gfxPushInput,
  gfxPushWindowEvent,
  gfxReadInput,
} from "nish/gfx/input"
import { gfxAddTexture, gfxUpdateTexture } from "nish/gfx/texture"
import { Camera2D, GFX_MAX_TEXTURES, Sprite, SpriteBatch } from "nish/gfx/sprite"
import { ACTION_PRESS, ACTION_RELEASE, ACTION_REPEAT, EVENT_KEY, EVENT_MOUSE, KEY_CHAR } from "nish/term"

/** `n` bytes of zero. */
const bytes = (n: i32): u8[] => {
  const out: u8[] = []
  for (let i: i32 = 0; i < n; i++) {
    out.push(0)
  }
  return out
}

/** A unit and a zero, typed, for the sprite calls. */
const ONE: f64 = 1.0
const ZERO: f64 = 0.0

/** 1 when `b`, else 0, for a line. */
const bit = (b: boolean): i32 => (b ? 1 : 0)

/** A window event of ten words, as the native runner reads them. */
const win = (kind: i32, key: i32, button: i32, w: i32, h: i32): i32[] => {
  return [kind, key, button, 0, 4, 4, 0, 0, w, h]
};

export const main = (): number => {
  // The ring: 300 key records reach a ring of 256; the rest are refused
  // whole, and one read takes the 256 in.
  let taken: i32 = 0
  for (let i: i32 = 0; i < 300; i++) {
    if (gfxPushInput(EVENT_KEY, KEY_CHAR, 97, 0, ACTION_PRESS, 0, 0)) {
      taken++
    }
  }
  const keys = gfxReadInput()
  console.log(`ring taken ${taken} read ${keys.step.events.length} again ${gfxReadInput().step.events.length}`)

  // A short window event is refused before any word is read.
  const short: i32[] = [1, 0, 0, 0, 0, 0, 0, 0, 0]
  console.log(`window short ${gfxPushWindowEvent(short)}`)

  // Touch and pad slots by index: out of range is null.
  const slots = gfxReadInput()
  console.log(
    `slots touch ${bit(slots.touch(-1) === null)}${bit(slots.touch(GFX_TOUCHES) === null)}${bit(slots.touch(GFX_TOUCHES - 1) !== null)} pad ${bit(slots.pad(-1) === null)}${bit(slots.pad(GFX_PADS) === null)}${bit(slots.pad(GFX_PADS - 1) !== null)}`
  )

  // Eleven fingers down fill the ten slots; the eleventh is not kept.
  for (let i: i32 = 0; i < 11; i++) {
    gfxPushInput(GFX_EVENT_TOUCH, 100 + i, 0, 0, ACTION_PRESS, i, i)
  }
  console.log(`touches down ${gfxReadInput().touchCount()}`)

  // A pad record naming a pad out of range, a button past 14 or an axis past
  // 5 is dropped; one in range connects pad 3, presses button 14 and moves
  // axis 5.
  gfxPushInput(GFX_EVENT_PAD_CONNECTED, GFX_PADS, 0, 0, ACTION_PRESS, 0, 0)
  gfxPushInput(GFX_EVENT_PAD_CONNECTED, -1, 0, 0, ACTION_PRESS, 0, 0)
  gfxPushInput(GFX_EVENT_PAD_CONNECTED, 3, 0, 0, ACTION_PRESS, 0, 0)
  gfxPushInput(GFX_EVENT_PAD, 3, 15, 0, ACTION_PRESS, 0, 0)
  gfxPushInput(GFX_EVENT_PAD, 3, -1, 0, ACTION_PRESS, 0, 0)
  gfxPushInput(GFX_EVENT_PAD, 3, 14, 0, ACTION_PRESS, 0, 0)
  gfxPushInput(GFX_EVENT_PAD_AXIS, 3, 6, 0, 0, 32767, 0)
  gfxPushInput(GFX_EVENT_PAD_AXIS, 3, 5, 0, 0, 32767, 0)
  const pads = gfxReadInput()
  let connected: i32 = 0
  for (let i: i32 = 0; i < GFX_PADS; i++) {
    const p = pads.pad(i)
    if (p !== null && p.connected) {
      connected++
    }
  }
  const three = pads.pad(3)
  const buttons: i32 = three === null ? -1 : three.buttons
  const axis: i32 = three === null ? -1 : toI32(three.axis(5))
  console.log(`pads connected ${connected} buttons ${buttons} axis ${axis}`)

  // The fingers above come up, so the slots are free again.
  for (let i: i32 = 0; i < 11; i++) {
    gfxPushInput(GFX_EVENT_TOUCH, 100 + i, 0, 0, ACTION_RELEASE, i, i)
  }
  gfxReadInput()
  // A key, the left button, finger 7 and pad 2's south button go down.
  gfxPushWindowEvent(win(2, 97, 0, 0, 0))
  gfxPushWindowEvent(win(5, 0, 1, 0, 0))
  gfxPushWindowEvent(win(9, 0, 7, 0, 0))
  gfxPushWindowEvent(win(15, 2, 0, 0, 0))
  gfxPushWindowEvent(win(12, 2, 0, 0, 0))
  gfxReadInput()
  // The ring fills; then each release, a quit and a resize arrive.
  for (let i: i32 = 0; i < GFX_INPUT_EVENTS; i++) {
    gfxPushInput(EVENT_KEY, KEY_CHAR, 98, 0, ACTION_PRESS, 0, 0)
  }
  const held =
    `${bit(gfxPushWindowEvent(win(3, 97, 0, 0, 0)) !== 0)}${bit(gfxPushWindowEvent(win(6, 0, 1, 0, 0)) !== 0)}` +
    `${bit(gfxPushWindowEvent(win(10, 0, 7, 0, 0)) !== 0)}${bit(gfxPushWindowEvent(win(13, 2, 0, 0, 0)) !== 0)}`
  gfxPushWindowEvent(win(1, 0, 0, 0, 0))
  gfxPushWindowEvent(win(8, 0, 0, 320, 200))
  const fullRing = gfxReadInput()
  console.log(
    `full ring quit ${bit(fullRing.quit)} size ${fullRing.width}x${fullRing.height} kept ${held} still down ${bit(fullRing.isDown(KEY_CHAR, 97))}${fullRing.touchCount()}`
  )
  // The next read takes the releases the full ring refused; pad 2 stays
  // connected, so its button reads up only if its release was kept.
  const after = gfxReadInput()
  let mouseUp: i32 = 0
  for (let i: i32 = 0; i < toI32(after.step.events.length); i++) {
    const e = after.step.events[i]
    if (e.type === EVENT_MOUSE && e.action === ACTION_RELEASE && e.button === 1) {
      mouseUp++
    }
  }
  const pad2 = after.pad(2)
  const padLeft = pad2 === null ? "none" : `${bit(pad2.connected)}${pad2.buttons}`
  console.log(
    `released key ${bit(!after.isDown(KEY_CHAR, 97))} mouse ${mouseUp} touches ${after.touchCount()} pad ${padLeft}`
  )
  // With the ring full again, pad 2 is unplugged and plugged in: both are
  // kept, the connect replacing the disconnect, so it reads connected.
  for (let i: i32 = 0; i < GFX_INPUT_EVENTS; i++) {
    gfxPushInput(EVENT_KEY, KEY_CHAR, 98, 0, ACTION_PRESS, 0, 0)
  }
  const replugKept = `${bit(gfxPushWindowEvent(win(15, 2, 1, 0, 0)) !== 0)}${bit(gfxPushWindowEvent(win(15, 2, 0, 0, 0)) !== 0)}`
  gfxReadInput()
  const replugged = gfxReadInput().pad(2)
  const replug = replugged === null ? "none" : `${bit(replugged.connected)}${replugged.buttons}`
  // Then, with the ring full, it is unplugged: the read after reads it gone.
  gfxPushWindowEvent(win(12, 2, 3, 0, 0))
  gfxReadInput()
  for (let i: i32 = 0; i < GFX_INPUT_EVENTS; i++) {
    gfxPushInput(EVENT_KEY, KEY_CHAR, 98, 0, ACTION_PRESS, 0, 0)
  }
  const unplugKept = bit(gfxPushWindowEvent(win(15, 2, 1, 0, 0)) !== 0)
  const stillIn = gfxReadInput().pad(2)
  const gone = gfxReadInput().pad(2)
  const unplug =
    `${stillIn === null ? "none" : `${bit(stillIn.connected)}${stillIn.buttons}`} ` +
    `${gone === null ? "none" : `${bit(gone.connected)}${gone.buttons}`}`
  console.log(`replug kept ${replugKept} pad ${replug} unplug kept ${unplugKept} pad ${unplug}`)
  // SDL's repeat flag on a key down reads as a repeat.
  gfxPushWindowEvent(win(2, 99, 0, 0, 0))
  gfxPushWindowEvent(win(2, 99, 1, 0, 0))
  const repeats = gfxReadInput().step.events
  const firstAction: i32 = toI32(repeats.length) > 0 ? repeats[0].action : -1
  const againAction: i32 = toI32(repeats.length) > 1 ? repeats[1].action : -1
  console.log(`repeat ${bit(firstAction === ACTION_PRESS)}${bit(againAction === ACTION_REPEAT)}`)

  // Textures: a side of 0 or 4097, or the wrong byte count, is refused; then
  // ids 1 to 255 are given and the 256th add is refused.
  const refused = `${gfxAddTexture(bytes(0), 0, 1)} ${gfxAddTexture(bytes(4), 4097, 1)} ${gfxAddTexture(bytes(3), 1, 1)}`
  const first = gfxAddTexture(bytes(4), 1, 1)
  let last: i32 = first
  while (last > 0 && last < GFX_MAX_TEXTURES - 1) {
    last = gfxAddTexture(bytes(4), 1, 1)
  }
  const full = gfxAddTexture(bytes(4), 1, 1)
  console.log(`textures refused ${refused} first ${first} last ${last} full ${full}`)
  console.log(
    `update ${bit(gfxUpdateTexture(first, bytes(4)))}${bit(gfxUpdateTexture(0, bytes(4)))}${bit(gfxUpdateTexture(GFX_MAX_TEXTURES, bytes(4)))}${bit(gfxUpdateTexture(first, bytes(8)))}`
  )

  // The framebuffer: a side of 1 up to the window's device pixels, at most
  // 3840 * 2160 pixels in all, from a buffer at least that long. Before a
  // runner writes the window only the capacity bounds it: 1280x720 is past
  // the old 960x540 cap and presents, and 4000x2160 or 8294401x1 does not.
  const pixels = new Int32Array(4)
  const wide = new Int32Array(921600)
  const before = `${bit(gfxPresent(1280, 720))}${bit(gfxPresent(4000, 2160))}${bit(gfxPresent(8294401, 1))}${bit(gfxPresent(3840, 2160))}`
  // A 1920x1080 window takes a 1280x720 buffer, and refuses a side past it.
  GFX_FRAMEBUFFER_WINDOW[0] = 1920
  GFX_FRAMEBUFFER_WINDOW[1] = 1080
  console.log(
    `present ${before} window ${bit(gfxPresentPixels(wide, 1280, 720))}${bit(gfxPresent(1920, 1080))}${bit(gfxPresent(1921, 1))}${bit(gfxPresent(1, 1081))}${bit(gfxPresent(0, 1))}${bit(gfxPresentPixels(pixels, 2, 2))}${bit(gfxPresentPixels(pixels, 5, 1))}`
  )
  GFX_FRAMEBUFFER_WINDOW[0] = 0
  GFX_FRAMEBUFFER_WINDOW[1] = 0

  // A batch stages 16384 sprites and drops the 16385th; a sprite of texture -1
  // or 256 is dropped from an empty batch.
  const batch = new SpriteBatch(new Camera2D(ONE, ONE))
  let staged: i32 = 0
  for (let i: i32 = 0; i < 16385; i++) {
    if (batch.rect(ZERO, ZERO, ONE, ONE, ONE, ONE, ONE, ONE)) {
      staged++
    }
  }
  const empty = new SpriteBatch(new Camera2D(ONE, ONE))
  console.log(
    `sprites staged ${staged} dropped ${batch.dropped} texture ${bit(empty.draw(new Sprite(-1, ONE, ONE)))}${bit(empty.draw(new Sprite(GFX_MAX_TEXTURES, ONE, ONE)))} count ${empty.count}`
  )
  return 0
}
