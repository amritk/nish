// `nish/term-pixels`: `tryFramebuffer` and `Framebuffer.tryResize` answer an
// `Err` for a size an array of pixels cannot have (a negative side, more than
// 2^31 - 1 pixels) and size the buffer otherwise. A refused `tryResize` leaves
// the framebuffer as it was, and a smaller size and the first one again leave the
// array as long as the size and black. Neither reaches a panic, so this builds without
// `--allow-panics`. The fields are private, which `tsc` holds and nish does
// not yet: a program that sets `width` past `pixels` anyway has `get` read
// black and `set` drop the write, where both used to panic.
import { Framebuffer, tryFramebuffer } from "nish/term-pixels"

/** The size and length of `fb`, as `w×h/len`. */
const shape = (fb: Framebuffer): string => `${fb.pixelWidth()}×${fb.pixelHeight()}/${fb.pixelData().length}`

/** What `tryFramebuffer(w, h)` answers, as its shape or its error. */
const made = (w: i32, h: i32): string => {
  const r: Result<Framebuffer, string> = tryFramebuffer(w, h)
  if (r.isErr()) {
    return `err ${r.error}`
  }
  return `ok ${shape(r.value)}`
}

export const main = (): i32 => {
  console.log(made(3, 2))
  console.log(made(0, 5))
  console.log(made(-1, 2))
  console.log(made(2, -1))
  console.log(made(65536, 65536))
  const fb = tryFramebuffer(2, 2).unwrapOr(new Framebuffer())
  fb.set(1, 1, 0xff0000)
  const same: Result<void, string> = fb.tryResize(2, 2)
  console.log(`same ${same.isOk()} ${shape(fb)} ${fb.get(1, 1)}`)
  const grown: Result<void, string> = fb.tryResize(4, 3)
  console.log(`grown ${grown.isOk()} ${shape(fb)}`)
  fb.set(3, 2, 0x00ff00)
  const negative: Result<void, string> = fb.tryResize(-3, 1)
  console.log(`negative ${negative.isErr() ? negative.error : "ok"} ${shape(fb)} ${fb.get(3, 2)}`)
  const huge: Result<void, string> = fb.tryResize(46341, 46341)
  console.log(`huge ${huge.isErr() ? huge.error : "ok"} ${shape(fb)} ${fb.get(3, 2)}`)
  const smaller: Result<void, string> = fb.tryResize(3, 2)
  fb.set(2, 1, 0x00ff00)
  console.log(`smaller ${smaller.isOk()} ${shape(fb)} ${fb.get(2, 1)}`)
  const back: Result<void, string> = fb.tryResize(4, 3)
  console.log(`back ${back.isOk()} ${shape(fb)} ${fb.pixelData().indexOf(0x00ff00)}`)
  const desync: Framebuffer = tryFramebuffer(2, 2).unwrapOr(new Framebuffer())
  desync.width = 3
  desync.set(2, 1, 0x0000ff)
  console.log(`desync ${desync.get(2, 1)} ${desync.pixelData().length}`)
  return 0
}
